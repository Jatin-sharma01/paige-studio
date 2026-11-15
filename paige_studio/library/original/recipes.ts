export type RecipeId='bank-review'|'bank-signing'|'bank-exchange'|'workshop-order'|'market-receipt'|'market-carry'|'market-arrival'|'workshop-lift'|'civic-gathering'|'civic-seated-rest'|'civic-kneel'|'civic-crossing'|'civic-turn'|'salon-greeting'|'civic-queue';
export type RecipeOutfit='original'|'laborer'|'craftsperson'|'traveler'|'court-1780s';
export type SceneRecipe={title:string;
  cast:readonly [number,number];outfits:readonly [RecipeOutfit,RecipeOutfit];
  framing:'wide'|'edited';note:string} & ({environment:'salon';action:'greet';prop:'none'}|{environment:'civic';action:'gather'|'sit'|'kneel'|'walk-crowd'|'turn'|'queue';prop:'none'|'bench'}|({environment:'bank'|'workshop'|'market'} & ({action:'carry';prop:'crate';motion?:'steady'|'journey'}|{action:'lift';prop:'crate'}|{action:'read'|'write'|'exchange';prop:'paper'|'folder'})));

/** Isolated original illustration presets, not production scene types or historic evidence. */
export const SCENE_RECIPES:Record<RecipeId,SceneRecipe>={
  'civic-queue':{title:'Wait and move through a service queue',environment:'civic',action:'queue',cast:[1,4],outfits:['original','original'],prop:'none',framing:'wide',note:'Five original actors on one forward route. Reserved body/shoe envelopes delay departures when someone is ahead; people wait and glance before taking planted steps. No overtaking, general pathfinding, reactive physics or real event claim.'},
  'salon-greeting':{title:'Approach and greet in late-1780s formal clothing',environment:'salon',action:'greet',cast:[2,3],outfits:['court-1780s','court-1780s'],prop:'none',framing:'wide',note:'Late-1780s French formal menswear study from museum garment records. Four planted steps, then a greeting and reply with separate timing. Invented interior, no event/location reconstruction, no generic period substitution.'},
  'civic-turn':{title:'Turn from front to side to rear',environment:'civic',action:'turn',cast:[1,0],outfits:['original','original'],prop:'none',framing:'wide',note:'One original performer, four alternating steps in a half turn. Original modern coats only; no walking turns, props or historical reconstruction.'},
  'civic-crossing':{title:'Original foot traffic across two lanes',environment:'civic',action:'walk-crowd',cast:[0,1],outfits:['original','original'],prop:'none',framing:'wide',note:'Ten original actors, fixed depth-separated routes, leader-first departures, planted start/stop steps. Separation-tested choreography; no reactive avoidance, turns or event reconstruction.'},
  'civic-seated-rest':{title:'Sit on a supported bench and stand',environment:'civic',action:'sit',cast:[1,0],outfits:['laborer','original'],prop:'bench',framing:'wide',note:'One performer, separate planted steps, lower/hold/recover. Short work shirt only; no long-coat seating, balance physics or event reconstruction.'},
  'civic-kneel':{title:'Lower to one knee and rise',environment:'civic',action:'kneel',cast:[1,0],outfits:['original','original'],prop:'none',framing:'wide',note:'One performer, supported feet/rear knee, lower/hold/recover. No held props, authentic event reconstruction or cloth simulation.'},
  'civic-gathering':{title:'An original standing crowd',environment:'civic',action:'gather',cast:[0,1],outfits:['original','original'],prop:'none',framing:'wide',note:'18 standing symbolic actors across three depth rows, staggered gestures. Cast/clothing controls seed the ensemble. Six recurring profiles, no crowd walking, avoidance, dialogue/lip sync or event reconstruction.'},
  'bank-review':{title:'Review paperwork',environment:'bank',action:'read',cast:[0,3],outfits:['original','original'],prop:'paper',framing:'edited',note:'Generic paper review; verify documentary evidence separately.'},
  'bank-signing':{title:'Make a written mark',environment:'bank',action:'write',cast:[0,3],outfits:['original','original'],prop:'paper',framing:'edited',note:'Illustrative mark, not an authentic signature or historical signing.'},
  'bank-exchange':{title:'Hand over paperwork',environment:'bank',action:'exchange',cast:[0,3],outfits:['original','original'],prop:'paper',framing:'edited',note:'Fixed two-person contact stage.'},
  'workshop-order':{title:'Discuss an order at a workshop',environment:'workshop',action:'exchange',cast:[0,1],outfits:['craftsperson','laborer'],prop:'paper',framing:'wide',note:'Generic history-inspired setting; date/region compatibility unverified.'},
  'market-receipt':{title:'Exchange a market receipt',environment:'market',action:'exchange',cast:[2,1],outfits:['traveler','laborer'],prop:'paper',framing:'wide',note:'Generic staging; paper/attire/architecture need episode-specific references.'},
  'market-carry':{title:'Carry goods through a market',environment:'market',action:'carry',cast:[1,0],outfits:['laborer','craftsperson'],prop:'crate',framing:'wide',note:'One performer already carrying a small crate; fixed wide profile, no pickup/place/turn or claim of heavy-load physics.'},
  'market-arrival':{title:'Carry goods and come to a stop',environment:'market',action:'carry',motion:'journey',cast:[1,0],outfits:['laborer','craftsperson'],prop:'crate',framing:'wide',note:'Four planted steps from rest to rest, already loaded. No lifting, turns or variable load physics.'},
  'workshop-lift':{title:'Lift and replace a crate',environment:'workshop',action:'lift',cast:[1,0],outfits:['laborer','craftsperson'],prop:'crate',framing:'edited',note:'Fixed supported-height counter, one small crate, two side grips. Returns to the same counter; not a floor lift or heavy-load simulation.'},
};
export type RecipeOptions={cast?:readonly [number,number];delay?:number;speed?:number;outfits?:readonly [RecipeOutfit,RecipeOutfit];framing?:'wide'|'edited'};
export function resolveRecipe(id:string,t:number,options:RecipeOptions={}) {
  if(!Object.hasOwn(SCENE_RECIPES,id)) throw new Error(`Unknown scene recipe: ${id}`);
  if(!Number.isFinite(t)) throw new Error('Recipe time must be finite');
  if(!options || typeof options!=='object' || Array.isArray(options)) throw new Error('Recipe options must be an object');
  if(Object.keys(options).some(key=>!['cast','delay','speed','outfits','framing'].includes(key))) throw new Error('Unknown recipe option');
  const preset=SCENE_RECIPES[id as RecipeId];
  if(options.outfits!==undefined && (!Array.isArray(options.outfits) || options.outfits.length!==2 || options.outfits.some(outfit=>!['original','laborer','craftsperson','traveler','court-1780s'].includes(outfit)))) throw new Error('Choose two supported recipe outfits');
  if(options.framing!==undefined && !['wide','edited'].includes(options.framing)) throw new Error('Framing must be wide or edited');
  if(['carry','gather','sit','kneel','walk-crowd','turn','greet','queue'].includes(preset.action) && options.framing==='edited') throw new Error('This action currently supports wide framing only');
  if(preset.action==='sit' && (options.outfits ?? preset.outfits)[0]!=='laborer')throw new Error('Bench sitting currently supports the short laborer work shirt only');
  if(preset.action==='turn' && (options.outfits ?? preset.outfits)[0]!=='original')throw new Error('Body turn currently supports the original modern coats only');
  const selectedOutfits=options.outfits ?? preset.outfits;
  if(preset.environment==='salon' ? selectedOutfits[0]!=='court-1780s' || selectedOutfits[1]!=='court-1780s' : selectedOutfits.includes('court-1780s'))throw new Error('Late-1780s formal clothing belongs to the supported salon greeting only');
  const recipe={...preset,outfits:options.outfits ?? preset.outfits,framing:options.framing ?? preset.framing},cast=options.cast ?? recipe.cast;
  if(!Array.isArray(cast) || cast.length!==2 || cast.some(i=>!Number.isInteger(i) || i<0 || i>5)) throw new Error('Cast requires two identity indices from 0 to 5');
  const delay=options.delay ?? 0,speed=options.speed ?? 1;
  if(!Number.isFinite(delay) || delay<0 || delay>3) throw new Error('Delay must be between 0 and 3 seconds');
  if(!Number.isFinite(speed) || speed<0.5 || speed>2) throw new Error('Speed must be between 0.5 and 2');
  return {recipe,cast:cast as readonly [number,number],localTime:Math.min(6,Math.max(0,t-delay)*speed)};
}
/** Include the exact terminal pose rather than truncating delayed/slowed actions. */
export function recipeFrames(id:string,options:RecipeOptions={},fps=30) {
  resolveRecipe(id,0,options);
  if(!Number.isFinite(fps) || fps<=0) throw new Error('FPS must be positive');
  return Math.ceil(((options.delay ?? 0)+6/(options.speed ?? 1))*fps)+1;
}
export const PAPERWORK_WORKFLOW:readonly RecipeId[]=['bank-review','bank-signing','bank-exchange'];
export function workflowAt(t:number) {
  if(!Number.isFinite(t)) throw new Error('Workflow time must be finite');
  const index=Math.min(2,Math.max(0,Math.floor(t/6)));
  return {id:PAPERWORK_WORKFLOW[index],localTime:Math.min(6,Math.max(0,t-index*6))};
}
