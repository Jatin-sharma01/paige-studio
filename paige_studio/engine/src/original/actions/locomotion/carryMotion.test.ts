import assert from 'node:assert/strict';
import {carryAt,CARRIER,CRATE_GRIPS} from './carryMotion';
import {bodyAt} from '../../rig/posture';
import {contactWrist} from '../../rig/contact';
import {armReach} from '../../rig/clothing';
for(let t=0;t<=6;t+=1/240) {
  const a=carryAt(t),body=bodyAt({t,walking:true,reaction:a.reaction});
  assert.ok(Math.abs(a.distance-(body.x-240))<1e-8,'Load and actor travel diverge');
  for(const [point,grip] of [[a.nearWrist,CRATE_GRIPS.near],[a.farWrist,CRATE_GRIPS.far]]) {
    assert.ok(Math.hypot(point[0]-a.origin[0]-grip[0],point[1]-a.origin[1]-grip[1])<1e-8,'Hand loses crate grip');
    const target=contactWrist(point,CARRIER.x,CARRIER.y,1,1,body.bob,body.rotation,body.x-240);
    const solved=armReach([-2,386],target);
    assert.ok(Math.hypot(solved.wrist[0]-target[0],solved.wrist[1]-target[1])<1e-7,`Carry arm stretched at ${t}`);
    assert.ok(Math.abs(Math.hypot(solved.elbow[0]+2,solved.elbow[1]-386)-70)<1e-7);
    assert.ok(Math.abs(Math.hypot(solved.wrist[0]-solved.elbow[0],solved.wrist[1]-solved.elbow[1])-67)<1e-7);
  }
  assert.ok(a.origin[1]+75<CARRIER.y-220,'Crate reaches floor/leg zone');
}
const pose=carryAt(2);carryAt(5);assert.deepEqual(carryAt(2),pose);
console.log('Crate carry shared travel, two-hand grip, arm reach/length, clearance and seek checks passed.');
