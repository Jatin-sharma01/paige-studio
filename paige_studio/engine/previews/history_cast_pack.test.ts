import assert from 'node:assert/strict';
import {CAST, lookOf, actorAt, handOf, handOfLook} from '../src/history/Cast';
import {CAST_PACK, packRecipe} from '../src/history/castPack';
import {compileBeats} from '../src/history/beats';
import {castPackWarnings} from '../src/history/castPackChecks';
assert.equal(Object.keys(CAST_PACK).length,89);
for (const name of Object.keys(CAST)) assert.equal(lookOf(name),CAST[name], `legacy lookup changed: ${name}`);
assert.equal(lookOf('senator'),CAST.senator);
assert.equal(lookOf('pack:senator').recipe?.garment,'suit_jacket');
for (const name of Object.keys(CAST_PACK)) {
 assert.ok(lookOf(`pack:${name}`).recipe,name);
 for (const variant of ['female','alternate'] as const) assert.ok(packRecipe(name,{variant}));
}
const repeated=Array.from({length:7},(_,occurrence)=>packRecipe('voter_old',{occurrence}));
assert.equal(new Set(repeated.map(r=>JSON.stringify(r))).size,7);
assert.deepEqual(packRecipe('voter_old',{occurrence:4}),packRecipe('voter_old',{occurrence:4}));
assert.equal(packRecipe('voter_old',{skin:'dark',build:'broad'})?.skin,'ebony');
assert.equal(packRecipe('voter_old',{skin:'light',build:'slim'})?.build,'slim');
const bad={template:'scene',set:{kind:'exterior',era:'ancient'},actors:[{look:'head_of_state_modern',x:960}]};
const result=compileBeats({words:'words.json',shots:[{from:'unknown',...bad}]},[{word:'unknown',start:0,end:4}]);
assert.ok(result.warnings.some(w=>w.includes('shot 1: era mismatch')));
assert.ok(!castPackWarnings([{...bad,set:{kind:'exterior',era:'modern'}}]).length);
assert.ok(!castPackWarnings([{...bad,actors:[{look:'senator'}]}]).length);
assert.ok(castPackWarnings([{actors:[{look:'voter_old',skin:'invalid',build:'invalid',variant:'invalid'}]}]).length===3);
console.log('T02: 89 roles, legacy lookup identity, variants, stable duplicates, overrides and planted era warning passed.');

const state=actorAt(1.3,{x:960,pose:'hold'});
assert.deepEqual(handOfLook(CAST.senator,state,900,1,1.3),handOf(state,900,1));
const wide=lookOf('head_of_state_modern',{build:'broad'}), slim=lookOf('head_of_state_modern',{build:'slim'});
assert.ok(Math.abs(handOfLook(wide,state,900,1,1.3)[0]-960)>Math.abs(handOfLook(slim,state,900,1,1.3)[0]-960));
assert.notDeepEqual(handOfLook({...wide,recipe:{...wide.recipe,height:'tall'}},state,900,1,1.3),handOfLook({...wide,recipe:{...wide.recipe,height:'short'}},state,900,1,1.3));
