// The motion lab reel at full size, with its effects: out/motion_lab/motion_lab_reel.mp4.
//   npx tsx projects/motion_lab/scratch/render_reel.ts
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import {loadProps, projectDir, ROOT} from '../../../cli/project';

const name = 'motion_lab';
const out = join(ROOT, 'out', name);
const wav = join(out, 'reel.wav');
if (spawnSync('python', ['-X', 'utf8', join(ROOT, 'agents', 'sound', 'sound.py'), name, 'mix', wav], {stdio: 'inherit'}).status !== 0) process.exit(1);
const inputProps = loadProps(name) as unknown as Record<string, unknown>;
const serveUrl = await bundle({entryPoint: join(ROOT, 'engine', 'src', 'index.ts'), rootDir: ROOT, publicDir: projectDir(name), outDir: join(out, '.bundle-reel'), enableCaching: true});
const composition = await selectComposition({serveUrl, id: 'Episode', inputProps});
const mute = join(out, 'reel.mute.mp4');
await renderMedia({serveUrl, composition, inputProps, codec: 'h264', outputLocation: mute, muted: true, crf: 18, imageFormat: 'jpeg', jpegQuality: 92, chromiumOptions: {gl: 'angle'}, onProgress: ({renderedFrames}) => {
  if (renderedFrames % 600 === 0) console.log(`${renderedFrames} frames`);
}});
const ff = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', mute, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', join(out, 'motion_lab_reel.mp4')], {stdio: 'inherit'});
console.log(ff.status === 0 ? 'reel done' : 'ffmpeg failed');
process.exit(ff.status ?? 1);
