import {useCurrentFrame,useVideoConfig} from 'remotion';
import {SCENE_RECIPES,resolveRecipe,workflowAt,type RecipeOptions} from '../../../../library/original/recipes';
import {OriginalCharacter,ORIGINAL_CAST} from '../characters/OriginalCharacter';
import {BankLobby} from '../environments/BankLobby';
import {SalonGreeting} from './environments/SalonGreeting';
import {HistoricalSetting} from '../environments/HistoricalSetting';
import {dressCharacter} from '../wardrobe/wardrobe';
import {DocumentExchange} from './interactions/DocumentExchange';
import {PaperReview} from './interactions/PaperReview';
import {PaperWriting} from './interactions/PaperWriting';
import {CrateCarry} from './transport/CrateCarry';
import {CrateHandling} from './interactions/CrateHandling';
import {CivicQueue} from './documentary/CivicQueue';
import {CivicTraffic} from './documentary/CivicTraffic';
import {CivicCrowd} from './documentary/CivicCrowd';
import {CivicTurn} from './documentary/CivicTurn';
import {CivicPosture} from './documentary/CivicPosture';

export const SceneRecipe=({id,t,options}:{id:string;t:number;options?:RecipeOptions})=>{
  const {recipe,cast,localTime}=resolveRecipe(id,t,options);
  if(recipe.action==='queue')return <svg viewBox="0 0 1920 1080" width="100%" height="100%"><CivicQueue t={localTime} cast={cast} outfits={recipe.outfits}/></svg>;
  if(recipe.action==='walk-crowd')return <svg viewBox="0 0 1920 1080" width="100%" height="100%"><CivicTraffic t={localTime} cast={cast} outfits={recipe.outfits}/></svg>;
  if(recipe.action==='gather')return <svg viewBox="0 0 1920 1080" width="100%" height="100%"><CivicCrowd t={localTime} cast={cast} outfits={recipe.outfits}/></svg>;
  const looks=cast.map((identity,i)=>{const outfit=recipe.outfits[i];return outfit==='original'?ORIGINAL_CAST[identity]:dressCharacter(ORIGINAL_CAST[identity],outfit);});
  if(recipe.environment==='salon')return <SalonGreeting t={localTime} look={looks[0]} partner={looks[1]}/>;
  if(recipe.action==='turn')return <CivicTurn t={localTime} look={looks[0]}/>;
  if(recipe.environment==='civic')return <CivicPosture t={localTime} kind={recipe.action as 'sit'|'kneel'} look={looks[0]}/>;
  const close=recipe.framing==='edited' && localTime>1.05 && localTime<4.75;
  const viewBox=close?(recipe.action==='write'?'640 400 480 270':'450 190 700 393.75'):'0 0 1600 900';
  const action=recipe.action==='carry'?<CrateCarry t={localTime} look={looks[0]} mode={recipe.motion ?? 'steady'}/>:
    recipe.action==='lift'?<CrateHandling t={localTime} look={looks[0]}/>:
    recipe.action==='read'?<PaperReview t={localTime} readerLook={looks[0]} listenerLook={looks[1]}/>:
    recipe.action==='write'?<PaperWriting t={localTime} style="mark" look={looks[0]}/>:
    <g>
      <ellipse cx={660} cy={816} rx={50} ry={8} fill="#514b40" opacity={0.18}/>
      <ellipse cx={948} cy={816} rx={52} ry={8} fill="#514b40" opacity={0.18}/>
      <g transform="translate(288,143) scale(.8)"><DocumentExchange t={localTime} kind={recipe.prop} giverLook={looks[0]} receiverLook={looks[1]}/></g>
    </g>;
  const activity=recipe.environment==='bank'?undefined:<g transform="translate(235,660) scale(.47) translate(-240,-754)">
    <OriginalCharacter t={localTime+0.8} walking={false} look={dressCharacter(ORIGINAL_CAST[4],'traveler')}/>
  </g>;
  return <svg viewBox={viewBox} width="100%" height="100%">
    {recipe.environment==='bank'?<BankLobby>{action}</BankLobby>:
      <HistoricalSetting kind={recipe.environment} activity={activity} foreground={recipe.action==='carry' || recipe.action==='lift'?false:undefined}>{action}</HistoricalSetting>}
  </svg>;
};
export const RecipeProof=({recipeId='bank-review',options}:{recipeId?:string;options?:RecipeOptions})=>
  <SceneRecipe id={recipeId} t={useCurrentFrame()/useVideoConfig().fps} options={options}/>;
export const WorkflowProof=()=>{
  const {id,localTime}=workflowAt(useCurrentFrame()/useVideoConfig().fps);
  return <SceneRecipe id={id} t={localTime}/>;
};
export {SCENE_RECIPES};
