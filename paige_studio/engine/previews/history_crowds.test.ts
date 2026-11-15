import assert from 'node:assert/strict';
import {crowdPlan} from '../src/history/CrowdLayer';
import {propPackWarnings} from '../src/history/propPackChecks';
for(const layout of ['arc','rows','queue','march','ring','stands','blob'] as const){
 const people=crowdPlan({count:80,layout,looks:[{look:'soldier_modern',weight:1}]});
 for(const a of people){
  const nearest=people.filter(b=>a!==b).sort((b,c)=>Math.hypot(b.x-a.x,b.y-a.y)-Math.hypot(c.x-a.x,c.y-a.y))[0];
  assert.notEqual(JSON.stringify(a.look.recipe),JSON.stringify(nearest.look.recipe));
 }
}
assert.equal(crowdPlan({layout:'rows',count:30,signs:[{symbol:'heart',share:1/3}]}).filter(p=>p.decoration).length,10);
assert.ok(propPackWarnings([{crowd:{layout:'rows',count:30,signs:[{text:'one two three four five six seven'}]}}]).some(s=>s.includes('six words')));
import {clearSign,signOverlaps} from '../src/history/crowdLayout';
const planted={x:90,y:90,w:70,h:80};
assert.equal(signOverlaps(planted,clearSign(90,90,100,50,[planted])!),false);
import {compileBeats} from '../src/history/beats';
const compiled=compileBeats({words:'fixture',shots:[{from:'wait',template:'scene',set:{kind:'exterior'},crowd:{layout:'march',count:40,reactions:[{at:'@start',react:'scatter'}],spotlight:{index:12,at:'@start'}}}]},[{word:'wait',start:0,end:.5},{word:'start',start:1,end:2}]);
assert.deepEqual(compiled.errors,[]);
const shot=compiled.shots[0] as import('../src/history/Scene').SceneShotBody;
assert.ok(shot.crowd && 'layout' in shot.crowd);
assert.equal(shot.crowd.reactions?.[0].at,1);
assert.equal(shot.crowd.spotlight?.at,1);

const ceiling={x:100,y:50,w:200,h:100};
const beside=clearSign(100,15,60,30,[ceiling]);
assert.ok(beside && beside.y>=15 && !signOverlaps(ceiling,beside));
assert.equal(clearSign(100,15,60,30,[{x:960,y:540,w:1920,h:1080}]),undefined);

import {layoutWarnings} from '../src/history/layout';
const packedScene={template:'scene' as const,dur:2,set:{kind:'exterior' as const},crowd:{layout:'rows' as const,count:12,signs:[{symbol:'heart' as const,share:1}]},actors:Array.from({length:36},(_,i)=>({look:'judge',x:(i%12)*175,scale:[1.1,1.9,2.8][Math.floor(i/12)]}))};
assert.ok(layoutWarnings([packedScene]).some(w=>w.includes('crowd.signs')));
