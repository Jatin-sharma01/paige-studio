import assert from 'node:assert/strict';
import {ROOMS,roomMarks,roomWarnings} from '../src/history/roomRecipes';
import {compileBeats} from '../src/history/beats';
assert.equal(Object.keys(ROOMS).length,28);
assert.equal(roomMarks('cabinet_room').seat_12.sit,true);
assert.deepEqual(roomWarnings([{set:{kind:'cabinet_room'},actors:[{at:'mark:seat_12'}]}]),[]);
const result=compileBeats({words:'fixture',shots:[{from:'now',template:'scene',set:{kind:'bank_vault'},actors:[{look:'teacher',at:'mark:missing'}]}]},[{word:'now',start:0,end:2}]);
assert.ok(result.warnings.some(w=>w.includes('unknown mark mark:missing')));
