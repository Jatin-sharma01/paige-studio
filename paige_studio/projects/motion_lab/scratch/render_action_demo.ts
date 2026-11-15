// Short, isolated engineering clip: no project rebuild and no final export.
import {readFileSync, mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';

const root = process.cwd();
const inputProps = JSON.parse(readFileSync(resolve(root, 'projects/motion_lab/scratch/action_demo.json'), 'utf8'));
const out = resolve(root, 'out/motion_lab/action_demo');
mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: resolve(root, 'engine/src/index.ts'), rootDir: root,
  publicDir: resolve(root, 'projects/motion_lab'), outDir: resolve(out, 'bundle')});
const composition = await selectComposition({serveUrl, id: 'Episode', inputProps});
await renderMedia({serveUrl, composition, inputProps, outputLocation: resolve(out, 'refused_loan.mp4'),
  codec: 'h264', scale: 0.5, frameRange: [0, 239], muted: true,
  chromiumOptions: {gl: 'angle'}, x264Preset: 'veryfast'});
console.log(resolve(out, 'refused_loan.mp4'));
