// Loads a project folder and turns its scenes.json into the props the engine
// renders: word timings read from their file, credits from assets/index.json.
import {createHash} from 'node:crypto';
import {cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync} from 'node:fs';
import {dirname, join, relative, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import type {EpisodeProps} from '../engine/src/schema';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const PROJECTS = join(ROOT, 'projects');

export type AssetEntry = {
  file: string;
  title?: string;
  shows?: string;
  source?: string; // page the file came from
  url?: string; // direct download link
  license?: string;
  credit?: string;
  kind?: string; // image, document, video, map, audio, cutout, upload, ai-illustration
  downloaded?: string;
  by?: string;
};

export const projectDir = (name: string) => {
  if (!name) throw new Error('Give a project name, e.g. npm run review demo_studio');
  const dir = join(PROJECTS, name);
  if (!existsSync(join(dir, 'scenes.json'))) throw new Error(`No project "${name}": ${join(dir, 'scenes.json')} is missing.`);
  return dir;
};

export const readJson = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8')) as T;

export const assetIndex = (dir: string): AssetEntry[] => {
  const p = join(dir, 'assets', 'index.json');
  return existsSync(p) ? readJson<{assets: AssetEntry[]}>(p).assets ?? [] : [];
};

export const loadProps = (name: string): EpisodeProps => {
  const dir = projectDir(name);
  const props = readJson<EpisodeProps>(join(dir, 'scenes.json'));
  if (typeof props.words === 'string') {
    const p = join(dir, props.words);
    props.words = existsSync(p) ? readJson(p) : undefined;
  }
  const index = assetIndex(dir);
  if (index.length) {
    props.assets = Object.fromEntries(index.map((a) => [a.file, {credit: a.credit, license: a.license, kind: a.kind}]));
  }
  return props;
};

// Writes the resolved props where Remotion can read them.
export const writeProps = (name: string, extra: Partial<EpisodeProps> = {}) => {
  const out = join(ROOT, 'out', name);
  mkdirSync(out, {recursive: true});
  const file = join(out, 'props.json');
  writeFileSync(file, JSON.stringify({...loadProps(name), ...extra}));
  // relative to ROOT (the remotion cwd): the Windows shell splits an absolute path with spaces in it
  return relative(ROOT, file);
};

// A short fingerprint of scenes.json, so an approval is tied to the version the owner saw.
export const scenesHash = (dir: string) => {
  try {
    return createHash('sha1').update(readFileSync(join(dir, 'scenes.json'), 'utf8')).digest('hex').slice(0, 12);
  } catch {
    return '';
  }
};

// Has the owner approved the preview of exactly this scenes.json?
export const previewApproved = (dir: string): {ok: boolean; why?: string} => {
  const p = join(dir, 'review', 'status.json');
  const st = existsSync(p) ? readJson<{preview?: {state: string; scenesHash?: string}}>(p).preview : undefined;
  if (st?.state !== 'approved') return {ok: false, why: 'The owner has not approved the preview yet.'};
  if (st.scenesHash !== scenesHash(dir)) return {ok: false, why: 'scenes.json changed after the owner approved the preview.'};
  return {ok: true};
};

// A new project from projects/_template, with its title filled in. The theme
// starts as parchment so the preview works at once; the planner proposes the
// real one in plan.md (sign-off 1). Names starting ep<digit> get 24 fps.
export const newProject = (name: string, title?: string, theme = 'parchment') => {
  if (!name || !/^[a-z0-9][a-z0-9_-]*$/.test(name)) throw new Error('Name the project in lowercase letters, digits, - or _, e.g. ep04_gold_standard');
  const dir = join(PROJECTS, name);
  if (existsSync(dir)) throw new Error(`projects/${name} already exists.`);
  cpSync(join(PROJECTS, '_template'), dir, {recursive: true});
  const fill = (file: string, vars: Record<string, string>) => {
    const p = join(dir, file);
    if (!existsSync(p)) return;
    let text = readFileSync(p, 'utf8');
    for (const [k, v] of Object.entries(vars)) text = text.split(`{{${k}}}`).join(file.endsWith('.json') ? JSON.stringify(v).slice(1, -1) : v);
    writeFileSync(p, text);
  };
  const t = title?.trim() || name;
  // the opening card shows the title until the planner writes the real first scene
  for (const f of ['scenes.json', 'plan.md', 'script.md']) fill(f, {TITLE: t, THEME: theme, FIRST_LINE_OF_THE_SCRIPT: t});
  // Movie 101 episodes (ep04_..., ep05_...) are 24 fps like Ep 01 to 03 (rules/RULES.md section 5)
  if (/^ep\d/.test(name)) {
    const p = join(dir, 'scenes.json');
    writeFileSync(p, readFileSync(p, 'utf8').replace('"fps": 30', '"fps": 24'));
  }
  return dir;
};

// What the projects page shows for each video.
export type ProjectInfo = {
  name: string;
  title: string;
  demo: boolean;
  theme?: string;
  scenes: number;
  duration: number; // seconds
  changed: string; // when anything in it last changed
  status: Partial<Record<'plan' | 'preview' | 'final', string>>; // waiting / approved / changes
  comments: number; // open
  requests: number; // assets still needed
  mp4: boolean; // an exported MP4 exists
  audio: boolean; // the narration is in
  error?: string; // scenes.json can't be read
};

const safe = <T>(f: () => T, fallback: T): T => {
  try {
    return f();
  } catch {
    return fallback;
  }
};

export const listProjects = (): ProjectInfo[] =>
  readdirSync(PROJECTS, {withFileTypes: true})
    .filter((d) => d.isDirectory() && !d.name.startsWith('_') && existsSync(join(PROJECTS, d.name, 'scenes.json')))
    .map((d): ProjectInfo => {
      const dir = join(PROJECTS, d.name);
      const read = <T>(rel: string, fallback: T) => safe(() => readJson<T>(join(dir, rel)), fallback);
      const stamps = ['scenes.json', 'plan.md', 'script.md', 'review/comments.json', 'review/status.json', 'review/chat.json', 'assets/index.json', 'assets/requests.json'].map((f) => safe(() => statSync(join(dir, f)).mtimeMs, 0));
      let props: EpisodeProps | null = null;
      let error: string | undefined;
      try {
        props = readJson<EpisodeProps>(join(dir, 'scenes.json'));
      } catch (e) {
        error = (e as Error).message;
      }
      const scenes = Array.isArray(props?.scenes) ? props!.scenes : [];
      const status = read<Record<string, {state?: string}>>('review/status.json', {});
      return {
        name: d.name,
        title: typeof props?.title === 'string' && !props.title.includes('{{') ? props.title : d.name,
        demo: d.name.startsWith('demo'),
        theme: typeof props?.theme === 'string' ? props.theme : props?.theme ? 'custom' : undefined,
        scenes: scenes.length,
        duration: Math.max(0, ...scenes.map((s) => Number(s.end) || 0)),
        changed: new Date(Math.max(...stamps)).toISOString(),
        status: Object.fromEntries(Object.entries(status).map(([k, v]) => [k, v?.state ?? ''])),
        comments: read<{comments?: {status: string}[]}>('review/comments.json', {}).comments?.filter((c) => c.status === 'open').length ?? 0,
        requests: read<{requests?: {status: string}[]}>('assets/requests.json', {}).requests?.filter((r) => r.status === 'open').length ?? 0,
        mp4: existsSync(join(ROOT, 'out', d.name, `${d.name}.mp4`)),
        audio: typeof props?.audio === 'string' && existsSync(join(dir, props.audio)),
        error,
      };
    })
    .sort((a, b) => Number(a.demo) - Number(b.demo) || b.changed.localeCompare(a.changed));
