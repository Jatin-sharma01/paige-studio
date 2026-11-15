import {readFileSync,writeFileSync} from 'node:fs';
const file='projects/obama_bailout/beats.json';
const sheet=JSON.parse(readFileSync(file,'utf8'));
sheet.shots[65].labels=[...(sheet.shots[65].labels??[]),{text:'Obama',at:'@Obama',place:[-82,44.45],size:48}];
sheet.shots[112].actors[0].keys=[{at:'@locked down',pose:'cheer',face:'happy'}];
sheet.shots[144].labels.push({text:'McCain',at:'@McCain',place:[-82,46],size:48});
writeFileSync(file,JSON.stringify(sheet,null,2)+'\n');
