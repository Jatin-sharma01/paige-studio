// Thumbnails on the review page: the list in projects/<name>/thumbnails.json, the portraits they still
// need (with the prompt to make each one), the portrait library, each thumbnail's map, and one drawing job at a time.
// agents/thumbs/thumbs.py does the drawing; agents/thumbs/portrait.py and mappicture.py file a new picture.
import {spawn} from 'node:child_process';
import {existsSync, readFileSync, rmSync, statSync, writeFileSync} from 'node:fs';
import {withProjectWrite,atomicText,ProjectWriteConflict} from '../../cli/projectWrite';
import {join} from 'node:path';
import {projectDir, readJson, ROOT} from '../../cli/project';
import {finalDir} from '../../cli/release';
import type {ThumbItem, ThumbMap, ThumbMapChange, ThumbNeed, ThumbSlot, ThumbsState, ThumbTemplate} from '../shared/types';
import {validateThumbnailDesign,thumbnailElements,type ThumbnailDesign} from '../shared/thumbnailBuilder';

const python = process.env.PAIGE_PYTHON ?? (process.platform === 'win32' ? 'python' : 'python3');

type Layer = {kind: string; text?: string; person?: string; side?: 'left' | 'right'; [k: string]: unknown};
type Spec = {id: string; slug: string; title?: string; layers: Layer[]; from?: string; builder?:ThumbnailDesign};
type Plan = {thumbnails: Spec[]; people?: Record<string, {name?: string; describe?: string; expression?: string; detail?: string; prompt?: string}>; scenes?: Record<string, {name?: string; prompt: string}>; picked?: string[]; [k: string]: unknown};
type Portrait = {id: string; person: string; name: string; file: string; facing: 'left' | 'right'};
type MapStyle = {id: string; name: string; sea: string; land: string; hot: string; paint: string};
type MapPicture = {id: string; country: string; file: string};
type TemplateRow = {key: string; project: string; id: string; title: string; file: string; spec: Spec; people?: Plan['people']; scenes?: Plan['scenes']};

const WORDS = new Set(['titlebar', 'tag', 'text', 'headline']);
const titleCase = (s: string) => s.split('_').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
// Every layer, including the ones inside a diptych.
const flat = (layers: Layer[]): Layer[] => layers.flatMap((l) => (l.kind === 'diptych' ? [l, ...flat([...(l.left as Layer[]), ...(l.right as Layer[])])] : [l]));
// The pictures on a thumbnail, numbered by their place in flat(layers), so the page can swap one.
const slotsOf = (layers: Layer[]): ThumbSlot[] =>
  flat(layers).flatMap((l, slot): ThumbSlot[] =>
    l.kind === 'portrait' && l.person
      ? [{slot, kind: 'portrait' as const, name: titleCase(l.person), side: l.side}]
      : l.kind === 'scene' && l.id
        ? [{slot, kind: 'scene' as const, name: titleCase(l.id as string)}]
        : [],
  );
const sceneFile = (id: string) => join(ROOT, 'library', 'scene_pictures', `${id}.jpg`);

// The prompt the owner settled on (31 Oct 2026): the whole head in frame, bright, flat white behind.
const promptFor = (subject: string, facing: string, detail?: string, expression?: string) =>
  `Digital painting portrait of ${subject}, chest-up, the entire head fully visible with clear empty space above the top of the hair and on both sides, nothing cropped, three-quarter view facing ${facing}, ${expression ?? 'serious confident expression'}, realistic face with slightly stylised painterly shading, ${detail ?? 'detailed dark formal suit with white shirt and tie'}, bright even key light on the face with a soft warm rim light, lifted shadows, vivid saturated colours, high contrast but a bright clean overall look, sharp focus, history documentary thumbnail style, subject centred and filling about 70 percent of the frame height, isolated on a plain flat pure white background (#FFFFFF), no shadow on the background, no text, no watermark, 16:9`;

