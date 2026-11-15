import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve,dirname,basename} from 'node:path';
import type {Scene} from '../../engine/src/schema';
import {readAnimationDrafts,saveAnimationDraft,sceneFingerprint} from './animationDrafts';
const dir=mkdtempSync(join(tmpdir(),'paige-animation-drafts-'));
try {
  const scenes:Scene[]=[{id:'s001',start:0,end:8,layout:'full',layers:[]}];
  const initial=readAnimationDrafts(dir,scenes);
  const request={revision:initial.revision,sceneId:'s001',sceneFingerprint:sceneFingerprint(scenes[0]),recipeId:'workshop-order',options:{cast:[1,0] as [number,number]}};
  const saved=saveAnimationDraft(dir,scenes,request);
  assert.equal(saved.drafts.length,1);assert.notEqual(saved.revision,initial.revision);
  assert.deepEqual(readAnimationDrafts(dir,scenes),saved);
  assert.throws(()=>saveAnimationDraft(dir,scenes,request),/changed elsewhere/);
  assert.throws(()=>saveAnimationDraft(dir,[{...scenes[0],end:9}],{...request,revision:saved.revision}),/Scene changed/);
  assert.throws(()=>saveAnimationDraft(dir,scenes,{...request,revision:saved.revision,sceneId:'gone'}),/still exists/);
  assert.throws(()=>saveAnimationDraft(dir,scenes,{...request,revision:saved.revision,options:{outfits:'bad'} as never}),/outfits/);
  const second=saveAnimationDraft(dir,scenes,{...request,revision:saved.revision,recipeId:'bank-review'});
  assert.equal(second.drafts.length,1);assert.equal(second.drafts[0].recipeId,'bank-review');
  writeFileSync(join(dir,'release.json'),JSON.stringify({delivery:{state:'delivered'}}));
  assert.equal(readAnimationDrafts(dir).readOnly,true);
  const before=readFileSync(join(dir,'review/animation_drafts.json'),'utf8');
  assert.throws(()=>saveAnimationDraft(dir,scenes,{...request,revision:second.revision}),/frozen/);
  assert.equal(readFileSync(join(dir,'review/animation_drafts.json'),'utf8'),before);
  writeFileSync(join(dir,'review/animation_drafts.json'),'broken');
  assert.throws(()=>readAnimationDrafts(dir));
}finally{
  assert.equal(dirname(resolve(dir)),resolve(tmpdir()));
  assert.ok(basename(dir).startsWith('paige-animation-drafts-'));
  rmSync(dir,{recursive:true,force:true});
}
console.log('Animation draft persistence, scene/revision conflicts, strict options, corrupt-file preservation and delivery guards passed.');
