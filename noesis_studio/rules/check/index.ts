// npm run check <project>: prints every problem, grouped by scene. Exits with
// an error code when anything blocks the render, so agents can't skip it.
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {projectDir} from '../../cli/project';
import {checkProject, type Issue} from './check';

const name = process.argv[2];
const issues = checkProject(name);
let sceneOrder: string[] = [];
try {
  sceneOrder = JSON.parse(readFileSync(join(projectDir(name), 'scenes.json'), 'utf8')).scenes.map((s: {id: string}) => s.id);
} catch {
  // the checker already reported the broken file
}
const rank = (i: Issue) => (i.scene ? sceneOrder.indexOf(i.scene) : -1);
const icon = {error: 'ERROR', warn: 'warn ', note: 'note '};
const order = {error: 0, warn: 1, note: 2};
const byScene = new Map<string, Issue[]>();
for (const i of [...issues].sort((a, b) => rank(a) - rank(b) || order[a.level] - order[b.level])) {
  const k = i.scene ?? 'whole video';
  byScene.set(k, [...(byScene.get(k) ?? []), i]);
}
for (const [scene, list] of byScene) {
  console.log(`\n${scene}`);
  for (const i of list) {
    console.log(`  ${icon[i.level]} ${i.rule}  ${i.msg}${i.where ? `  [${i.where}]` : ''}`);
    if (i.fix) console.log(`               fix: ${i.fix}`);
  }
}
const count = (l: Issue['level']) => issues.filter((i) => i.level === l).length;
console.log(`\n${count('error')} errors, ${count('warn')} warnings, ${count('note')} notes. Rules are explained in rules/RULES.md.`);
process.exit(count('error') ? 1 : 0);
