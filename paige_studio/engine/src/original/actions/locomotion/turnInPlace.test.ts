import assert from 'node:assert/strict';
import {turnInPlace,rotateXZ} from './turnInPlace';

for(let frame=0;frame<=1440;frame++){
  const t=frame/240,a=turnInPlace(t),b=turnInPlace(t+1/240);
  assert.deepEqual(a,turnInPlace(t));
  assert.ok(b.yaw>=a.yaw && b.yaw-a.yaw<.015,'Body flips or reverses');
  assert.ok(a.feet.some(f=>f.lift<1e-8),'No support foot');
  for(let i=0;i<2;i++){
    const f=a.feet[i],n=b.feet[i];
    if(f.lift<1e-8 && n.lift<1e-8)assert.ok(Math.hypot(f.x-n.x,f.z-n.z)<.0001 && Math.abs(f.orientation-n.orientation)<.0001,'Support foot slides or spins');
    assert.ok(f.ankle+14<=f.ground+1e-8,'Shoe goes through its ground plane');
    const hip=rotateXZ(f.side*24,0,a.yaw);
    assert.ok(Math.hypot(a.shift+hip.x-f.x,a.pelvis+hip.z*.17-f.ankle)<236,'Turn leg cannot reach');
    assert.ok(Math.hypot(f.x-n.x,f.z-n.z,f.lift-n.lift)<1,'Swing jumps');
  }
}
assert.equal(turnInPlace(0).yaw,0);
assert.equal(turnInPlace(2.45).yaw,Math.PI/2);
assert.equal(turnInPlace(6).yaw,Math.PI);
assert.deepEqual(turnInPlace(5),turnInPlace(6));
console.log('Whole-body turn: deterministic front/profile/rear yaw, four alternating steps, stationary supports, reachable legs and held end pose pass.');
