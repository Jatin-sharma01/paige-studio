import assert from 'node:assert/strict';
import {armReach, sleevePath, trouserPath} from './clothing';
import {footAt,kneeAt,pelvisAt,type Point} from './motion';
const shoulder:Point=[-2,386];
for(let i=0;i<=100;i++) {
  const target:Point=[12+i*0.7,505-i];
  const {elbow,wrist}=armReach(shoulder,target);
  assert.ok(Math.abs(Math.hypot(elbow[0]-shoulder[0],elbow[1]-shoulder[1])-70)<1e-7);
  assert.ok(Math.abs(Math.hypot(elbow[0]-wrist[0],elbow[1]-wrist[1])-67)<1e-7);
  for(const capDepth of [0,14]) {
    const path=sleevePath(shoulder,elbow,wrist,capDepth);
    assert.ok(path.endsWith('Z'));
    assert.ok(!/NaN|Infinity/.test(path));
  }
}
for(const breadth of [0.9,1,1.25]) for(let t=0;t<3.6;t+=1/120) {
  const hip:Point=[t/1.2*150,pelvisAt(t)];
  for(const offset of [0,0.5]) {
    const foot=footAt(t,offset),knee=kneeAt(hip,foot);
    const path=trouserPath(hip,knee,foot,breadth);
    assert.ok(path.startsWith('M') && path.endsWith('Z') && !/NaN|Infinity/.test(path));
    assert.equal((path.match(/M/g)??[]).length,1,'Trouser leg splits into multiple contours');
  }
}
console.log('Arm reach, continuous sleeve and three-build trouser contour checks passed.');
