import assert from 'node:assert/strict';
import {contactWrist} from '../../rig/contact';
import {handshakeAt, handshakeLeanAt} from './handshake';
import {bodyAt} from '../../rig/posture';
import {armReach} from '../../rig/clothing';
import type {Point} from '../../rig/motion';
assert.equal(handshakeAt(0).reach,0);
assert.equal(handshakeAt(6).reach,0);
assert.equal(handshakeAt(2).clasp,1);
for(let t=1.3;t<=3.7;t+=1/120) {
  const a=handshakeAt(t);
  for(const [i,actor] of [{x:490,facing:1 as const,phase:0},{x:790,facing:-1 as const,phase:0.7}].entries()) {
    const body=bodyAt({t:t+actor.phase,walking:false,reaction:-handshakeLeanAt(t,i as 0|1)});
    const world:Point=[a.point[0]-actor.facing*13,a.point[1]];
    const target=contactWrist(world,actor.x,840,1.3,actor.facing,body.bob,body.rotation,body.x-240);
    const solved=armReach([-2,386],target);
    assert.ok(Math.hypot(solved.wrist[0]-target[0],solved.wrist[1]-target[1])<1e-7,'Contact outside arm reach');
    const angle=body.rotation*Math.PI/180;
    const rotatedX=Math.cos(angle)*solved.wrist[0]-Math.sin(angle)*(solved.wrist[1]-535);
    const rotatedY=Math.sin(angle)*solved.wrist[0]+Math.cos(angle)*(solved.wrist[1]-535)+535;
    assert.ok(Math.abs(actor.x+(body.x-240+rotatedX)*1.3*actor.facing-world[0])<1e-7);
    assert.ok(Math.abs(840+(rotatedY+body.bob-754)*1.3-world[1])<1e-7);
  }
}
for(let t=0;t<6;t+=1/120) {
  const a=handshakeAt(t), b=handshakeAt(t+1/120);
  assert.ok(a.clasp>=0 && a.clasp<=1);
  assert.ok(Math.abs(a.point[1]-b.point[1])<0.6,'Shake path jumps');
  for(const actor of [0,1] as const) {
    const lean=handshakeLeanAt(t,actor);
    assert.ok(lean>=0 && lean<=0.45);
    assert.ok(Math.abs(lean-handshakeLeanAt(t+1/120,actor))<0.007,'Torso lean jumps');
  }
}
// Exercise moving roots, mirroring and rotation independently of the handshake.
// Forward points use the SVG transform equations, then recover local coordinates.
for(const facing of [-1,1] as const) for(const scale of [0.6,1.3,2]) {
  for(let t=0;t<3;t+=1/30) {
    const body=bodyAt({t,walking:true,reaction:Math.sin(t)*0.8});
    const local:Point=[50,430], angle=body.rotation*Math.PI/180;
    const x=Math.cos(angle)*local[0]-Math.sin(angle)*(local[1]-535);
    const y=Math.sin(angle)*local[0]+Math.cos(angle)*(local[1]-535)+535;
    const world:Point=[490+(body.x-240+x)*scale*facing,840+(y+body.bob-754)*scale];
    const recovered=contactWrist(world,490,840,scale,facing,body.bob,body.rotation,body.x-240);
    assert.ok(Math.hypot(recovered[0]-local[0],recovered[1]-local[1])<1e-7,'Moving/leaning contact transform drift');
  }
}
assert.equal(handshakeLeanAt(0,0),0);
assert.equal(handshakeLeanAt(6,1),0);
console.log('Leaning handshake contact, arm reach, moving/mirrored transforms and continuity checks passed.');
