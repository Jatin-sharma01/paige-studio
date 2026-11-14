// Per-shot segment export for history-format projects (npm run render:shots -- <project>).
//
// Beside, not instead of, `npm run render`. Each shot (shots joined by a transition travel together, so a join is
// never across a transition) is rendered to its own cached segment named after a hash of everything its pixels depend
// on (cli/historyStitch.ts planSegments). Only segments whose file is missing are rendered, then all are joined in order
// with ffmpeg stream copy and the narration is laid over. Encoder settings are the ones cli/chunkcache.ts uses for the
// real export (h264 libx264, crf 15, preset medium, yuv420p, png frames), so segments match each other.
//
//   npm run render:shots -- <project> --plan                    what would render, with cost hints; renders nothing
//   npm run render:shots -- <project>                           full export (needs projects/<project>/FINAL_OK)
//   npm run render:shots -- <project> --preview-clip 0-60       only that range in seconds (at most 120 s), no FINAL_OK
//   npm run render:shots -- <project> --only 3,4                render just the segments holding those shots, no stitch
//   --force                                                     needed for delivered projects
//
// The Remotion call (renderGroup) has NOT been run for real yet; everything else is unit tested.
import {execFileSync} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync, renameSync, rmSync, statSync, mkdtempSync, writeFileSync} from 'node:fs';
import {basename, dirname, join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {hash, shotCost, treeHash} from './historyStillCache';
import {planSegments} from './historyStitch';
import type {HistoryProps} from '../engine/src/history/Player';

export const FPS = 30;
export const MAX_PREVIEW_SECONDS = 120;
// same settings as chunkcache.ts viaRemotion; part of every key so a change here re-renders everything
export const ENCODER = 'h264:png:crf15:medium:yuv420p:angle';

type Row = ReturnType<typeof planSegments>[number];
export type Group = {shots: number[]; start: number; frames: number; key: string; file: string; render: boolean; changed: boolean; cost: number; tier: string};

// A shot whose `out` is not a cut is joined to the next one; chains of them form one group.
export function groupRows(props: HistoryProps, rows: Row[], cache: string, previous: string[] = []): Group[] {
  const groups: Group[] = [];
  let open: Row[] = [];
  const close = () => {
    if (!open.length) return;
    const key = hash(JSON.stringify(['group-v1', ENCODER, open.map(r => r.key)]));
    const file = join(cache, 'g-' + key + '.mkv');
    const cost = open.reduce((n, r) => n + shotCost(props.shots[r.shot - 1]).score, 0);
    groups.push({shots: open.map(r => r.shot), start: open[0].start, frames: open.reduce((n, r) => n + r.frames, 0), key, file,
      render: !existsSync(file) || statSync(file).size === 0, changed: !previous.includes(key), cost,
      tier: cost >= 9 ? 'heavy' : cost >= 4 ? 'medium' : 'cheap'});
    open = [];
  };
  rows.forEach((row, i) => {
    open.push(row);
    const out = props.shots[i].out;
    if (!(out && out !== 'cut') || i === rows.length - 1) close();
  });
  return groups;
}

export const totalFrames = (props: HistoryProps) => Math.round(props.shots.reduce((s, x) => s + x.dur, 0) * FPS);

export type Options = {plan: boolean; force: boolean; only: number[] | null; clip: [number, number] | null};

export function parseArgs(args: string[]): Options {
  const value = (flag: string) => {
    const i = args.indexOf(flag);
    if (i < 0) return null;
    const v = args[i + 1];
    if (!v || v.startsWith('--')) throw new Error(flag + ' needs a value');
    return v;
  };
  const clipText = value('--preview-clip');
  let clip: [number, number] | null = null;
  if (clipText !== null) {
    const m = /^(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)$/.exec(clipText);
    if (!m) throw new Error('--preview-clip needs START-END in seconds, for example 0-60');
    clip = [Number(m[1]), Number(m[2])];
    if (!(clip[1] > clip[0])) throw new Error('--preview-clip end must be after start');
    if (clip[1] - clip[0] > MAX_PREVIEW_SECONDS) throw new Error('--preview-clip is at most ' + MAX_PREVIEW_SECONDS + ' seconds');
  }
  const onlyText = value('--only');
  const only = onlyText === null ? null : onlyText.split(',').map(s => {
    if (!/^\d+$/.test(s)) throw new Error('--only needs shot numbers like 3,4');
    return Number(s);
  });
  return {plan: args.includes('--plan'), force: args.includes('--force'), only, clip};
}

// Refusals. Throws or returns nothing; --plan renders nothing so it is always allowed.
export function checkAllowed(projectDir: string, opts: Options) {
  if (opts.plan) return;
  const release = join(projectDir, 'release.json');
  if (!opts.force && existsSync(release) && JSON.parse(readFileSync(release, 'utf8')).delivery?.state === 'delivered')
    throw new Error('Project is delivered and frozen. Reopen it or add --force if the owner asked.');
  if (!opts.clip && !statSync(join(projectDir, 'FINAL_OK'), {throwIfNoEntry: false})?.isFile())
    throw new Error('A full render requires the owner marker projects/<name>/FINAL_OK. For a test use --preview-clip START-END (at most 120 s).');
}

// Groups a request touches: a clip takes every group overlapping the range; --only takes the groups holding the shots.
export function select(groups: Group[], opts: Options): Group[] {
  if (opts.clip) {
    const a = Math.round(opts.clip[0] * FPS), b = Math.round(opts.clip[1] * FPS);
    const picked = groups.filter(g => g.start < b && g.start + g.frames > a);
    if (!picked.length) throw new Error('No shots in that range');
    return picked;
  }
  if (opts.only) {
    const picked = groups.filter(g => g.shots.some(s => opts.only!.includes(s)));
    if (!picked.length) throw new Error('No such shots');
    return picked;
  }
  return groups;
}

export function probeFrames(file: string): number {
  return Number(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', file], {encoding: 'utf8'}).trim());
}
export function probeSeconds(file: string, stream: 'v' | 'a'): number {
  return Number(execFileSync('ffprobe', ['-v', 'error', '-select_streams', stream + ':0', '-show_entries', 'stream=duration', '-of', 'csv=p=0', file], {encoding: 'utf8'}).trim());
}

// Joins segments in order (stream copy) and lays the audio over; checks the frame count equals `expected` exactly.
export function stitchWithAudio(files: string[], output: string, expected: number, audio: string | null, audioStart = 0) {
  if (!files.length) throw new Error('No segments to stitch');
  const dir = mkdtempSync(join(dirname(resolve(output)), '.stitch-'));
  try {
    const list = join(dir, 'segments.txt');
    writeFileSync(list, files.map(f => "file '" + resolve(f).split('\\').join('/').replaceAll("'", "'\\''") + "'").join('\n') + '\n');
    const tmp = join(dir, basename(output));
    const args = ['-v', 'error', '-nostdin', '-f', 'concat', '-safe', '0', '-i', list];
    if (audio) args.push('-ss', String(audioStart), '-i', audio);
    args.push('-map', '0:v:0');
    if (audio) args.push('-map', '1:a:0', '-c:a', 'aac', '-b:a', '256k', '-t', String(expected / FPS));
    args.push('-c:v', 'copy', '-movflags', '+faststart', tmp);
    execFileSync('ffmpeg', args);
    const got = probeFrames(tmp);
    if (got !== expected) throw new Error('Stitched file has ' + got + ' frames, the timeline has ' + expected + '. Not written.');
    renameSync(tmp, output);
  } finally {
    rmSync(dir, {recursive: true, force: true});
  }
}

// NEVER RUN YET. Renders one group's frame range with Remotion into the cache (atomic: tmp mp4, remux to mkv, rename).
async function renderGroup(g: Group, ctx: {serveUrl: string; composition: unknown; props: HistoryProps; browser?: string}) {
  const {renderMedia} = await import('@remotion/renderer');
  const tmp = g.file + '.tmp.mp4', tmpMkv = g.file + '.tmp.mkv';
  await renderMedia({
    composition: ctx.composition as never, serveUrl: ctx.serveUrl, codec: 'h264', outputLocation: tmp,
    inputProps: ctx.props as unknown as Record<string, unknown>, frameRange: [g.start, g.start + g.frames - 1], muted: true,
    imageFormat: 'png', pixelFormat: 'yuv420p', crf: 15, x264Preset: 'medium', concurrency: 4,
    chromiumOptions: {gl: 'angle'}, browserExecutable: ctx.browser ?? null, offthreadVideoCacheSizeInBytes: 512 * 1024 * 1024, logLevel: 'error',
  });
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-nostdin', '-i', tmp, '-map', '0:v:0', '-c', 'copy', tmpMkv]);
  rmSync(tmp, {force: true});
  if (probeFrames(tmpMkv) !== g.frames) {
    rmSync(tmpMkv, {force: true});
    throw new Error('Segment for shots ' + g.shots.join(',') + ' has the wrong frame count');
  }
  renameSync(tmpMkv, g.file);
}

export function printPlan(picked: Group[]) {
  const todo = picked.filter(g => g.render);
  for (const g of picked)
    console.log('shots ' + g.shots.join('+') + '  frames ' + g.start + '-' + (g.start + g.frames - 1) + '  ' + (g.render ? (g.changed ? 'RENDER (changed)' : 'RENDER (missing)') : 'cached') + '  cost ' + g.cost + ' ' + g.tier);
  const frames = todo.reduce((n, g) => n + g.frames, 0);
  console.log('\n' + picked.length + ' segments, ' + todo.length + ' to render = ' + frames + ' frames (' + (frames / FPS).toFixed(1) + ' s of picture). Cost hints are guesses, not measured; no throughput has been measured for this path.');
}

async function main() {
  const [project, ...rest] = process.argv.slice(2);
  if (!project || !/^[\w-]+$/.test(project)) throw new Error('Use: npm run render:shots -- <project> [--plan] [--preview-clip A-B] [--only 3,4] [--force]');
  const opts = parseArgs(rest);
  const dir = resolve('projects', project);
  checkAllowed(dir, opts);
  const root = resolve('out', project);
  const cache = join(root, 'shot_cache');
  mkdirSync(cache, {recursive: true});
  const props: HistoryProps = JSON.parse(readFileSync(join(root, 'history_props.json'), 'utf8'));
  const manifest = join(cache, 'keys.json');
  const previous: string[] = existsSync(manifest) ? JSON.parse(readFileSync(manifest, 'utf8')) : [];
  const rows = planSegments(props, treeHash(resolve('engine')), dir, cache, []);
  const groups = groupRows(props, rows, cache, previous);
  const picked = select(groups, opts);
  printPlan(picked);
  if (opts.plan) return;
  const todo = picked.filter(g => g.render);
  if (todo.length) {
    const {bundle} = await import('@remotion/bundler');
    const {selectComposition} = await import('@remotion/renderer');
    console.log('Bundling the engine once...');
    const serveUrl = await bundle({entryPoint: resolve('engine/previews/history_episode.tsx'), publicDir: dir});
    const composition = await selectComposition({serveUrl, id: 'HistoryEpisode', inputProps: props as unknown as Record<string, unknown>, browserExecutable: process.env.PAIGE_BROWSER ?? null});
    if (composition.durationInFrames !== totalFrames(props)) throw new Error('Composition length differs from the planned timeline');
    let n = 0;
    for (const g of todo) {
      await renderGroup(g, {serveUrl, composition, props, browser: process.env.PAIGE_BROWSER});
      console.log('Rendered ' + (++n) + '/' + todo.length);
    }
  }
  const tmpManifest = manifest + '.tmp';
  writeFileSync(tmpManifest, JSON.stringify(groups.map(g => g.key)));
  renameSync(tmpManifest, manifest);
  if (opts.only) { console.log('Segments rendered. --only does not stitch.'); return; }
  const frames = picked.reduce((n, g) => n + g.frames, 0);
  if (!opts.clip && frames !== totalFrames(props)) throw new Error('Segments do not add up to the timeline');
  const audio = typeof props.audio === 'string' ? join(dir, props.audio) : null;
  if (audio && !existsSync(audio)) throw new Error('Audio file missing: ' + audio);
  const output = join(root, project + (opts.clip ? '.shots_preview.mp4' : '.shots.mp4'));
  stitchWithAudio(picked.map(g => g.file), output, frames, audio, picked[0].start / FPS);
  console.log('Wrote ' + output + (opts.clip ? ' (' + (frames / FPS).toFixed(1) + ' s, whole segments overlapping the range)' : ''));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href)
  main().catch(e => { console.error(e instanceof Error ? e.message : e); process.exit(1); });
