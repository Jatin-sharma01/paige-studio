import assert from 'node:assert/strict';
import {compileBeats} from '../src/history/beats';
import {propPackWarnings} from '../src/history/propPackChecks';
const invalid={template:'scene',set:{kind:'exterior'},props:[{prop:'safe',tone:'bad',stack:0,open:'yes',state:'bad'}],crowd:{look:'pack:voter_old',count:1,x0:960,x1:960,signs:[{symbol:'rifle_silhouette'}]}};
const out=compileBeats({words:'words.json',shots:[{from:'unknown',...invalid}]},[{word:'unknown',start:0,end:4}]);
for(const term of ['tone','stack','open','state','symbol']) assert.ok(out.warnings.some(w=>w.includes('shot 1:')&&w.includes(term)),term);
assert.equal(propPackWarnings([{props:[{prop:'safe',tone:'warn',stack:8,open:true,state:'ajar'}],crowd:{signs:[{symbol:'hearts'}]}}]).length,0);
assert.ok(propPackWarnings([{holds:[{stack:9}]}]).some(w=>w.includes('stack')));
console.log('T08 usage: invalid tone/stack/open/state and non-symbol signs warn; valid options accepted.');
