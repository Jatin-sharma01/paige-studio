import assert from 'node:assert/strict';
import {renderToStaticMarkup} from 'react-dom/server';
import {createElement as h} from 'react';
import {AmbientFront, AmbientRoom, AmbientSky, EXTERIOR_RULES, MIN_LOOPS, PERIOD, ROOM_RULES, RoomLight, exteriorLoops, loopsDrawn, roomLoops} from '../src/history/Ambient';
import {ROOMS, roomWarnings, type RoomName} from '../src/history/roomRecipes';
import {EXTERIORS, TIMES, exteriorWarnings, type ExteriorName} from '../src/history/exteriorRecipes';

// every set kind has at least 2 ambient loops by default
const rooms = Object.keys(ROOMS) as RoomName[], exteriors = Object.keys(EXTERIORS) as ExteriorName[];
for (const k of rooms) assert.ok(loopsDrawn(roomLoops(k)).length >= MIN_LOOPS, `room ${k}`);
for (const k of exteriors) assert.ok(loopsDrawn(exteriorLoops(k)).length >= MIN_LOOPS, `exterior ${k}`);
// the allowed-sets rule: every loop a set carries (auto or full) passes that loop's own rule
for (const k of rooms) for (const n of roomLoops(k).extra) assert.ok(ROOM_RULES[n](k), `${k} ${n}`);
for (const k of exteriors) for (const n of exteriorLoops(k).extra) assert.ok(EXTERIOR_RULES[n](k), `${k} ${n}`);
for (const k of ['oval_office', 'tv_studio', 'senate_floor', 'courtroom', 'supreme_bench'] as RoomName[]) assert.ok(!roomLoops(k).extra.includes('ceiling_fan'), `no fan in ${k}`);
for (const k of ['castle', 'palace', 'palace_old', 'trench_line', 'battlefield_open', 'village_square', 'refugee_road'] as ExteriorName[]) assert.ok(!exteriorLoops(k).extra.includes('jet_pass'), `no jet over ${k}`);
for (const k of rooms) if (!roomLoops(k).extra.includes('light_shafts')) assert.ok(!ROOMS[k].items.some((v) => v[0] === 'window'), `${k} has a window but no shafts`);
assert.ok(roomLoops('campaign_hq').extra.includes('banner_sway') && roomLoops('supreme_bench').extra.includes('drape_sway') && roomLoops('diner').extra.includes('lamp_glow'));
// a set that already moves keeps its old look; 'off' draws none of the new loops
assert.deepEqual(roomLoops('tv_studio').auto, []);
assert.deepEqual(loopsDrawn(roomLoops('courtroom'), 'off'), roomLoops('courtroom').base);
assert.ok(loopsDrawn(roomLoops('oval_office'), 'full').length > loopsDrawn(roomLoops('oval_office')).length);

// loops are seamless (frame at t equals frame at t + PERIOD) and really move (t differs from t + 2 s)
const html = (el: ReturnType<typeof h>) => renderToStaticMarkup(el);
for (const kind of ['oval_office', 'courtroom', 'tv_studio', 'diner', 'bank_vault'] as RoomName[]) {
  const at = (t: number, light?: 'lamplit' | 'golden') => html(h('svg', null, h(AmbientRoom, {set: {kind, ambient: 'full', light}, t}), h(RoomLight, {set: {kind, light}, t})));
  for (const light of [undefined, 'lamplit', 'golden'] as const) {
    assert.equal(at(1.3, light), at(1.3 + PERIOD, light), `${kind} ${light} seamless`);
    assert.notEqual(at(1.3, light), at(3.3, light), `${kind} ${light} moves`);
  }
}
for (const kind of ['capitol_dome', 'suburb_street', 'rally_stadium', 'desert'] as ExteriorName[]) {
  const at = (t: number) => html(h('svg', null, h(AmbientSky, {set: {kind, ambient: 'full'}, t, time: 'day'}), h(AmbientFront, {set: {kind, ambient: 'full'}, t, time: 'day'})));
  assert.equal(at(2.2), at(2.2 + PERIOD), `${kind} seamless`);
  assert.notEqual(at(2.2), at(4.2), `${kind} moves`);
  assert.equal(html(h('svg', null, h(AmbientSky, {set: {kind, ambient: 'off'}, t: 2, time: 'day'}))), html(h('svg')));
}
// light settings are validated, golden is an exterior time
assert.ok(TIMES.includes('golden'));
const w = roomWarnings([{set: {kind: 'oval_office', light: 'neon', ambient: 'lots'}}, {set: {kind: 'oval_office', light: 'golden', ambient: 'full'}}]);
assert.equal(w.length, 2);
assert.ok(w.every((m) => m.startsWith('shot 1:')) && w[0].includes('set.light') && w[1].includes('set.ambient'));
const ew = exteriorWarnings([{set: {kind: 'desert', time: 'golden', ambient: 'lots'}}], () => true);
assert.equal(ew.length, 1);
assert.ok(ew[0].includes('set.ambient'));
console.log('T17 ambient checks passed');
