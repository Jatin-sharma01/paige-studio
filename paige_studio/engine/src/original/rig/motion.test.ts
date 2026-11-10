import assert from 'node:assert/strict';
import {CYCLE, STRIDE, footAt, kneeAt, shoeAngle, pelvisAt, UPPER_LEG, LOWER_LEG, accentAt} from './motion';
// Stance must not slide in world coordinates, including the offset leg.
for (const offset of [0, 0.5]) {
  const start = (2 - offset) * CYCLE;
  assert.deepEqual(footAt(start + 0.1 * CYCLE, offset), footAt(start + 0.5 * CYCLE, offset));
}
assert.ok(footAt(0.8 * CYCLE)[1] < 740);
assert.equal(footAt(CYCLE)[0], STRIDE);
assert.equal(shoeAngle(CYCLE * 0.3), 0);
assert.equal(shoeAngle(CYCLE), 0);
assert.ok(shoeAngle(CYCLE * 0.8) < 0);
const hip: [number, number] = [100, 535], foot: [number, number] = [150, 740];
const knee = kneeAt(hip, foot);
assert.ok(Math.abs(Math.hypot(knee[0]-hip[0], knee[1]-hip[1]) - UPPER_LEG) < 1e-6);
assert.ok(Math.abs(Math.hypot(knee[0]-foot[0], knee[1]-foot[1]) - LOWER_LEG) < 1e-6);
for (let t=0; t<3*CYCLE; t+=1/120) {
  assert.ok(Number.isFinite(pelvisAt(t)));
  for (const offset of [0,0.5]) {
    const f=footAt(t,offset);
    const h: [number,number]=[t/CYCLE*STRIDE,pelvisAt(t)];
    assert.ok(Math.hypot(f[0]-h[0], f[1]-h[1]) <= UPPER_LEG+LOWER_LEG, `Unreachable ankle at ${t}`);
  }
}
assert.equal(accentAt(0,1),0);
assert.equal(accentAt(4,1),0);
assert.ok(accentAt(1.6,1)>0.99);
// Swing departure/landing have near-zero vertical velocity, rather than a
// sharp sinusoidal kick at either side of the contact boundary.
const epsilon = 0.00001;
assert.ok(Math.abs((footAt(CYCLE*0.6+epsilon)[1]-740)/epsilon)<0.1);
assert.ok(Math.abs((740-footAt(CYCLE-epsilon)[1])/epsilon)<0.1);
console.log('Walk stance, swing, stride and knee-length checks passed.');
