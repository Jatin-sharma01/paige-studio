import assert from 'node:assert/strict';
import {crateCounterAt,COUNTER_ACTOR,COUNTER_CRATE,COUNTER_TOP} from './crateCounter';
import {bodyAt} from '../../rig/posture';
import {contactWrist} from '../../rig/contact';
import {armReach} from '../../rig/clothing';
for(let t=0;t<=6;t+=1/240) {
  const a=crateCounterAt(t),b=crateCounterAt(t+1/240),body=bodyAt({t,walking:false,reaction:a.reaction});
  assert.ok(a.origin[1]+72<=COUNTER_TOP+1e-8,'Crate penetrates counter');
  if(a.owner==='counter') assert.deepEqual(a.origin,COUNTER_CRATE.rest);
  for(let i=0;i<2;i++) {
    const point=a.wrists[i],target=contactWrist(point,COUNTER_ACTOR.x,COUNTER_ACTOR.y,1,1,body.bob,body.rotation);
    const wrist=armReach([-2,386],target).wrist;
    assert.ok(Math.hypot(wrist[0]-target[0],wrist[1]-target[1])<1e-7,`Counter arm clamped at ${t}`);
    if(a.lift>0) assert.ok(Math.hypot(point[0]-a.origin[0]-COUNTER_CRATE.grips[i][0],point[1]-a.origin[1]-COUNTER_CRATE.grips[i][1])<1e-7,'Airborne crate without two-hand contact');
    assert.ok(Math.hypot(b.wrists[i][0]-point[0],b.wrists[i][1]-point[1])<2,'Hand jumps');
  }
}
assert.equal(crateCounterAt(1.5).reach,1);assert.equal(crateCounterAt(4.3).reach,1);
assert.equal(crateCounterAt(5.5).reach,0);
const saved=crateCounterAt(2.4);crateCounterAt(5.8);assert.deepEqual(crateCounterAt(2.4),saved);
console.log('Crate support, acquire/lift/replace/release ownership, two-hand reach, continuity and seeking checks passed.');
