import assert from 'node:assert/strict';
import {schedule,actionWarnings} from '../src/history/actions';
import {compileBeats} from '../src/history/beats';
const invalid=[{actors:[{actions:[{at:0,do:'missing'},{at:0,do:'hug',with:1},{at:0,do:'drop:missing'}]}]}];
assert.equal(actionWarnings(invalid).length,3);
const plan=schedule([{actions:[{at:0,do:'handshake',with:1},{at:.05,do:'wave'}]},{actions:[{at:.2,do:'nod'}]}]);
assert.equal(plan[1].start,plan[0].end);assert.equal(plan[2].start,plan[0].end);
const result=compileBeats({words:'fixture',shots:[{from:'now',template:'scene',set:{kind:'interior'},actors:[{look:'teacher',x:800,actions:[{at:'@then',do:'invalid'}]}]}]},[{word:'now',start:0,end:.4},{word:'then',start:1,end:2}]);
assert.ok(result.warnings.some(w=>w.includes('unknown action invalid')));
