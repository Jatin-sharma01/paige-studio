// Stills of the moments a contact sheet misses: for each chosen scene its 60% frame and its last frame, so a number that never
// lands or a panel that overflows shows up. Writes <out dir>/<scene id>_a.jpg (60%) and _b.jpg (last).
//   npx tsx projects/motion_lab/scratch/moments.ts <project> <out dir> <regex on template, id or note> [scale]
import {mkdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {loadProps, projectDir} from '../../../cli/project';
import {Stills} from '../../../cli/stills';

const [name, out, pattern, scaleArg] = process.argv.slice(2);
mkdirSync(out, {recursive: true});
const props = loadProps(name);
const fps = props.fps ?? 30;
const re = new RegExp(pattern, 'i');
const chosen = props.scenes.filter((s) => re.test(s.template ?? '') || re.test(s.id) || re.test(s.note ?? ''));
const jobs: {file: string; frame: number}[] = [];
for (const s of chosen) {
  const from = Math.round(s.start * fps);
  const to = Math.round(s.end * fps);
  jobs.push({file: `${s.id}_a.jpg`, frame: from + Math.round((to - from) * 0.6)});
  jobs.push({file: `${s.id}_b.jpg`, frame: to - 2});
}
console.log(`${chosen.length} scenes: ${chosen.map((s) => s.id).join(' ')}`);
await new Stills(name, projectDir(name)).many(jobs.map((j) => j.frame), {
  scale: Number(scaleArg ?? 0.5),
  onFrame: (i, jpg) => writeFileSync(join(out, jobs[i].file), jpg),
});
console.log('wrote', jobs.length);
process.exit(0);
