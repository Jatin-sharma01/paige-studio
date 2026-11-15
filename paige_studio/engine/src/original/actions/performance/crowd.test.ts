import assert from 'node:assert/strict';
import {crowdBlocking,crowdPerformance} from './crowd';
import {armReach} from '../../rig/clothing';
const actors=crowdBlocking();assert.equal(actors.length,18);assert.equal(new Set(actors.map(a=>a.id)).size,18);
for(let i=0;i<actors.length;i++) {
  const a=actors[i];assert.ok(a.x>70 && a.x<1850 && a.ground<=1030);if(i)assert.ok(a.ground>=actors[i-1].ground,'Draw in depth order');
  for(let j=0;j<=2880;j++) {
    const t=j/240,p=crowdPerformance(t,a.id);
    assert.deepEqual(p,crowdPerformance(t,a.id),'Seeking changes crowd pose');
    if(p.frontHandTarget){const r=armReach([-2,386],p.frontHandTarget);assert.ok(Math.hypot(r.wrist[0]-p.frontHandTarget[0],r.wrist[1]-p.frontHandTarget[1])<1e-6);}
    if(j){const prev=crowdPerformance(t-1/240,a.id);assert.ok(Math.abs(prev.gesture-p.gesture)<.02);if(prev.frontHandTarget && p.frontHandTarget)assert.ok(Math.hypot(prev.frontHandTarget[0]-p.frontHandTarget[0],prev.frontHandTarget[1]-p.frontHandTarget[1])<4,'Hand jumps at cycle boundary');}
  }
}
const speakers=actors.filter(a=>a.id%3===0 && a.id%5!==0);
assert.equal(new Set(speakers.map(a=>JSON.stringify(Array.from({length:49},(_,i)=>crowdPerformance(i/4,a.id).gesture.toFixed(3))))).size,speakers.length,'Actors share the same gesture trajectory');
console.log('Original crowd depth/blocking, deterministic stagger, continuous hand paths and reach pass. Standing feet use the existing planted idle rig.');
