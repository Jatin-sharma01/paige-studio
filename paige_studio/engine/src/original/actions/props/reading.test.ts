import assert from 'node:assert/strict';
import {readingAt, READER, PAPER_WRIST, POINTING_TIP} from './reading';
import {bodyAt} from '../../rig/posture';
import {contactWrist} from '../../rig/contact';
import {rotateToolPoint} from '../../rig/geometry';
import {armReach} from '../../rig/clothing';
import type {Point} from '../../rig/motion';

for(let t=0;t<6;t+=1/120) {
  const a=readingAt(t),b=readingAt(t+1/120),body=bodyAt({t,walking:false});
  const local=(p:Point)=>contactWrist(p,READER.x,READER.y,READER.scale,1,body.bob,body.rotation);
  const aim=local(a.wrist),back=local(PAPER_WRIST);
  const front:Point=[12+(aim[0]-12)*a.reach,505+(aim[1]-505)*a.reach];
  for(const target of [back,front]) {
    const solved=armReach([-2,386],target);
    assert.ok(Math.hypot(solved.wrist[0]-target[0],solved.wrist[1]-target[1])<1e-7,`Reading arm clamped at ${t}`);
  }
  if(a.reach===1) {
    const offset=rotateToolPoint(POINTING_TIP,a.angle);
    assert.ok(Math.hypot(a.wrist[0]+offset[0]*READER.scale-a.tip[0],a.wrist[1]+offset[1]*READER.scale-a.tip[1])<1e-7);
    assert.ok(a.tip[0]>750 && a.tip[0]<866 && a.tip[1]>424 && a.tip[1]<502,'Finger misses paper');
  }
  assert.ok(Math.hypot(a.wrist[0]-b.wrist[0],a.wrist[1]-b.wrist[1])<1.6);
  assert.ok(a.headPitch>=0 && a.headPitch<=7);
}
assert.equal(readingAt(0).reach,0);assert.equal(readingAt(6).reach,0);
console.log('Reading support/pointer reach, fingertip target and continuity checks passed.');
