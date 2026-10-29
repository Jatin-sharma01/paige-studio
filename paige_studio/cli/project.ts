// Loads a project folder and turns its scenes.json into the props the engine
// renders: word timings read from their file, credits from assets/index.json.
import {createHash} from 'node:crypto';
import {cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync} from 'node:fs';
import {dirname, join, relative, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import type {EpisodeProps} from '../engine/src/schema';
import {applyChannel, channelNames, channelOf, kitDir} from './channel';
import {formatJson} from './format';
import {exportPath} from './release';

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
  const props = applyChannel(readJson<EpisodeProps>(join(dir, 'scenes.json')));
  // A clip that isn't made yet (a globe shot still rendering) shows as a card saying so, instead of a blank
  // white frame in the preview. The render still refuses: the checker reports the missing file (A01).
  const missing = (l: {layer: string; file?: string}) => l.layer === 'video' && !!l.file && !existsSync(join(dir, l.file));
  const stub = (l: {layer: string; file?: string; at?: number}) =>
    missing(l) ? {layer: 'card' as const, text: l.file!.includes('globe_') ? 'Map not rendered yet' : 'Clip not found', sub: l.file!, size: 72, at: l.at} : l;
  for (const s of props.scenes) {
    if (s.layout === 'full') s.layers = s.layers.map(stub) as typeof s.layers;
    if (s.layout === 'host') s.screen = s.screen.map(stub) as typeof s.screen;
  }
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

// A new project from projects/_template, with its title filled in. Every video
// joins a channel (library/channels/, the one marked "default" unless one is
// named, or none with --channel none): it takes the channel's host, theme, fps
// and look, and gets the channel's kit copied into its folder.
export const newProject = (name: string, title?: string, opts: {theme?: string; channel?: string} = {}) => {
  if (!name || !/^[a-z0-9][a-z0-9_-]*$/.test(name)) throw new Error('Name the project in lowercase letters, digits, - or _, e.g. us_vs_latin_america');
  const dir = join(PROJECTS, name);
  if (existsSync(dir)) throw new Error(`projects/${name} already exists.`);
  const channelName = opts.channel === 'none' ? undefined : opts.channel ?? defaultChannel();
  const channel = channelName ? channelOf(channelName) : null;
  cpSync(join(PROJECTS, '_template'), dir, {recursive: true});
  const fill = (file: string, vars: Record<string, string>) => {
    const p = join(dir, file);
    if (!existsSync(p)) return;
    let text = readFileSync(p, 'utf8');
    for (const [k, v] of Object.entries(vars)) text = text.split(`{{${k}}}`).join(file.endsWith('.json') ? JSON.stringify(v).slice(1, -1) : v);
    writeFileSync(p, text);
  };
  const t = title?.trim() || name;
  const theme = opts.theme ?? (typeof channel?.theme === 'string' ? channel.theme : channel ? `${channel.name} channel theme` : 'parchment');
  // the opening card shows the title until the planner writes the real first scene
  for (const f of ['scenes.json', 'plan.md', 'script.md']) fill(f, {TITLE: t, THEME: theme, FIRST_LINE_OF_THE_SCRIPT: t});
  const p = join(dir, 'scenes.json');
  const scenes = readJson<Record<string, unknown>>(p);
  if (channel) {
    // the channel decides fps and theme, so one change to the profile reaches every video
    delete scenes.fps;
    if (!opts.theme) delete scenes.theme;
    writeFileSync(p, formatJson({title: scenes.title, channel: channel.name, ...scenes}) + '\n');
    const plan = join(dir, 'plan.md');
    writeFileSync(plan, readFileSync(plan, 'utf8').replace('| paige | the host |', `| ${channel.host.look} | the host (${channel.name} channel) |`));
    // the kit's files go into the project; kit.json holds their asset log entries
    const kit = kitDir(channel);
    if (kit && existsSync(kit)) {
      cpSync(kit, dir, {recursive: true, filter: (src) => !src.endsWith('kit.json')});
      const entries = existsSync(join(kit, 'kit.json')) ? readJson<{assets?: AssetEntry[]}>(join(kit, 'kit.json')).assets ?? [] : [];
      const idx = join(dir, 'assets', 'index.json');
      const log = readJson<{assets: AssetEntry[]}>(idx);
      writeFileSync(idx, formatJson({...log, assets: [...log.assets, ...entries]}) + '\n');
    }
  }
  return dir;
};

// The channel new videos join when none is named: the profile with "default": true.
export const defaultChannel = (): string | undefined => channelNames().find((n) => channelOf(n).default);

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
        mp4: existsSync(exportPath(d.name)),
        audio: typeof props?.audio === 'string' && existsSync(join(dir, props.audio)),
        error,
      };
    })
    .sort((a, b) => Number(a.demo) - Number(b.demo) || b.changed.localeCompare(a.changed));
