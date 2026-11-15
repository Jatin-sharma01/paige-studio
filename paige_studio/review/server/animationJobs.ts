import {randomUUID} from 'node:crypto';
import {resolve} from 'node:path';
import {makeCancelSignal} from '@remotion/renderer';
import type {Scene} from '../../engine/src/schema';
import {ROOT} from '../../cli/project';
import {installOriginalClip} from '../../cli/originalInstall';
import {readAnimationDrafts,sceneFingerprint,AnimationDraftConflict} from './animationDrafts';
import {renderAnimationDraft,type AnimationRenderResult} from './animationRender';
import type {AnimationPreviewJob} from '../shared/animation';
import {changeAnimationChoice} from './animationChoices';

export class AnimationJobs {
  job:AnimationPreviewJob|null=null;
  private result:AnimationRenderResult|null=null;
  private cancel:(()=>void)|null=null;
  private cancelled=false;
  private snapshot='';
  constructor(private project:string,private dir:string,private scenes:()=>Scene[],private renderer=renderAnimationDraft,private root=ROOT){
    if(!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(project)) throw new Error('Invalid animation project name');
  }
  busy(){return this.job?.state==='running' || this.job?.state==='cancelling';}
  private draft(sceneId:string,revision?:string) {
    const scenes=this.scenes(),stored=readAnimationDrafts(this.dir,scenes);
    if(stored.readOnly) throw new AnimationDraftConflict('Delivered video is frozen; reopen it before rendering or installing animation previews',423);
    if(revision!==undefined && stored.revision!==revision) throw new AnimationDraftConflict('Animation drafts changed. Reload saved drafts before rendering.');
    const draft=stored.drafts.find(d=>d.sceneId===sceneId),scene=scenes.find(s=>s.id===sceneId);
    if(!draft || !scene) throw new Error('Save an animation draft for this scene first');
    if(draft.sceneFingerprint!==sceneFingerprint(scene)) throw new AnimationDraftConflict('The shot changed since this draft. Review and save it again.');
    return draft;
  }
  start(sceneId:string,revision:string) {
    if(typeof revision!=='string') throw new Error('Reload saved drafts before rendering');
    if(this.busy()) throw new AnimationDraftConflict('An animation preview is already rendering');
    const draft=structuredClone(this.draft(sceneId,revision));
    const job:AnimationPreviewJob={id:randomUUID(),sceneId,recipeId:draft.recipeId,draftUpdatedAt:draft.updatedAt,state:'running',progress:0};
    this.job=job;this.result=null;this.cancelled=false;this.snapshot=JSON.stringify(draft);
    const {cancel,cancelSignal}=makeCancelSignal();this.cancel=cancel;
    const output=resolve(this.root,'out',this.project,'animations',job.id);
    void this.renderer(draft,output,p=>{job.progress=Math.max(0,Math.min(.99,p));},cancelSignal,()=>this.cancelled).then(result=>{
      if(this.cancelled){job.state='stopped';return;}
      this.result=result;job.state='done';job.progress=1;
    }).catch(e=>{job.state=this.cancelled?'stopped':'failed';job.note=this.cancelled?'Preview stopped':String(e.message ?? e);}).finally(()=>{this.cancel=null;});
    return job;
  }
  stop(){if(this.busy()){this.cancelled=true;if(this.job)this.job.state='cancelling';this.cancel?.();}}
  files(id:string) {
    if(this.job?.id!==id || this.job.state!=='done' || !this.result) throw new Error('No completed preview with that ID');
    return this.result;
  }
  install(id:string) {
    const result=this.files(id),job=this.job!,draft=this.draft(job.sceneId);
    if(JSON.stringify(draft)!==this.snapshot) throw new AnimationDraftConflict('Draft changed after rendering; render the saved version again before installation.');
    const installed=installOriginalClip(this.project,result.packageFile,true,this.root,this.dir);
    job.installedFile=installed.file;
    return installed;
  }
  assign(id:string,reason:string,from=0) {
    this.files(id);
    const job=this.job!,draft=this.draft(job.sceneId);
    if(!job.installedFile || JSON.stringify(draft)!==this.snapshot) throw new AnimationDraftConflict('Install the current rendered draft before assigning it');
    const scene=this.scenes().find(s=>s.id===job.sceneId)!;
    const result=changeAnimationChoice(this.dir,'select',{sceneId:job.sceneId,file:job.installedFile,reason,from,expectedScene:scene,apply:true});
    job.assigned=true;
    return result;
  }
}