// A painted map to use behind a thumbnail: real coastlines, nothing written on it, and calm where the portraits and the title bar go.
const mapPromptFor = (countries: string[], paint: string) =>
  `Hand-painted map of ${countries.join(' and ')} and the countries and seas around ${countries.length > 1 ? 'them' : 'it'}, seen from directly above, geographically accurate coastlines and borders, ${countries.join(' and ')} large in the centre of the frame and clearly the subject, ${paint}, rich painterly brush texture, soft relief shading on the land, gentle shadow under the subject so it stands above the map, bold simple shapes that still read at very small size, history documentary thumbnail style, sharp focus, the left quarter, the right quarter and the top fifth of the frame kept calm with no important detail, no text, no labels, no place names, no numbers, no legend, no compass, no scale bar, no border or frame, no people, no watermark, 16:9`;

const run = (args: string[]) =>
  new Promise<string>((ok, fail) => {
    const p = spawn(python, args, {cwd: ROOT});
    let out = '';
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (out += d));
    p.on('error', (e) => fail(new Error(`Could not start ${python}: ${e.message}. Set PAIGE_PYTHON to your Python.`)));
    p.on('close', (code) => (code === 0 ? ok(out) : fail(new Error(out.trim().split('\n').slice(-3).join(' ') || `${args[0]} exited with ${code}`))));
  });

export class Thumbs {
  private revisions=new WeakMap<Plan,string>();
  private drawing: string[] = [];
  private queue: string[] = [];
  private notes: Record<string, string[]> = {}; // what the tool said about each thumbnail last time
  private countryNames?: string[];

  constructor(
    private name: string,
    private changed: () => void,
  ) {}

  private planFile() {
    return join(projectDir(this.name), 'thumbnails.json');
  }
  private plan(): Plan | null {
    if(!existsSync(this.planFile()))return null;
    const raw=readFileSync(this.planFile(),'utf8'),plan=JSON.parse(raw) as Plan;
    this.revisions.set(plan,raw);return plan;
  }
  private write(plan: Plan) {
    withProjectWrite(projectDir(this.name),()=>{
      const current=existsSync(this.planFile())?readFileSync(this.planFile(),'utf8'):'';
      if(current!==(this.revisions.get(plan) ?? ''))throw new ProjectWriteConflict('Thumbnail plan changed during the edit. Reload before retrying.');
      const release=join(projectDir(this.name),'release.json');
      if(existsSync(release) && JSON.parse(readFileSync(release,'utf8')).delivery?.state==='delivered')throw new Error('Delivered project is frozen');
      const next=JSON.stringify(plan,null,1)+'\n';atomicText(this.planFile(),next);this.revisions.set(plan,next);
    });
  }
  private library(): Portrait[] {
    const f = join(ROOT, 'library', 'portraits', 'index.json');
    const rows = existsSync(f) ? readJson<{portraits: Portrait[]}>(f).portraits : [];
    return rows.filter((p) => existsSync(join(ROOT, 'library', 'portraits', p.file)));
  }

  private mapStyles(): MapStyle[] {
    return readJson<{styles: MapStyle[]}>(join(ROOT, 'agents', 'thumbs', 'map_styles.json')).styles;
  }
  private mapPictures(): MapPicture[] {
    const f = join(ROOT, 'library', 'map_pictures', 'index.json');
    const rows = existsSync(f) ? readJson<{maps: MapPicture[]}>(f).maps : [];
    return rows.filter((m) => existsSync(join(ROOT, 'library', 'map_pictures', m.file)));
  }
  private countries(): string[] {
    this.countryNames ??= readJson<{countries: {name: string}[]}>(join(ROOT, 'library', 'maps', 'world.json')).countries.map((c) => c.name).sort();
    return this.countryNames;
  }
  private mapOf(layers: Layer[], pictures: MapPicture[], styles: MapStyle[]): ThumbMap | null {
    const l = layers.find((x) => x.kind === 'map');
    if (!l) return null;
    const style = (l.style as string) ?? (l.dark ? 'dark' : 'classic');
    const red = (l.red as string[]) ?? [];
    const picture = pictures.some((m) => m.id === l.picture) ? (l.picture as string) : null;
    const paint = styles.find((s) => s.id === style)?.paint ?? styles[0].paint;
    return {style, red, picture, prompt: mapPromptFor(red.length ? red : ['the region'], paint)};
  }

