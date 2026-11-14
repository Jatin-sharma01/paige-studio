import {CAST_PACK} from './castPack';
import {PROPS} from './props';
import {VEHICLES} from './Vehicles';
import {ANIMALS} from './Animals';
import {ROOMS} from './roomRecipes';
import {EXTERIORS} from './exteriorRecipes';
import examples from './standinExamples.json';
import type {Word,BeatSheet} from './beats';
const places:Record<string,string>={congress:'legislature_chamber',senate:'senate_floor',court:'courtroom',courtroom:'courtroom',bank:'bank_lobby',factory:'factory_floor',hospital:'hospital_ward',classroom:'classroom',airport:'airport_lounge',prison:'prison_cell',kitchen:'kitchen_table',farm:'farm_field',palace:'palace',castle:'castle',embassy:'embassy_gate',bridge:'bridge',desert:'desert'};
const wordSet=(text:string)=>new Set(text.toLowerCase().match(/[\p{L}\p{N}]+/gu)??[]);
export function chooseShot(sentence:string,allowed:Set<string>){
 const words=wordSet(sentence),has=(s:string)=>words.has(s),people=Object.entries(examples).filter(([,p])=>sentence.toLowerCase().includes(p.name.toLowerCase()));
 const place=Object.entries(places).find(([noun,key])=>has(noun)&&allowed.has(key));
 const roles=Object.keys(CAST_PACK).filter(k=>!k.includes('_')&&has(k)&&allowed.has(k));
 const prop=Object.keys(PROPS).find(k=>!k.includes('_')&&has(k)&&allowed.has(k));
 const annotations={why:'',verify:true};
 const quote=/\b(said|told)\b[^“"]{0,70}[“"]([^”"]+)[”"]/i.exec(sentence);
 if(quote){
  const subject=sentence.slice(0,quote.index).trim().toLowerCase();
  const speaker=roles.find(role=>subject.endsWith(' '+role)||subject===role);
  if(speaker && allowed.has('exterior'))return {template:'scene',set:{kind:place?.[1]??'exterior'},actors:[{look:speaker,x:960}],says:[{actor:0,at:0,text:quote[2]}],...annotations,why:'Role and direct quotation appear in narration; verify attribution'};
 }
 const aliases:Record<string,string>={horse:'riding_horse',helicopters:'helicopter',tractors:'tractor',trucks:'truck',limousines:'limousine',bicycles:'bicycle',camels:'camel'};
 const mover=Object.keys({...VEHICLES,...ANIMALS}).find(key=>allowed.has(key)&&(has(key)||Object.entries(aliases).some(([noun,id])=>id===key&&has(noun))));
 if(mover && allowed.has('exterior')){
  const travels=/\b(drove|drives|flew|flies|walked|walks|rolled|rolls|crossed|crosses)\b/i.test(sentence);
  return {template:'scene',set:{kind:place?.[1]??'exterior'},props:[{prop:mover,x:800,y:800,...(travels?{move:{at:0,x:1100,speed:120}}:{})}],...annotations,why:'Explicit vehicle or animal noun; verify proposed staging'};
 }
 if(place)return {template:'scene',set:{kind:place[1]},actors:roles.slice(0,2).map((look,i)=>({look,x:650+i*600})),...(prop?{props:[{prop,x:1100,y:850}]}:{}),...annotations,why:`Explicit place noun "${place[0]}"; generic set, staging requires review`};
 if(['protesters','voters','soldiers','crowd'].some(has))return {template:'scene',set:{kind:'exterior'},crowd:{look:has('soldiers')?'soldier':has('voters')?'voter_old':'protester',count:12,x0:300,x1:1600},...annotations,why:'Explicit crowd noun; count 12 is symbolic staging, not a factual count'};
 if(people.length)return {template:'studio',exhibits:[{kind:'guest',look:'standin:'+people[0][0],name:people[0][1].name}],...annotations,why:'Exact full name matches existing stand-in library; appearance/source needs verification'};
 if(['treaty','law','document','charter','quote'].some(has))return {template:'studio',exhibits:[{kind:'document',heading:sentence.split(/\s+/).slice(0,5).join(' '),lines:[sentence]}],...annotations,why:'Document-related noun; displayed words are script narration, not an authenticated quotation'};
 const number=/(?<![\w])([$£€]?)(\d+(?:,\d{3})*(?:\.\d+)?)(%?)(?![\w])/.exec(sentence);
 if(number)return {template:'studio',exhibits:[{kind:'count',value:Number(number[2].replace(/,/g,'')),prefix:number[1],suffix:number[3],label:sentence}],...annotations,why:'Exact numeric token from script; meaning/unit and surrounding label need review'};
 if(roles.length)return {template:'studio',exhibits:[{kind:'guest',look:roles[0]}],...annotations,why:'Explicit role noun matched the menu'};
 if(prop)return {template:'studio',exhibits:[{kind:'prop',prop}],...annotations,why:'Explicit prop noun matched the menu'};
 return {template:'studio',exhibits:[{kind:'word',text:sentence}],...annotations,why:'No grounded visual match; script words retained for editorial replacement'};
}
export function scaffold(script:string,words:Word[],allowed:Set<string>):{sheet:BeatSheet;sources:{sentence:string;start:number;end:number;scriptMatch:boolean}[];standins:Record<string,unknown>;requests:string[]}{
 if(!words.length)throw new Error('Aligned words are empty');
 const chunks:Word[][]=[];let current:Word[]=[];
 for(const word of words){current.push(word);const length=word.end-current[0].start;if((/[.!?]["”']?$/.test(word.word)&&length>=2)||length>=7.5||(/[;,]$/.test(word.word)&&length>=4.5)){chunks.push(current);current=[];}}
 if(current.length){if(chunks.length&&current.at(-1)!.end-current[0].start<2)chunks.at(-1)!.push(...current);else chunks.push(current);}
 const normal=(s:string)=>s.toLowerCase().replace(/[^\p{L}\p{N}]/gu,''),scriptText=normal(script),standins:Record<string,unknown>={},requests:string[]=[],sources:{sentence:string;start:number;end:number;scriptMatch:boolean}[]=[];
 const lastSet=new Map<string,number>();
 const previousDoor=new Map<string,boolean>();
 const shots=chunks.map((chunk,i)=>{
  const sentence=chunk.map(w=>w.word).join(' '),shot:any=chooseShot(sentence,allowed),scriptMatch=scriptText.includes(normal(sentence));
  if(shot.says && !script.includes(shot.says[0].text)){
   delete shot.says;
   shot.why+='; quoted wording absent from script';
  }
  if(shot.set){
   const kind=shot.set.kind,last=lastSet.get(kind);
   if(Object.hasOwn(ROOMS,kind) && last!==undefined && i-last<=6){
    const doorOpen=!previousDoor.get(kind);
    shot.set.state={doorOpen};
    previousDoor.set(kind,doorOpen);
    shot.why+='; repeated room, proposed door state requires review';
   }else{
    previousDoor.delete(kind);
    if(last!==undefined && i-last<=6)shot.why+='; repeated exterior, verify a distinct staging against the script';
   }
   lastSet.set(kind,i);
  }
  sources.push({sentence,start:chunk[0].start,end:chunk.at(-1)!.end,scriptMatch});
  if(!scriptMatch)shot.why+='; aligned transcript differs from script';
  const named=shot.exhibits?.find((e:any)=>e.look?.startsWith('standin:'));
  if(named){const key=named.look.slice(8);standins[key]={...(examples as any)[key],source:'TODO: verify appearance sources before production'};requests.push(`- ${named.name}: search words copied from script: "${named.name}"; source/licence needed. No filename assigned.`);}
  if(shot.why.startsWith('No grounded'))requests.push(`- Shot ${i+1}: editorial picture choice required for "${sentence}". No factual visual inferred.`);
  const date=/^\s*(\d{4})\b/.exec(sentence);if(date)shot.date=date[1];
  // Compiler keeps punctuation-only aligned tokens; do not make an anchor span one.
  const first=chunk.findIndex(w=>normal(w.word));const anchor=chunk.slice(Math.max(0,first),Math.max(0,first)+8);const stop=anchor.findIndex(w=>!normal(w.word));
  return {from:i?(stop<0?anchor:anchor.slice(0,stop)).map(w=>w.word).join(' '):'',...shot,note:sentence};
 });
 return {sheet:{words:'words.json',shots,standins:standins as any},sources,standins,requests};
}
