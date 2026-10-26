// The export, cut into chunks of whole scenes that are rendered once and kept.
//
// A chunk is a run of scenes (about 40 seconds, started afresh at every chapter card). Its file in out/<name>/cache/ is
// named after a hash of everything the chunk's pixels depend on: the engine and library code, the video-wide settings,
// the scenes in the chunk and the one before it (the incoming scene fades or pushes in over the outgoing scene's last
// frame), their words, the loudness that moves the mouths, and every project file the scenes name. Change one scene and
// only the chunk it sits in is rendered again; the rest are joined as they are. Same renderer and the same settings as
// a plain export, so a joined file is frame for frame the same video.
//
// Rendering uses Remotion's API with one bundle for the whole export; the command line bundles again for every call.
import {createHash} from 'node:crypto';
import {existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync} from 'node:fs';
import {join, relative} from 'node:path';
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import type {EpisodeProps} from '../engine/src/schema';
import {projectDir, ROOT} from './project';

// Raise this whenever the render settings below change, so old chunks are not reused.
const RENDER_VERSION = 'chunks-v1:png:crf15:medium:yuv420p:h264:angle';
const MAX_CHUNK_SECONDS = 40;

export type Chunk = {index: number; from: number; to: number; first: number; last: number; key: string; file: string};

const sha = (...parts: (string | Buffer)[]) => {
  const h = createHash('sha1');
  for (const p of parts) h.update(p).update('\0');
  return h.digest('hex');
};

