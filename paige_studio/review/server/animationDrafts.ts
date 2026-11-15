import {withProjectWrite} from '../../cli/projectWrite';
import {createHash,randomUUID} from 'node:crypto';
import {existsSync,mkdirSync,readFileSync,renameSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import type {Scene} from '../../engine/src/schema';
import {resolveRecipe,type RecipeOptions} from '../../library/original/recipes';
import type {AnimationDraft,AnimationDrafts} from '../shared/animation';

const filename='animation_drafts.json';
export class AnimationDraftConflict extends Error {constructor(message:string,readonly status=409){super(message);}}
export const sceneFingerprint=(scene:Scene)=>createHash('sha256').update(JSON.stringify(scene)).digest('hex');
const isDelivered=(dir:string)=>{
  const file=join(dir,'release.json');
  return existsSync(file) && JSON.parse(readFileSync(file,'utf8')).delivery?.state==='delivered';
};
export function readAnimationDrafts(dir:string,scenes:Scene[]=[]):AnimationDrafts {
  const file=join(dir,'review',filename),raw=existsSync(file)?readFileSync(file,'utf8'):'';
  const data=raw?JSON.parse(raw):{version:1,drafts:[]};
  if(data.version!==1 || !Array.isArray(data.drafts)) throw new Error('Unsupported animation draft file; preserve it and review its version');
  for(const draft of data.drafts) {
    if(typeof draft.sceneId!=='string' || typeof draft.sceneFingerprint!=='string' || typeof draft.updatedAt!=='string') throw new Error('Invalid saved animation draft');
    resolveRecipe(draft.recipeId,0,draft.options);
  }
  return {revision:createHash('sha256').update(raw).digest('hex'),drafts:data.drafts,readOnly:isDelivered(dir),sceneFingerprints:Object.fromEntries(scenes.map(s=>[s.id,sceneFingerprint(s)]))};
}
export function saveAnimationDraft(dir:string,scenes:Scene[],input:{revision:string;sceneId:string;sceneFingerprint:string;recipeId:string;options:RecipeOptions}):AnimationDrafts {return withProjectWrite(dir,()=>saveAnimationDraftUnlocked(dir,scenes,input));}
function saveAnimationDraftUnlocked(dir:string,scenes:Scene[],input:{revision:string;sceneId:string;sceneFingerprint:string;recipeId:string;options:RecipeOptions}):AnimationDrafts {
  const current=readAnimationDrafts(dir);
  if(current.readOnly) throw new AnimationDraftConflict('Delivered project is frozen; reopen it before saving animation drafts',423);
  if(input.revision!==current.revision) throw new AnimationDraftConflict('Animation drafts changed elsewhere. Reload saved drafts before saving.');
  const scene=scenes.find(s=>s.id===input.sceneId);
  if(!scene) throw new Error('Choose a scene that still exists in this project');
  if(input.sceneFingerprint!==sceneFingerprint(scene)) throw new AnimationDraftConflict('Scene changed while authoring. Reload saved drafts and review the scene before saving.');
  resolveRecipe(input.recipeId,0,input.options);
  const draft:AnimationDraft={sceneId:scene.id,recipeId:input.recipeId,options:input.options,sceneFingerprint:sceneFingerprint(scene),updatedAt:new Date().toISOString()};
  const drafts=current.drafts.filter(d=>d.sceneId!==scene.id).concat(draft);
  if(drafts.length>1000) throw new Error('Too many animation drafts');
  const review=join(dir,'review');mkdirSync(review,{recursive:true});
  const temporary=join(review,`${filename}.${randomUUID()}.tmp`);
  writeFileSync(temporary,JSON.stringify({version:1,drafts},null,2)+'\n');
  renameSync(temporary,join(review,filename));
  return readAnimationDrafts(dir,scenes);
}
