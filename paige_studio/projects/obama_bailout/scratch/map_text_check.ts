// Usage (from paige_studio): npx tsx projects/obama_bailout/scratch/map_text_check.ts [--raw]
// Compiles beats.json in memory (writes nothing) and checks the lettering boxes of every map shot.
// --raw = lettering exactly where the old drawing code put it (no nudging).
import {readFileSync} from 'node:fs';
import {compileBeats, type BeatSheet, type Word} from '../../../engine/src/history/beats';
import {boxesOverlap, mapTextPlan, MARGIN} from '../../../engine/src/history/autoLayout';

const raw = process.argv.includes('--raw');
const dir = 'projects/obama_bailout';
const sheet = JSON.parse(readFileSync(`${dir}/beats.json`, 'utf8')) as BeatSheet;
const words = JSON.parse(readFileSync(`${dir}/${sheet.words}`, 'utf8')) as Word[];
const out = compileBeats(sheet, words);
let shots = 0, total = 0, bad = 0;
out.shots.forEach((s: any, i) => {
  if (s.template !== 'map') return;
  shots++;
  const {placed, fixed} = mapTextPlan(s, 1920, s.dur, true, raw);
  const issues: string[] = [];
  for (let k = 0; k < 3; k++) {
    placed.forEach((a, n) => {
      const b = a.boxes[k];
      if (b.x0 < MARGIN - 1 || b.x1 > 1920 - MARGIN + 1 || b.y0 < 40 || b.y1 > 1040) issues.push(`${a.key} leaves frame/margin @${k}`);
      placed.slice(n + 1).forEach((c) => { if (boxesOverlap(b, c.boxes[k], 4)) issues.push(`${a.key} x ${c.key} @${k}`); });
      fixed[k].forEach((f) => { if (boxesOverlap(b, f, 4)) issues.push(`${a.key} x ${f.name} @${k}`); });
    });
  }
  const u = [...new Set(issues)];
  total += placed.length; bad += u.length;
  console.log(`shot ${i + 1}: ${placed.map((p) => `${p.key}[${Math.round(p.boxes[0].x0)},${Math.round(p.boxes[0].y0)}-${Math.round(p.boxes[0].x1)},${Math.round(p.boxes[0].y1)}]`).join(' ') || '(no lettering)'} => ${u.length ? u.join('; ') : 'ok'}`);
});
console.log(`${raw ? 'RAW' : 'PLACED'}: ${shots} map shots, ${total} lettering boxes, ${bad} problems`);
