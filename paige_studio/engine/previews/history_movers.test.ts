import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {actAt, fleetOffsets, Mover, MOVERS, MOVER_SOUND, moveAt, type MoverProps} from '../src/history/Movers';
import {PROPS} from '../src/history/props';

const svg = (props: MoverProps) => renderToStaticMarkup(createElement('svg', null, createElement(Mover, props)));

test('every mover draws standing, moving, acting, ridden and as a fleet', () => {
  assert.equal(Object.keys(MOVERS).length, 76);
  for (const name of Object.keys(MOVERS)) {
    const rider = () => createElement('circle', {r: 5, 'data-rider': name});
    for (const props of [{t: 0}, {t: 1.3, d: 240, go: 1}, {t: 2, p: 1, state: 'open'}, {t: 0.7, d: 90, go: 1, gait: 'gallop' as const, rider}, {t: 1, fleet: {count: 5, layout: 'flock' as const}}]) {
      const out = svg({name, ...props});
      assert.match(out, /<(?:path|rect|circle|ellipse)\b/, name);
      assert.doesNotMatch(out, /NaN|undefined/, `${name} ${JSON.stringify(props)}`);
    }
  }
});

test('mover names never shadow an older prop, so old beat sheets draw as before', () => {
  for (const name of Object.keys(MOVERS)) assert.ok(!Object.hasOwn(PROPS, name), `${name} is also a prop`);
  for (const old of ['horse', 'dog', 'car', 'bus']) assert.ok(Object.hasOwn(PROPS, old) && !Object.hasOwn(MOVERS, old), old);
});

test('every mover records at least one sound cue for T16', () => {
  for (const [name, cues] of Object.entries(MOVER_SOUND)) assert.ok(cues.length > 0, name);
});

test('a plain x move eases like the old prop move and reports distance and direction', () => {
  assert.deepEqual(moveAt([100, 900], undefined, 3), {x: 100, y: 900, d: 0, go: 0, dir: 0, tilt: 0});
  const move = {at: 1, x: 620, speed: 260};
  assert.equal(moveAt([100, 900], move, 0.5).x, 100);
  const mid = moveAt([100, 900], move, 2);
  assert.ok(Math.abs(mid.x - 360) < 1e-6 && mid.dir === 1 && mid.go === 1 && Math.abs(mid.d - 260) < 1e-6);
  const end = moveAt([100, 900], move, 9);
  assert.ok(end.x === 620 && end.go === 0 && end.tilt === 0);
  assert.equal(moveAt([620, 900], {at: 0, x: 100}, 1).dir, -1);
});

test('a path is followed leg by leg, tips on a climb and never beyond 28 degrees', () => {
  const move = {at: 0, path: [[400, 900], [400, 500]] as [number, number][], speed: 100};
  const flat = moveAt([100, 900], move, 1.5), climb = moveAt([100, 900], move, 5);
  assert.ok(Math.abs(flat.x - 250) < 1e-6 && flat.y === 900 && flat.tilt === 0);
  assert.ok(climb.x === 400 && Math.abs(climb.y - 700) < 1e-6 && climb.tilt === -28);
  assert.equal(moveAt([100, 900], move, 20).y, 500);
});

test('fleets keep their count, cap at 40 and keep the leader at the origin', () => {
  assert.equal(fleetOffsets('tank').length, 1);
  for (const layout of ['column', 'row', 'wedge', 'flock'] as const) {
    const o = fleetOffsets('tank', {count: 6, layout});
    assert.equal(o.length, 6);
    assert.deepEqual(o.find((x) => x.i === 0), {x: 0, y: 0, s: 1, i: 0});
    assert.ok(o.every((x) => x.x <= 0), layout);
  }
  assert.equal(fleetOffsets('sheep', {count: 400}).length, 40);
  assert.deepEqual(fleetOffsets('tank', {count: 3}).map((o) => o.x).sort((a, b) => a - b), [-2 * MOVERS.tank.w * 1.08, -MOVERS.tank.w * 1.08, 0]);
});

test('act runs 0 to 1 and a named state stands in for it', () => {
  assert.equal(actAt(undefined, undefined, 5), 0);
  assert.equal(actAt(undefined, 'open', 0), 1);
  assert.equal(actAt({at: 2, dur: 1}, undefined, 1), 0);
  assert.equal(actAt({at: 2, dur: 1}, undefined, 3.5), 1);
  assert.ok(actAt({at: 2, dur: 1}, undefined, 2.5) > 0.4);
});
