import assert from 'node:assert/strict';
import {HAMMER_FACE, HAMMER_IMPACTS, WORKER, hammerAt, nailTopAt} from './toolMotion';
import {rotateToolPoint} from '../../rig/geometry';
import {bodyAt} from '../../rig/posture';
import {contactWrist} from '../../rig/contact';
import {armReach} from '../../rig/clothing';

for(const impact of HAMMER_IMPACTS) {
  const a=hammerAt(impact),offset=rotateToolPoint(HAMMER_FACE,a.angle);
  const nail=nailTopAt(impact);
  assert.ok(Math.hypot(a.wrist[0]+offset[0]*WORKER.scale-nail[0],a.wrist[1]+offset[1]*WORKER.scale-nail[1])<1e-7,'Hammer misses contact');
}
for(let t=0;t<6;t+=1/240) {
  const a=hammerAt(t),b=hammerAt(t+1/240);
  const body=bodyAt({t,walking:false,reaction:a.reaction});
  const target=contactWrist(a.wrist,WORKER.x,WORKER.y,WORKER.scale,1,body.bob,body.rotation);
  const solved=armReach([-2,386],target);
  assert.ok(Math.hypot(solved.wrist[0]-target[0],solved.wrist[1]-target[1])<1e-7,`Unreachable working wrist at ${t}`);
  // Attachment rotation is local, while the authored hammer angle is on stage.
  const offset=rotateToolPoint(HAMMER_FACE,a.angle-body.rotation);
  const local=[solved.wrist[0]+offset[0],solved.wrist[1]+offset[1]];
  const worldOffset=rotateToolPoint([local[0],local[1]-535],body.rotation);
  const world=[WORKER.x+worldOffset[0]*WORKER.scale,WORKER.y+(worldOffset[1]+535+body.bob-754)*WORKER.scale];
  const expected=rotateToolPoint(HAMMER_FACE,a.angle);
  assert.ok(Math.hypot(world[0]-a.wrist[0]-expected[0]*WORKER.scale,world[1]-a.wrist[1]-expected[1]*WORKER.scale)<1e-7,'Tool drifts under torso lean');
  assert.ok(Math.hypot(a.wrist[0]-b.wrist[0],a.wrist[1]-b.wrist[1])<1.6,'Wrist jumps');
  assert.ok(Math.abs(a.angle-b.angle)<2.5,'Tool angle jumps');
  assert.ok(nailTopAt(t+1/240)[1]>=nailTopAt(t)[1],'Nail rises after a strike');
}
assert.equal(nailTopAt(0)[1],520);
assert.equal(nailTopAt(6)[1],529);
const pose=hammerAt(2);
hammerAt(5);hammerAt(0);
assert.deepEqual(hammerAt(2),pose);
console.log('Hammer contact, reach, attachment rotation, continuity and seek checks passed.');
