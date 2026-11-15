import assert from 'node:assert/strict';
import {resolveRecipe,recipeFrames,SCENE_RECIPES,workflowAt} from '../../../../library/original/recipes';
import {recipePreviewArgs,recipePreviewArguments} from '../../../../library/original/previewOptions';
import {originalClipPlan} from '../../../../library/original/clipPlan';
for(const [id,recipe] of Object.entries(SCENE_RECIPES)) {
  const resolved=resolveRecipe(id,2);
  assert.deepEqual(resolved.recipe,recipe);
  assert.equal(resolved.localTime,2);
  assert.equal(resolveRecipe(id,1,{delay:2}).localTime,0);
  assert.equal(resolveRecipe(id,20,{speed:2}).localTime,6);
}
assert.equal(workflowAt(5.99).id,'bank-review');
assert.equal(workflowAt(6).id,'bank-signing');
assert.equal(workflowAt(12).id,'bank-exchange');
assert.equal(workflowAt(6).localTime,0);
assert.equal(workflowAt(99).localTime,6);
assert.throws(()=>resolveRecipe('__proto__',0));
assert.throws(()=>resolveRecipe('bank-review',NaN));
assert.throws(()=>resolveRecipe('bank-review',0,{cast:[0,6]}));
assert.throws(()=>resolveRecipe('bank-review',0,{speed:0}));
assert.throws(()=>resolveRecipe('bank-review',0,{delay:-1}));
for(const speed of [.5,1,2]) for(const delay of [0,1.25,3]) {
  const options={speed,delay},frames=recipeFrames('bank-review',options);
  assert.equal(resolveRecipe('bank-review',(frames-1)/30,options).localTime,6);
  assert.ok(resolveRecipe('bank-review',(frames-2)/30,options).localTime<6);
}
assert.throws(()=>recipeFrames('bank-review',{},0));
assert.equal(resolveRecipe('bank-review',2,{outfits:['laborer','traveler'],framing:'wide'}).recipe.framing,'wide');
assert.deepEqual(SCENE_RECIPES['bank-review'].outfits,['original','original']);
assert.throws(()=>resolveRecipe('bank-review',0,{outfits:['invalid','original'] as never}));
assert.throws(()=>recipePreviewArgs(['--recipe','bank-review','--framing','bad']));
assert.throws(()=>recipePreviewArgs(['--recipe','bank-review','--outfits','laborer']));
const settings={recipeId:'bank-review',options:{},fps:30,durationInFrames:181,output:'recipe_bank_review.mp4'};
const pack=originalClipPlan(settings,5);
assert.equal(pack.layer.grade,'none');assert.equal(pack.layer.volume,0);assert.equal(pack.layer.fit,'contain');
assert.equal(pack.asset.license,'own-work');
assert.throws(()=>originalClipPlan(settings,7));
assert.throws(()=>originalClipPlan(settings,5,2));
assert.throws(()=>originalClipPlan({...settings,output:'../episode.mp4'},5));
assert.throws(()=>originalClipPlan({...settings,durationInFrames:180},5));
const regenerated=recipePreviewArgs(recipePreviewArguments('workshop-order',{cast:[4,2],outfits:['laborer','traveler'],delay:1.25,speed:.8,framing:'edited'}));
assert.equal(regenerated.recipeId,'workshop-order');
assert.deepEqual(regenerated.options,{cast:[4,2],outfits:['laborer','traveler'],delay:1.25,speed:.8,framing:'edited'});
assert.throws(()=>resolveRecipe('bank-review',0,{cast:'bad'} as never));
assert.throws(()=>resolveRecipe('bank-review',0,{unsafe:'ignored'} as never));
assert.throws(()=>resolveRecipe('market-carry',0,{framing:'edited'}),/wide framing/);
assert.throws(()=>resolveRecipe('civic-gathering',0,{framing:'edited'}),/wide framing/);
assert.throws(()=>resolveRecipe('civic-seated-rest',0,{outfits:['original','original']}),/work shirt/);
assert.throws(()=>resolveRecipe('civic-turn',0,{outfits:['traveler','original']}),/modern coats/);
assert.throws(()=>resolveRecipe('civic-turn',0,{framing:'edited'}),/wide framing/);
assert.throws(()=>resolveRecipe('civic-kneel',0,{framing:'edited'}),/wide framing/);
assert.deepEqual(recipePreviewArgs(['--recipe','bank-exchange','--cast-pair','1,4','--delay','0.5','--speed','0.75']),{
  recipeId:'bank-exchange',options:{cast:[1,4],delay:.5,speed:.75},suffix:'_cast1-4_delay0p5_speed0p75'});
for(const args of [['--recipe'],['--recipe','__proto__'],['--delay','1'],['--recipe','bank-review','--speed','NaN'],['--recipe','bank-review','--cast-pair','1,8'],['--recipe','bank-review','--speed','1','--speed','2']]) assert.throws(()=>recipePreviewArgs(args));
console.log('Recipe selection, cast validation, retiming bounds and workflow scheduling checks passed.');
