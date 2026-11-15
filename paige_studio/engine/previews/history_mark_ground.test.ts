import assert from 'node:assert/strict';
import {markGroundLine} from '../src/history/Scene';
import {EXTERIOR_MARKS} from '../src/history/exteriorRecipes';
// a mark with its own ground line sets the feet; no mark ground = the set's ground, exactly as before
assert.equal(markGroundLine(900, false, 1000), 1000);
assert.equal(markGroundLine(900, false, undefined), 900);
assert.equal(markGroundLine(900, true, undefined), 790);
assert.equal(markGroundLine(900, true, 1000), 890);
assert.equal(markGroundLine(930, false, undefined), 930);
assert.equal(EXTERIOR_MARKS.near_left.ground, 1000);
assert.equal(EXTERIOR_MARKS.near_right.ground, 1000);
for (const k of ['left', 'center', 'right']) assert.equal(EXTERIOR_MARKS[k].ground, 900);
console.log('mark ground line ok');
