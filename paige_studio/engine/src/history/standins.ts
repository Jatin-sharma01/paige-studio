import type {CastRecipe} from './Cast';
import {packRecipe} from './castPack';
import {RIG} from './theme';
export type StandinUse = {tag?: 'first'|'always'|'never'; likeness?: number; age?: 30|45|60|75; outfit?: 'suit'|'casual'|'uniform'|'robe'|'prison_neutral'|'campaign_rolled_sleeves'};
export type Standin = StandinUse & {name: string; office?: string; base: string; source: string; example?: boolean; signature?: string[]; head?: CastRecipe['head']; skin?: CastRecipe['skin']; hair?: CastRecipe['hair']|'short_grey_temples'; glasses?: CastRecipe['glasses']|null; brows?: 'heavy'|'flat'|'arched'; build?: CastRecipe['build']; garmentColour?: string; tie?: string; recipe?: CastRecipe};
export type StandinLibrary = Record<string,Standin>;
export const STANDIN_PREFIX = 'standin-resolved:';
export function standinRecipe(row: Standin, use: StandinUse = {}): CastRecipe {
 const base=packRecipe(row.base); if(!base) throw new Error(`unknown base look ${row.base}`);
 const requestedAge=use.age??row.age;
 const age=[30,45,60,75].includes(requestedAge as number)?requestedAge:undefined;
 const requestedLikeness=use.likeness??row.likeness??.4;
 const likeness=Number.isFinite(requestedLikeness)?Math.min(.7,Math.max(0,requestedLikeness)):.4;
 // Artistic emphasis only. Never change skin, head width, nose or build with likeness:
 // those can encode ethnicity, disability or body size. Emphasise brow weight instead.
 // Neutral staging defaults, then the authored recipe, then explicit shorthand fields.
 // In particular an omitted glasses field inherits; null explicitly removes glasses.
 const r:CastRecipe={...base,pose:'down',hand:'open',height:'average',build:'average',hat:'none',accessories:[],colour:RIG.costume.night,trim:RIG.trim,...row.recipe};
 if(row.build!==undefined)r.build=row.build;
 if(row.head!==undefined)r.head=row.head;
 if(row.skin!==undefined)r.skin=row.skin;
 if(row.hair!==undefined)r.hair=row.hair==='short_grey_temples'?'short_back_sides':row.hair;
 if(row.glasses!==undefined)r.glasses=row.glasses??undefined;
 if(row.garmentColour!==undefined)r.colour=row.garmentColour;
 if(row.tie!==undefined)r.trim=row.tie;
 if(row.brows!==undefined)r.brow=row.brows==='arched'?'arched':'flat';
 r.standinBrowWeight=row.brows==='heavy'?4+likeness*2:4+likeness;
 if(row.hair==='short_grey_temples') r.greyTemples=true;
 if(age!==undefined){r.ageMarks=age>=60;r.greyTemples=age>=45;if(age>=60)r.hairColour=RIG.grey;r.ageSlouch=age===75?3:0;}
 const outfit=use.outfit??row.outfit;
 const garments={suit:'suit_jacket',casual:'shirt',uniform:'uniform',robe:'robe',prison_neutral:'shirt',campaign_rolled_sleeves:'shirt'} as const;
 if(outfit && Object.hasOwn(garments,outfit)){
  r.garment=garments[outfit];
  r.accessories=outfit==='suit'?['tie']:[];
  r.rolledSleeves=outfit==='campaign_rolled_sleeves';
 }else if(!row.recipe?.garment){r.garment='suit_jacket';r.accessories=row.recipe?.accessories??['tie'];}
 return r;
}
export function resolveStandins<T>(shot:T, library:StandinLibrary, shotNumber=1):{shot:T;warnings:string[]} {
 const warnings:string[]=[];const firstTags=new Map<string,number>();const pills:{text:string;at:number;x:number;y:number;scale?:number}[]=[];
 const walk=(value:unknown,path:string):unknown=>{
  if(Array.isArray(value))return value.map((v,i)=>walk(v,`${path}[${i}]`));
  if(!value||typeof value!=='object')return value;
  const o={...value} as Record<string,any>;
  if(typeof o.look==='string'&&o.look.startsWith('standin:')){
   const id=o.look.slice(8),row=library[id];const warn=(s:string)=>warnings.push(`shot ${shotNumber}: ${path}.look standin:${id}: ${s}`);
   if(!row){warn('unknown stand-in');return o;}
   if(!row.source?.trim()||row.source==='unknown')warn('missing source');
   else if(row.source.includes('[VERIFY]'))warn('source appearance requires verification');
   if(!packRecipe(row.base)){warn(`unknown base look ${row.base}`);return o;}
   const likeness=o.likeness??row.likeness;
   if(likeness!==undefined&&(!Number.isFinite(likeness)||likeness<0||likeness>.7))warn('likeness must be between 0 and 0.7');
   if((o.age??row.age)!==undefined&&![30,45,60,75].includes(o.age??row.age))warn('age must be 30, 45, 60 or 75');
   const outfit=o.outfit??row.outfit;
   if(outfit!==undefined&&!['suit','casual','uniform','robe','prison_neutral','campaign_rolled_sleeves'].includes(outfit))warn('unknown outfit');
   const tag=o.tag??row.tag??'first';if(!['first','always','never'].includes(tag))warn('unknown tag');
   const clean:Record<string,any>={...o,likeness:Number.isFinite(likeness)?likeness:.4};
   if(clean.outfit&&!['suit','casual','uniform','robe','prison_neutral','campaign_rolled_sleeves'].includes(clean.outfit))delete clean.outfit;
   o.look=STANDIN_PREFIX+JSON.stringify(standinRecipe(row,clean));
   if(tag!=='never'){
    const pill={text:row.name||'unknown',at:Number(o.at??0),x:Number(o.x??1250),y:950};
    const index=firstTags.get(id);
    if(tag==='always')pills.push(pill);
    else if(index===undefined){firstTags.set(id,pills.length);pills.push(pill);}
    else if(pill.at<pills[index].at)pills[index]=pill;
   }
  }
  for(const [k,v]of Object.entries(o))if(k!=='look')o[k]=walk(v,`${path}.${k}`);
  return o;
 };
 const result=walk(shot,'shot') as any;
 if(pills.length>2) for(const p of pills) p.scale=Math.min(1,260/(44+p.text.length*18));
 if(pills.length)result.pills=[...(result.pills??[]),...pills];
 return {shot:result,warnings};
}
