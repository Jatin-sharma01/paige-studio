// Loads a project folder and turns its scenes.json into the props the engine
// renders: word timings read from their file, credits from assets/index.json.
import {createHash} from 'node:crypto';
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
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
  return file;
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
