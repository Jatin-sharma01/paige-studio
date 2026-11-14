// Stills only (T17). Run from paige_studio: npx tsx engine/previews/history_t17_render.ts <jobs.json> <outdir> [scale]
// jobs.json: {"name": {"shots":[...], "frame": 30}} . Writes <outdir>/<name>.png. Never renders video.
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import {mkdirSync, readFileSync} from 'node:fs';
import {resolve} from 'node:path';
const jobs: Record<string, {shots: unknown[]; frame: number}> = JSON.parse(readFileSync(resolve(process.argv[2]), 'utf8'));
const out = resolve(process.argv[3] ?? 'out/history_format/T17/stills');
const scale = Number(process.argv[4] ?? 0.5);
mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: resolve('engine/previews/history_golden.tsx')});
const browser = await openBrowser('chrome');
try {
  const composition = await selectComposition({serveUrl, id: 'Golden', puppeteerInstance: browser});
  const names = Object.keys(jobs);
  let next = 0;
  await Promise.all(Array.from({length: 3}, async () => {
    while (next < names.length) {
      const name = names[next++], {shots, frame} = jobs[name];
      await renderStill({serveUrl, composition: {...composition, props: {shots}}, inputProps: {shots}, frame, scale, output: resolve(out, name + '.png'), puppeteerInstance: browser, timeoutInMilliseconds: 90000});
    }
  }));
  console.log('done', names.length);
} finally {await browser.close({silent: true});}
