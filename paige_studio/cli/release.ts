// Where a finished video lives, and what may be thrown away.
//   KEEP forever:  01_ACTIVE_PRODUCTION/<episode>/final/  (the MP4, thumbnails and their sources, title + description)
//                  plus script, plan, scenes.json, audio, assets/index.json, assets/requests.json, assets/uploads, assets/cutouts
//   TEMPORARY:     out/<name>/ (renders, chunk cache, stills), scratch/, __pycache__, assets/fit, and with --assets the
//                  downloaded pictures, documents, maps and clips (assets/index.json says how to fetch them again)
//   npm run publish <name>             put the export into the episode's final/ folder (hard link, no second copy)
//   npm run clean <name> [--assets] [--apply]   list what would go (default), or delete it with --apply
import {copyFileSync, existsSync, linkSync, lstatSync, mkdirSync, readdirSync, rmSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {projectDir, readJson, ROOT} from './project';

const repo = () => resolve(ROOT, '..');

/** The episode folder a project ships to, from projects/<name>/release.json {"folder": "01_ACTIVE_PRODUCTION/..."} */
export const finalDir = (name: string): string | undefined => {
  const file = join(projectDir(name), 'release.json');
  if (!existsSync(file)) return undefined;
  const {folder} = readJson<{folder?: string}>(file);
  return folder ? join(repo(), folder, 'final') : undefined;
};

export const publishedMp4 = (name: string): string | undefined => {
  const dir = finalDir(name);
  const f = dir && join(dir, `${name}.mp4`);
  return f && existsSync(f) ? f : undefined;
};

export const publish = (name: string): boolean => {
  const src = join(ROOT, 'out', name, `${name}.mp4`);
  const dir = finalDir(name);
  if (!dir) return console.log(`No release.json in projects/${name}, so there is no episode folder to publish to.`), false;
  if (!existsSync(src)) return console.log(`Nothing to publish: ${src} does not exist. Export first.`), false;
  const dst = join(dir, `${name}.mp4`);
  mkdirSync(dir, {recursive: true});
  if (existsSync(dst)) rmSync(dst);
  try {
    linkSync(src, dst); // same disk: no second 2 GB copy
  } catch {
    copyFileSync(src, dst);
  }
  console.log(`Published ${dst}`);
  return true;
};

const sizeOf = (p: string): number => {
  const st = lstatSync(p);
  if (!st.isDirectory()) return st.size;
  return readdirSync(p).reduce((sum, f) => sum + sizeOf(join(p, f)), 0);
};
const mb = (n: number) => `${(n / 1048576).toFixed(n > 1e8 ? 0 : 1)} MB`;

const pycaches = (dir: string): string[] =>
  readdirSync(dir, {withFileTypes: true}).flatMap((e) => {
    if (!e.isDirectory()) return [];
    const p = join(dir, e.name);
    return e.name === '__pycache__' ? [p] : pycaches(p);
  });

export const clean = (name: string, flags: string[]): number => {
  const dir = projectDir(name);
  const apply = flags.includes('--apply');
  const assets = flags.includes('--assets');
  const force = flags.includes('--force');
  const published = publishedMp4(name);
  const out = join(ROOT, 'out', name);
  const hasExport = existsSync(out);

  if ((hasExport || assets) && !published && !force) {
    console.error(`"${name}" has no published video (${finalDir(name) ?? 'no release.json'}). Run npm run publish ${name} first, or add --force.`);
    return 1;
  }

  const targets: string[] = [];
  if (hasExport) targets.push(out);
  for (const p of [join(dir, 'scratch'), join(dir, 'assets', 'fit'), ...pycaches(dir).filter((c) => !c.startsWith(join(dir, 'scratch')))]) if (existsSync(p)) targets.push(p);
  if (assets) for (const sub of ['images', 'documents', 'maps', 'clips']) {
    const p = join(dir, 'assets', sub);
    if (existsSync(p)) targets.push(p);
  }

  let total = 0;
  for (const t of targets) {
    const n = sizeOf(t);
    total += n;
    console.log(`${apply ? 'delete' : 'would delete'}  ${t.slice(ROOT.length + 1).padEnd(60)} ${mb(n)}`);
  }
  if (!targets.length) return console.log('Nothing temporary to clear.'), 0;
  console.log(`${apply ? 'Freed' : 'Total'} ${mb(total)}. Kept: script, plan, scenes.json, audio, assets/index.json + requests.json, uploads, cutouts, ${published ?? 'final/'}`);
  if (!apply) return console.log('Dry run. Add --apply to delete.'), 0;
  // a hard-linked export in final/ survives: removing out/ only drops one of its two names
  for (const t of targets) rmSync(t, {recursive: true, force: true});
  return 0;
};

/** Used by the review page: the export to play, from out/ while it exists, else the published copy. */
export const exportPath = (name: string): string => {
  const tmp = join(ROOT, 'out', name, `${name}.mp4`);
  return existsSync(tmp) ? tmp : publishedMp4(name) ?? tmp;
};
