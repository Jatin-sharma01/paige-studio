import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve,join,sep} from 'node:path';
import {scaffold} from '../engine/src/history/scaffold';
import {compileBeats,shotMix} from '../engine/src/history/beats';
import {qualityGates,gateTable} from '../engine/src/history/gates';
const project=process.argv[2];if(!project||!/^[\w-]+$/.test(project))throw new Error('Usage: npm run scaffold -- project');
const dir=resolve('projects',project),source=JSON.parse(readFileSync(join(dir,'beats.json'),'utf8'));
const words=JSON.parse(readFileSync(join(dir,source.words),'utf8')),script=readFileSync(join(dir,'script.md'),'utf8');
const menu=readFileSync('ENGINE_MENU.md','utf8');const allowed=new Set([...menu.matchAll(/`([^`]+)`/g)].map(m=>m[1]));
// Named set lists are comma-separated generated menu sections.
for(const line of menu.split('\n'))if(/^[a-z_]+, [a-z_]+/.test(line))line.split(', ').forEach(k=>allowed.add(k));
const result=scaffold(script,words,allowed);result.sheet.words=source.words;result.sheet.audio=source.audio;
const out=resolve('out/history_format/scaffold',project);if(!out.startsWith(resolve('out')+sep))throw new Error('Output must stay in out/');mkdirSync(out,{recursive:true});
const compiled=compileBeats(result.sheet,words);
writeFileSync(join(out,'beats_draft.json'),JSON.stringify(result.sheet,null,2)+'\n');writeFileSync(join(out,'standins_draft.json'),JSON.stringify(result.standins,null,2)+'\n');
writeFileSync(join(out,'beats_draft_pictures.md'),'# Draft picture requests\n\n'+result.requests.join('\n')+'\n');
writeFileSync(join(out,'source_spans.json'),JSON.stringify(result.sources,null,2));
const report=`Draft only: ${result.sheet.shots.length} shots; ${result.sheet.shots.filter(r=>r.verify).length} verify flags; ${compiled.errors.length} compiler errors.\n\n${shotMix(compiled.shots).table.join('\n')}\n\n${gateTable(qualityGates(compiled).filter(g=>g.name.startsWith('Rhythm')))}\n\n${compiled.errors.join('\n')}`;
writeFileSync(join(out,'draft_report.md'),report);console.log(report);
