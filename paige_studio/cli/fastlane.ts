// The fast lane: picture scenes drawn without drawing every frame in Chrome.
//
// A scene like "one picture on a blurred copy of itself, slowly pushing in, with a caption" costs the most time to
// export, because Chrome has to save every frame as a lossless PNG and the pictures are photographs (about 13 frames a
// second against 25 to 45 for the other scenes). Nothing in such a scene moves except the picture, and what is drawn
// stays the same after the first fade-in. So:
//   plate    Chrome draws the background and the blurred fill once (a still)
//   fg       Chrome draws the picture alone, graded, at 4x size, on transparent (a still)
//   overlay  Chrome draws the caption, credit and year alone, on transparent (a still)
//   ffmpeg   moves the 4x picture (zoompan, with the same camera maths as the engine) over the plate, lays the overlay on
//            top, and encodes with the same x264 settings as the Remotion export
// The first TRANSITION frames of the scene, where it fades in over the one before, still go through Remotion, so the
// dissolve is exactly the engine's. Only the body of the scene, after the fade, is made here.
//
// Off unless PAIGE_FAST=1: the look has to be compared with Remotion's own frames (npm run fastcheck <name> <scene id>)
// before it is used for an export.
import {spawn, spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {openBrowser, renderStill} from '@remotion/renderer';
import type {ImageLayer, Move, Scene} from '../engine/src/schema';
import type {EpisodeProps} from '../engine/src/schema';
import {ROOT} from './project';

// Picture moves, as in engine/src/layers/Media.tsx (MOVES).
const MOVES: Record<string, {from: Move; to: Move}> = {
  in: {from: [0.5, 0.5, 1], to: [0.5, 0.5, 1.14]},
  out: {from: [0.5, 0.5, 1.14], to: [0.5, 0.5, 1]},
  left: {from: [0.58, 0.5, 1.15], to: [0.42, 0.5, 1.15]},
  right: {from: [0.42, 0.5, 1.15], to: [0.58, 0.5, 1.15]},
  up: {from: [0.5, 0.58, 1.15], to: [0.5, 0.42, 1.15]},
  down: {from: [0.5, 0.42, 1.15], to: [0.5, 0.58, 1.15]},
  none: {from: [0.5, 0.5, 1], to: [0.5, 0.5, 1]},
};

// How many times larger than the frame the picture is held while it moves; the window ffmpeg cuts out moves in whole
// pixels of this larger picture, so the push stays smooth to 1/SS of an output pixel.
const SS = 4;
export const FAST_VERSION = `fast-v1:ss${SS}:zoompan:x264-crf15-medium`;
const W = 1920;
const H = 1080;

const SCENE_KEYS = new Set(['id', 'start', 'end', 'note', 'layout', 'template', 'layers', 'background', 'caption', 'year', 'transition', 'theme']);
const LAYER_KEYS = new Set(['layer', 'file', 'fit', 'move', 'grade', 'credit', 'at', 'enter']);
const BG_KEYS = new Set(['image', 'blur', 'dim', 'paper', 'paperOpacity', 'preset', 'color']);

export type FastScene = {layer: ImageLayer; move: {from: Move; to: Move}};

// A scene the fast lane can make: one picture shown whole (contain) with a slow camera move that never goes below zoom 1,
// a still background, and a caption, credit and year that are on from the start. Anything else stays with Remotion.
export const fastScene = (s: Scene): FastScene | null => {
  if (s.layout !== 'full') return null;
  if (Object.keys(s).some((k) => !SCENE_KEYS.has(k))) return null;
  if (s.layers.length !== 1) return null;
  const layer = s.layers[0];
  if (layer.layer !== 'image' || layer.fit !== 'contain') return null;
  if (Object.keys(layer).some((k) => !LAYER_KEYS.has(k))) return null;
  if (layer.at) return null;
  if (s.background && Object.keys(s.background).some((k) => !BG_KEYS.has(k))) return null;
  const cap = s.caption;
  if (cap && typeof cap !== 'string' && (cap.at || cap.until !== undefined)) return null;
  const m = typeof layer.move === 'object' ? {from: layer.move.from ?? ([0.5, 0.5, 1] as Move), to: layer.move.to ?? layer.move.from ?? ([0.5, 0.5, 1] as Move)} : MOVES[layer.move ?? 'in'];
  if (!m || m.from[2] < 1 || m.to[2] < 1 || m.from[2] > 5 || m.to[2] > 5) return null;
  return {layer, move: m};
};

const num = (v: number) => Number(v.toPrecision(12)).toString();

// The zoompan expressions, written from the engine's maths: lerpMove with the ease, then placeImage (contain) for the
// rectangle the picture covers, then the window of the 4x picture that shows exactly that. `on` counts output frames;
// the body starts `lead` frames into the scene.
export const zoompanExpressions = (move: {from: Move; to: Move}, size: [number, number], sceneSeconds: number, lead: number, fps: number) => {
  const [iw, ih] = size;
  const s0 = Math.min(W / iw, H / ih);
  const w0 = iw * s0;
  const h0 = ih * s0;
  const x0 = (W - w0) / 2;
  const y0 = (H - h0) / 2;
  const [a0, a1, a2] = move.from;
  const [b0, b1, b2] = move.to;
  const pre = [
    `st(0,clip((on+${lead})/${fps}/${num(Math.max(0.01, sceneSeconds))},0,1))`,
    'st(1,if(lt(ld(0),0.5),4*ld(0)*ld(0)*ld(0),1-pow(2-2*ld(0),3)/2))', // smooth()
    `st(2,exp(log(${num(a2)})+(log(${num(b2)})-log(${num(a2)}))*ld(1)))`, // zoom, even in log space
    `st(3,${num(a0)}+(${num(b0)}-${num(a0)})*ld(1))`, // centre u
    `st(4,${num(a1)}+(${num(b1)}-${num(a1)})*ld(1))`, // centre v
    `st(5,${num(w0)}*ld(2))`, // picture width on screen
    `st(6,${num(h0)}*ld(2))`, // picture height on screen
    `st(7,${W / 2}-ld(3)*ld(5))`,
    `st(8,${H / 2}-ld(4)*ld(6))`,
    // placeImage: when zoomed in, the picture covers the frame where it is big enough and is centred where it is not
    `st(7,if(gt(ld(2),1),if(gte(ld(5),${W}),clip(ld(7),${W}-ld(5),0),(${W}-ld(5))/2),ld(7)))`,
    `st(8,if(gt(ld(2),1),if(gte(ld(6),${H}),clip(ld(8),${H}-ld(6),0),(${H}-ld(6))/2),ld(8)))`,
  ].join(';');
  return {
    z: `${pre};max(1,ld(2))`,
    x: `${pre};${SS}*(${num(x0)}-ld(7)/ld(2))`,
    y: `${pre};${SS}*(${num(y0)}-ld(8)/ld(2))`,
  };
};

const sizes = new Map<string, [number, number]>();
export const imageSize = (file: string): [number, number] | null => {
  if (sizes.has(file)) return sizes.get(file)!;
  const r = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', file], {encoding: 'utf8'});
  const m = /^(\d+),(\d+)/.exec(r.stdout ?? '');
  if (!m) return null;
  const v: [number, number] = [Number(m[1]), Number(m[2])];
  sizes.set(file, v);
  return v;
};

export type FastJob = {
  name: string;
  props: EpisodeProps;
  sceneIndex: number;
  fast: FastScene;
  size: [number, number];
  bodyFrom: number; // first frame of the body, counted from the start of the video
  bodyTo: number;
  fromFrame: number; // first frame of the scene
  lead: number;
  fps: number;
  serveUrl: string;
  composition: Parameters<typeof renderStill>[0]['composition'];
  browser?: string;
  out: string; // relative to ROOT
};

const run = (args: string[]) =>
  new Promise<{code: number; err: string}>((resolve) => {
    const c = spawn('ffmpeg', args, {stdio: ['ignore', 'ignore', 'pipe']});
    let err = '';
    c.stderr?.on('data', (b: Buffer) => (err = (err + b.toString()).slice(-1500)));
    c.on('close', (code) => resolve({code: code ?? 1, err}));
  });

export const renderFastJob = async (job: FastJob): Promise<void> => {
  const {name, props, sceneIndex, fast, size, bodyFrom, bodyTo, lead, fps} = job;
  const scene = props.scenes[sceneIndex];
  const frames = bodyTo - bodyFrom + 1;
  const dir = join(ROOT, 'out', name, 'cache', `.fast_${scene.id}`);
  rmSync(dir, {recursive: true, force: true});
  mkdirSync(dir, {recursive: true});
  const still = {...props, words: undefined, audio: undefined, review: undefined};
  const chromiumOptions = {gl: 'angle' as const};
  const browserExecutable = job.browser ?? null;
  const common = {composition: job.composition, serveUrl: job.serveUrl, frame: bodyFrom, imageFormat: 'png' as const, chromiumOptions, browserExecutable, logLevel: 'error' as const, overwrite: true};
  const plate = join(dir, 'plate.png');
  const fg = join(dir, 'fg.png');
  const overlay = join(dir, 'overlay.png');
  const instance = await openBrowser('chrome', {browserExecutable, chromiumOptions, logLevel: 'error'});
  try {
    await renderStill({...common, output: plate, inputProps: {...still, lane: 'plate'} as unknown as Record<string, unknown>, puppeteerInstance: instance});
    await renderStill({...common, output: overlay, inputProps: {...still, lane: 'overlay'} as unknown as Record<string, unknown>, puppeteerInstance: instance});
  } finally {
    await instance.close({silent: true} as never).catch(() => undefined);
  }
  // the picture alone, in the engine's own grade, at its resting position (zoom 1, centred) and SS times the size
  const fgScenes = props.scenes.map((s, i) => (i === sceneIndex ? {...s, layers: [{...fast.layer, move: 'none' as const}], caption: undefined, year: undefined, background: undefined} : s));
  await renderStill({...common, output: fg, scale: SS, inputProps: {...still, lane: 'fg', scenes: fgScenes} as unknown as Record<string, unknown>});

  const sceneSeconds = scene.end - scene.start;
  const ex = zoompanExpressions(fast.move, size, sceneSeconds, lead, fps);
  const graph = [
    `[1:v]format=rgba,zoompan=z='${ex.z}':x='${ex.x}':y='${ex.y}':d=${frames}:s=${W}x${H}:fps=${fps},format=rgba[z]`,
    '[0:v]format=rgba[p]',
    '[2:v]format=rgba[o]',
    '[p][z]overlay=format=rgb:eof_action=pass[a]',
    '[a][o]overlay=format=rgb:eof_action=pass,format=yuv420p[out]',
  ].join(';\n');
  const script = join(dir, 'graph.txt');
  writeFileSync(script, graph);
  const tmp = join(ROOT, job.out.replace(/\.mp4$/, '.tmp.mp4'));
  const r = await run([
    '-y', '-loglevel', 'error',
    '-loop', '1', '-framerate', String(fps), '-t', String(frames / fps + 1), '-i', plate,
    '-i', fg,
    '-loop', '1', '-framerate', String(fps), '-t', String(frames / fps + 1), '-i', overlay,
    '-filter_complex_script', script,
    '-map', '[out]', '-frames:v', String(frames), '-r', String(fps), '-an',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'medium', '-video_track_timescale', '90000', '-crf', '15', '-map_metadata', '-1',
    tmp,
  ]);
  rmSync(dir, {recursive: true, force: true});
  if (r.code !== 0 || !existsSync(tmp)) {
    rmSync(tmp, {force: true});
    throw new Error(`fast lane, scene ${scene.id}: ffmpeg failed: ${r.err.trim()}`);
  }
  renameSync(tmp, join(ROOT, job.out));
};
