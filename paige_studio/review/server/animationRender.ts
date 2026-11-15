import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,relative,sep} from 'node:path';
import {bundle} from '@remotion/bundler';
import {selectComposition,renderMedia,type CancelSignal} from '@remotion/renderer';
import {ROOT} from '../../cli/project';
import {recipeFrames} from '../../library/original/recipes';
import {originalClipPlan} from '../../library/original/clipPlan';
import type {AnimationDraft} from '../shared/animation';

export type AnimationRenderResult={file:string;packageFile:string};
export async function renderAnimationDraft(draft:AnimationDraft,output:string,progress:(value:number)=>void,cancelSignal:CancelSignal,cancelled:()=>boolean):Promise<AnimationRenderResult> {
  const durationInFrames=recipeFrames(draft.recipeId,draft.options);
  if(durationInFrames>451) throw new Error('Animation preview exceeds the supported short-preview limit');
  mkdirSync(output,{recursive:true});
  writeFileSync(resolve(output,'request.json'),JSON.stringify(draft,null,2)+'\n');
  const serveUrl=await bundle({entryPoint:resolve(ROOT,'engine/previews/original_entry.tsx'),outDir:resolve(output,'bundle')});
  if(cancelled()) throw new Error('Preview stopped');
  const inputProps={recipeId:draft.recipeId,options:draft.options};
  const composition=await selectComposition({serveUrl,id:'OriginalRecipeProof',inputProps});
  if(cancelled()) throw new Error('Preview stopped');
  if(composition.durationInFrames!==durationInFrames || composition.fps!==30) throw new Error('Recipe metadata mismatch');
  const filename=`recipe_${draft.recipeId.replaceAll('-','_')}.mp4`,file=resolve(output,filename);
  await renderMedia({serveUrl,composition,inputProps,codec:'h264',muted:true,outputLocation:file,cancelSignal,chromiumOptions:{gl:'angle'},onProgress:({progress:p})=>progress(p)});
  if(cancelled()) throw new Error('Preview stopped');
  const settings={recipeId:draft.recipeId,options:draft.options,fps:30,durationInFrames,output:filename};
  writeFileSync(resolve(output,'settings.json'),JSON.stringify(settings,null,2)+'\n');
  const plan=originalClipPlan(settings,durationInFrames/30),packageFile=resolve(output,'preview.package.json');
  const sha256=createHash('sha256').update(readFileSync(file)).digest('hex');
  writeFileSync(packageFile,JSON.stringify({...plan,renderSettings:settings,sourcePreview:relative(ROOT,file).split(sep).join('/'),sha256,width:1600,height:900},null,2)+'\n');
  return {file,packageFile};
}
