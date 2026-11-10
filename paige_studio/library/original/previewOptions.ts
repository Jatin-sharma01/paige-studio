import {resolveRecipe,type RecipeOptions,type RecipeOutfit} from './recipes';

/** Recipe-only controls; validation happens before expensive browser bundling. */
export function recipePreviewArgs(args:readonly string[]) {
  const value=(flag:string)=>{
    const positions=args.flatMap((a,i)=>a===flag?[i]:[]);
    if(positions.length>1) throw new Error(`Duplicate ${flag}`);
    if(!positions.length) return undefined;
    const next=args[positions[0]+1];
    if(!next || next.startsWith('--')) throw new Error(`${flag} needs a value`);
    return next;
  };
  const recipeId=value('--recipe'),castText=value('--cast-pair'),delayText=value('--delay'),speedText=value('--speed'),outfitsText=value('--outfits'),framingText=value('--framing');
  const options:RecipeOptions={};
  if(castText!==undefined) {
    if(!/^\d,\d$/.test(castText)) throw new Error('--cast-pair expects two indices, e.g. 0,3');
    options.cast=castText.split(',').map(Number) as [number,number];
  }
  if(delayText!==undefined) options.delay=Number(delayText);
  if(speedText!==undefined) options.speed=Number(speedText);
  if(outfitsText!==undefined) options.outfits=outfitsText.split(',') as [RecipeOutfit,RecipeOutfit];
  if(framingText!==undefined) options.framing=framingText as 'wide'|'edited';
  if(!recipeId && Object.keys(options).length) throw new Error('Cast/timing options require --recipe <id>');
  if(recipeId) resolveRecipe(recipeId,0,options);
  const suffix=[castText!==undefined?`cast${options.cast!.join('-')}`:'',delayText!==undefined?`delay${options.delay}`:'',speedText!==undefined?`speed${options.speed}`:'',outfitsText!==undefined?options.outfits!.join('-'):'',framingText ?? ''].filter(Boolean).join('_').replaceAll('.','p');
  return {recipeId,options,suffix:suffix?`_${suffix}`:''};
}

/** One canonical command for the UI, saved drafts and installed regeneration records. */
export function recipePreviewArguments(id:string,options:RecipeOptions={}) {
  const {recipe,cast}=resolveRecipe(id,0,options);
  return ['--recipe',id,'--cast-pair',cast.join(','),'--outfits',recipe.outfits.join(','),'--framing',recipe.framing,'--delay',String(options.delay ?? 0),'--speed',String(options.speed ?? 1)];
}
