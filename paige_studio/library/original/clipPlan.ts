import type {VideoLayer} from '../../engine/src/schema';
import {recipeFrames,resolveRecipe,type RecipeOptions} from './recipes';

export type RecipeRenderSettings={recipeId:string;options:RecipeOptions;fps:number;durationInFrames:number;output:string};
/** Prepare supported engine data for review; caller performs no project installation. */
export function originalClipPlan(settings:RecipeRenderSettings,shotDuration:number,from=0) {
  if(!settings || typeof settings!=='object' || !settings.options || typeof settings.options!=='object') throw new Error('Expected recipe render settings');
  const {recipe}=resolveRecipe(settings.recipeId,0,settings.options);
  if(settings.durationInFrames!==recipeFrames(settings.recipeId,settings.options,settings.fps)) throw new Error('Settings duration does not match recipe; regenerate preview');
  if(typeof settings.output!=='string' || !/^[a-z0-9_-]+\.mp4$/.test(settings.output)) throw new Error('Expected a generated recipe MP4 filename');
  if(!Number.isFinite(shotDuration) || shotDuration<=0 || !Number.isFinite(from) || from<0) throw new Error('Duration must be positive and from must be nonnegative');
  const available=settings.durationInFrames/settings.fps;
  if(from+shotDuration>available+1e-8) throw new Error('Shot exceeds clip duration; retime/regenerate rather than loop or freeze');
  const file=`assets/clips/${settings.output}`;
  const layer:VideoLayer={layer:'video',file,from,volume:0,fit:'contain',grade:'none'};
  return {status:'review-candidate-not-installed',shotDuration,clipDuration:available,layer,
    asset:{file,title:recipe.title,kind:'video',license:'own-work',by:'Paige Studio',shows:`Illustrative ${recipe.action} action in generic ${recipe.environment} setting; not historical event evidence.`},
    notes:['Uses existing VideoLayer; no new production scene type.','Install the reviewed silent source MP4 and provenance deliberately; out/ paths are temporary.','Embedded motion/text cannot be inspected by syncaudit; compare with voice word anchors.','Preserve episode narration separately. Do not use the narrated comparison MP4 as a silent animation source.']};
}
