import assert from 'node:assert/strict';
import {writingAt, inkPoints, WRITER, PEN_TIP, WRITING_STROKES} from './writing';
import {bodyAt} from '../../rig/posture';
import {contactWrist} from '../../rig/contact';
import {armReach} from '../../rig/clothing';
import {rotateToolPoint} from '../../rig/geometry';

for(const style of ['note','mark'] as const) for(let t=0;t<6;t+=1/240) {
  const a=writingAt(t,style),b=writingAt(t+1/240,style),body=bodyAt({t,walking:false,reaction:a.reaction});
  for(const point of [a.wrist,[734,514] as [number,number]]) {
    const target=contactWrist(point,WRITER.x,WRITER.y,WRITER.scale,1,body.bob,body.rotation);
    const solved=armReach([-2,386],target);
    assert.ok(Math.hypot(solved.wrist[0]-target[0],solved.wrist[1]-target[1])<1e-7,`Writing arm clamped: ${style} ${t}`);
  }
  const offset=rotateToolPoint(PEN_TIP,a.angle);
  assert.ok(Math.hypot(a.wrist[0]+offset[0]*WRITER.scale-a.nib[0],a.wrist[1]+offset[1]*WRITER.scale-a.nib[1])<1e-7);
  assert.ok(Math.hypot(a.wrist[0]-b.wrist[0],a.wrist[1]-b.wrist[1])<1.1,'Wrist jumps');
  for(let stroke=0;stroke<2;stroke++) {
    const points=inkPoints(t,style,stroke),s=WRITING_STROKES[stroke];
    if(t>=s.start && t<=s.end) {
      assert.deepEqual(points.at(-1),a.nib,'Ink runs ahead/behind pen');
      assert.ok(a.nib[0]>747 && a.nib[0]<883 && a.nib[1]>510 && a.nib[1]<540);
    }
    if(t<s.start) assert.equal(points.length,0);
    if(t>s.end) assert.deepEqual(points,inkPoints(6,style,stroke),'Ink grows while pen is lifted');
  }
}
console.log('Writing reach, nib contact, ink timing, paper bounds and continuity checks passed.');
