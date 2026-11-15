// Renders the cast as large cut-outs for thumbnails: the real rig, in the real look, on a key colour that thumbs.py removes.
//   npx tsx agents/thumbs/paige_poses.ts
// Writes agents/thumbs/cast/<name>.png. Only needs running again when a look or a pose changes.
import {mkdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import {loadProps, projectDir, ROOT} from '../../cli/project';

const out = join(ROOT, 'agents', 'thumbs', 'cast');
mkdirSync(out, {recursive: true});
type Pose = {name: string; look: string; pose: string; eyes?: string; mouth?: string; brows?: string; facing?: number};
const POSES: Pose[] = [
  {name: 'paige_shocked', look: 'paige', pose: 'shocked', eyes: 'wide', mouth: 'o', brows: 'raised'},
  {name: 'paige_shout', look: 'paige', pose: 'shocked', eyes: 'wide', mouth: 'shout', brows: 'worried'},
  {name: 'paige_point', look: 'paige', pose: 'point', eyes: 'wide', mouth: 'o', brows: 'raised'},
  {name: 'paige_pointup', look: 'paige', pose: 'pointUp', eyes: 'wide', mouth: 'o', brows: 'raised'},
  {name: 'paige_nervous', look: 'paige', pose: 'nervous', eyes: 'wide', mouth: 'frown', brows: 'worried'},
  {name: 'paige_cheer', look: 'paige', pose: 'cheer', eyes: 'wide', mouth: 'grin', brows: 'raised'},
  {name: 'paige_sad', look: 'paige', pose: 'sad', eyes: 'sad', mouth: 'frown', brows: 'sad'},
  {name: 'paige_lookup', look: 'paige', pose: 'lookUp', eyes: 'wide', mouth: 'o', brows: 'raised'},
  {name: 'banker_shocked', look: 'banker', pose: 'shocked', eyes: 'wide', mouth: 'shout', brows: 'worried'},
  {name: 'banker_stop', look: 'banker', pose: 'present', eyes: 'angry', mouth: 'shout', brows: 'angry'},
];
const base = loadProps('motion_lab');
const name = 'motion_lab';
const scenes = POSES.map((p, i) => ({
  id: `p${i}`,
  layout: 'stage',
  start: i,
  end: i + 1,
  ground: 1050,
  background: {preset: 'white', color: '#00ff00'},
  outline: false,
  transition: 'cut',
  characters: [{look: p.look, x: 960, scale: 2.7, pose: p.pose, idle: false, talk: false, facing: p.facing ?? 1, keys: [{at: 0, pose: p.pose, dur: 0, eyes: p.eyes, mouth: p.mouth, brows: p.brows}]}],
}));
const inputProps = {...base, audio: undefined, music: undefined, words: undefined, chapterTag: false, scenes} as unknown as Record<string, unknown>;
const serveUrl = await bundle({entryPoint: join(ROOT, 'engine', 'src', 'index.ts'), rootDir: ROOT, publicDir: projectDir(name), outDir: join(ROOT, 'out', name, '.bundle-cast'), enableCaching: true});
const browser = await openBrowser('chrome');
const composition = await selectComposition({serveUrl, id: 'Episode', inputProps, puppeteerInstance: browser});
for (let i = 0; i < POSES.length; i++) {
  const {buffer} = await renderStill({serveUrl, composition, frame: Math.round((i + 0.7) * 30), inputProps, imageFormat: 'png', scale: 1.5, output: null, puppeteerInstance: browser});
  writeFileSync(join(out, `${POSES[i].name}.png`), buffer!);
  console.log(POSES[i].name);
}
await browser.close({silent: true});
process.exit(0);
