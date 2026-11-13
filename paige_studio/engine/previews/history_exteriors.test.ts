import assert from 'node:assert/strict';
import {compileBeats, type BeatSheet} from '../src/history/beats';
import {EXTERIORS, EXTERIOR_MARKS} from '../src/history/exteriorRecipes';
import {FLAGS} from '../src/history/flags';

const shots = [
  {from: "", template: 'scene', set: {kind: 'rust_belt_factory', weather: 'rain', time: 'dusk', state: 'open', flag: 'US'}, actors: [{look: 'worker', at: 'mark:center'}]},
  {from: "second", template: 'scene', set: {kind: 'farm_field', weather: 'wind', time: 'noon', state: 'open', flag: 'unknown'}, actors: [{look: 'worker', at: 'mark:missing'}]},
];
const result = compileBeats({shots} as unknown as BeatSheet, [{word: "first", start: 0, end: 1}, {word: "second", start: 3, end: 6}]);
assert.equal(Object.keys(EXTERIORS).length, 29);
assert.equal(Object.keys(EXTERIOR_MARKS).length, 5);
assert.ok(Object.values(FLAGS).every(flag => flag.source.startsWith('https://')));
for (const field of ['set.weather', 'set.time', 'set.state', 'set.flag', 'actors[0].at']) {
  assert.ok(result.warnings.some(w => w.includes('shot 2:') && w.includes(field)), field);
  assert.ok(!result.warnings.some(w => w.includes('shot 1:') && w.includes(field)), field);
}
console.log('T07 exterior compiler checks passed');
