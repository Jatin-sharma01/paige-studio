import assert from 'node:assert/strict';
import {test} from 'node:test';
import {mapWarnings} from '../src/history/mapChecks';
import {isGroup, partial, REGION_GROUPS, REGION_IDS, sample, shapeOf, US_STATES} from '../src/history/MapLayers';
import type {MapShot} from '../src/history/types';

const terrain = {file: 'x.jpg', bounds: [-25, 20, 65, 70] as [number, number, number, number]};
const base: MapShot = {template: 'map', dur: 5, terrain, view: {from: {center: [10, 45], width: 40}}};

test('US states and countries resolve by id', () => {
  assert.equal(US_STATES.length, 51);
  assert.ok(shapeOf('NY') && shapeOf('US-NY') && shapeOf('DEU'));
  assert.equal(shapeOf('ZZ'), undefined);
  assert.equal(shapeOf('US-ZZ'), undefined);
});

test('units and groups of the five countries resolve', () => {
  for (const id of ['DE-BY', 'IN-WB', 'BR-SP', 'FR-75', 'GB:Scotland', 'GB:England', 'FR:Occitanie', 'IN:South']) assert.ok(shapeOf(id), id);
  assert.equal(REGION_IDS.filter((id) => id.startsWith('DE-')).length, 16);
  assert.equal(REGION_IDS.filter((id) => id.startsWith('BR-')).length, 27);
  assert.equal(REGION_IDS.filter((id) => id.startsWith('IN-')).length, 36);
  assert.deepEqual(REGION_GROUPS.filter((g) => g.startsWith('GB:')).sort(), ['GB:England', 'GB:Northern Ireland', 'GB:Scotland', 'GB:Wales']);
  assert.ok(isGroup('GB:Wales') && !isGroup('DE-BY'));
  assert.equal(shapeOf('DE-ZZ'), undefined);
});

test('a clean shot has no warnings; an old-style map shot has none either', () => {
  assert.deepEqual(mapWarnings(base, 'shot 1'), []);
  assert.deepEqual(mapWarnings({...base, election: {at: 0, values: {NY: '#fff', DEU: '#000'}, tally: {need: 3, total: 5, sides: [{name: 'a', votes: 2, colour: '#fff'}, {name: 'b', votes: 3, colour: '#000'}]}},
    flows: [{at: 0, dur: 1, points: [[0, 40], [10, 45]]}], markers: [{at: 0, place: [10, 45], kind: 'number', n: 1}, {at: 1, place: [12, 45], kind: 'number', n: 2}], sequence: true,
    lettering: [{at: 0, text: 'sea', along: [[0, 40], [5, 41]]}], chips: [{at: 0, place: [10, 45], look: 'pack:judge'}]}, 'shot 1'), []);
});

test('each mistake is named with its shot and field', () => {
  const bad: MapShot = {...base, election: {at: 0, values: {ZZ: '#fff'}, tally: {need: 9, total: 5, sides: [{name: 'a', votes: 4, colour: '#fff'}, {name: 'b', votes: 3, colour: '#000'}]}},
    flows: [{at: 0, dur: 0, points: [[0, 40]]}], borders: [{points: [[0, 40]]}], markers: [{at: 0, place: [120, 45], kind: 'number'}], sequence: true,
    lettering: [{at: 0, text: 'lost'}], chips: [{at: 0, place: [10, 45], look: 'pack:nobody'}], plan: {wall: [[0, 0], [1, 1]]},
    split: {view: base.view, election: {at: 0, values: {'US-QQ': '#fff'}}}};
  const w = mapWarnings(bad, 'shot 7');
  for (const needle of ['election id "ZZ"', 'votes add to 7', '"need" 9', 'flows[0] needs at least two points', 'flows[0] needs a dur', 'borders[0]', 'markers[0] at 120, 45 is outside the terrain', 'number marker without "n"', 'sequence needs', 'lettering[0] needs a place', 'look "pack:nobody"', 'plan wall', '(right half): election id "US-QQ"'])
    assert.ok(w.some((x) => x.startsWith('shot 7') && x.includes(needle)), needle);
  assert.ok(mapWarnings({template: 'map', dur: 5, view: base.view}, 'shot 2')[0].includes('no terrain and no plan'));
});

test('a line can be drawn part-way and reports where its head is', () => {
  const line = partial([[0, 0], [100, 0], [100, 100]], 0.75);
  assert.deepEqual(line.head, [100, 50]);
  assert.equal(line.total, 200);
  assert.deepEqual(line.dir, [0, 1]);
  assert.equal(sample([[0, 0], [1, 1]]).length, 2);
  assert.equal(sample([[0, 0], [1, 1], [2, 0]]).length, 37);
});
