import assert from 'node:assert/strict';
import {standinRecipe,resolveStandins,type Standin} from '../src/history/standins';
import {compileBeats} from '../src/history/beats';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {StandinTags} from '../src/history/StandinTags';
import examples from '../src/history/standinExamples.json';
const row:Standin={name:'unknown',base:'head_of_state_modern',source:'scratch fixture; fictional',hair:'short_back_sides',skin:'brown'};
const shot={template:'scene',actors:[{look:'standin:fixture',x:500},{look:'standin:fixture',x:1000}]};
const resolved=resolveStandins(shot,{fixture:row});
assert.equal((resolved.shot as any).pills.length,1);
assert.equal((resolveStandins({...shot,actors:shot.actors.map(a=>({...a,tag:'always'}))},{fixture:row}).shot as any).pills.length,2);
assert.equal((resolveStandins({...shot,actors:shot.actors.map(a=>({...a,tag:'never'}))},{fixture:row}).shot as any).pills,undefined);
assert.ok(resolveStandins(shot,{fixture:{...row,source:''}}).warnings.some(w=>w.includes('missing source')));
assert.ok(resolveStandins(shot,{fixture:{...row,likeness:1}}).warnings.some(w=>w.includes('likeness')));
assert.ok(resolveStandins(shot,{fixture:{...row,base:'invalid'}}).warnings.some(w=>w.includes('unknown base')));
assert.ok(resolveStandins(shot,{}).warnings.some(w=>w.includes('unknown stand-in')));
for(const l of [0,.4,.7,1]){const r=standinRecipe(row,{likeness:l});assert.equal(r.skin,'brown');assert.equal(r.build,'average');assert.equal(r.head,standinRecipe(row,{likeness:0}).head);}
assert.deepEqual(standinRecipe(row,{likeness:1}),standinRecipe(row,{likeness:.7}));
assert.equal(standinRecipe(row,{age:60}).ageMarks,true);
assert.equal(standinRecipe(row,{outfit:'campaign_rolled_sleeves'}).rolledSleeves,true);
const custom:Standin={...row,recipe:{hat:'turban',beard:'full',glasses:'round',garment:'robe',accessories:['scarf'],colour:'#123456'}};
const customRecipe=standinRecipe(custom);
assert.equal(customRecipe.hat,'turban');
assert.equal(customRecipe.beard,'full');
assert.equal(customRecipe.glasses,'round');
assert.equal(customRecipe.garment,'robe');
assert.deepEqual(customRecipe.accessories,['scarf']);
assert.equal(customRecipe.colour,'#123456');
assert.equal(standinRecipe({...custom,glasses:null}).glasses,undefined);
assert.equal(standinRecipe(custom,{outfit:'casual'}).hat,'turban');
assert.equal(standinRecipe(custom,{outfit:'casual'}).garment,'shirt');
assert.deepEqual(standinRecipe(custom,{outfit:'casual'}).accessories,[]);
assert.deepEqual(standinRecipe(row,{likeness:NaN}),standinRecipe(row,{likeness:.4}));
assert.equal(standinRecipe({...row,age:99 as any}).ageMarks,undefined);
assert.ok(resolveStandins(shot,{fixture:{...row,outfit:'invalid' as any}}).warnings.some(w=>w.includes('unknown outfit')));
assert.equal(standinRecipe({...row,outfit:'invalid' as any}).garment,'suit_jacket');
const unsorted=resolveStandins({...shot,actors:[{look:'standin:fixture',at:3,x:900},{look:'standin:fixture',at:1,x:400}]},{fixture:row}).shot as any;
assert.equal(unsorted.pills[0].at,1);
assert.equal(unsorted.pills[0].x,400);
const compiled=compileBeats({words:'unknown',standins:{fixture:row},shots:[{from:'unknown',...shot}]},[{word:'unknown',start:0,end:3}]);
assert.ok((compiled.shots[0] as any).actors[0].look.startsWith('standin-resolved:'));
console.log('Stand-in resolution, tags, invalid inputs, guards, ageing, outfits and compiler passed.');
assert.equal(Object.keys(examples).length,40);
for(const example of Object.values(examples)){
 assert.equal(example.example,true);
 assert.ok(example.source.length>0);
 assert.ok(example.signature.length>0);
 assert.ok(standinRecipe(example as Standin).garment);
}
for(const template of ['map','card','explain','chapters']){
 const shot=resolveStandins({template,person:{look:'standin:fixture',at:1}},{fixture:row}).shot;
 const markup=renderToStaticMarkup(createElement(StandinTags,{shot,t:2}));
 assert.ok(markup.includes('unknown'),template+' draws name pill');
}
for(const template of ['scene','studio'])assert.equal(renderToStaticMarkup(createElement(StandinTags,{shot:{template},t:2})), '');
