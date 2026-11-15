// The export, cut into chunks that are rendered once and kept.
//
// A chunk is a run of frames (about 40 seconds of whole scenes, started afresh at every chapter card). Its file in
// out/<name>/cache/ is named after a hash of everything its pixels depend on: the engine and library code, the
// video-wide settings, every scene that is on screen during the chunk (a scene stays on past its end while the next one
// fades in over it), their words, the loudness that moves the mouths, and every project file the scenes name. Change one
// scene and only the chunks it shows in are rendered again; the rest are joined as they are. Same renderer and the same
// settings as a plain export, so a joined file is frame for frame the same video.
//
// With PAIGE_FAST=1, the body of a picture scene (one picture slowly pushing in over its blurred copy, with a caption)
// is made by cli/fastlane.ts instead of by Chrome; see there. Anything it cannot make, or fails on, goes through Remotion.
//
// Rendering uses Remotion's API with one bundle for the whole export; the command line bundles again for every call.
import {createHash} from 'node:crypto';
import {existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync} from 'node:fs';
import {join, relative} from 'node:path';
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import type {EpisodeProps} from '../engine/src/schema';
import {hasChapterBoundary} from '../engine/src/chapters';
import {FAST_VERSION, fastScene, imageSize, renderFastJob, type FastJob, type FastScene} from './fastlane';
import {projectDir, ROOT} from './project';

// Raise this whenever the render settings below change, so old chunks are not reused.
const RENDER_VERSION = 'chunks-v2:png:crf15:medium:yuv420p:h264:angle';
const MAX_CHUNK_SECONDS = 40;
// How long a scene takes to come in over the one before: the longest of TRANSITION and LEADS in engine/src/Episode.tsx.
const TRANSITION = 0.6;
// A picture scene shorter than this (in frames) after its fade-in is not worth the fast lane.
const MIN_FAST_FRAMES = 15;

export type Chunk = {
  index: number;
  from: number;
  to: number;
  key: string;
  file: string;
  kind: 'remotion' | 'fast';
  fast?: {sceneIndex: number; scene: FastScene; size: [number, number]; fromFrame: number};
};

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

type Seg = {kind: 'remotion' | 'fast'; a: number; b: number; scene?: number};

