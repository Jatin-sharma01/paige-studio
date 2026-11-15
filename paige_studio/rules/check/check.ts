// The Paige Studio checker. Every rule has an id that rules/RULES.md explains.
// Errors block the render; warnings need a look; notes are for the owner.
import {existsSync, readdirSync} from 'node:fs';
import {basename, dirname, extname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {applyChannel, hostLookOf} from '../../cli/channel';
import {assetIndex, projectDir, readJson, type AssetEntry} from '../../cli/project';
import {countryOf, placeOf} from '../../engine/src/layers/places';
import {LOOKS, OBJECT_NAMES, POSES, PROP_NAMES, THEMES, color as paintColor} from '../../engine/src/library';
import type {CharacterInScene, EpisodeProps, Key, Layer, Scene, Word} from '../../engine/src/schema';
import {ENUMS, FIELDS} from './fields';
import {assertOriginalHost} from '../../engine/src/original/actions/performance/hostPerformance';
import {assertOriginalStage} from '../../engine/src/original/actions/performance/stagePerformance';
import {historyProject} from '../../cli/historyProject';

export type Level = 'error' | 'warn' | 'note';
export type Issue = {level: Level; rule: string; scene?: string; where?: string; msg: string; fix?: string};

const LIB = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'library');
const OK_LICENSES = ['public-domain', 'cc0', 'us-government', 'no-known-restrictions', 'cc-by', 'cc-by-sa', 'owner-provided', 'ai-generated', 'own-work'];
const IMAGE_EXT = ['.png', '.jpg', '.jpeg', '.webp', '.gif'];
const VIDEO_EXT = ['.mp4', '.webm', '.mov', '.m4v'];
const AUDIO_EXT = ['.mp3', '.wav', '.m4a', '.aac', '.ogg'];

const near = (name: string, known: readonly string[]) => {
  const d = (a: string, b: string) => {
    const m = Array.from({length: a.length + 1}, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) m[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return m[a.length][b.length];
  };
  const best = [...known].sort((a, b) => d(a.toLowerCase(), name.toLowerCase()) - d(b.toLowerCase(), name.toLowerCase()))[0];
  return best && d(best.toLowerCase(), name.toLowerCase()) <= Math.max(2, name.length / 3) ? ` Did you mean "${best}"?` : '';
};

// "twenty-nine trillion" -> 29000000000000 and 29; "one hundred and sixty thousand" -> 160000 and 160
const SMALL: Record<string, number> = {zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50,
  sixty: 60, seventy: 70, eighty: 80, ninety: 90};
const BIG: Record<string, number> = {thousand: 1e3, million: 1e6, billion: 1e9, trillion: 1e12};
const numberWords = (text: string): string[] => {
  const out: string[] = [];
  let total = 0, cur = 0, run = false, lead = 0;
  const flush = () => {
    if (run) out.push(String(total + cur), String(lead));
    total = cur = lead = 0;
    run = false;
  };
  for (const raw of text.split(/[\s-]+/)) {
    const w = raw.replace(/[^a-z0-9]/g, '');
    if (w in SMALL) cur += SMALL[w];
    else if (/^\d+$/.test(w) && !run) cur += Number(w);
    else if (w === 'hundred' && run) cur *= 100;
    else if (w in BIG && (run || /^\d+$/.test(w))) {
      if (!lead) lead = cur;
      total += cur * BIG[w];
      cur = 0;
    } else if (w === 'and' && run) continue;
    else {
      flush();
      continue;
    }
    run = true;
  }
  flush();
  return out.filter((n) => n !== '0');
};

const templateNames = () => {
  const dir = join(LIB, 'templates');
  return existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => basename(f, '.json')) : [];
};

