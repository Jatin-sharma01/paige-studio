import assert from 'node:assert/strict';
import {journeyAt} from './journey';
import {bodyAt} from '../../rig/posture';
import {kneeAt} from '../../rig/motion';
import {carryAt,CARRIER} from './carryMotion';
import {contactWrist} from '../../rig/contact';
import {armReach} from '../../rig/clothing';
const dt=1/240;
for(let t=0;t<=6;t+=dt) {
  const move=journeyAt(t),next=journeyAt(t+dt),pose=move.pose;
  assert.ok(pose.feet.some(f=>Math.abs(f[1]-740)<1e-8),'Both feet airborne');
  for(let index=0;index<2;index++) {
    const f=pose.feet[index],n=next.pose.feet[index];
    if(f[1]===740 && n[1]===740) assert.equal(f[0],n[0],'Planted foot slid');
    assert.ok(f[1]<=740+1e-8,'Foot penetrated floor');
    const knee=kneeAt([pose.x,pose.pelvis],f);
    assert.ok(Math.abs(Math.hypot(knee[0]-pose.x,knee[1]-pose.pelvis)-118)<1e-7);
    assert.ok(Math.abs(Math.hypot(knee[0]-f[0],knee[1]-f[1])-118)<1e-7);
  }
  assert.ok(next.pose.x>=pose.x,'Root reversed');
  const a=carryAt(t,'journey'),body=bodyAt({t,walking:true,locomotion:move,reaction:a.reaction});
  assert.ok(Math.abs(body.x-240-pose.x)<1e-8,'Body root disagrees with journey pose');
  for(const point of [a.nearWrist,a.farWrist]) {
    const target=contactWrist(point,CARRIER.x,CARRIER.y,1,1,body.bob,body.rotation,pose.x),wrist=armReach([-2,386],target).wrist;
    assert.ok(Math.hypot(wrist[0]-target[0],wrist[1]-target[1])<1e-7,'Carry reach clamped');
  }
}
assert.deepEqual(journeyAt(0).pose,journeyAt(.6).pose);
assert.deepEqual(journeyAt(3.2).pose,journeyAt(6).pose);
for(const t of [.65,.75,1.23,1.35,1.83,1.95,2.43,2.55,3.03,3.15]) {
  const a=journeyAt(t-1e-6),b=journeyAt(t+1e-6);
  assert.ok(Math.abs(a.pose.x-b.pose.x)<.001,'Root jumps');
  for(let i=0;i<2;i++) assert.ok(Math.hypot(a.pose.feet[i][0]-b.pose.feet[i][0],a.pose.feet[i][1]-b.pose.feet[i][1])<.002,'Foot jumps');
}
console.log('Journey stance locking, support, leg lengths, start/stop continuity and loaded arm reach checks passed.');