export const planChunks = (name: string, props: EpisodeProps, frameCount: number, opts: {fast?: boolean} = {}): Chunk[] => {
  const dir = projectDir(name);
  const fps = props.fps ?? 30;
  const scenes = props.scenes;
  const n = scenes.length;
  const lead = Math.round(TRANSITION * fps);
  // the same frame arithmetic as the Sequences in engine/src/Episode.tsx
  const from = scenes.map((s) => Math.round(s.start * fps));
  const frames = scenes.map((s, i) => Math.max(1, Math.round(s.end * fps) - from[i]));
  const hold = scenes.map((_, i) => ((i + 1 < n ? scenes[i + 1].transition ?? 'fade' : 'cut') === 'cut' ? 0 : lead));
  const last = frameCount - 1;

  // 1. who draws which frames: Remotion everywhere, except the body of a fast-lane picture scene
  const segs: Seg[] = [];
  const add = (s: Seg) => {
    const prev = segs[segs.length - 1];
    if (s.kind === 'remotion' && prev?.kind === 'remotion' && prev.b + 1 === s.a) prev.b = s.b;
    else segs.push(s);
  };
  const fastInfo = new Map<number, {scene: FastScene; size: [number, number]}>();
  for (let j = 0; j < n; j++) {
    const a = j === 0 ? 0 : from[j];
    const b = j + 1 < n ? from[j + 1] - 1 : last;
    if (a > Math.min(b, last)) continue;
    const end = Math.min(b, last);
    const bodyFrom = from[j] + lead;
    const fast = opts.fast ? fastScene(scenes[j]) : null;
    const size = fast ? imageSize(join(dir, fast.layer.file)) : null;
    // the scene must fill its slot exactly, so no frame is left for the engine's freeze to fill
    const exact = j + 1 < n ? from[j + 1] === from[j] + frames[j] : end === from[j] + frames[j] - 1;
    if (fast && size && exact && end - bodyFrom + 1 >= MIN_FAST_FRAMES) {
      add({kind: 'remotion', a, b: bodyFrom - 1});
      add({kind: 'fast', a: bodyFrom, b: end, scene: j});
      fastInfo.set(j, {scene: fast, size});
    } else add({kind: 'remotion', a, b: end});
  }

  // 2. cut Remotion runs at chapter cards and every MAX_CHUNK_SECONDS, at scene starts
  const chapter = new Set(scenes.flatMap((s, i) => hasChapterBoundary(s) ? [from[i]] : []));
  const starts = [...new Set(from.slice(1))].sort((x, y) => x - y);
  type Range = {kind: 'remotion' | 'fast'; a: number; b: number; scene?: number};
  const ranges: Range[] = [];
  for (const s of segs) {
    if (s.kind === 'fast') {
      ranges.push(s);
      continue;
    }
    let at = s.a;
    for (const bf of starts) {
      if (bf <= at || bf > s.b) continue;
      if (chapter.has(bf) || bf - at >= MAX_CHUNK_SECONDS * fps) {
        ranges.push({kind: 'remotion', a: at, b: bf - 1});
        at = bf;
      }
    }
    ranges.push({kind: 'remotion', a: at, b: s.b});
  }

  // 3. a key for each range
  const audio = typeof props.audio === 'string' ? props.audio : undefined;
  const levelsPath = audio ? join(dir, audio.replace(/\.[^./]+$/, '') + '.levels.json') : undefined;
  const levels: {rate: number; levels: number[]} | null = levelsPath && existsSync(levelsPath) ? JSON.parse(readFileSync(levelsPath, 'utf8')) : null;
  const words = Array.isArray(props.words) ? props.words : [];
  const {scenes: _s, words: _w, review: _r, lane: _l, ...globals} = props as EpisodeProps & {review?: unknown};
  const globalKey = sha(engineFingerprint(), JSON.stringify(globals));

  return ranges.map((r, index) => {
    const onScreen = scenes.map((_, j) => j).filter((j) => from[j] <= r.b && from[j] + frames[j] + hold[j] - 1 >= r.a);
    const mine = onScreen.map((j) => scenes[j]);
    const t0 = mine.length ? Math.min(...mine.map((s) => s.start)) - 0.25 : 0;
    const t1 = mine.length ? Math.max(...mine.map((s) => s.end)) + 0.25 : 0;
    const named = new Set<string>();
    filesNamed(mine, dir, named);
    const lv = levels ? levels.levels.slice(Math.max(0, Math.floor(t0 * levels.rate)), Math.ceil(t1 * levels.rate)) : [];
    const key = sha(
      globalKey,
      r.kind === 'fast' ? FAST_VERSION : 'remotion',
      String(fps),
      `${r.a}-${r.b}`,
      JSON.stringify(mine),
      // the fast lane never shows words or voice; the Remotion lane does
      r.kind === 'fast' ? '' : JSON.stringify(words.filter((w) => w.end > t0 && w.start < t1)),
      JSON.stringify([...named].sort()),
      r.kind === 'fast' ? '' : levels ? `${levels.rate}:${sha(JSON.stringify(lv))}` : 'nolevels',
    ).slice(0, 20);
    const info = r.kind === 'fast' && r.scene !== undefined ? fastInfo.get(r.scene) : undefined;
    return {
      index,
      from: r.a,
      to: r.b,
      key,
      file: join('out', name, 'cache', `${key}.mp4`),
      kind: r.kind,
      fast: info && r.scene !== undefined ? {sceneIndex: r.scene, scene: info.scene, size: info.size, fromFrame: from[r.scene]} : undefined,
    };
  });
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
  const nFast = todo.filter((c) => c.kind === 'fast').length;
  console.log(`${chunks.length} chunks: ${chunks.length - todo.length} already rendered, ${todo.length} to render (${todo.reduce((a, c) => a + frames(c), 0)} frames${nFast ? `, ${nFast} of them in the fast lane` : ''}).`);
  const progress = new Map<number, number>();
  const report = () => onProgress(cachedFrames + [...progress.values()].reduce((a, b) => a + b, 0));
  report();
  if (!todo.length) return chunks.map((c) => c.file);

  console.log('Bundling the engine once...');
  const serveUrl = await bundle({entryPoint: join(ROOT, 'engine', 'src', 'index.ts'), publicDir: projectDir(name)});
  const composition = await selectComposition({serveUrl, id: 'Episode', inputProps: props as unknown as Record<string, unknown>, browserExecutable: browser ?? null});
  const timer = setInterval(report, 2000);
  let failed = false;

  const viaRemotion = async (c: Chunk, tmp: string) => {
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
  };

  const queue = [...todo];
  const worker = async () => {
    for (let c = queue.shift(); c && !failed; c = queue.shift()) {
      const tmp = join(ROOT, 'out', name, 'cache', `${c.key}.tmp.mp4`);
      try {
        if (c.kind === 'fast' && c.fast) {
          const job: FastJob = {
            name,
            props,
            sceneIndex: c.fast.sceneIndex,
            fast: c.fast.scene,
            size: c.fast.size,
            bodyFrom: c.from,
            bodyTo: c.to,
            fromFrame: c.fast.fromFrame,
            lead: Math.round(TRANSITION * (props.fps ?? 30)),
            fps: props.fps ?? 30,
            serveUrl,
            composition,
            browser,
            out: c.file,
          };
          try {
            await renderFastJob(job);
            progress.set(c.index, frames(c));
            continue;
          } catch (e) {
            // the fast lane is new: whatever goes wrong, the same frames are drawn the plain way
            console.warn(`[fast lane] ${(e as Error).message}\n[fast lane] drawing frames ${c.from}-${c.to} with Remotion instead.`);
          }
        }
        await viaRemotion(c, tmp);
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
