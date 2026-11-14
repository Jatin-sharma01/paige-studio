// Stills only. Run from paige_studio: npx tsx engine/previews/history_treatments_render.ts
// Writes out/history_format/T13/{stills,sheet_*.jpg,hero_*.png,overview.jpg}. Never renders video.
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import {mkdirSync} from 'node:fs';
import {resolve} from 'node:path';

const out = resolve('out/history_format/T13');
mkdirSync(resolve(out, 'stills'), {recursive: true});
mkdirSync(resolve(out, 'heroes'), {recursive: true});
const {FIXTURES} = await import('./history_treatments_data');
const HEROES = ['pinned', 'magnifier', 'wipe', 'clip_wipe'];
const browser = await openBrowser('chrome');
try {
  const serveUrl = await bundle({entryPoint: resolve('engine/previews/history_treatments.tsx'), publicDir: resolve('projects/obama_bailout')});
  const composition = await selectComposition({serveUrl, id: 'Treatments', puppeteerInstance: browser});
  let next = 0;
  await Promise.all(Array.from({length: 3}, async () => {
    while (next < FIXTURES.length) {
      const i = next++, k = FIXTURES[i].key;
      await renderStill({serveUrl, composition, frame: i, scale: 0.5, output: resolve(out, 'stills', k + '.png'), puppeteerInstance: browser, timeoutInMilliseconds: 90000});
      if (HEROES.includes(k)) await renderStill({serveUrl, composition, frame: i, output: resolve(out, 'heroes', 'hero_' + k + '.png'), puppeteerInstance: browser, timeoutInMilliseconds: 90000});
    }
  }));
  console.log('stills done', FIXTURES.length);
} finally {
  await browser.close({silent: true});
}