  state(): ThumbsState {
    const plan = this.plan();
    const final = finalDir(this.name);
    const lib = this.library();
    const have = new Set(lib.map((p) => p.person));
    const styles = this.mapStyles();
    const pictures = this.mapPictures();
    const items: ThumbItem[] = (plan?.thumbnails ?? []).map((t) => {
      const file = final && join(final, `thumbnail_${t.id}_${t.slug}.jpg`);
      return {
        id: t.id,
        slug: t.slug,
        title: t.title ?? '',
        url: file && existsSync(file) ? `/final/thumbs/thumbnail_${t.id}_${t.slug}.jpg?t=${statSync(file).mtimeMs}` : null,
        words: t.layers.flatMap((l, i) => (WORDS.has(l.kind) && typeof l.text === 'string' ? [{layer: i, kind: l.kind, text: l.text}] : [])),
        missing: [...new Set(flat(t.layers).flatMap((l) => (l.kind === 'portrait' && l.person && !have.has(l.person) ? [l.person] : l.kind === 'scene' && !existsSync(sceneFile(l.id as string)) ? [l.id as string] : [])))],
        leader: flat(t.layers).some((l) => l.kind === 'titlebar' || l.kind === 'portrait' || l.kind === 'headline'),
        notes: this.notes[t.id] ?? [],
        drawing: this.drawing.includes(t.id) || this.queue.includes(t.id),
        map: this.mapOf(t.layers, pictures, styles),
        slots: slotsOf(t.layers),
      };
    });
    const needs = new Map<string, ThumbNeed>();
    for (const t of plan?.thumbnails ?? []) {
      for (const l of flat(t.layers)) {
        if (l.kind === 'scene' && !needs.has(l.id as string)) {
          const id = l.id as string;
          const scene = plan?.scenes?.[id];
          needs.set(id, {person: id, name: scene?.name ?? titleCase(id), facing: '', have: existsSync(sceneFile(id)), prompt: scene?.prompt ?? `Add a prompt for ${id} under "scenes" in thumbnails.json.`, scene: true});
        }
        if (l.kind !== 'portrait' || !l.person || needs.has(l.person)) continue;
        const who = plan?.people?.[l.person];
        const name = who?.name ?? lib.find((p) => p.person === l.person)?.name ?? titleCase(l.person);
        const facing = (l.side ?? 'left') === 'left' ? 'right' : 'left'; // a left-corner leader looks right, into the frame
        needs.set(l.person, {person: l.person, name, facing, have: have.has(l.person), prompt: who?.prompt ?? promptFor(who?.describe ?? name, facing, who?.detail, who?.expression)});
      }
    }
    const feed = join(ROOT, 'out', this.name, 'thumb_feed.jpg');
    return {
      planned: !!plan,
      episode: !!final,
      items,
      needs: [...needs.values()],
      portraits: lib.map((p) => ({id: p.id, person: p.person, name: p.name, facing: p.facing, url: `/library/portraits/${p.file}`})),
      mapStyles: styles.map(({id, name, sea, land, hot}) => ({id, name, sea, land, hot})),
      mapPictures: pictures.map((m) => ({id: m.id, country: m.country, url: `/library/map_pictures/${m.file}`})),
      countries: this.countries(),
      picked: plan?.picked ?? [],
      feed: existsSync(feed) ? `/final/thumbs/feed.jpg?t=${statSync(feed).mtimeMs}` : null,
      templates: this.templates(),
    };
  }

  // The template library (library/thumb_templates, built by agents/thumbs/templates.py): every leader-style
  // thumbnail ever planned, with its layout and a preview. It does not need the old episode folders.
  private tplIndex(): TemplateRow[] {
    const f = join(ROOT, 'library', 'thumb_templates', 'index.json');
    return existsSync(f) ? readJson<{templates: TemplateRow[]}>(f).templates : [];
  }
  templates(): ThumbTemplate[] {
    return this.tplIndex()
      .filter((t) => t.project !== this.name && existsSync(join(ROOT, 'library', 'thumb_templates', t.file)))
      .map((t) => ({
        key: t.key,
        project: t.project,
        id: t.id,
        title: t.title,
        url: `/library/thumb_templates/${t.file}`,
        pictures: slotsOf(t.spec.layers).map((x) => x.name),
        map: flat(t.spec.layers).some((l) => l.kind === 'map'),
      }));
  }

