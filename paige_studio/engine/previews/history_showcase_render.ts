// Stills only (T24). Run from paige_studio after `npm run beats -- _showcase`:
//   npx tsx engine/previews/history_showcase_render.ts [scale] [only-id,...]
// Reads out/_showcase/history_props.json and projects/_showcase/showcase_index.json, writes
// out/history_format/T24/stills/NNN.png (one still per shot; transition shots are drawn as the pair at the cut).
// Never renders video.
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import {mkdirSync, readFileSync} from 'node:fs';
import {resolve} from 'node:path';

const scale = Number(process.argv[2] ?? 0.3), only = process.argv[3]?.split(',').map(Number);
const props = JSON.parse(readFileSync(resolve('out/_showcase/history_props.json'), 'utf8')) as {shots: {dur: number}[]};
const index = JSON.parse(readFileSync(resolve('projects/_showcase/showcase_index.json'), 'utf8')).shots as {id: number; t: number; pair: boolean}[];
const out = resolve('out/history_format/T24/stills');
mkdirSync(out, {recursive: true});
const jobs = index.filter((x) => !only || only.includes(x.id));
const browser = await openBrowser('chrome');
let failed: number[] = [];
try {
  const serveUrl = await bundle({entryPoint: resolve('engine/previews/history_golden.tsx'), publicDir: resolve('projects/_showcase')});
  const composition = await selectComposition({serveUrl, id: 'Golden', puppeteerInstance: browser});
  let next = 0;
  await Promise.all(Array.from({length: 4}, async () => {
    while (next < jobs.length) {
      const job = jobs[next++], i = job.id - 1;
      const shots = job.pair ? [props.shots[i], props.shots[i + 1]] : [props.shots[i]];
      const frame = job.pair ? Math.round(props.shots[i].dur * 30) - 4 : Math.min(Math.round(job.t * 30), Math.round(props.shots[i].dur * 30) - 1);
      try {
        await renderStill({serveUrl, composition: {...composition, props: {shots}, durationInFrames: 1200}, inputProps: {shots}, frame, scale, output: resolve(out, String(job.id).padStart(3, '0') + '.png'), puppeteerInstance: browser, timeoutInMilliseconds: 120000});
      } catch (e) { failed.push(job.id); console.log('FAILED', job.id, String(e).slice(0, 200)); }
    }
  }));
  console.log('stills done', jobs.length, 'failed', failed.join(','));
} finally {
  await browser.close({silent: true});
}
