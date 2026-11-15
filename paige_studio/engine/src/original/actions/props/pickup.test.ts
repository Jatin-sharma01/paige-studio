import assert from 'node:assert/strict';
import {pickupAt} from './pickup';
import {bodyAt} from '../../rig/posture';
import {contactWrist} from '../../rig/contact';
import {armReach} from '../../rig/clothing';
import {WORKER} from './toolMotion';
import type {Point} from '../../rig/motion';

for(let t=0;t<6;t+=1/240) {
  const a=pickupAt(t),b=pickupAt(t+1/240);
  const body=bodyAt({t,walking:false});
  const aim=contactWrist(a.wrist,WORKER.x,WORKER.y,WORKER.scale,1,body.bob,body.rotation);
  const target:Point=[12+(aim[0]-12)*a.reach,505+(aim[1]-505)*a.reach];
  const solved=armReach([-2,386],target);
  assert.ok(Math.hypot(target[0]-solved.wrist[0],target[1]-solved.wrist[1])<1e-7,`Pickup reach clamped at ${t}`);
  if(a.grip>0) assert.equal(a.reach,1,'Grip before wrist arrives / after withdrawal');
  if(a.owner==='bench') assert.deepEqual(a.wrist,[755,490],'Unheld tool moves');
  if(Math.hypot(...[a.wrist[0]-755,a.wrist[1]-490])>1e-7) assert.equal(a.grip,1,'Tool moves before full grip');
  assert.ok(Math.hypot(a.wrist[0]-b.wrist[0],a.wrist[1]-b.wrist[1])<0.3,'Pickup teleports');
  assert.ok(Math.abs(a.angle-b.angle)<0.5,'Pickup angle jumps');
}
assert.equal(pickupAt(0).grip,0);assert.equal(pickupAt(6).grip,0);
assert.deepEqual(pickupAt(0).wrist,pickupAt(6).wrist);
const a=pickupAt(2);pickupAt(0);assert.deepEqual(pickupAt(2),a);
console.log('Pickup/place ownership, grip, reach, continuity and seek checks passed.');
