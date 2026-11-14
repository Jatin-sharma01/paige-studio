// Stills only. Run from paige_studio: npx tsx engine/previews/history_transitions_render.ts
// Writes out/history_format/T15/{stills,heroes,props.json}. Never renders video.
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import {mkdirSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {ALL_FRAMES, CAMERA_FIXTURES, TRANSITION_FIXTURES} from './history_transitions_data';

const out = resolve('out/history_format/T15');
mkdirSync(resolve(out, 'stills'), {recursive: true});
mkdirSync(resolve(out, 'heroes'), {recursive: true});
writeFileSync(resolve(out, 'props.json'), JSON.stringify({transitions: TRANSITION_FIXTURES, camera: CAMERA_FIXTURES}, null, 1));
const heroes = new Set<string>([
  ...TRANSITION_FIXTURES.filter((f) => f.hero).map((f) => `${f.key}_2`),
  ...CAMERA_FIXTURES.filter((f) => f.hero).map((f) => `${f.key}_1`),
].slice(0, 3));
const browser = await openBrowser('chrome');
try {
  const serveUrl = await bundle({entryPoint: resolve('engine/previews/history_transitions.tsx')});
  const composition = await selectComposition({serveUrl, id: 'Transitions', puppeteerInstance: browser});
  let next = 0;
  await Promise.all(Array.from({length: 3}, async () => {
    while (next < ALL_FRAMES.length) {
      const i = next++, k = ALL_FRAMES[i].name;
      await renderStill({serveUrl, composition, frame: i, scale: 0.5, output: resolve(out, 'stills', k + '.png'), puppeteerInstance: browser, timeoutInMilliseconds: 90000});
      if (heroes.has(k)) await renderStill({serveUrl, composition, frame: i, output: resolve(out, 'heroes', 'hero_' + k + '.png'), puppeteerInstance: browser, timeoutInMilliseconds: 90000});
    }
  }));
  console.log('stills done', ALL_FRAMES.length);
} finally {
  await browser.close({silent: true});
}
