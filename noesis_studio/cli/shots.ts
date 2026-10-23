// npm run shots <name> [ids]: every scene as its own silent MP4 in out/<name>/shots/, for editing in DaVinci Resolve
// (owner, 24 Oct: transitions are decided in Resolve). Also writes shots.edl, which lays the clips on a timeline at
// their exact frames so they line up with the voice-over. Clips already on disk are skipped, so a stopped run resumes.
import {existsSync, mkdirSync, renameSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {bundle} from '@remotion/bundler';
import {openBrowser, renderMedia, selectComposition} from '@remotion/renderer';
import {loadProps, projectDir, ROOT} from './project';

const [name, ...only] = process.argv.slice(2);
const dir = projectDir(name);
const props = loadProps(name);
const FPS = 24;
const out = join(ROOT, 'out', name, 'shots');
mkdirSync(out, {recursive: true});

const tc = (f: number) => [f / FPS / 3600, (f / FPS / 60) % 60, (f / FPS) % 60, f % FPS].map((n) => String(Math.floor(n)).padStart(2, '0')).join(':');
const shots = props.scenes.map((s, i) => {
  const from = Math.round(s.start * FPS);
  const to = Math.round(s.end * FPS) - 1;
  return {id: s.id, n: i + 1, from, to, file: `${String(i + 1).padStart(3, '0')}_${s.id}.mp4`};
});

// CMX 3600 EDL: each clip from its first frame, laid on the record timeline at the scene's own time
const edl = [`TITLE: ${name} shots`, 'FCM: NON-DROP FRAME', ''];
for (const s of shots) {
  const len = s.to - s.from + 1;
  edl.push(`${String(s.n).padStart(3, '0')}  AX       V     C        ${tc(0)} ${tc(len)} ${tc(s.from)} ${tc(s.to + 1)}`, `* FROM CLIP NAME: ${s.file}`, '');
}
writeFileSync(join(out, 'shots.edl'), edl.join('\n'));
writeFileSync(join(out, 'shots.csv'), 'n,id,file,start_frame,end_frame,frames\n' + shots.map((s) => `${s.n},${s.id},${s.file},${s.from},${s.to},${s.to - s.from + 1}`).join('\n') + '\n');

const todo = shots.filter((s) => (only.length ? only.includes(s.id) : true) && !existsSync(join(out, s.file)));
console.log(`${shots.length} shots, ${todo.length} to render into ${out}`);

const serveUrl = await bundle({entryPoint: join(ROOT, 'engine', 'src', 'index.ts'), rootDir: ROOT, publicDir: dir, outDir: join(ROOT, 'out', name, '.bundle'), enableCaching: true});
const inputProps = props as unknown as Record<string, unknown>;
const browserExecutable = process.env.NOESIS_BROWSER || null;
const browser = await openBrowser('chrome', {browserExecutable, chromiumOptions: {gl: (process.env.NOESIS_GL as 'angle') || undefined}});
const composition = await selectComposition({serveUrl, id: 'Episode', inputProps, browserExecutable, puppeteerInstance: browser});
const t0 = Date.now();
for (const [i, s] of todo.entries()) {
  const tmp = join(out, `.part_${s.file}`);
  await renderMedia({serveUrl, composition, inputProps, codec: 'h264', crf: 16, muted: true, frameRange: [s.from, s.to], outputLocation: tmp, concurrency: Number(process.env.NOESIS_CONCURRENCY || 4), chromiumOptions: {gl: (process.env.NOESIS_GL as 'angle') || undefined}, browserExecutable, puppeteerInstance: browser});
  renameSync(tmp, join(out, s.file));
  const min = (Date.now() - t0) / 60000;
  console.log(`[${i + 1}/${todo.length}] ${s.file} (${s.to - s.from + 1} frames) ${min.toFixed(1)} min, about ${((min / (i + 1)) * (todo.length - i - 1)).toFixed(0)} min left`);
}
await browser.close({silent: true});
console.log('done');
