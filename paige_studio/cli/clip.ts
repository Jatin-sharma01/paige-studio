// npm run clip <project> <from seconds> <seconds> [full]: a stretch of the video with its sound (voice, effects, music),
// half size unless "full" is given, to out/<project>/clip_<from>.mp4. Not for upload and not a sign-off: it is for checking
// an edit without waiting for a draft of the whole video. Nothing is changed in the project.
import {spawnSync} from 'node:child_process';
import {mkdirSync, rmSync} from 'node:fs';
import {join} from 'node:path';
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import {loadProps, projectDir, ROOT} from './project';

const [name, fromArg, lenArg, size] = process.argv.slice(2);
const from = Number(fromArg);
const len = Number(lenArg);
if (!name || !Number.isFinite(from) || !Number.isFinite(len)) {
  console.error('Use: npm run clip <project> <from seconds> <seconds> [full]');
  process.exit(1);
}
const out = join(ROOT, 'out', name);
mkdirSync(out, {recursive: true});
const wav = join(out, '.clip.wav');
if (spawnSync('python', ['-X', 'utf8', join(ROOT, 'agents', 'sound', 'sound.py'), name, 'mix', wav], {stdio: 'inherit'}).status !== 0) process.exit(1);
const inputProps = loadProps(name) as unknown as Record<string, unknown>;
const fps = (inputProps.fps as number | undefined) ?? 30;
const serveUrl = await bundle({entryPoint: join(ROOT, 'engine', 'src', 'index.ts'), rootDir: ROOT, publicDir: projectDir(name), outDir: join(out, '.bundle-clip'), enableCaching: true});
const composition = await selectComposition({serveUrl, id: 'Episode', inputProps});
const mute = join(out, '.clip.mute.mp4');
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
  frameRange: [Math.round(from * fps), Math.min(composition.durationInFrames, Math.round((from + len) * fps)) - 1],
  onProgress: ({renderedFrames}) => {
    if (renderedFrames % 300 === 0) console.log(`${renderedFrames} frames`);
  },
});
const final = join(out, `clip_${Math.round(from)}.mp4`);
const ff = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', mute, '-ss', String(from), '-t', String(len), '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', final], {stdio: 'inherit'});
rmSync(mute, {force: true});
rmSync(wav, {force: true});
console.log(ff.status === 0 ? `Wrote ${final}` : 'ffmpeg failed');
process.exit(ff.status ?? 1);
