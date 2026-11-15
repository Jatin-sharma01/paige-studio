import assert from 'node:assert/strict';
import {queueStep, doorOpen, travelProgress} from './queue';
import {STRIDE, CYCLE} from '../../rig/motion';
assert.equal(doorOpen(0), 0);
assert.equal(doorOpen(2.1), 1);
assert.equal(queueStep(6, 7, 8, 2).distance, 2 * STRIDE);
assert.equal(queueStep(2.1, 7, 8, 2).elapsed, 0);
assert.equal(travelProgress(0),0);
assert.equal(travelProgress(1),1);
assert.ok(travelProgress(0.001)/0.001 < 0.001);
assert.ok((1-travelProgress(0.999))/0.001 < 0.001);
for(let u=0;u<1;u+=0.001) assert.ok(travelProgress(u+0.001)>=travelProgress(u));
for (let i = 0; i < 8; i++) {
  assert.deepEqual(queueStep(0, i, 8), {elapsed: 0, blend: 0, distance: 0});
  assert.deepEqual(queueStep(6, i, 8), {elapsed: CYCLE, blend: 0, distance: STRIDE});
}
// No actor starts before the opening completes, front moves first, and the
// stagger never compresses adjacent bodies into each other at scene scale.
for (let t = 0; t <= 6; t += 1 / 120) {
  for (let i = 0; i < 7; i++) {
    const back = queueStep(t, i, 8), front = queueStep(t, i + 1, 8);
    assert.ok(back.distance <= front.distance + 1e-8);
    const xb = 300 + i * 79 + back.distance * (0.47 + (i % 3) * 0.015);
    const xf = 300 + (i + 1) * 79 + front.distance * (0.47 + ((i + 1) % 3) * 0.015);
    assert.ok(xf - xb >= 74, `Queue spacing failed at ${t}`);
    assert.ok(back.blend >= 0 && back.blend <= 1);
  }
}
// Sampling nearby times protects the walk/idle blend from hard state pops.
for (let i = 0; i < 8; i++) {
  for (let t = 0; t <= 6; t += 0.001) {
    assert.ok(Math.abs(queueStep(t + 0.001, i, 8).blend - queueStep(t, i, 8).blend) < 0.01);
  }
}
console.log('Door, queue order, spacing and transition continuity checks passed.');
