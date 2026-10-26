// npm run fastcheck <name> <scene id>
//
// Compares the fast lane (cli/fastlane.ts) with Remotion on one picture scene: makes the scene's body in the fast lane,
// draws three of its frames (the first, the middle, the last) with Remotion as well, and prints how close they are.
// Run it before using PAIGE_FAST=1 for an export. It renders one scene, a few seconds of video, and writes to
// out/<name>/fastcheck/.
import {spawnSync} from 'node:child_process';
import {mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {fastScene, imageSize, renderFastJob} from './fastlane';
import {loadProps, projectDir, ROOT, writeProps} from './project';

const [name, sceneId] = process.argv.slice(2);
if (!name || !sceneId) {
  console.error('Usage: npm run fastcheck <name> <scene id>');
  process.exit(1);
}
const dir = projectDir(name);
const props = loadProps(name);
const fps = props.fps ?? 30;
const index = props.scenes.findIndex((s) => s.id === sceneId);
if (index < 0) {
  console.error(`No scene "${sceneId}" in ${name}.`);
  process.exit(1);
}
const scene = props.scenes[index];
const fast = fastScene(scene);
if (!fast) {
  console.error(`Scene ${sceneId} is not one the fast lane makes (one contained picture with a slow move, a still background, a caption from the start).`);
  process.exit(1);
}
const size = imageSize(join(dir, fast.layer.file));
if (!size) {
  console.error(`Could not read the size of ${fast.layer.file} (is ffprobe installed?).`);
  process.exit(1);
}
const lead = Math.round(0.35 * fps);
const from = Math.round(scene.start * fps);
const bodyFrom = from + lead;
const bodyTo = Math.round(scene.end * fps) - 1;
const out = join(ROOT, 'out', name, 'fastcheck');
mkdirSync(out, {recursive: true});
writeProps(name);

const serveUrl = await bundle({entryPoint: join(ROOT, 'engine', 'src', 'index.ts'), publicDir: dir});
const composition = await selectComposition({serveUrl, id: 'Episode', inputProps: props as unknown as Record<string, unknown>});
const rel = join('out', name, 'fastcheck', `${sceneId}_fast.mp4`);
console.log(`Making scene ${sceneId} (frames ${bodyFrom}-${bodyTo}) in the fast lane...`);
await renderFastJob({name, props, sceneIndex: index, fast, size, bodyFrom, bodyTo, fromFrame: from, lead, fps, serveUrl, composition, out: rel});

const n = bodyTo - bodyFrom + 1;
const offsets = [0, Math.floor(n / 2), n - 1];
console.log('\nframe          PSNR vs Remotion');
for (const off of offsets) {
  const remotion = join(out, `${sceneId}_remotion_${off}.png`);
  const mine = join(out, `${sceneId}_fast_${off}.png`);
  await renderStill({composition, serveUrl, output: remotion, frame: bodyFrom + off, inputProps: props as unknown as Record<string, unknown>, imageFormat: 'png', chromiumOptions: {gl: 'angle'}, overwrite: true, logLevel: 'error'});
  spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(ROOT, rel), '-vf', `select=eq(n\\,${off})`, '-frames:v', '1', '-fps_mode', 'passthrough', mine]);
  const r = spawnSync('ffmpeg', ['-hide_banner', '-i', mine, '-i', remotion, '-lavfi', 'psnr', '-f', 'null', '-'], {encoding: 'utf8'});
  const m = /average:(\S+)/.exec(r.stderr ?? '');
  console.log(`${String(bodyFrom + off).padEnd(14)} ${m ? `${m[1]} dB` : 'could not compare'}`);
}
console.log(`\nStills are in out/${name}/fastcheck/ to look at side by side. About 45 dB or more: identical to the eye. 35 to 45: very slightly softer. Under 30: different, do not use the fast lane.`);
