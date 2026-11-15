// Stills only. Draws 24 shots sampled evenly through the scaffolder's draft (or the shots named on the command line)
// into out/history_format/scaffold3/stills and writes picks.json for history_scaffold_sheet.py. Never renders video.
//   npx tsx engine/previews/history_scaffold_stills.ts [project] [shot,shot,...]
import {readFileSync, mkdirSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {bundle} from '@remotion/bundler';
import {openBrowser, selectComposition, renderStill} from '@remotion/renderer';
import {compileBeats, visemes} from '../src/history/beats';

const project = process.argv[2] ?? 'obama_bailout';
const draft = JSON.parse(readFileSync(`out/history_format/scaffold/${project}/beats_draft.json`, 'utf8'));
const src = JSON.parse(readFileSync(`projects/${project}/beats.json`, 'utf8'));
const words = JSON.parse(readFileSync(`projects/${project}/${src.words}`, 'utf8'));
const compiled: any = compileBeats(draft, words);
const props = {shots: compiled.shots, audio: undefined, levels: undefined, visemes: visemes(words)};
const out = resolve('out/history_format/scaffold3/stills');
mkdirSync(out, {recursive: true});
const n = compiled.shots.length;
const named = process.argv[3]?.split(',').map(Number).map((x) => x - 1);
const picks: number[] = named ?? Array.from({length: 24}, (_, k) => Math.floor((k + 0.5) * n / 24));
const serveUrl = await bundle({entryPoint: resolve('engine/previews/history_episode.tsx'), publicDir: resolve(`projects/${project}`)});
const browser = await openBrowser('chrome');
const done: {shot: number; file: string}[] = [];
try {
  const comp = await selectComposition({serveUrl, id: 'HistoryEpisode', inputProps: props, puppeteerInstance: browser});
  for (const i of picks) {
    // wait for the lower thirds to finish revealing (letters appear at 30 a second): a still must never show a half-typed name
    const settled = Math.max(0, ...((compiled.shots[i].tags ?? []) as any[]).filter((t) => t.kind === 'lower_third').map((t) => t.at + 0.15 + t.name.length / 30 + 0.3));
    const dur = compiled.shots[i].dur;
    const sec = settled > 0 && settled < dur - 0.2 ? Math.max(settled, Math.min(4, dur * 0.62)) : Math.min(4, dur * 0.62);
    const frame = Math.round((compiled.starts[i] + Math.min(sec, dur - 0.1)) * 30);
    const file = resolve(out, `s${String(i + 1).padStart(3, '0')}.png`);
    try { await renderStill({serveUrl, composition: comp, inputProps: props, frame, scale: 0.5, output: file, puppeteerInstance: browser}); done.push({shot: i + 1, file}); console.log('ok', i + 1); }
    catch (e: any) { console.log('FAIL', i + 1, String(e.message).slice(0, 160)); }
  }
} finally { await browser.close({silent: true}); }
writeFileSync(resolve('out/history_format/scaffold3/picks.json'), JSON.stringify(done.map((d) => ({...d, kind: `${draft.shots[d.shot - 1].template}${draft.shots[d.shot - 1].kind ? ':' + draft.shots[d.shot - 1].kind : ''}`, line: draft.shots[d.shot - 1].note})), null, 1));
