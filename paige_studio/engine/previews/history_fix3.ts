// Stills only (fix3: mark ground line, two marks, snow). Run from paige_studio: npx tsx engine/previews/history_fix3.ts <outdir>
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import {mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
const out = resolve(process.argv[2] ?? 'out/history_format/fix3/after');
mkdirSync(out, {recursive: true});
const person = (at: string) => ({look: 'pack:head_of_state_modern', at});
const scene = (kind: string, weather: string, actors: unknown[] = []) => [{dur: 6, template: 'scene', set: {kind, time: 'day', weather}, actors}];
const jobs: Record<string, unknown[]> = {
  'near_marks': scene('suburb_street', 'clear', [person('mark:near_left'), person('mark:near_right')]),
  'capitol_center': scene('capitol_dome', 'clear', [person('mark:center')]),
  'desert_right': scene('desert', 'clear', [person('mark:right')]),
  'snow_capitol_dome': scene('capitol_dome', 'snow'),
  'snow_suburb_street': scene('suburb_street', 'snow'),
  'snow_courthouse_steps': scene('courthouse_steps', 'snow'),
  'snow_castle': scene('castle', 'snow'),
  'snow_desert': scene('desert', 'snow'),
};
const serveUrl = await bundle({entryPoint: resolve('engine/previews/history_golden.tsx')});
const browser = await openBrowser('chrome');
try {
  const composition = await selectComposition({serveUrl, id: 'Golden', puppeteerInstance: browser});
  for (const [name, shots] of Object.entries(jobs)) {
    await renderStill({serveUrl, composition: {...composition, props: {shots}}, inputProps: {shots}, frame: 30, scale: .5, output: resolve(out, name + '.png'), puppeteerInstance: browser});
    console.log(name);
  }
} finally {await browser.close({silent:true});}