const onScreenText = (s: Scene): {text: string; where: string}[] => {
  const out: {text: string; where: string}[] = [];
  const cap = typeof s.caption === 'string' ? s.caption : s.caption?.text;
  if (cap) out.push({text: cap, where: 'caption'});
  if (s.year) out.push({text: s.year, where: 'year'});
  if (s.layout === 'kinetic') out.push({text: s.text, where: 'text'});
  for (const t of ('texts' in s ? s.texts ?? [] : [])) out.push({text: t.text, where: 'texts'});
  for (const t of s.stamps ?? []) out.push({text: t.text.replace(/\n/g, ' '), where: 'stamp'});
  const layers = s.layout === 'host' ? s.screen : s.layout === 'full' ? s.layers : [];
  layers.forEach((l, i) => {
    if (l.layer === 'card') out.push({text: [l.text, l.sub].filter(Boolean).join(' '), where: `layer ${i + 1} card`});
    if (l.layer === 'quote') out.push({text: [l.text, l.by, l.year].filter(Boolean).join(' '), where: `layer ${i + 1} quote`});
    if (l.layer === 'stats') out.push({text: [l.title, ...l.items.map((x) => `${x.value} ${x.label}`)].filter(Boolean).join(' '), where: `layer ${i + 1} stats`});
    if (l.layer === 'list') out.push({text: [l.title, ...l.items].filter(Boolean).join(' '), where: `layer ${i + 1} list`});
    if (l.layer === 'timeline') out.push({text: [l.title, ...l.events.map((x) => `${x.year} ${x.label}`)].filter(Boolean).join(' '), where: `layer ${i + 1} timeline`});
    if (l.layer === 'versus') out.push({text: [l.title, l.left, l.right, ...l.rows.map((x) => `${x.left} ${x.right}`)].filter(Boolean).join(' '), where: `layer ${i + 1} versus`});
    if (l.layer === 'headline') out.push({text: [l.paper, l.text, l.sub, l.date].filter(Boolean).join(' '), where: `layer ${i + 1} headline`});
    const lw = `layer ${i + 1} ${l.layer}`;
    if (l.layer === 'receipt') out.push({text: [l.title, ...l.lines.map((x) => `${x.label} ${x.value}`), l.stamp].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'cash') out.push({text: [l.title, ...l.items.map((x) => `${x.label} ${x.text ?? x.value}`), l.diff?.text].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'people') out.push({text: [l.title, ...l.groups.map((x) => `${x.label} ${x.text ?? x.value}`)].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'paycheck') out.push({text: [l.title, l.part, ...l.rows.map((x) => `${x.label} ${x.text ?? x.share}`)].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'units') out.push({text: [l.title, l.unitLabel, ...l.rows.map((x) => `${x.label} ${x.text ?? x.value}`)].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'scale') out.push({text: [l.title, l.verdict, ...[l.left, l.right].map((x) => `${x.label} ${x.text ?? x.value}`)].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'title') out.push({text: [l.text.replace(/\n/g, ' '), l.sub].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'road') out.push({text: [l.caption, ...l.stops.slice(0, l.focus + 1).map((x) => `${x.year ?? ''} ${x.label}`)].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'flow') out.push({text: [l.title, ...l.nodes.map((x) => x.label), ...l.links.map((x) => x.label ?? '')].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'trend') out.push({text: [l.title, ...l.points.map((x) => `${x.label} ${x.text ?? x.value}`), ...(l.notes ?? []).map((x) => x.text)].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'flap') out.push({text: [l.title, ...l.rows.map((x) => `${x.label} ${x.value}`)].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'myth') out.push({text: [l.claim, l.fact, l.verdict].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'build') out.push({text: [l.title, l.label].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'calendar') out.push({text: [l.title, `${l.from} ${l.to}`, l.sub].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'bubble') out.push({text: [l.title, l.popText, l.after, ...l.steps.map((x) => `${x.label} ${x.value ?? ''}`)].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'ticker') out.push({text: [l.title, l.symbol, l.change, ...l.points.map((x) => `${x.label} ${x.text ?? x.value}`)].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'domino') out.push({text: [l.title, ...l.steps].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'gauge') out.push({text: [l.title, ...l.steps.map((x) => x.label ?? ''), ...l.zones.map((x) => x.label ?? '')].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'iceberg') out.push({text: [l.title, ...l.above, ...l.below].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'race') out.push({text: [l.title, ...l.frames.map((x) => `${x.label} ${Object.entries(x.values).map(([k, v]) => `${k} ${v}`).join(' ')}`)].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'stairs') out.push({text: [l.title, ...l.steps.map((x) => `${x.label} ${x.value ?? ''}`)].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'chapter') out.push({text: `Chapter ${l.n} ${l.title}`, where: lw});
    if (l.layer === 'jenga') out.push({text: [l.title, l.after, ...l.blocks].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'nest') out.push({text: [l.title, l.verdict, `${l.small.label} ${l.small.text ?? l.small.value}`, `${l.big.label} ${l.big.text ?? l.big.value}`].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'donut' || l.layer === 'burn') out.push({text: [l.title, ...l.items.map((x) => `${x.label} ${x.text ?? x.value}`)].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'funnel') out.push({text: [l.title, ...l.stages].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'loop') out.push({text: [l.title, l.center, ...l.steps].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'flip') out.push({text: [l.title, l.front.text, l.back.text].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'alerts') out.push({text: [l.title, ...l.items.map((x) => `${x.from} ${x.text}`)].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'press') out.push({text: l.pages.map((x) => `${x.paper} ${x.text} ${x.date ?? ''}`).join(' '), where: lw});
    if (l.layer === 'scorecard') out.push({text: [l.title, ...l.columns, ...l.rows.map((x) => `${x.label} ${x.left ?? ''} ${x.right ?? ''}`)].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'tug') out.push({text: [l.title, l.left, l.right, ...l.steps.map((x) => x.label ?? '')].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'pile') out.push({text: [l.title, ...l.photos.map((x) => x.label ?? '')].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'board') out.push({text: [l.title, ...l.items.map((x) => `${x.text ?? ''} ${x.sub ?? ''}`), ...l.links.map((x) => x.label ?? '')].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'spread') out.push({text: [l.title, l.bracket?.text, ...l.points.map((x) => `${x.label} ${x.text ?? x.value}`)].filter(Boolean).join(' '), where: lw});
    if (l.layer === 'chart') {
      if (l.title) out.push({text: l.title, where: `layer ${i + 1} chart title`});
      for (const d of l.data ?? []) out.push({text: `${d.label} ${d.value}`, where: `layer ${i + 1} chart data`});
      if (l.chart === 'counter') out.push({text: `${l.to ?? ''}`, where: `layer ${i + 1} counter`});
    }
    if (l.layer === 'map') {
      for (const p of l.pins ?? []) if (p.label) out.push({text: p.label, where: `layer ${i + 1} pin`});
      for (const p of l.labels ?? []) if (p.text) out.push({text: p.text, where: `layer ${i + 1} label`});
    }
  });
  return out;
};

export const checkProject = (name: string, supplied?:{episode:EpisodeProps;dir:string}): Issue[] => {
  const issues: Issue[] = [];
  const add = (level: Level, rule: string, msg: string, extra: Partial<Issue> = {}) => issues.push({level, rule, msg, ...extra});
  const dir = supplied?.dir ?? projectDir(name);
  let ep: EpisodeProps;
  try {
    ep = supplied ? structuredClone(supplied.episode) : readJson<EpisodeProps>(join(dir, 'scenes.json'));
  } catch (e) {
    add('error', 'S01', `scenes.json is not valid JSON: ${(e as Error).message}`, {fix: 'Fix the JSON syntax (a missing comma or quote is the usual cause).'});
    return issues;
  }
  // the channel profile fills in the host, theme and fps the scenes leave out, as the engine sees them
  if(ep.format==='history') {
    try {
      const resolved=historyProject(dir,ep);
      return (resolved.historyWarnings ?? []).map(msg=>({level:'warn' as const,rule:'H01',msg}));
    } catch(e) {return [{level:'error',rule:'H01',msg:(e as Error).message}];}
  }
  let hostLook: string;
  try {
    hostLook = hostLookOf(ep);
    ep = applyChannel(ep);
  } catch (e) {
    add('error', 'L01', (e as Error).message, {fix: 'Set "channel" to a profile in library/channels/, or remove it.'});
    return issues;
  }
  const demo = name.startsWith('demo');
  const fps = ep.fps ?? 30;
  const frame = 1 / fps;
  const index = assetIndex(dir);
  const byFile = new Map<string, AssetEntry>(index.map((a) => [a.file, a]));
  const used = new Set<string>();
  const templates = templateNames();

  const fields = (obj: object | undefined, allowed: readonly string[], where: string, scene?: string) => {
    if (!obj || typeof obj !== 'object') return;
    for (const k of Object.keys(obj)) {
      if (!allowed.includes(k)) add('error', 'S04', `Unknown field "${k}" in ${where}.${near(k, allowed)}`, {scene, where, fix: `Allowed here: ${allowed.join(', ')}`});
    }
  };
  const oneOf = (v: string | undefined, list: readonly string[], what: string, rule: string, scene?: string, where?: string) => {
    if (v !== undefined && !list.includes(v)) add('error', rule, `Unknown ${what} "${v}".${near(v, list)}`, {scene, where, fix: `Use one of: ${list.join(', ')}`});
  };
  // a palette name, "accent", "accent2" or a hex code
  const hue = (c: string | undefined, scene?: string, where?: string) => {
    if (!c || c === 'accent' || c === 'accent2') return;
    try {
      paintColor(c, '#000000');
    } catch (e) {
      add('error', 'L03', (e as Error).message, {scene, where, fix: 'Use "accent", "accent2", a palette name or a hex code like "#c0392b".'});
    }
  };
  const file = (path: string | undefined, kind: 'image' | 'video' | 'audio', scene?: string, where?: string) => {
    if (!path) return;
    if (/^https?:/.test(path)) {
      add('error', 'A01', `${where ?? 'A file'} points at a web address. Download it into assets/ first so the video can't break.`, {scene, where, fix: 'Use agents/downloader, then use the local path.'});
      return;
    }
    used.add(path);
    const ext = extname(path).toLowerCase();
    const okExt = kind === 'image' ? IMAGE_EXT : kind === 'video' ? VIDEO_EXT : AUDIO_EXT;
    if (!okExt.includes(ext)) add('error', 'A05', `${path} is not a ${kind} file (${okExt.join(' ')}).`, {scene, where});
    if (!existsSync(join(dir, path))) add('error', 'A01', `File not found: ${path}`, {scene, where, fix: 'Check the spelling, or upload/download the file into the project folder.'});
    if (kind === 'audio' && path.startsWith('audio/')) return; // narration and sound effects need no source entry
    const entry = byFile.get(path);
    if (!entry) {
      add(demo ? 'warn' : 'error', 'A02', `${path} is not logged in assets/index.json.`, {scene, where, fix: 'Every asset needs an entry with source, license and credit (agents/downloader does this).'});
      return;
    }
    if (!entry.license || !OK_LICENSES.includes(entry.license)) add('error', 'A03', `${path} has licence "${entry.license ?? 'none'}", which is not on the allowed list.`, {scene, where, fix: `Allowed: ${OK_LICENSES.join(', ')}. Ask the owner about anything else.`});
    if (entry.license?.startsWith('cc-by') && !entry.credit) add('error', 'A03', `${path} is ${entry.license} and needs a credit line.`, {scene, where});
    if (!entry.source && !['owner-provided', 'ai-generated', 'own-work'].includes(entry.license ?? '')) add('error', 'A02', `${path} has no source link.`, {scene, where});
  };

  if (!Array.isArray(ep.scenes) || !ep.scenes.length) {
    add('error', 'S01', 'scenes.json has no scenes.');
    return issues;
  }
  fields(ep, FIELDS.episode, 'the top of scenes.json');
  if (ep.hostArt !== undefined) oneOf(ep.hostArt,['classic','original'],'host art','C08');
  if (ep.fps !== undefined && ![24, 25, 30, 60].includes(ep.fps)) add('warn', 'S07', `fps ${ep.fps} is unusual; use 24 or 30.`);
  if (typeof ep.theme === 'string') oneOf(ep.theme, Object.keys(THEMES), 'theme', 'L01');
  if (ep.audio) file(ep.audio, 'audio', undefined, 'audio');
  else add(demo ? 'note' : 'warn', 'T05', 'No narration audio yet (audio). Timings are guesses until the voice is in.');

  // ---- word timings ----
  let words: Word[] = [];
  if (typeof ep.words === 'string') {
    const p = join(dir, ep.words);
    if (existsSync(p)) words = readJson<Word[]>(p);
    else add('error', 'A01', `Word timings file not found: ${ep.words}`, {fix: 'Run agents/align on the narration.'});
  } else if (Array.isArray(ep.words)) words = ep.words;
  const narrationEnd = words.length ? words[words.length - 1].end : null;
  const spoken = (a: number, b: number) => {
    const text = words.filter((w) => w.end >= a && w.start <= b).map((w) => w.word.toLowerCase().replace(/[^\p{L}\p{N}-]/gu, '')).join(' ');
    // numbers said as words ("twenty-nine trillion", "forty-two") count as their digits too
    return `${text.replace(/-/g, '')} ${numberWords(text).join(' ')}`;
  };

  // ---- scenes in order ----
  const ids = new Set<string>();
  let prev: Scene | null = null;
  let lastYear: number | null = null;
  let run = 1;
  let hostTime = 0;
  ep.scenes.forEach((s, i) => {
    const sid = s.id ?? `#${i + 1}`;
    const at = {scene: sid};
    if (!s.id) add('error', 'S02', `Scene ${i + 1} has no id.`, at);
    else if (ids.has(s.id)) add('error', 'S02', `Two scenes are called "${s.id}".`, {...at, fix: 'Give every scene its own id (s001, s002, ...).'});
    ids.add(s.id);
    oneOf(s.layout, ENUMS.layout, 'layout', 'S03', sid);
    if (s.transition) oneOf(s.transition, ENUMS.transition, 'transition', 'L01', sid);
    const extra = FIELDS[s.layout as 'stage' | 'host' | 'full' | 'kinetic'] ?? [];
    fields(s, [...FIELDS.sceneBase, ...extra], `scene ${sid}`, sid);
    if (s.chapterTitle !== undefined && (typeof s.chapterTitle !== 'string' || !s.chapterTitle.trim()
      || s.chapterTitle.length > 100 || /[\r\n]/.test(s.chapterTitle))) {
      add('error', 'S04', 'Chapter title must be one line of up to 100 characters.', at);
    }
    for (const hole of JSON.stringify(s).match(/\{\{[A-Z0-9_]+\}\}/g) ?? []) add('error', 'S09', `${hole} is still a template placeholder. Fill it in or remove the field.`, at);
    if (!s.note) add('warn', 'S06', 'No note. Say in one line what the scene is for; the owner reviews from it.', at);
    if (s.template && !templates.includes(s.template)) add('note', 'S05', `Template "${s.template}" is not in library/templates. If this is a new kind of scene, ask the owner whether to save it as a template.`, at);
    if (!s.template) add('note', 'S05', 'No template: this is a new kind of scene. Ask the owner whether to save it as a template.', at);
    if (typeof s.theme === 'string') oneOf(s.theme, Object.keys(THEMES), 'theme', 'L01', sid);

    // timing
    const dur = s.end - s.start;
    if (!Number.isFinite(s.start) || !Number.isFinite(s.end) || dur <= 0) add('error', 'T01', `start (${s.start}) must be before end (${s.end}).`, at);
    if (i === 0 && Math.abs(s.start) > frame / 2) add('error', 'T02', `The first scene starts at ${s.start} s, not 0.`, at);
    if (prev) {
      if (s.start < prev.start) add('error', 'T04', `Scenes are out of order: ${sid} starts before ${prev.id}.`, at);
      const gap = s.start - prev.end;
      if (gap > frame / 2) add('error', 'T03', `Gap of ${gap.toFixed(2)} s after ${prev.id}: the screen would go blank.`, {...at, fix: `Set start to ${prev.end}.`});
      if (gap < -frame / 2) add('error', 'T03', `Overlaps ${prev.id} by ${(-gap).toFixed(2)} s.`, {...at, fix: `Set start to ${prev.end}.`});
      run = prev.layout === s.layout ? run + 1 : 1;
      if (run === 4) add('note', 'P01', `Fourth ${s.layout} scene in a row. Fine if the story needs it; otherwise vary the layout.`, at);
    }
    if (dur > 0 && dur < 1) add('warn', 'T07', `Only ${dur.toFixed(2)} s long. Under a second is hard to read.`, at);
    // a long scene where nothing changes loses the viewer
    const shown = s.layout === 'host' ? s.screen ?? [] : s.layout === 'full' ? s.layers ?? [] : [];
    if (shown.length === 1) {
      const l = shown[0];
      const still = (l.layer === 'image' && l.move === 'none') || (l.layer === 'document' && !l.focus && !l.marks?.length) || l.layer === 'card';
      if ((still && dur > 12) || dur > 20) add('note', 'P03', `${dur.toFixed(0)} s on one ${still ? 'still ' : ''}${l.layer}. Add a second layer, a focus, marks or a move so something changes every 6 to 10 s.`, at);
    }
    if (s.layout === 'kinetic' && dur > 8) add('note', 'P03', `${dur.toFixed(0)} s of typed text. Split it, or cut to a picture.`, at);
    const inScene = (t: number | undefined, where: string) => {
      if (t !== undefined && (t < 0 || t > dur + frame)) add('error', 'T06', `${where} at ${t} s is outside the scene (0 to ${dur.toFixed(2)} s). Times inside a scene count from its start.`, {...at, where});
    };

    // narration / words
    if (words.length && s.layout === 'kinetic') {
      const said = spoken(s.start, s.end);
      const missing = s.text.split(/\s+/).map((w) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')).filter((w) => w && !said.includes(w));
      if (missing.length > s.text.split(/\s+/).length / 3) add('warn', 'F06', `The typed words don't match what the voice says here (missing: ${missing.slice(0, 5).join(', ')}).`, at);
    }

    // facts on screen
    for (const {text, where} of onScreenText(s)) {
      if (/\[verify\]/i.test(text)) add('error', 'F01', `"${text}" still says [VERIFY]. Check the fact before it goes on screen.`, {...at, where});
      if (!demo && /\b(lorem|placeholder|todo|tbd|sample|demo)\b/i.test(text)) add('error', 'F05', `"${text}" looks like placeholder text.`, {...at, where});
      if (words.length) {
        // Whisper writes "160,000" as two words, "160" and ",000": join the digit groups again
        const said = spoken(s.start - 3, s.end + 3).replace(/(\d) (?=\d{3}\b)/g, '$1');
        // and "35.2" as "35" and ".2": also look in a copy with every gap between digits closed
        const tight = said.replace(/(\d) (?=\d)/g, '$1');
        for (const n of text.match(/\b\d[\d,.]*\b/g) ?? []) {
          const plain = n.replace(/[,.]/g, '');
          if (plain.length >= 2 && !said.includes(plain) && !tight.includes(plain) && where !== 'year') add('warn', 'F02', `${n} is on screen (${where}) but the narration nearby doesn't say it. Check it matches the script and the source.`, {...at, where});
        }
      }
      const wordsOn = text.split(/\s+/).length;
      if (where === 'caption' && wordsOn > 7) add('warn', 'X01', `Caption has ${wordsOn} words; keep it to about six.`, {...at, where});
    }
    // board headings (stats, list, timeline, versus, chart, counter): the engine shrinks or wraps a long one to fit
    // (fitHeading), but a heading that long reads small on a phone. About 40 characters is the clean limit.
    const boardLayers = s.layout === 'host' ? s.screen : s.layout === 'full' ? s.layers : [];
    boardLayers.forEach((l, i) => {
      // trend and estimates lines: a min/max in the plan must contain every point (the engine widens it, but say so)
      if (l.layer === 'trend' || l.layer === 'spread') {
        const vs = (l.points as {value: number}[]).map((p) => p.value);
        if ((l.min !== undefined && Math.min(...vs) < l.min) || (l.max !== undefined && Math.max(...vs) > l.max)) {
          add('warn', 'X05', `The ${l.layer} board's min/max (${l.min ?? 'auto'} to ${l.max ?? 'auto'}) cuts off a point (${Math.min(...vs)} to ${Math.max(...vs)}). The engine widens the axis, but drop min/max or set them to contain the data.`, {...at, where: `layer ${i + 1}`});
        }
      }
      const t = ('title' in l && typeof l.title === 'string' ? l.title : '').trim();
      if (l.layer === 'stats' && !t && l.items?.length) {
        const visibleFor = Math.min(dur, boardLayers[i + 1]?.at ?? dur) - (l.at ?? 0);
        const firstFigure = Math.min(...l.items.slice(0, 4).map((_, item) => l.times?.[item] ?? (l.step ?? 0.45) * item));
        const wait = Math.min(visibleFor, firstFigure);
        if (wait >= 3) add('warn', 'P10', `This statistics panel has no heading or figures for ${wait.toFixed(1)} s. Give the viewer context while the figures wait for their spoken cues.`, {...at, where: `layer ${i + 1}`});
      }
      if (!t) return;
      const where = `layer ${i + 1} heading`;
      if (t.length > 80) add('error', 'X04', `The board heading "${t}" is ${t.length} characters; even two lines would be cut. Keep it under 40.`, {...at, where});
      else if (t.length > 40) add('warn', 'X04', `The board heading "${t}" is ${t.length} characters. It will shrink or wrap to fit; shorten it to about 40 so it reads big on a phone.`, {...at, where});
    });
    // the hook: in the first 90 seconds no scene runs longer than about 6 s (owner, 29 Oct 2026; first logged 25 Oct, Napoleon)
    if (s.start < 90 && dur > 6.5) add(dur > 10 ? 'error' : 'warn', 'P04', `${dur.toFixed(1)} s on one scene in the first 90 seconds. Cut it into beats of about 3 to 6 s (use a word anchor, or a second picture).`, at);
    // a run of one-number boards reads like a class: viewers have to remember each figure (owner, 29 Oct 2026, Video 05
    // shots 182 to 188). From the third counter or stats row in a row, ask for a picture-the-number panel instead.
    const ONE_NUMBER = ['host-money-counter', 'host-stats-row', 'full-stats-row'];
    if (ONE_NUMBER.includes(s.template ?? '')) {
      let k = i;
      while (k > 0 && ONE_NUMBER.includes(ep.scenes[k - 1].template ?? '')) k--;
      if (i - k === 2) add('warn', 'P05', 'Third number board in a row. Show the figures as one picture instead: a receipt for a worked sum, cash stacks for amounts, a people grid for a share of people, a paycheck for a share of income, years-of-pay for a ratio, a balance for two counts, an estimates line for a range (library/templates, CATALOG.md).', at);
    }
    // plain type on the plain page was 30 to 39% of Videos 05 and 06, and it reads as a slideshow
    const plainWords = (x: (typeof ep.scenes)[number] | undefined) => x?.layout === 'kinetic' && (x.style ?? 'paper') === 'paper' && !x.emphasis?.length;
    if (plainWords(s) && plainWords(ep.scenes[i - 1]) && plainWords(ep.scenes[i - 2]) && !plainWords(ep.scenes[i - 3])) add('note', 'P06', 'Third plain typed scene in a row. Give them a kinetic style and emphasis words (marker, over, strips, chalk, notebook, slam), or run agents/builder/director.py.', at);
    if (s.year) {
      const y = parseInt(s.year, 10);
      if (Number.isFinite(y) && lastYear !== null && y < lastYear) add('note', 'F04', `Year goes back from ${lastYear} to ${y}. Fine for a flashback; otherwise check the order.`, at);
      if (Number.isFinite(y)) lastYear = y;
    }
    const cap = typeof s.caption === 'object' ? s.caption : undefined;
    inScene(cap?.at, 'caption');

    // characters
    const character = (c: CharacterInScene | Partial<CharacterInScene>, where: string, partial = false) => {
      fields(c, partial ? [...FIELDS.character, ...FIELDS.hostExtra] : FIELDS.character, where, sid);
      if (c.look !== undefined || !partial) oneOf(c.look, Object.keys(LOOKS), 'look', 'L01', sid, where);
      oneOf(c.pose, Object.keys(POSES), 'pose', 'L01', sid, where);
      for (const p of Object.values(c.hold ?? {})) if (p) oneOf(p, PROP_NAMES, 'prop', 'L01', sid, where);
      if (!partial && typeof c.x === 'number' && (c.x < -250 || c.x > 2170)) add('warn', 'C01', `Starts off screen at x=${c.x}.`, {...at, where});
      if (Array.isArray(c.talk)) for (const [a, b] of c.talk) {
        inScene(a, `${where} talk`);
        inScene(b, `${where} talk`);
      }
      const keys = (c.keys ?? []) as Key[];
      let shockedAt: number | null = null;
      keys.forEach((k, j) => {
        const kw = `${where} key ${j + 1}`;
        fields(k, FIELDS.key, kw, sid);
        inScene(k.at, kw);
        oneOf(k.pose, Object.keys(POSES), 'pose', 'L01', sid, kw);
        oneOf(k.gesture, ENUMS.gesture, 'gesture', 'L01', sid, kw);
        oneOf(k.mouth, ENUMS.mouth, 'mouth', 'L01', sid, kw);
        oneOf(k.eyes, ENUMS.eyes, 'eyes', 'L01', sid, kw);
        oneOf(k.brows, ENUMS.brows, 'brows', 'L01', sid, kw);
        for (const p of Object.values(k.hold ?? {})) if (p) oneOf(p, PROP_NAMES, 'prop', 'L01', sid, kw);
        if (k.gesture && k.gesture !== 'none' && k.gesture !== 'tilt' && (k.dur === undefined || k.dur > 2.5)) add('warn', 'C04', `Gesture "${k.gesture}" ${k.dur === undefined ? 'has no dur, so it never stops' : `lasts ${k.dur} s`}. Keep gestures short (owner: calm, no constant shaking).`, {...at, where: kw});
        if (k.pose && ['shrug', 'handsBehind', 'think'].includes(k.pose) && (c.look ?? hostLook) === hostLook) add('warn', 'C08', `Pose "${k.pose}" on the host swings her back arm behind her. Use open, weigh, explain or gesture.`, {...at, where: kw});
        if ((k.gesture === 'tremble' || k.gesture === 'bounce') && (c.look ?? hostLook) === hostLook) add('warn', 'C05', `${k.gesture} on the host. Save it for side characters.`, {...at, where: kw});
        if (k.pose === 'shocked') shockedAt = k.at;
        else if (k.pose && shockedAt !== null) {
          if (k.at - shockedAt > 2.5) add('warn', 'C06', `Shocked for ${(k.at - shockedAt).toFixed(1)} s. Hold big reactions under about 2 s, then settle.`, {...at, where: kw});
          shockedAt = null;
        }
        if (j > 0 && k.at < keys[j - 1].at) add('error', 'T04', `Keys are out of time order (${keys[j - 1].at} then ${k.at}).`, {...at, where: kw});
        if (k.x !== undefined && (k.x < -300 || k.x > 2220)) add('note', 'C01', `Walks off screen to x=${k.x}.`, {...at, where: kw});
      });
    };

    const layers = (list: Layer[], where: string) => {
      if (!list.length) add('error', 'S03', `${where} is empty.`, at);
      list.forEach((l, j) => {
        const lw = `${where} ${j + 1} (${l.layer})`;
        oneOf(l.layer, ENUMS.layer, 'layer', 'S03', sid, lw);
        const own = FIELDS[l.layer as keyof typeof FIELDS] ?? [];
        fields(l, [...FIELDS.layerBase, ...own], lw, sid);
        oneOf(l.enter, ENUMS.layerEnter, 'enter', 'L01', sid, lw);
        inScene(l.at, lw);
        if (j > 0 && (l.at ?? 0) <= (list[j - 1].at ?? 0)) add('error', 'T04', `${lw} starts at ${l.at ?? 0} s, not after the layer before it, so it never shows.`, {...at, where: lw, fix: 'Give each later layer a bigger "at".'});
        if (l.layer === 'image' || l.layer === 'document') file(l.file, 'image', sid, lw);
        if (l.layer === 'video') file(l.file, 'video', sid, lw);
        if (l.layer === 'pile') for (const ph of l.photos) file(ph.file, 'image', sid, lw);
        if (l.layer === 'board') for (const it of l.items) if (it.file) file(it.file, 'image', sid, lw);
        if (l.layer === 'image') {
          if (typeof l.move === 'string') oneOf(l.move, ENUMS.move, 'move', 'L01', sid, lw);
          const e = byFile.get(l.file);
          if (e?.kind === 'ai-illustration') add('warn', 'A04', `${l.file} is an AI illustration. Fine as an illustration; never present it as a real photo or painting.`, {...at, where: lw});
        }
        if (l.layer === 'document') {
          const e = byFile.get(l.file);
          if (e?.kind === 'ai-illustration' || e?.license === 'ai-generated') add('error', 'A04', `${l.file} is AI-generated. A document layer must show a real scan.`, {...at, where: lw});
          for (const m of l.marks ?? []) {
            fields(m, FIELDS.mark, `${lw} mark`, sid);
            oneOf(m.type, ENUMS.mark, 'mark', 'L01', sid, lw);
            hue(m.color, sid, lw);
            if (m.box?.some((v) => v < 0 || v > 1)) add('error', 'S08', 'Mark box values are fractions of the page (0 to 1).', {...at, where: lw});
          }
          if (l.focus?.box?.some((v) => v < 0 || v > 1)) add('error', 'S08', 'Focus box values are fractions of the page (0 to 1).', {...at, where: lw});
        }
        if (l.layer === 'map') {
          if (l.terrain !== undefined) {
            const terrain = l.terrain;
            const bounds = terrain?.bounds;
            if (!terrain || typeof terrain.file !== 'string' || !terrain.file.trim()) {
              add('error', 'A01', 'Map terrain needs a local image file.', {...at, where: lw});
            } else {
              file(terrain.file, 'image', sid, lw);
              const entry = byFile.get(terrain.file);
              if (entry?.kind === 'ai-illustration' || entry?.license === 'ai-generated') {
                add('error', 'A04', 'Map terrain must use registered geographic imagery.', {...at, where: lw});
              }
            }
            if (!Array.isArray(bounds) || bounds.length !== 4 || !bounds.every(Number.isFinite)
              || bounds[0] < -180 || bounds[2] > 180 || bounds[1] < -90 || bounds[3] > 90
              || bounds[0] >= bounds[2] || bounds[1] >= bounds[3]) {
              add('error', 'S08', 'Terrain bounds must be [west, south, east, north] in increasing EPSG:4326 degrees.', {...at, where: lw});
            }
            if (terrain?.modernBorders) add('note', 'F07', 'Terrain uses the modern Natural Earth boundary overlay.', {...at, where: lw});
          }
          for (const region of l.regions ?? []) {
            if (region.until !== undefined && (!Number.isFinite(region.until) || region.until <= (region.at ?? 0))) {
              add('error', 'S08', 'Map region until must be a finite time after its start.', {...at, where: lw});
            }
          }
          const place = (p: string | [number, number] | undefined, w: string) => {
            if (p === undefined) return;
            try {
              placeOf(p, ep.places);
            } catch (e) {
              add('error', 'L02', (e as Error).message, {...at, where: `${lw} ${w}`});
            }
          };
          place(l.view?.from?.center, 'view.from');
          place(l.view?.to?.center, 'view.to');
          for (const p of l.pins ?? []) {
            fields(p, FIELDS.pin, `${lw} pin`, sid);
            place(p.place, 'pin');
            hue(p.color, sid, `${lw} pin`);
            inScene(p.at, `${lw} pin`);
          }
          for (const r of l.routes ?? []) {
            fields(r, FIELDS.route, `${lw} route`, sid);
            [r.from, r.to, ...(r.via ?? [])].forEach((p) => place(p, 'route'));
            hue(r.color, sid, `${lw} route`);
            inScene(r.at, `${lw} route`);
          }
          for (const lab of l.labels ?? []) place(lab.place, 'label');
          for (const h of l.highlight ?? []) {
            hue(h.color, sid, `${lw} highlight`);
            for (const c of h.countries) {
              try {
                countryOf(c);
              } catch (e) {
                add('error', 'L02', (e as Error).message, {...at, where: lw});
              }
            }
          }
          if ((l.highlight?.length || l.labels?.length) && !demo) add('note', 'F07', 'The map uses modern borders. If the story is about an older empire or kingdom, say so or use a historical map image instead.', {...at, where: lw});
          if (l.view && (l.view.from.width < 2 || l.view.from.width > 400)) add('warn', 'S08', `Map view width ${l.view.from.width} degrees is outside 2 to 400.`, {...at, where: lw});
          // everything pinned or routed should be inside where the camera ends up
          const last = l.view?.to ?? l.view?.from;
          if (last) {
            let c: [number, number] | null = null;
            try {
              c = placeOf(last.center, ep.places);
            } catch {
              // reported above as L02
            }
            const outside = (p: string | [number, number]) => {
              if (!c) return false;
              let q: [number, number];
              try {
                q = placeOf(p, ep.places);
              } catch {
                return false;
              }
              const halfLon = (last.width / 2) * 0.95;
              const halfLat = ((last.width * 9) / 32) * Math.cos((Math.max(-60, Math.min(60, c[1])) * Math.PI) / 180) * 0.95;
              const dLon = ((q[0] - c[0] + 540) % 360) - 180;
              return Math.abs(dLon) > halfLon || Math.abs(q[1] - c[1]) > halfLat;
            };
            const name = (p: string | [number, number]) => (typeof p === 'string' ? p : `[${p.join(', ')}]`);
            for (const p of l.pins ?? []) if (outside(p.place)) add('warn', 'S10', `Pin ${name(p.place)} is outside the map view, so it won't be seen.`, {...at, where: lw, fix: 'Widen the view or move its center.'});
            for (const r of l.routes ?? []) {
              for (const p of [r.from, r.to, ...(r.via ?? [])]) if (outside(p)) add('warn', 'S10', `Route point ${name(p)} is outside the map view.`, {...at, where: lw, fix: 'Widen the view or move its center.'});
            }
          }
        }
        if (l.layer === 'chart') {
          oneOf(l.chart, ENUMS.chart, 'chart', 'L01', sid, lw);
          if (!l.source) add(demo ? 'warn' : 'error', 'F03', 'A chart without a source. Every number on screen needs one.', {...at, where: lw, fix: 'Add "source": "Book or dataset, page/table".'});
          if (l.chart !== 'counter' && !l.data?.length) add('error', 'S03', 'Bars and line charts need data.', {...at, where: lw});
          if (l.chart === 'counter' && l.to === undefined) add('error', 'S03', 'A counter needs "to".', {...at, where: lw});
          if ((l.data?.length ?? 0) > 8) add('warn', 'X02', `${l.data!.length} values is a lot to read on a phone; 6 or fewer is better.`, {...at, where: lw});
        }
      });
    };

    if (s.layout === 'stage') {
      if (!s.characters?.length && !s.objects?.length && !s.cutouts?.length) add('warn', 'S03', 'A stage scene with nothing on it.', at);
      if(s.originalStage) {
        fields(s.originalStage,['cast','setting'],`scene ${sid} originalStage`,sid);
        try {assertOriginalStage(s);} catch(error) {add('error','S04',String((error as Error).message),at);}
      }
      s.characters?.forEach((c, j) => character(c, `character ${j + 1} (${c.look})`));
      const talkers = (s.characters ?? []).filter((c) => c.talk);
      if (talkers.length > 1) {
        const r = (c: CharacterInScene) => (c.talk === true ? [[0, dur]] : (c.talk as [number, number][]));
        const a = r(talkers[0]);
        const b = r(talkers[1]);
        if (a.some(([x0, x1]) => b.some(([y0, y1]) => x0 < y1 && y0 < x1))) add('warn', 'C03', 'Two characters talk at the same time; only one voice is heard.', at);
      }
      for (const o of s.objects ?? []) {
        fields(o, FIELDS.object, 'object', sid);
        oneOf(o.kind, OBJECT_NAMES, 'object', 'L01', sid);
        inScene(o.at, `object ${o.kind}`);
        let end = o.at ?? 0;
        for (const move of o.moves ?? []) {
          fields(move, FIELDS.objectMove, 'object move', sid);
          if (![move.at, move.dur, move.x, move.y].every(Number.isFinite)
            || move.dur < 0 || move.at < end-1e-8 || move.at+move.dur > dur+1e-8) {
            add('error', 'S04', `Object ${o.kind} needs finite, ordered moves within its visible time.`, at);
          }
          end = move.at+move.dur;
        }
      }
      for (const k of s.camera?.keys ?? []) {
        fields(k, FIELDS.cameraKey, 'camera key', sid);
        inScene(k.at, 'camera key');
        if (k.zoom < 1) add('error', 'C07', `Camera zoom ${k.zoom} is below 1 and would show the edge of the set.`, at);
        if (k.zoom > 3) add('warn', 'C07', `Camera zoom ${k.zoom} is very close; above 3 the drawing gets thin.`, at);
        if (k.follow !== undefined && !s.characters?.[k.follow]) add('error', 'C07', `Camera follows character ${k.follow}, which doesn't exist (they count from 0).`, at);
      }
      if (s.background?.preset) oneOf(s.background.preset, ENUMS.preset, 'background preset', 'L01', sid);
      if (s.background?.image) file(s.background.image, 'image', sid, 'background');
    }
    if (ep.hostArt==='original' && (s.layout==='host' || (s.layout==='full' || s.layout==='kinetic') && s.host)) {
      try {assertOriginalHost(s.host ?? {});} catch (e) {add('error','C08',(e as Error).message,at);}
    }
    if (s.layout === 'host') {
      hostTime += Math.max(0, dur);
      if (s.background?.image) file(s.background.image, 'image', sid, 'background');
      if (s.host) character(s.host, 'host', true);
      if (s.host?.look && s.host.look !== hostLook) add('note', 'C02', `The host is "${s.host.look}", not the channel's host "${hostLook}".`, at);
      layers(s.screen ?? [], 'screen layer');
    }
    if (s.layout === 'full') {
      if (s.background?.image) file(s.background.image, 'image', sid, 'background');
      layers(s.layers ?? [], 'layer');
      if (s.host) {
        character(s.host, 'corner host', true);
        hostTime += Math.max(0, (s.host.until ?? dur) - (s.host.at ?? 0));
        inScene(s.host.at, 'corner host');
        inScene(s.host.until, 'corner host');
      }
    }
    if (s.layout === 'kinetic') {
      if (s.style) oneOf(s.style, ENUMS.kineticStyle, 'kinetic style', 'L01', sid);
      if (s.background?.image) file(s.background.image, 'image', sid, 'background');
      if (s.host) {
        character(s.host, 'corner host', true);
        hostTime += Math.max(0, (s.host.until ?? dur) - (s.host.at ?? 0));
      }
      const n = s.text?.split(/\s+/).length ?? 0;
      if (n > 18) add('warn', 'X03', `${n} words typed on screen; keep kinetic text to about 15.`, at);
      if ((s.size ?? 110) < 60) add('warn', 'X01', 'Kinetic text under 60 px is hard to read on a phone.', at);
      hue(s.color, sid, 'color');
    }
    for (const t of 'texts' in s ? s.texts ?? [] : []) {
      fields(t, FIELDS.text, 'text', sid);
      inScene(t.at, 'text');
      if ((t.size ?? 64) < 40) add('warn', 'X01', `Text "${t.text}" is ${t.size} px; under 40 px is unreadable on a phone.`, at);
      const w = (t.size ?? 64) * 0.48 * Math.max(...t.text.split('\n').map((l) => l.length));
      const left = (t.align ?? 'center') === 'center' ? t.x - w / 2 : t.align === 'right' ? t.x - w : t.x;
      if (left < 30 || left + w > 1890) add('warn', 'X02', `Text "${t.text}" probably runs off the side of the frame.`, at);
      hue(t.color, sid, 'text');
    }
    for (const c of s.cutouts ?? []) {
      fields(c, FIELDS.cutout, 'cutout', sid);
      file(c.file, 'image', sid, 'cutout');
      inScene(c.at, 'cutout');
      inScene(c.until, 'cutout');
      if (!c.file.toLowerCase().endsWith('.png')) add('warn', 'A05', `Cutout ${c.file} is not a PNG, so it has no transparent background.`, at);
    }
    for (const x of s.sfx ?? []) {
      file(x.file, 'audio', sid, 'sfx');
      inScene(x.at, 'sfx');
    }
    prev = s;
  });

  // ---- whole video ----
  const end = ep.scenes[ep.scenes.length - 1].end;
  // B01: every host or stage shot has its own background (owner, 29 Oct 2026; broken again in Video 12 on 6 Nov because
  // nothing checked it). The paper print takes its own portrait as background, so it is left out.
  {
    const lastSeen = new Map<string, number>();
    let k = 0;
    let prev = '';
    for (const s of ep.scenes) {
      if ((s.layout !== 'host' && s.layout !== 'stage') || s.template === 'stage-paper-print') continue;
      const img = (s as {background?: {image?: string}}).background?.image;
      if (!img) continue;
      if (img === prev) add('error', 'B01', `Same background as the shot before: ${img}. Every host or stage shot gets its own background (MISTAKES.md, 29 Oct 2026).`, {scene: s.id, fix: 'Pick the background per shot in the plan (pick_bg / BG_PALETTE), never once per chapter.'});
      else if (lastSeen.has(img) && k - lastSeen.get(img)! < 40) add('warn', 'B01', `Background ${img} was used ${k - lastSeen.get(img)!} host shots ago. Use a picture not used as a background in the last 40.`, {scene: s.id});
      lastSeen.set(img, k);
      prev = img;
      k++;
    }
  }
  // B02: the same picture, document or clip shown again anywhere else in the whole video as the main shot (not a
  // blurred host/stage background, already covered by B01) reads as a mistake, not a deliberate callback (owner,
  // 9 Nov 2026: "some of the images are repeated multiple times in the video").
  {
    const seenMain = new Map<string, string>(); // file -> the scene it was first shown in
    for (const s of ep.scenes) {
      const list: Layer[] = s.layout === 'full' ? s.layers : s.layout === 'host' ? s.screen : [];
      for (const l of list) {
        if (l.layer !== 'image' && l.layer !== 'document' && l.layer !== 'video') continue;
        const f = l.file;
        const first = seenMain.get(f);
        if (first) add('warn', 'B02', `${f} is shown again as the picture, first in ${first}. Find another picture or a different crop; a repeat is fine only as a deliberate callback the owner asked for.`, {scene: s.id});
        else seenMain.set(f, s.id);
      }
    }
  }
  // J01: two scenes that look alike joined by a loud transition read as a glitch (owner, 7 Nov 2026): cut or dissolve only.
  {
    const fam = (s: (typeof ep.scenes)[number]) => (s.template === 'full-broll-image' || s.template === 'full-clip' ? 'pic' : s.template);
    const loud = new Set(['wipe', 'whip', 'zoom', 'flash', 'push', 'slam', 'film', 'tear', 'pixel', 'glitch', 'paint', 'bucket', 'shutter', 'scribble', 'doors']);
    ep.scenes.forEach((s, i) => {
      const t = (s as {transition?: string}).transition;
      if (i && fam(ep.scenes[i - 1]) === fam(s) && t && loud.has(t) && s.template !== 'full-chapter-card') {
        add('warn', 'J01', `"${t}" joins two scenes that look alike (${fam(s)}). Use a cut or a dissolve between look-alikes.`, {scene: s.id});
      }
    });
  }
  if (narrationEnd !== null) {
    if (end < narrationEnd - 0.05) add('error', 'T05', `The video ends at ${end} s but the narration runs to ${narrationEnd.toFixed(2)} s.`, {fix: 'Extend the last scene.'});
    if (end > narrationEnd + 2) add('warn', 'T05', `The video runs ${(end - narrationEnd).toFixed(1)} s past the narration.`);
  }
  if (!demo && end > 60) {
    const fades = ep.scenes.filter((s, i) => i && (s.transition ?? 'fade') === 'fade').length;
    if (ep.scenes.length > 40 && fades / ep.scenes.length > 0.5) add('note', 'P07', `${Math.round((fades / ep.scenes.length) * 100)}% of the scenes come in on the same fade. Vary them with tr= in the plan, or run agents/builder/director.py.`, {scene: ep.scenes[0].id});
    // the owner's standard from Video 06 on is the motion lab: story panels through the whole video, with sound under them
    const STORY = new Set(['flipmap', 'seats', 'called', 'post', 'bubble', 'ticker', 'domino', 'gauge', 'iceberg', 'race', 'stairs', 'jenga', 'nest', 'donut', 'funnel', 'loop', 'burn', 'flip', 'alerts', 'press', 'tug', 'scorecard', 'pile', 'board', 'chapter',
      'receipt', 'cash', 'people', 'paycheck', 'units', 'scale', 'spread', 'flow', 'trend', 'flap', 'myth', 'build', 'calendar', 'title', 'road']);
    if (ep.scenes.length > 40) {
      const storyAt = ep.scenes.filter((s) => s.layout === 'stage' || (s.layout === 'host' ? s.screen ?? [] : s.layout === 'full' ? s.layers ?? [] : []).some((l) => STORY.has(l.layer) || (l.layer === 'chart' && l.chart !== 'counter'))).map((s) => s.start);
      const marks = [0, ...storyAt, end];
      const gaps = marks.slice(1).map((t, i) => [t - marks[i], marks[i]] as [number, number]);
      const long = gaps.filter(([g]) => g > 60);
      if (long.length) {
        const [g, at] = long.reduce((a, b) => (b[0] > a[0] ? b : a));
        add('note', 'P08', `${storyAt.length} story panels, one every ${Math.round(end / Math.max(1, storyAt.length))} s. ${long.length} stretches run over 60 s without one; the longest is ${Math.round(g)} s from ${Math.floor(at / 60)}:${String(Math.floor(at % 60)).padStart(2, '0')}. Aim for one every 30 to 45 s (RULES.md, "Editing style").`, {scene: ep.scenes[0].id});
      }
      if (!ep.scenes.some((s) => (s.sfx?.length ?? 0) > 0)) add('note', 'P09', 'No sound effects. Run the sound pass: python agents/sound/sound.py <project> place, or v.write(direct=True, sfx=True).', {scene: ep.scenes[0].id});
    }
    const closeTalk = ep.scenes.filter(s => s.template === 'host-close-talk');
    let lastCloseWarning = -Infinity;
    closeTalk.forEach((scene, index) => {
      const first = closeTalk[index - 2];
      if (!first || scene.start - first.start > 45 || scene.start - lastCloseWarning < 45) return;
      lastCloseWarning = scene.start;
      add('warn', 'P11', 'Three close host shots start within 45 seconds. Give one beat its own visual: use the relevant archive, map, action or explanatory graphic.', {scene: scene.id});
    });
    const closeSeconds = closeTalk.reduce((sum, scene) => sum + scene.end - scene.start, 0);
    if (closeSeconds / end > .15) add('note', 'P11', `Close host talk occupies ${Math.round(closeSeconds / end * 100)}% of the runtime across ${closeTalk.length} shots. Review the longest stretches for visual alternatives.`);
    const share = hostTime / end;
    if (share < 0.1) add('note', 'P02', `The host is on screen ${Math.round(share * 100)}% of the time. The owner wants both B-roll and host.`);
    if (share > 0.7) add('note', 'P02', `The host is on screen ${Math.round(share * 100)}% of the time. Consider more B-roll.`);
  }
  for (const a of index) {
    if (!used.has(a.file) && !a.file.startsWith('assets/originals/')) add('note', 'A06', `${a.file} is logged but not used in any scene.`);
    if (!existsSync(join(dir, a.file))) add('warn', 'A06', `${a.file} is in assets/index.json but the file is missing.`);
  }
  const req = join(dir, 'assets', 'requests.json');
  if (existsSync(req)) {
    // the format is in review/shared/types.ts (AssetRequest)
    const open = (readJson<{requests: {id: string; need: string; scene?: string; status?: string}[]}>(req).requests ?? []).filter((r) => (r.status ?? 'open') === 'open');
    for (const r of open) add('warn', 'A07', `Waiting on the owner for an asset: ${r.need} (${r.id}).`, {scene: r.scene, fix: 'The owner uploads it on the review page (Assets tab), or the downloader agent finds it.'});
  }
  return issues;
};
