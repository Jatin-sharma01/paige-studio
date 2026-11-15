import {readFileSync} from 'node:fs';
import {placeLabels} from '../../../engine/src/history/autoLayout';
const p=JSON.parse(readFileSync('out/obama_bailout/history_props_test.json','utf8'));
for(const n of process.argv.slice(2).map(Number)){const s=p.shots[n-1];console.log(n,s.dur,JSON.stringify(placeLabels(s).map(l=>({x:Math.round(l.x),y:l.y,sz:Math.round(l.size),from:l.from,to:l.to,ok:l.ok,b:[l.box.x0,l.box.y0,l.box.x1,l.box.y1].map(Math.round)}))));}
