// npm run sheet <project>: one picture of every scene (60% of the way in) on a
// single page, out/<project>/sheet.html, for a quick look without playing it.
// The pictures are also saved as out/<project>/sheet/<scene id>.jpg, so an agent
// without the review page can look at its work.
import {existsSync, mkdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {loadProps, projectDir, ROOT} from './project';
import {Stills} from './stills';

const name = process.argv[2];
const dir = projectDir(name);
const props = loadProps(name);
const fps = props.fps ?? 30;
const out = join(ROOT, 'out', name);
mkdirSync(join(out, 'sheet'), {recursive: true});

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const mmss = (t: number) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;

// scenes whose clips aren't made yet (globe shots still rendering) are skipped, not fatal
const missing = (sc: (typeof props.scenes)[number]) =>
  (JSON.stringify(sc).match(/"file":"[^"]+\.(mp4|webm|mov)"/g) ?? []).some((m) => !existsSync(join(dir, m.split('"')[3])));
const ready = props.scenes.filter((sc) => !missing(sc));
if (ready.length < props.scenes.length) console.log(`Skipping ${props.scenes.length - ready.length} scene(s) whose clips aren't made yet.`);
const frames = ready.map((s) => Math.round((s.start + (s.end - s.start) * 0.6) * fps));
console.log(`Rendering ${frames.length} stills for ${name}...`);
await new Stills(name, dir).many(frames, {
  scale: 0.4,
  onFrame: (i, jpg) => {
    writeFileSync(join(out, 'sheet', `${ready[i].id}.jpg`), jpg);
    process.stdout.write(`\r  ${i + 1}/${frames.length}`);
  },
});

const cards = props.scenes
  .map(
    (s) => `<figure><img src="sheet/${esc(s.id)}.jpg" loading="lazy"><figcaption><b>${esc(s.id)}</b> ${mmss(s.start)}–${mmss(s.end)}<br><span>${esc(s.layout)}${s.template ? ` · ${esc(s.template)}` : ''}</span><br>${esc(s.note ?? '')}</figcaption></figure>`,
  )
  .join('\n');
writeFileSync(
  join(out, 'sheet.html'),
  `<!doctype html><meta charset="utf-8"><title>${esc(props.title ?? name)} · scenes</title>
<style>body{background:#121419;color:#ebe6da;font:14px system-ui;margin:20px}h1{font-weight:normal}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}figure{margin:0;background:#1b1e25;border-radius:8px;overflow:hidden}img{width:100%;display:block;aspect-ratio:16/9;background:#000}figcaption{padding:8px 10px}span{color:#9a9fae}</style>
<h1>${esc(props.title ?? name)}</h1><main>${cards}</main>`,
);
console.log(`\nWrote out/${name}/sheet.html`);
