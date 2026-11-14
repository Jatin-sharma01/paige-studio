import type {BeatSheet,Word} from './beats';
import type {LonLat} from './types';
import {CAST_PACK} from './castPack';
import {ROOMS} from './roomRecipes';
import {PROPS} from './props';

export type References = {
  settings?: {phrase:string;kind:string}[];
  pins?: {label:string;place:LonLat;terrain?:string}[];
  pictures?: {subject:string;file:string;source:string}[];
};
export function menuNames(menu:string){
  return new Set([...menu.matchAll(/^- \x60([^'{}\x60]+)\x60/gm)].map(m=>m[1]));
}
const phrases=(s:string)=>' '+(s.toLowerCase().match(/[\p{L}\p{N}]+/gu)??[]).join(' ')+' ';
const clean=(s:string)=>phrases(s).replaceAll(' ','');
const locations:Record<string,string>={'oval office':'oval_office',senate:'senate_floor',congress:'legislature_chamber',court:'courtroom',bank:'bank_lobby',factory:'factory_floor',hospital:'hospital_ward',classroom:'classroom',airport:'airport_lounge',prison:'prison_cell',kitchen:'kitchen_table',farm:'farm_field',palace:'palace',castle:'castle',embassy:'embassy_gate',bridge:'bridge',desert:'desert',campaign:'campaign_hq',campaigners:'campaign_hq',debate:'debate_stage',hearing:'hearing_room',polls:'polling_place',factories:'factory_floor',banks:'bank_lobby',traders:'trading_floor'};
type Draft={template:string;why:string;verify:true;props?:{prop:string;x:number;y:number;move?:{at:number;x:number;speed:number}}[];pictureRequest?:{subject:string;look:string;file?:string;source?:string}} & Record<string,unknown>;
export function chooseShot(sentence:string,allowed:Set<string>,refs:References={},script=sentence):Draft{
  const tokens=phrases(sentence), mentions=(s:string)=>tokens.includes(phrases(s));
  const has=(...keys:string[])=>keys.every(k=>allowed.has(k));
  const row=(template:string,why:string,fields:Partial<Draft>):Draft=>({template,why,verify:true,...fields});
  const role=Object.keys(CAST_PACK).find(k=>allowed.has(k)&&mentions(k));
  const spoken=/\bsaid,?\s*[“"]([^”"]+)[”"]/i.exec(sentence);
  if(role && spoken && script.includes(spoken[1]) && mentions(role+' said') && !allowed.has('quote') && allowed.has('exterior'))
    return row('scene','Check quotation, speaker and generic exterior.',{set:{kind:'exterior'},actors:[{look:role,x:960}],says:[{actor:0,at:0,text:spoken[1]}]});
  const pins=(refs.pins??[]).filter(p=>mentions(p.label)).sort((a,b)=>tokens.indexOf(phrases(a.label))-tokens.indexOf(phrases(b.label)));
  if(pins.length && has('map','pins')){
    const [a,b]=pins;
    const moving=b && /\b(walked|traveled|travelled|migrated|moved|drove|flew)\b/i.test(sentence) && has('flows','people') && mentions('from '+a.label+' to '+b.label);
    return row('map','Verify the place and position from the project map.',{
      ...(a.terrain?{terrain:a.terrain}:{}),view:{from:{center:a.place,width:moving?Math.max(32,Math.abs(a.place[0]-b.place[0])*3):32}},
      pins:pins.map(({label,place},i)=>({label,place,at:i*.35})),
      ...(moving?{flows:[{kind:'people',points:[a.place,b.place],at:.4,dur:1.5}]}:{}),
    });
  }
  const quote=/[“"]([^”"]+)[”"]/.exec(sentence);
  if(quote && script.includes(quote[1]) && has('card','text','quote'))
    return row('card','Check quoted words and supply attribution.',{kind:'text',card:{type:'quote',text:quote[1],author:''}});
  const doc=['treaty','decree','contract','memo','receipt','bill','letter'].find(k=>mentions(k)&&allowed.has(k));
  if(doc && has('card','document'))
    return row('card','Illustrative document. Verify original wording before use.',{kind:'document',doc:{type:doc,lines:[sentence]}});
  const number=/(?<![\w.,+-])([$£€]?)(\d+(?:,\d{3})*(?:\.\d+)?)(?:\s*(%|percent|million|billion|trillion|dollars|pounds|euros))?(?!\w)/ig;
  for(const match of sentence.matchAll(number)){
    const [,currency,digits,unit='']=match,value=Number(digits.replace(/,/g,''));
    const percent=/^(%|percent)$/i.test(unit),money=currency||/dollars|pounds|euros/i.test(unit)||mentions(unit+' dollars');
    const type=percent?'gauge':money?'cash_pile':'block_scale';
    if(value>0 && (currency||unit) && has('explain','chart',type) && (!percent||value<=100)){
      const chart=percent?{type,value,min:0,max:100,label:match[0]}:{type,items:[{value,label:'',show:match[0]}]};
      return row('explain','Check quantity, unit and narrated referent.',{kind:'chart',chart:{...chart,title:sentence}});
    }
  }
  const picture=refs.pictures?.find(p=>mentions(p.subject));
  if(picture && has('studio','picture','framed'))
    return row('studio','Verify this credited picture against the passage.',{exhibits:[{kind:'picture',look:'framed',file:picture.file}],pictureRequest:{...picture,look:'framed'}});
  if(sentence.trim().endsWith('?') && has('card','text','question'))
    return row('card','Confirm the question is complete.',{kind:'text',card:{type:'question',text:sentence}});
  const set=refs.settings?.find(s=>allowed.has(s.kind)&&mentions(s.phrase))?.kind ?? Object.entries(locations).find(([word,key])=>mentions(word)&&allowed.has(key))?.[1];
  const look=['obama','trump',...Object.keys(CAST_PACK).map(k=>'pack:'+k)].find(k=>allowed.has(k)&&mentions(k.replace('pack:','').replaceAll('_',' ')));
  const mover=['truck','helicopter','tractor','bicycle'].find(k=>allowed.has(k)&&mentions(k));
  if(mover && (set || allowed.has('exterior')))return row('scene','Check mover staging and generic exterior if no location is named.',{set:{kind:set??'exterior'},props:[{prop:mover,x:800,y:800,...(/\b(rolled|drove|flew|crossed)\b/i.test(sentence)?{move:{at:0,x:1100,speed:120}}:{})}]});
  if(set || (look && allowed.has('tv_studio')))
    return row('scene',set?'Check named setting and staging.':'Illustrative studio portrait. Verify identity and staging.',{set:{kind:set??'tv_studio'},actors:look?[{look,x:960}]:[]});
  const symbols:Record<string,string>={election:'ballot_box',votes:'ballot_paper',voted:'ballot_paper',voting:'ballot_box',money:'banknote_stack',mortgages:'mortgage_papers',mortgage:'mortgage_papers',speech:'microphone',speeches:'microphone',cash:'banknote_stack',headlines:'newspaper',foreclosure:'house_for_sale_sign',foreclosures:'house_for_sale_sign'};
  const symbol=Object.entries(symbols).find(([noun,key])=>mentions(noun)&&allowed.has(key))?.[1];
  const prop=symbol??Object.keys(PROPS).find(k=>allowed.has(k)&&mentions(k.replaceAll('_',' ')));
  if(prop && has('studio','prop'))return row('studio','Check the narrated object and its context.',{exhibits:[{kind:'prop',prop}]});
  if(!has('studio','framed'))return row('studio','Review presenter staging.',{});
  return row('studio','Presenter pending a sourced picture.',{pictureRequest:{subject:sentence,look:'framed'}});
}
export function scaffold(script:string,words:Word[],allowed:Set<string>,refs:References={}){
  if(!words.length)throw new Error('Aligned words are empty');
  const chunks:Word[][]=[];
  let chunk:Word[]=[];
  for(const word of words){
    if(chunk.length && clean(word.word) && (word.start-chunk[0].start>=5.6 || (word.start-chunk[0].start>=2 && /[.!?]$/.test(chunk.at(-1)!.word) && Object.keys(locations).some(noun=>phrases(chunk.map(w=>w.word).join(' ')).includes(phrases(noun))))) &&
       (word.start-chunk[0].start>=7.2 || /[.!?;,]$/.test(chunk.at(-1)!.word) || word.start-chunk.at(-1)!.end>.35)){
      chunks.push(chunk);chunk=[];
    }
    chunk.push(word);
  }
  chunks.push(chunk);
  const scriptText=clean(script.replace(/\[S\d+\]/g,''));
  const sources=chunks.map(c=>{
    const sentence=c.map(w=>w.word).join(' ');
    return {sentence,start:c[0].start,end:c.at(-1)!.end,scriptMatch:scriptText.includes(clean(sentence))};
  });
  const used=new Set<string>(),requests:string[]=[];
  const starts=chunks.map((c,i)=>i?Math.max(chunks[i-1].at(-1)!.end,c[0].start-.12):0);
  const lastRoom=new Map<string,{i:number;open:boolean}>();
  const shots=chunks.map((c,i)=>{
    const {sentence,scriptMatch}=sources[i];
    const row=chooseShot(sentence,allowed,{...refs,pictures:refs.pictures?.filter(p=>!used.has(p.source))},script);
    const set=row.set as {kind:string;state?:{doorOpen:boolean}}|undefined;
    if(set && Object.hasOwn(ROOMS,set.kind)){
      const last=lastRoom.get(set.kind);
      if(last && i-last.i<=6)set.state={doorOpen:!last.open};
      lastRoom.set(set.kind,{i,open:set.state?.doorOpen??false});
    }
    if(row.pictureRequest){
      const {source,subject,file}=row.pictureRequest;
      if(source)used.add(source);
      requests.push('- Shot '+(i+1)+': '+subject+' — '+(file??'source and licence needed'));
    }
    if(!scriptMatch)row.why+=' Reconcile alignment with script.';
    const duration=(starts[i+1]??words.at(-1)!.end+.6)-starts[i];
    const tags=[],poses=[];
    const changes=Math.ceil(duration/2.9)-1;
    for(let j=1;j<=changes;j++){
      const at=Math.round(100*j*duration/(changes+1))/100;
      if(row.template==='studio'){
        const pose=j%2?'present':'think';
        if(!allowed.has(pose))continue;
        poses.push({at,pose});
      }else{
        if(!allowed.has('sticky'))continue;
        const ix=c.findIndex(w=>w.end>=starts[i]+at),start=ix<0?c.length-1:ix;
        tags.push({kind:'sticky',at,until:Math.min(duration,at+1.8),x:1450,y:740,text:c.slice(start,start+4).map(w=>w.word).join(' ')});
      }
    }
    const anchor=c.slice(0,10),stop=anchor.findIndex(w=>!clean(w.word));
    return {from:i?(stop<0?anchor:anchor.slice(0,stop)).map(w=>w.word).join(' '):'',...row,note:sentence,
      ...(poses.length?{poses}:{}),...(tags.length?{tags}:{})};
  });
  const sheet:BeatSheet={words:'words.json',shots};
  return {sheet,sources,requests,standins:{}};
}
