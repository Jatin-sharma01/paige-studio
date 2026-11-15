// scratch: compile the sheet ignoring gate errors and write out/obama_bailout/history_props_test.json (retired voter looks mapped to pack:voter_old)
import {readFileSync,writeFileSync} from 'node:fs';
import {compileBeats,visemes,type BeatSheet,type Word} from '../../../engine/src/history/beats';
const dir='projects/obama_bailout';
const sheet=JSON.parse(readFileSync(dir+'/beats.json','utf8')) as BeatSheet;
const words=JSON.parse(readFileSync(dir+'/'+sheet.words,'utf8')) as Word[];
const out=compileBeats(sheet,words);
let j=JSON.stringify({shots:out.shots,audio:sheet.audio,visemes:visemes(words)});
j=j.replace(/"look":"voter_f"/g,'"look":"pack:voter_old"').replace(/"look":"voter"/g,'"look":"pack:voter_old"');
writeFileSync('out/obama_bailout/history_props_test.json',j);
console.log('shots',out.shots.length,'errors with ERROR:',out.warnings.filter(w=>w.startsWith('ERROR')).length);