  // A copy of a template becomes a new thumbnail here (new id), with the prompts of its pictures.
  useTemplate(key: string) {
    const src = this.tplIndex().find((t) => t.key === key);
    if (!src) throw new Error(`No template ${key}.`);
    const plan: Plan = this.plan() ?? {thumbnails: []};
    const used = new Set(plan.thumbnails.map((x) => x.id));
    const letters = [...'abcdefghijklmnopqrstuvwxyz'];
    let nid = letters.find((c) => !used.has(c));
    for (let n = 2; !nid; n++) nid = letters.map((c) => c + n).find((c) => !used.has(c));
    const copy: Spec = JSON.parse(JSON.stringify({...src.spec, id: nid, title: ''}));
    copy.from = key;
    plan.thumbnails.push(copy);
    for (const [k, v] of Object.entries(src.people ?? {})) if (!plan.people?.[k]) (plan.people ??= {})[k] = v;
    for (const [k, v] of Object.entries(src.scenes ?? {})) if (!plan.scenes?.[k]) (plan.scenes ??= {})[k] = v;
    this.write(plan);
    this.draw([nid]);
    return nid;
  }

  // Take a thumbnail out of this video's list (a drawn file in final/ is left alone).
  remove(id: string) {
    const plan = this.plan();
    if (!plan) return;
    plan.thumbnails = plan.thumbnails.filter((t) => t.id !== id);
    plan.picked = (plan.picked ?? []).filter((x) => x !== id);
    this.write(plan);
    this.changed();
  }

  // The owner's own picture in place of one on a thumbnail: a person is cut out and filed in the portrait library,
  // a scene is filed in library/scene_pictures. The thumbnail then uses exactly that picture.
  async swapPicture(tmp: string, id: string, slot: number, name: string) {
    const plan = this.plan();
    const t = plan?.thumbnails.find((x) => x.id === id);
    const l = t && flat(t.layers)[slot];
    if (!plan || !l || (l.kind !== 'portrait' && l.kind !== 'scene')) {
      rmSync(tmp, {force: true});
      throw new Error(`Thumbnail ${id} has no picture ${slot}.`);
    }
    try {
      if (l.kind === 'portrait') {
        const facing = (l.side ?? 'left') === 'left' ? 'right' : 'left';
        const out = await run(['agents/thumbs/portrait.py', 'add', tmp, '--person', name || titleCase(l.person!), '--facing', facing]);
        const pid = out.trim().split('\n').pop()!.trim();
        l.person = pid.replace(/_\d+$/, '');
        l.variant = pid;
        delete l.stand_in;
        delete l.stand_variant;
      } else {
        const sid = `${this.name}_${id}_${slot}`.replace(/\W/g, '_');
        await run(['agents/thumbs/scenepicture.py', 'add', tmp, '--id', sid]);
        l.id = sid;
      }
    } finally {
      rmSync(tmp, {force: true});
    }
    this.write(plan);
    this.draw([id]);
  }

  busy() {
    return this.drawing.length > 0;
  }

  // Only the ones asked for: a thumbnail already uploaded is never redrawn behind the owner's back.
  draw(ids: string[]) {
    if (!finalDir(this.name)) throw new Error('This project has no release.json, so there is no final/ folder to draw into.');
    const known = new Set(this.plan()?.thumbnails.map((t) => t.id));
    for (const id of ids) if (known.has(id) && !this.queue.includes(id)) this.queue.push(id);
    this.changed();
    void this.next();
  }

  private async next() {
    if (this.drawing.length || !this.queue.length) return;
    this.drawing = this.queue;
    this.queue = [];
    try {
      const out = await run(['agents/thumbs/thumbs.py', this.name, ...this.drawing]);
      for (const id of this.drawing) this.notes[id] = [];
      for (const m of out.matchAll(/^ {2}([\w-]+): (.+)$/gm)) (this.notes[m[1]] ??= []).push(m[2].trim());
    } catch (e) {
      for (const id of this.drawing) this.notes[id] = [(e as Error).message];
    }
    this.drawing = [];
    this.changed();
    void this.next();
  }

