import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve,dirname,basename,join} from 'node:path';
import type {Scene} from '../../engine/src/schema';
import {AnimationJobs} from './animationJobs';
import {readAnimationDrafts,saveAnimationDraft,sceneFingerprint} from './animationDrafts';
import type {AnimationRenderResult} from './animationRender';
const dir=mkdtempSync(join(tmpdir(),'paige-animation-jobs-'));
const tick=()=>new Promise<void>(done=>setImmediate(done));
try {
  const scene:Scene={id:'s001',start:0,end:8,layout:'full',layers:[]};
  let current=[scene];
  const initial=readAnimationDrafts(dir,current);
  const stored=saveAnimationDraft(dir,current,{sceneId:scene.id,sceneFingerprint:sceneFingerprint(scene),revision:initial.revision,recipeId:'workshop-lift',options:{}});
  let finish!:(result:AnimationRenderResult)=>void;
  const pending=new Promise<AnimationRenderResult>(done=>{finish=done;});
  const jobs=new AnimationJobs('fixture',dir,()=>current,async(d,output,progress)=>{assert.equal(d.recipeId,'workshop-lift');assert.ok(output.includes('animations'));progress(.4);return pending;},dir);
  assert.throws(()=>jobs.start(scene.id,'stale'),/changed/);
  const job=jobs.start(scene.id,stored.revision);
  assert.equal(jobs.busy(),true);assert.equal(job.progress,.4);
  assert.throws(()=>jobs.start(scene.id,stored.revision),/already rendering/);
  assert.throws(()=>jobs.files(job.id),/No completed/);
  finish({file:'preview.mp4',packageFile:'package.json'});await tick();
  assert.equal(job.state,'done');assert.equal(job.progress,1);assert.equal(jobs.busy(),false);
  assert.equal(jobs.files(job.id).file,'preview.mp4');
  assert.throws(()=>jobs.files('another-id'),/No completed/);
  const draftFile=join(dir,'review/animation_drafts.json'),data=JSON.parse(readFileSync(draftFile,'utf8'));
  data.drafts[0].options={speed:.8}; // Keep timestamp the same to exercise snapshot, not time-only guards.
  writeFileSync(draftFile,JSON.stringify(data));
  assert.throws(()=>jobs.install(job.id),/changed after rendering/);
  const changed=readAnimationDrafts(dir,current);
  let release!:()=>void;
  const stopped=new AnimationJobs('fixture',dir,()=>current,async(_d,_o,_p,_s,cancelled)=>{await new Promise<void>(done=>{release=done;});if(cancelled())throw new Error('cancelled');return {file:'no',packageFile:'no'};},dir);
  const stopping=stopped.start(scene.id,changed.revision);stopped.stop();assert.equal(stopping.state,'cancelling');release();await tick();assert.equal(stopping.state,'stopped');
  const failed=new AnimationJobs('fixture',dir,()=>current,async()=>{throw new Error('renderer failure');},dir);
  const failure=failed.start(scene.id,changed.revision);await tick();assert.equal(failure.state,'failed');assert.equal(failure.note,'renderer failure');
  current=[{...scene,end:9}];assert.throws(()=>failed.start(scene.id,changed.revision),/shot changed/);
  current=[scene];writeFileSync(join(dir,'release.json'),JSON.stringify({delivery:{state:'delivered'}}));
  assert.throws(()=>failed.start(scene.id,changed.revision),/frozen/);
}finally {
  assert.equal(dirname(resolve(dir)),resolve(tmpdir()));assert.ok(basename(dir).startsWith('paige-animation-jobs-'));rmSync(dir,{recursive:true,force:true});
}
console.log('Animation job admission, snapshot isolation, progress, cancellation, failure, stale-install and delivery checks passed.');
