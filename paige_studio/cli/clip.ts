// npm run clip <project> <from seconds> <seconds> [full]: a stretch of the video with its sound (voice, effects, music),
// half size unless "full" is given, to out/<project>/clip_<from>.mp4. Not for upload and not a sign-off: it is for checking
// an edit without waiting for a draft of the whole video. Nothing is changed in the project.
import {spawnSync} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {mkdirSync, renameSync, rmSync} from 'node:fs';
import {join} from 'node:path';
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import {guardDelivered, loadProps, projectDir, ROOT} from './project';

const [name, fromArg, lenArg, size] = process.argv.slice(2);
const from = Number(fromArg);
const len = Number(lenArg);
if (!name || !/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(name) || !fromArg?.trim() || !Number.isFinite(from) || from < 0 || !Number.isFinite(len) || len <= 0 || (size !== undefined && size !== 'full')) {
  console.error('Use: npm run clip <project> <from seconds> <seconds> [full]');
  process.exit(1);
}
guardDelivered(name, 'clip', false);
const inputProps = loadProps(name);
const fps = inputProps.fps ?? 30;
const first = Math.round(from * fps);
const end = Math.min(Math.ceil(Math.max(1, ...inputProps.scenes.map(s => s.end)) * fps), Math.round((from + len) * fps));
if (!Number.isFinite(fps) || fps <= 0 || !Number.isSafeInteger(first) || !Number.isSafeInteger(end) || end <= first) {
  throw new Error('Clip range must include at least one frame inside the episode.');
}
const out = join(ROOT, 'out', name);
mkdirSync(out, {recursive: true});
const job = join(out, '.clip-' + randomUUID());
const wav = job + '.wav', mute = job + '.mute.mp4', muxed = job + '.mp4';
const run = (command: string, args: string[]) => {
  const result = spawnSync(command, args, {stdio: 'inherit'});
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(command + ' failed (' + (result.status ?? result.signal) + ')');
};
const started = performance.now();
try {
  run(process.env.PAIGE_PYTHON ?? 'python', ['-X', 'utf8', join(ROOT, 'agents', 'sound', 'sound.py'), name, 'mix-window', wav, String(first), String(end), String(fps)]);
  const audioMs = performance.now() - started;
  const serveUrl = await bundle({entryPoint: join(ROOT, 'engine', 'src', 'index.ts'), rootDir: ROOT, publicDir: projectDir(name), outDir: join(out, '.bundle-clip'), enableCaching: true});
  const composition = await selectComposition({serveUrl, id: 'Episode', inputProps});
  if (composition.fps !== fps || end > composition.durationInFrames) throw new Error('Clip range does not match the composition.');
  const bundleMs = performance.now() - started - audioMs;
  await renderMedia({
    serveUrl,
    composition,
    inputProps,
    codec: 'h264',
    outputLocation: mute,
    muted: true,
    scale: size === 'full' ? 1 : 0.5,
    crf: size === 'full' ? 18 : 22,
    imageFormat: 'jpeg',
    jpegQuality: 90,
    x264Preset: 'veryfast',
    chromiumOptions: {gl: 'angle'},
    frameRange: [first, end - 1],
    onProgress: ({renderedFrames}) => {
      if (renderedFrames % 300 === 0) console.log(`${renderedFrames} frames`);
    },
  });
  const final = join(out, `clip_${Math.round(from)}.mp4`);
  run('ffmpeg', ['-y', '-loglevel', 'error', '-i', mute, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', muxed]);
  renameSync(muxed, final);
  console.log(`Wrote ${final}`);
  console.log(`Frames ${first}–${end - 1} at ${fps} fps; audio ${(audioMs / 1000).toFixed(2)}s, bundle and composition ${(bundleMs / 1000).toFixed(2)}s, total ${((performance.now() - started) / 1000).toFixed(2)}s.`);
} finally {
  for (const file of [wav, mute, muxed]) rmSync(file, {force: true});
}