  // New words on a thumbnail, then draw it again.
  edit(id: string, words: {layer: number; text: string}[]) {
    const plan = this.plan();
    const t = plan?.thumbnails.find((x) => x.id === id);
    if (!plan || !t) throw new Error(`No thumbnail ${id}.`);
    for (const w of words) {
      const l = t.layers[w.layer];
      if (!l || !WORDS.has(l.kind)) throw new Error(`Layer ${w.layer} of ${id} has no words.`);
      l.text = w.text;
    }
    if(t.builder) {
      t.builder=validateThumbnailDesign({...t.builder,headline:t.layers.filter(l=>l.kind==='headline').map(l=>l.text).join(' ')});
      t.layers=thumbnailElements(t.builder);
    }
    this.write(plan);
    this.draw([id]);
  }

  // Another map on a thumbnail: its look, its country, how close, where in the frame, or a painted picture. Then draw it again.
  setMap(id: string, change: ThumbMapChange) {
    const plan = this.plan();
    const t = plan?.thumbnails.find((x) => x.id === id);
    const l = t?.layers.find((x) => x.kind === 'map');
    if (!plan || !l) throw new Error(`Thumbnail ${id} has no map.`);
    if (change.style) {
      l.style = change.style;
      delete l.dark;
      delete l.picture;
    }
    if (change.picture) l.picture = change.picture;
    if (change.red) {
      const known = new Set(this.countries());
      const wrong = change.red.filter((n) => !known.has(n));
      if (wrong.length || !change.red.length) throw new Error(`No country called ${wrong.join(', ') || 'that'}. Pick one from the list.`);
      l.red = change.red;
      delete l.center;
      delete l.span;
      delete l.zoom;
      delete l.nudge;
      delete l.picture;
    }
    if (change.zoom) l.zoom = Math.round(((l.zoom as number) ?? 1) * change.zoom * 100) / 100;
    if (change.nudge) {
      const [x, y] = (l.nudge as [number, number]) ?? [0, 0];
      l.nudge = [Math.round((x + change.nudge[0]) * 100) / 100, Math.round((y + change.nudge[1]) * 100) / 100];
    }
    if (change.reset) {
      delete l.zoom;
      delete l.nudge;
    }
    this.write(plan);
    this.draw([id]);
  }

  // A painted map from the owner: filed in the library and put on the thumbnail it was made for.
  async addMapPicture(tmp: string, id: string, country: string) {
    let out: string;
    try {
      out = await run(['agents/thumbs/mappicture.py', 'add', tmp, '--country', country || 'map']);
    } finally {
      rmSync(tmp, {force: true});
    }
    this.setMap(id, {picture: out.trim().split('\n').pop()!.trim()});
  }

  pick(ids: string[]) {
    const plan = this.plan();
    if (!plan) throw new Error('This video has no thumbnails.json yet.');
    plan.picked = ids;
    this.write(plan);
    this.changed();
  }

  // A picture from the owner: filed in the library (background removed), then every thumbnail that uses this person is drawn.
  async addPortrait(tmp: string, person: string, name: string, facing: string) {
    try {
      await run(['agents/thumbs/portrait.py', 'add', tmp, '--person', name, '--facing', facing === 'left' ? 'left' : 'right']);
    } finally {
      rmSync(tmp, {force: true});
    }
    const ids = this.plan()?.thumbnails.filter((t) => flat(t.layers).some((l) => l.kind === 'portrait' && l.person === person)).map((t) => t.id) ?? [];
    this.draw(ids);
  }

  // A painted scene from the owner: filed in the library, then every thumbnail that uses it is drawn.
  async addScene(tmp: string, id: string) {
    try {
      await run(['agents/thumbs/scenepicture.py', 'add', tmp, '--id', id]);
    } finally {
      rmSync(tmp, {force: true});
    }
    const ids = this.plan()?.thumbnails.filter((t) => flat(t.layers).some((l) => l.kind === 'scene' && l.id === id)).map((t) => t.id) ?? [];
    this.draw(ids);
  }
}
