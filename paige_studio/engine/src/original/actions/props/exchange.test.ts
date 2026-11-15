import assert from 'node:assert/strict';
import {documentGrip, exchangeAt} from './exchange';
import {bodyAt} from '../../rig/posture';
import {contactWrist} from '../../rig/contact';
import {armReach} from '../../rig/clothing';
import type {Point} from '../../rig/motion';

assert.equal(exchangeAt(0).owner,'giver');
assert.equal(exchangeAt(2.2).owner,'both');
assert.equal(exchangeAt(5).owner,'receiver');
assert.equal(exchangeAt(0).receiverGrip,0);
assert.equal(exchangeAt(5).giverGrip,0);
assert.equal(exchangeAt(5).receiverGrip,1);
for(let t=0;t<=6;t+=1/120) {
  const a=exchangeAt(t), b=exchangeAt(t+1/120);
  assert.ok(a.giverGrip>0 || a.receiverGrip===1,'Prop released before receiver holds it');
  assert.ok(Math.hypot(b.center[0]-a.center[0],b.center[1]-a.center[1])<1.5,'Prop teleports');
  assert.ok(Math.abs(a.angle-b.angle)<0.1,'Prop angle jumps');
  const actors=[
    {x:460,facing:1 as const,phase:0,side:-1 as const,reach:a.giverReach,grip:a.giverGrip,lean:a.giverLean},
    {x:820,facing:-1 as const,phase:0.7,side:1 as const,reach:a.receiverReach,grip:a.receiverGrip,lean:a.receiverLean},
  ];
  for(const actor of actors) {
    const grip=documentGrip(a.center,a.angle,actor.side);
    assert.ok(Math.abs(Math.hypot(grip[0]-a.center[0],grip[1]-a.center[1])-Math.hypot(45,14))<1e-7,'Grip slides over prop');
    const wrist:Point=[grip[0]-actor.facing*10,grip[1]];
    const body=bodyAt({t:t+actor.phase,walking:false,reaction:-actor.lean});
    const aim=contactWrist(wrist,actor.x,840,1.3,actor.facing,body.bob,body.rotation,body.x-240);
    const target:Point=[12+(aim[0]-12)*actor.reach,505+(aim[1]-505)*actor.reach];
    const solved=armReach([-2,386],target);
    assert.ok(Math.hypot(solved.wrist[0]-target[0],solved.wrist[1]-target[1])<1e-7,`Arm target clamped at ${t}`);
    if(actor.grip>0) assert.equal(actor.reach,1,'Grip drawn before wrist reaches prop');
  }
}
// Render seeks must not mutate ownership or accumulate movement.
const atTwo=exchangeAt(2);
exchangeAt(5);exchangeAt(0);
assert.deepEqual(exchangeAt(2),atTwo);
console.log('Document exchange ownership, grip attachment, reach, continuity and seek checks passed.');