const walk = (dir: string, out: string[] = []): string[] => {
  for (const e of readdirSync(dir, {withFileTypes: true})) {
    if (e.name === 'node_modules') continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
};

// Everything that decides how a frame is drawn, apart from the video itself.
export const engineFingerprint = (): string => {
  const files = [...walk(join(ROOT, 'engine')), ...walk(join(ROOT, 'library')), join(ROOT, 'remotion.config.ts'), join(ROOT, 'package.json')].filter(existsSync).sort();
  const h = createHash('sha1').update(RENDER_VERSION);
  for (const f of files) h.update(relative(ROOT, f)).update('\0').update(readFileSync(f)).update('\0');
  return h.digest('hex');
};

// Project files named anywhere in a scene (pictures, clips, cutouts): path, size and time of last change.
const filesNamed = (value: unknown, dir: string, out: Set<string>) => {
  if (typeof value === 'string') {
    if (value.length < 300 && /[./\\]/.test(value)) {
      const p = join(dir, value);
      try {
        if (statSync(p).isFile()) out.add(`${value}:${statSync(p).size}:${Math.floor(statSync(p).mtimeMs)}`);
      } catch {
        /* not a file */
      }
    }
  } else if (Array.isArray(value)) value.forEach((v) => filesNamed(v, dir, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => filesNamed(v, dir, out));
};

export const planChunks = (name: string, props: EpisodeProps, frameCount: number): Chunk[] => {
  const dir = projectDir(name);
  const fps = props.fps ?? 30;
  const scenes = props.scenes;
  const startOf = (i: number) => (i === 0 ? 0 : Math.round(scenes[i].start * fps));
  // break where a chapter starts, and when a chunk has grown past the limit
  const firsts: number[] = [];
  for (let i = 0; i < scenes.length; i++) {
    if (i === 0) firsts.push(0);
    else {
      const chunkStart = startOf(firsts[firsts.length - 1]);
      const chapter = (scenes[i] as {template?: string}).template === 'full-chapter-card';
      if (chapter || startOf(i) - chunkStart >= MAX_CHUNK_SECONDS * fps) firsts.push(i);
    }
  }
  const audio = typeof props.audio === 'string' ? props.audio : undefined;
  const levelsPath = audio ? join(dir, audio.replace(/\.[^./]+$/, '') + '.levels.json') : undefined;
  const levels: {rate: number; levels: number[]} | null = levelsPath && existsSync(levelsPath) ? JSON.parse(readFileSync(levelsPath, 'utf8')) : null;
  const words = Array.isArray(props.words) ? props.words : [];
  const { scenes: _s, words: _w, review: _r, ...globals } = props as EpisodeProps & {review?: unknown};
  const globalKey = sha(engineFingerprint(), JSON.stringify(globals));

  const chunks: Chunk[] = [];
  firsts.forEach((first, k) => {
    const nextFirst = firsts[k + 1];
    const last = (nextFirst ?? scenes.length) - 1;
    const from = startOf(first);
    const to = nextFirst !== undefined ? startOf(nextFirst) - 1 : frameCount - 1;
    if (from > Math.min(to, frameCount - 1)) return;
    const prev = first > 0 ? scenes[first - 1] : null;
    const mine = scenes.slice(first, last + 1);
    const t0 = (prev ?? mine[0]).start - 0.25;
    const t1 = mine[mine.length - 1].end + 0.25;
    const named = new Set<string>();
    filesNamed([prev, mine], dir, named);
    const lv = levels ? levels.levels.slice(Math.max(0, Math.floor(t0 * levels.rate)), Math.ceil(t1 * levels.rate)) : [];
    const key = sha(
      globalKey,
      String(fps),
      `${from}-${Math.min(to, frameCount - 1)}`,
      JSON.stringify(prev),
      JSON.stringify(mine),
      JSON.stringify(words.filter((w) => w.end > t0 && w.start < t1)),
      JSON.stringify([...named].sort()),
      levels ? `${levels.rate}:${sha(JSON.stringify(lv))}` : 'nolevels',
    ).slice(0, 20);
    chunks.push({index: chunks.length, from, to: Math.min(to, frameCount - 1), first, last, key, file: join('out', name, 'cache', `${key}.mp4`)});
  });
  return chunks;
};

// Renders the chunks that are not on disk yet, `parts` at a time, and returns every chunk's file in order.
export const renderChunks = async (opts: {
  name: string;
  props: EpisodeProps;
  propsFile: string;
  chunks: Chunk[];
  parts: number;
  perTab: number;
  browser?: string;
  onProgress: (done: number) => void;
}): Promise<string[] | null> => {
  const {name, props, chunks, parts, perTab, browser, onProgress} = opts;
  mkdirSync(join(ROOT, 'out', name, 'cache'), {recursive: true});
  const frames = (c: Chunk) => c.to - c.from + 1;
  const have = (c: Chunk) => existsSync(join(ROOT, c.file)) && statSync(join(ROOT, c.file)).size > 1000;
  const todo = chunks.filter((c) => !have(c));
  const cachedFrames = chunks.filter(have).reduce((a, c) => a + frames(c), 0);
  console.log(`${chunks.length} chunks: ${chunks.length - todo.length} already rendered, ${todo.length} to render (${todo.reduce((a, c) => a + frames(c), 0)} frames).`);
  const progress = new Map<number, number>();
  const report = () => onProgress(cachedFrames + [...progress.values()].reduce((a, b) => a + b, 0));
  report();
  if (!todo.length) return chunks.map((c) => c.file);

  console.log('Bundling the engine once...');
  const serveUrl = await bundle({entryPoint: join(ROOT, 'engine', 'src', 'index.ts'), publicDir: projectDir(name)});
  const composition = await selectComposition({serveUrl, id: 'Episode', inputProps: props as unknown as Record<string, unknown>, browserExecutable: browser ?? null});
  const timer = setInterval(report, 2000);
  let failed = false;
  const queue = [...todo];
  const worker = async () => {
    for (let c = queue.shift(); c && !failed; c = queue.shift()) {
      const tmp = join(ROOT, 'out', name, 'cache', `${c.key}.tmp.mp4`);
      try {
        await renderMedia({
          composition,
          serveUrl,
          codec: 'h264',
          outputLocation: tmp,
          inputProps: props as unknown as Record<string, unknown>,
          frameRange: [c.from, c.to],
          muted: true,
          imageFormat: 'png',
          pixelFormat: 'yuv420p',
          crf: 15,
          x264Preset: 'medium',
          concurrency: perTab,
          chromiumOptions: {gl: 'angle'},
          browserExecutable: browser ?? null,
          // Each render keeps its own cache of decoded clip frames, sized by default from the memory free at the start; with
          // several renders at once that adds up to more than the PC has (the compositor was killed at 0 GB free).
          offthreadVideoCacheSizeInBytes: 512 * 1024 * 1024,
          logLevel: 'error',
          onProgress: (p) => progress.set(c.index, p.renderedFrames),
        });
        renameSync(tmp, join(ROOT, c.file));
        progress.set(c.index, frames(c));
      } catch (e) {
        failed = true;
        rmSync(tmp, {force: true});
        console.error(`[chunk ${c.index + 1}] ${(e as Error).message}`);
      }
    }
  };
  await Promise.all(Array.from({length: Math.min(parts, todo.length)}, worker));
  clearInterval(timer);
  report();
  return failed ? null : chunks.map((c) => c.file);
};
