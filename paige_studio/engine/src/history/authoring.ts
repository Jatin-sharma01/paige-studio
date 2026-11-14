import {MOVERS} from './Movers';
import schema from '../../schema/beatsheet.schema.json';
import {CAST} from './Cast';
import {CAST_PACK} from './castPack';
import {PROPS} from './props';
import {ROOMS,roomMarks} from './roomRecipes';
import {EXTERIORS,EXTERIOR_MARKS} from './exteriorRecipes';
import {FLAGS} from './flags';
import {ACTIONS} from './actions';
import badMarks from '../../previews/history_bad_marks.json';
import type {BeatSheet,Compiled,Word} from './beats';
type Any=Record<string,any>;
export type Issue={severity:'error'|'warning';shot:number;field:string;message:string};
export const distance=(a:string,b:string):number=>{let row=Array.from({length:b.length+1},(_,i)=>i);for(let i=0;i<a.length;i++){const next=[i+1];for(let j=0;j<b.length;j++)next.push(Math.min(next[j]+1,row[j+1]+1,row[j]+Number(a[i]!==b[j])));row=next;}return row[b.length];};
export const nearest=(value:string,options:string[])=>[...options].sort((a,b)=>distance(value,a)-distance(value,b)||a.localeCompare(b)).slice(0,3);
export function schemaIssues(value:any,s:any,path=''): {field:string;message:string;unknown?:boolean}[]{
 if(s.anyOf){const candidates=s.anyOf.map((v:any)=>schemaIssues(value,v,path));return candidates.sort((a:any[],b:any[])=>a.filter(x=>!x.unknown).length-b.filter(x=>!x.unknown).length||a.length-b.length)[0]??[];}
 if('const'in s&&value!==s.const)return [{field:path,message:`expected ${JSON.stringify(s.const)}`}];
 if(s.enum&&!s.enum.includes(value))return [{field:path,message:`unknown value ${JSON.stringify(value)}`}];
 if(s.type&&(s.type==='array'?!Array.isArray(value):s.type==='object'?(!value||typeof value!=='object'||Array.isArray(value)):typeof value!==s.type))return [{field:path,message:`expected ${s.type}`}];
 if(s.pattern&&typeof value==='string'&&!new RegExp(s.pattern).test(value))return [{field:path,message:`expected pattern ${s.pattern}`}];
 const errors:{field:string;message:string;unknown?:boolean}[]=[];
 if(s.type==='object'){
  for(const k of s.required??[])if(!(k in value))errors.push({field:path?path+'.'+k:k,message:'required slot missing'});
  for(const [k,v] of Object.entries(value)){
   const field=path?path+'.'+k:k;
   if(s.properties?.[k])errors.push(...schemaIssues(v,s.properties[k],field));
   else if(s.additionalProperties===false)errors.push({field,unknown:true,message:`unknown key. Did you mean "${nearest(k,Object.keys(s.properties??{}))[0]??''}"?`});
   else if(s.additionalProperties&&typeof s.additionalProperties==='object')errors.push(...schemaIssues(v,s.additionalProperties,field));
  }
 }
 if(s.type==='array'){
  if(value.length<(s.minItems??0)||value.length>(s.maxItems??Infinity))errors.push({field:path,message:'wrong number of items'});
  value.forEach((v:any,i:number)=>errors.push(...schemaIssues(v,s.prefixItems?.[i]??s.items??{},`${path}[${i}]`)));
 }
 return errors;
}
export function validateAuthoring(sheet:BeatSheet,compiled?:Compiled,words:Word[]=[], checkCredit?:(file:string)=>string|undefined):Issue[]{
 const issues:Issue[]=[];
 const push=(shot:number,field:string,message:string,severity:Issue['severity']='warning')=>issues.push({shot,field,message,severity});
 for(const e of schemaIssues(sheet,schema)){
  const match=/^shots\[(\d+)\]\.?/.exec(e.field);push(match?Number(match[1])+1:0,e.field.replace(/^shots\[\d+\]\.?/,''),e.message,e.unknown?'warning':'error');
 }
 if(issues.some(issue=>issue.severity==='error'))return issues;
 const seenPictures=new Map<string,number>();
 sheet.shots.forEach((raw,i)=>{
  const shot=(compiled?.shots[i]??raw) as Any;
  const set=typeof raw.set==='string'?sheet.sets?.[raw.set]:raw.set as Any;
  const known=(field:string,value:any,options:string[])=>{if(typeof value==='string'&&!options.includes(value))push(i+1,field,`${JSON.stringify(value)} is unknown. Did you mean "${nearest(value,options)[0]}"?`);};
  const walk=(v:any,path:string)=>{
   if(Array.isArray(v)){v.forEach((x,j)=>walk(x,`${path}[${j}]`));return;}
   if(!v||typeof v!=='object')return;
   for(const [k,x]of Object.entries(v)){
    const f=path?path+'.'+k:k;
    if(k==='look'&&typeof x==='string'&&!x.startsWith('standin:')&&!x.startsWith('recipe:')&&!['paper','scroll','certificate'].includes(x))known(f,x,[...Object.keys(CAST),...Object.keys(CAST_PACK),...Object.keys(CAST_PACK).map(s=>'pack:'+s)]);
    if(k==='prop')known(f,x,shot.template==='scene' && /^props\[\d+\]$/.test(path)?[...Object.keys(PROPS),...Object.keys(MOVERS)]:Object.keys(PROPS));
    if(k==='flag')known(f,x,Object.keys(FLAGS));
    if(k==='action')known(f,x,[...ACTIONS]);
    if(k==='at'&&typeof x==='number'&&x>shot.dur)push(i+1,f,`${x}s is beyond shot duration ${shot.dur}s`);
    if(k==='at'&&typeof x==='string'&&x.startsWith('mark:')&&set){
     const available=Object.hasOwn(ROOMS,set.kind)?roomMarks(set.kind):Object.hasOwn(EXTERIORS,set.kind)?EXTERIOR_MARKS:{};
     known(f,x,Object.keys(available).map(s=>'mark:'+s));
     if((badMarks as Any)[set.kind]?.[x.slice(5)])push(i+1,f,`J2-0 sampled feet over ${(badMarks as Any)[set.kind][x.slice(5)]} in ${set.kind}; Claude review required`);
    }
    if(k==='file'&&typeof x==='string'&&!path.includes('terrain')){
     if(seenPictures.has(x))push(i+1,f,`B02 duplicate picture; first used in shot ${seenPictures.get(x)}`);else seenPictures.set(x,i+1);
     const creditWarning=checkCredit?.(x);
     if(creditWarning)push(i+1,f,x+': '+creditWarning);
    }
    walk(x,f);
   }
  };
  walk(shot,'');
  for(const [j,e] of (shot.exhibits??[]).entries())if(e.kind==='document'&&!e.lines)push(i+1,`exhibits[${j}].lines`,'legacy document has no lines; supply sourced text');
  for(const [j,h]of (Array.isArray(shot.holds)?shot.holds:[]).entries())if(!shot.actors?.[h.actor])push(i+1,`holds[${j}].actor`,'held prop refers to a missing actor','error');
  if(i>=2&&shot.template==='scene'){
   const signature=(r:Any)=>JSON.stringify([r.set,(r.actors??[]).map((a:Any)=>[a.look,a.pose??'idle'])]);
   if(signature(raw)===signature(sheet.shots[i-1])&&signature(raw)===signature(sheet.shots[i-2]))push(i+1,'set','repeat-look: same set, actors and poses three shots running');
  }
 });
 for(const error of compiled?.errors??[]){const m=/shot (\d+)/.exec(error);push(m?+m[1]:0,'anchor',error+' Nearest transcript words: '+nearest((error.match(/"([^"]+)"/)??[])[1]??'',words.map(w=>w.word)).join(', '),'error');}
 return issues;
}
export const formatIssue=(issue:Issue,sheet:BeatSheet)=>`shot ${issue.shot} (${sheet?.shots?.[issue.shot-1]?.template??'sheet'}) field ${issue.field}: ${issue.message}`;
export function coverage(sheet:BeatSheet,out:Compiled,words:Word[]):string[]{
 const changes=[0,...out.cues.filter(c=>!['type','act'].includes(c.kind)).map(c=>c.t),Number(out.summary.seconds)].sort((a,b)=>a-b);
 const lines=['Coverage (lexical noun proxy; not a semantic match judgment):'];
 for(let i=1;i<changes.length;i++)if(changes[i]-changes[i-1]>3){const span=words.filter(w=>w.start>=changes[i-1]&&w.start<changes[i]);lines.push(`${changes[i-1].toFixed(2)}-${changes[i].toFixed(2)}s: ${span.map(w=>w.word).join(' ')}`);}
 const visual=JSON.stringify(sheet.shots).toLowerCase();
 for(const [name,keys]of Object.entries({cast:Object.keys(CAST_PACK),props:Object.keys(PROPS),sets:[...Object.keys(ROOMS),...Object.keys(EXTERIORS)]}))lines.push(`Unused ${name}: ${keys.filter(k=>!visual.includes(k)).join(', ')}`);
 const spans=out.shots.map((s,i)=>words.filter(w=>w.start>=out.starts[i]&&w.start<out.starts[i]+s.dur).map(w=>w.word).join(' ').toLowerCase());
 const matches=spans.filter((text,i)=>{const {from,note,why,...visual}=sheet.shots[i];return JSON.stringify(visual).split(/[\s_"\W]+/).some(w=>w.length>3&&!['template','studio','scene','card'].includes(w)&&text.includes(w));}).length;
 lines.push(`Shot spans with lexical overlap: ${matches}/${spans.length}; sentence-level semantic noun coverage requires review.`);return lines;
}
