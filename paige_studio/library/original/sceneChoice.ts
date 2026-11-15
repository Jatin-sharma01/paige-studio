import {SCENE_RECIPES,type RecipeId} from './recipes';

export const SCENE_FAMILIES=['document','archival','map','chart','mechanism','animated-action','text','host'] as const;
const PRIMARY_EVIDENCE={document:['document'],event:['archival'],data:['chart','document'],geography:['map','archival']} as const;
export type SceneFamily=typeof SCENE_FAMILIES[number];
const PRIORITIES={
  'prove-document':['document','text','host'],
  'explain-mechanism':['mechanism','animated-action','chart','host'],
  'compare-quantity':['chart','mechanism','text','host'],
  'spatial-change':['map','archival','host'],
  'show-human-action':['animated-action','archival','host'],
  emphasis:['text','host'],
} satisfies Record<string,SceneFamily[]>;
export type BeatIntent={id:string;purpose:keyof typeof PRIORITIES;evidence:'illustration'|'document'|'event'|'data'|'geography';
  sourceVerified:boolean;available:SceneFamily[];action?:'read'|'write'|'exchange'|'carry'|'lift'|'gather'|'sit'|'kneel'|'walk-crowd'|'turn'|'greet'|'queue';setting?:'bank'|'workshop'|'market'|'civic'|'salon';
  requiresPeriodAccuracy?:boolean;authoredAnimationAvailable?:boolean;previousFamilies?:SceneFamily[];recentRecipes?:RecipeId[];sourceRefs?:string[];note?:string};
export type SceneChoice={family:SceneFamily;status:'ready'|'blocked'|'support-only';reason:string;recipes:RecipeId[]};

export function validateBeat(value:unknown):BeatIntent {
  if(!value || typeof value!=='object') throw new Error('Expected a beat object');
  const b=value as BeatIntent;
  if(typeof b.id!=='string' || !b.id.trim()) throw new Error('Beat needs an id');
  if(!Object.hasOwn(PRIORITIES,b.purpose)) throw new Error(`${b.id}: unknown narrative purpose`);
  if(!['illustration','document','event','data','geography'].includes(b.evidence)) throw new Error(`${b.id}: invalid evidence kind`);
  if(typeof b.sourceVerified!=='boolean') throw new Error(`${b.id}: explicitly state sourceVerified`);
  if(b.authoredAnimationAvailable!==undefined && typeof b.authoredAnimationAvailable!=='boolean')throw new Error(`${b.id}: invalid authored animation availability`);
  if(b.note!==undefined && typeof b.note!=='string') throw new Error(`${b.id}: invalid verification scope note`);
  if(b.sourceRefs!==undefined && (!Array.isArray(b.sourceRefs) || b.sourceRefs.some(url=>typeof url!=='string' || !/^https?:\/\//.test(url)))) throw new Error(`${b.id}: invalid source references`);
  if(b.sourceVerified && b.evidence!=='illustration' && !b.sourceRefs?.length) throw new Error(`${b.id}: verified factual beats require traceable source references`);
  if(!Array.isArray(b.available) || b.available.some(f=>!SCENE_FAMILIES.includes(f))) throw new Error(`${b.id}: invalid available families`);
  if(b.action!==undefined && !['read','write','exchange','carry','lift','gather','sit','kneel','walk-crowd','turn','greet','queue'].includes(b.action)) throw new Error(`${b.id}: unsupported recipe action`);
  if(b.setting!==undefined && !['bank','workshop','market','civic','salon'].includes(b.setting)) throw new Error(`${b.id}: unsupported setting`);
  if(b.requiresPeriodAccuracy!==undefined && typeof b.requiresPeriodAccuracy!=='boolean') throw new Error(`${b.id}: invalid period constraint`);
  if(b.previousFamilies!==undefined && (!Array.isArray(b.previousFamilies) || b.previousFamilies.some(f=>!SCENE_FAMILIES.includes(f)))) throw new Error(`${b.id}: invalid previous families`);
  if(b.recentRecipes!==undefined && (!Array.isArray(b.recentRecipes) || b.recentRecipes.some(id=>!Object.hasOwn(SCENE_RECIPES,id)))) throw new Error(`${b.id}: invalid recent recipes`);
  return b;
}

/** Explicit editorial intent in, explainable advice out. No keyword classifier,
 * automatic evidence verification, retention score or production scene writes.
 */
export function adviseBeat(input:unknown) {
  const b=validateBeat(input),warnings:string[]=[];
  const priorities:SceneFamily[]=b.purpose==='show-human-action' && b.evidence==='event'?['archival','animated-action','host']:PRIORITIES[b.purpose];
  const choices:SceneChoice[]=priorities.map(family=>{
    const choice:SceneChoice={family,status:'ready',reason:`Matches ${b.purpose}.`,recipes:[]};
    if(!b.available.includes(family)) return {...choice,status:'blocked',reason:'Capability or suitable asset is not declared available.'};
    if(b.evidence!=='illustration' && family!=='animated-action' && family!=='host' && family!=='text' && !PRIMARY_EVIDENCE[b.evidence].some(f=>f===family))
      return {...choice,status:'support-only',reason:'This graphic may explain the claim, but does not provide the requested kind of primary visual evidence.'};
    if(family==='animated-action') {
      choice.recipes=(Object.keys(SCENE_RECIPES) as RecipeId[]).filter(id=>
        !!b.action && SCENE_RECIPES[id].action===b.action && (!b.setting || SCENE_RECIPES[id].environment===b.setting))
        .sort((a,c)=>Number(b.recentRecipes?.includes(a) ?? false)-Number(b.recentRecipes?.includes(c) ?? false));
      if(!choice.recipes.length && !b.authoredAnimationAvailable) return {...choice,status:'blocked',reason:'No recipe or authored original animation matches this action; do not substitute decorative motion.'};
      if(b.requiresPeriodAccuracy) return {...choice,status:'blocked',recipes:[],reason:'A wardrobe study gives no verified date, region, setting and action coverage for the entire shot.'};
      if(b.evidence!=='illustration') return {...choice,status:'support-only',reason:'Can illustrate a process, but cannot serve as the required historical evidence.'};
      choice.reason=choice.recipes.length
        ? 'Matched action/setting recipe; use as illustration, with its documented geometry limits.'
        : 'Authored action is available as an illustration.';
    } else if(family==='host' || family==='text') {
      if(b.evidence!=='illustration') return {...choice,status:'support-only',reason:b.sourceVerified?'Can explain sourced material; does not supply the required primary visual evidence.':'Narration/text cannot resolve the unverified-source gap.'};
    } else if(b.evidence!=='illustration' && !b.sourceVerified) {
      return {...choice,status:'blocked',reason:'Source verification is not declared complete; retain a research/evidence dependency.'};
    }
    return choice;
  });
  const preferredFamily=priorities[0];
  if(b.previousFamilies?.slice(-2).length===2 && b.previousFamilies.slice(-2).every(f=>f===preferredFamily))
    warnings.push('Repeated family nearby: consider a motivated detail/action/framing change, not an unrelated template swap.');
  if(b.evidence!=='illustration' && !b.sourceVerified) warnings.push('Source verification remains required; this tool cannot verify claims or asset provenance.');
  return {id:b.id,preferredFamily,selected:choices.find(c=>c.status==='ready') ?? null,choices,warnings,sourceRefs:b.sourceRefs ?? [],scope:b.note};
}
