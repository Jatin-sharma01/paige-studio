import {MOVERS} from '../engine/src/history/Movers';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {proofs} from '../engine/previews/history_proofs_data';
import {CAST_PACK} from '../engine/src/history/castPack';
import examples from '../engine/src/history/standinExamples.json';
import {standinRecipe} from '../engine/src/history/standins';
import {ACTIONS} from '../engine/src/history/actions';
import ts from 'typescript';
import {FLAGS} from '../engine/src/history/flags';
type Row={key:string;frame:number;shots:any[]};
const rows:Row[]=[];
const add=(key:string,shot:any,frame=45)=>rows.push({key:key.replace(/[^a-zA-Z0-9_.-]/g,'_'),frame,shots:[{dur:6,...shot}]});
const menu=JSON.parse(readFileSync('out/history_format/menu/props.json','utf8')).shots;
const labels=JSON.parse(readFileSync('out/history_format/menu/labels.json','utf8'));
menu.forEach((shot:any,i:number)=>add(`${labels[i].group}.${labels[i].name}`,{...shot,dur:6}));
proofs.filter(r=>!r.group.endsWith('motion')).forEach(r=>add(`${r.group}.${r.key}`,{template:'scene',set:r.set},30));
for(const [key]of Object.entries(CAST_PACK))for(const variant of ['female','alternate'])add(`cast_pack.${key}.${variant}`,{template:'scene',set:{kind:'exterior'},actors:[{look:'pack:'+key,variant,x:960}]});
for(const [key,row]of Object.entries(examples))add(`standin.${key}`,{template:'scene',set:{kind:'exterior'},actors:[{look:'standin-resolved:'+JSON.stringify(standinRecipe(row as any)),x:960}]});
const castSource=ts.createSourceFile('Cast.tsx',readFileSync('engine/src/history/Cast.tsx','utf8'),ts.ScriptTarget.Latest,true);
const garment=castSource.statements.find(n=>ts.isTypeAliasDeclaration(n)&&n.name.text==='RigGarment') as ts.TypeAliasDeclaration;
for(const n of (garment.type as ts.UnionTypeNode).types){const key=(n as ts.LiteralTypeNode).literal.getText().replace(/'/g,'');add(`garment.${key}`,{template:'scene',set:{kind:'exterior'},actors:[{look:'standin-resolved:'+JSON.stringify({garment:key,view:'front'}),x:960,scale:1.5}]});}
for(const action of ACTIONS)add(`action.${action}`,{template:'scene',set:{kind:'interior',accent:'window'},actors:[{look:'worker',x:800,actions:[{at:0,do:action+(['hold_up','toss','drop'].includes(action)?':coin':''),with:1,x:1100}]},{look:'banker',x:1150}]},23);
// Synthetic test labels/data only, never historical content or production art.
const image='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270"><rect width="480" height="270" fill="#9a9a9a"/></svg>');
const exhibits:any[]=[{kind:'image',file:image},{kind:'images',items:[{file:image},{file:image}]},{kind:'chart',bars:[{label:'Fixture A',value:2},{label:'Fixture B',value:1}]},{kind:'count',value:2,label:'Fixture'},{kind:'document',heading:'Fixture',lines:['Synthetic test'],look:'paper'},{kind:'icons',items:[{prop:'coin'}]},{kind:'word',text:'Fixture'},{kind:'compare',panels:[{title:'Fixture A',lines:['Test'],colour:'#ffffff'},{title:'Fixture B',lines:['Test'],colour:'#ffffff'}]},{kind:'board',text:'Fixture'},{kind:'newspaper',headline:'Fixture',file:image},{kind:'tv',caption:'Fixture',file:image},{kind:'phone',lines:['Fixture']},{kind:'poll',title:'Fixture',bars:[{label:'A',value:1}]},{kind:'mascots',items:[{iso:'USA',colour:'#ffffff',name:'Fixture'}]},{kind:'guest',look:'worker'},{kind:'prop',prop:'coin'}];
for(const exhibit of exhibits)add(`exhibit.${exhibit.kind}`,{template:'studio',exhibits:[exhibit]});
// T13 picture treatments (synthetic grey picture; real pictures are in the T13 stills, not the golden set)
const six=[image,image,image,image,image,image];
for(const look of ['plain','polaroid','framed','passport','pinned','film','wanted','badge','museum','split'])add(`treatment.${look}`,{template:'studio',exhibits:[{kind:'picture',look,file:image,caption:'Fixture',sub:'Test',credit:'Fixture credit'}]},150);
add('treatment.stack',{template:'studio',exhibits:[{kind:'picture',look:'stack',files:six.slice(0,4),caption:'Fixture'}]},150);
add('treatment.contact',{template:'studio',exhibits:[{kind:'picture',look:'contact',files:six,pick:2}]},150);
add('treatment.compare',{template:'studio',exhibits:[{kind:'picture',look:'compare',files:[image,image],labels:['A','B']}]},150);
add('treatment.wipe',{template:'studio',exhibits:[{kind:'picture',look:'wipe',files:[image,image],labels:['A','B']}]},150);
for(const [name,extra]of Object.entries({arrow:{marks:[{kind:'arrow',from:[0.1,0.1],to:[0.6,0.5]}]},circle:{marks:[{kind:'circle',box:[0.3,0.3,0.2,0.2]}]},magnifier:{marks:[{kind:'magnifier',box:[0.3,0.3,0.15,0.2]}]},highlight:{marks:[{kind:'highlight',box:[0.2,0.2,0.5,0.2]}]},blur:{marks:[{kind:'blur',box:[0.2,0.2,0.4,0.4]}]},pin:{marks:[{kind:'pin',point:[0.5,0.5],label:'Fixture'}]},focus:{focus:[0.3,0.2,0.4,0.45]},cutout:{shape:'ellipse'}}))add(`treatment.${name}`,{template:'studio',exhibits:[{kind:'picture',look:'plain',file:image,...extra}]},150);
add('treatment.fullframe',{template:'card',kind:'photo',file:image,push:0.02,credit:'Fixture credit',duotone:'sepia'},60);
add('treatment.photo_slot',{template:'studio',exhibits:[{kind:'image',file:image,slot:'small',enter:'slide',at:0.3}]},120);
add('treatment.photo_swap',{template:'studio',exhibits:[{kind:'image',file:image,at:0.3},{kind:'image',file:image,at:1,enter:'swap'}]},120);
for(const look of ['scroll','certificate'])add(`document.${look}`,{template:'studio',exhibits:[{kind:'document',look,heading:'Fixture',lines:['Synthetic test']}]});
for(const card of [{kind:'photo',file:image},{kind:'fact',text:'Fixture'},{kind:'dated',file:image,when:'Fixture',text:'Test'},{kind:'book',file:image,lines:['Fixture']},{kind:'cutaway',floors:[{label:'Fixture',prop:'coin'}]}])add(`card.${card.kind}`,{template:'card',...card});
add('template.chapter',{template:'chapter',chapters:['Fixture'],index:0,title:'Fixture'});
const map={template:'map',terrain:{file:image,bounds:[-180,-90,180,90]},view:{from:{center:[0,0],width:360}}};
for(const [key,layer]of Object.entries({base:{},regions:{regions:[{points:[[0,0],[20,0],[0,20]],colour:'#ff0000'}]},pins:{pins:[{at:0,place:[0,0],label:'Fixture'}]},routes:{routes:[{at:0,dur:1,points:[[0,0],[20,20]],arrow:true}]},labels:{labels:[{at:0,place:[0,0],text:'Fixture'}]},events:{events:[{at:0,place:[0,0],kind:'fire'}]},insets:{insets:[{at:0,place:[0,0],file:image}]},grey:{grey:{at:0,amount:1}},host:{host:true}}))add(`map.${key}`,{...map,...layer});
for(const shot of [{kind:'scale',left:{label:'A',items:[{prop:'coin'}]},right:{label:'B',items:[{prop:'coin'}]}},{kind:'flow',sources:[{label:'A',prop:'coin'}],into:{label:'B'}},{kind:'stack',items:[{label:'A',value:2}]},{kind:'versus',sides:[{title:'A',look:'worker'},{title:'B',look:'banker'}]},{kind:'lineup',people:[{look:'worker',label:'Fixture'}]}])add(`explain.${shot.kind}`,{template:'explain',...shot});
rows.push({key:'transition.whip',frame:89,shots:[{template:'card',kind:'fact',text:'Fixture A',dur:3,out:'whip'},{template:'card',kind:'fact',text:'Fixture B',dur:3}]});
// T15 transitions (two scratch shots, cut at frame 90) and camera moves (first and last frame)
{
  const A=(extra:any={})=>({template:'studio',dur:3,dress:'desk',exhibits:[{kind:'word',text:'Fixture A',at:0.2}],...extra});
  const B={template:'scene',dur:3,set:{kind:'exterior'},actors:[{look:'worker',x:700},{look:'banker',x:1250}]};
  for(const [name,extra,frames]of[['whip_up',{out:'whip',outDir:'up'},[89,91]],['spotlight',{out:'spotlight',outPoint:[0.7,0.62]},[85,96]],['scroll',{out:'scroll'},[93]],['fade_black',{out:'fade_black'},[86,98]],['match',{out:'match',outPoint:[0.7,0.62],outSize:140},[93]],['dip_white',{out:'dip_white'},[87,93]],['pop_in',{out:'pop_in',outPoint:[0.7,0.55]},[92]]]as [string,any,number[]][])
    for(const f of frames)rows.push({key:`transition.${name}_${f}`,frame:f,shots:[A(extra),B]});
  const scene={template:'scene',dur:6,set:{kind:'exterior'},actors:[{look:'worker',x:700},{look:'banker',x:1250}]};
  for(const [name,camera]of[['push',{move:'push',amount:0.1}],['pull',{move:'pull',amount:0.08}],['push_to',{move:'push',amount:0.14,to:[0.75,0.6]}]]as [string,any][])
    rows.push({key:`camera.${name}_last`,frame:179,shots:[{...scene,camera}]});
}
// T17 light settings and ambient loops (frame 45 = 1.5 s, frame 105 = 3.5 s)
for(const light of ['day','dawn','golden','evening','overcast','lamplit','night'])add(`light.room_${light}`,{template:'scene',set:{kind:'oval_office',light}},45);
for(const time of ['dawn','day','golden','dusk','night'])add(`light.exterior_${time}`,{template:'scene',set:{kind:'capitol_dome',time}},45);
for(const kind of ['oval_office','tv_studio','courtroom','trading_floor'])for(const frame of [45,105])rows.push({key:`ambient.full_${kind}_${frame}`,frame,shots:[{dur:6,template:'scene',set:{kind,ambient:'full'}}]});
for(const kind of ['capitol_dome','suburb_street','rally_stadium','desert'])for(const frame of [45,105])rows.push({key:`ambient.full_${kind}_${frame}`,frame,shots:[{dur:6,template:'scene',set:{kind,ambient:'full'}}]});
for(const kind of ['campaign_hq','supreme_bench','diner','hospital_ward'])for(const frame of [45,105])rows.push({key:`ambient.full_${kind}_${frame}`,frame,shots:[{dur:6,template:'scene',set:{kind,ambient:'full'}}]});
add('ambient.off_courtroom',{template:'scene',set:{kind:'courtroom',ambient:'off'}},45);
// T17b: actor shade, foreground plane, depth fade (all off by default), and the opt-in courtroom / bench loops are covered by the ambient.full rows above
{
  const two=[{look:'worker',x:700},{look:'banker',x:1250}];
  for(const [name,set]of[['room_day',{kind:'oval_office'}],['room_golden',{kind:'oval_office',light:'golden'}],['room_lamplit',{kind:'oval_office',light:'lamplit'}],['ext_day',{kind:'capitol_dome',time:'day'}],['ext_dusk',{kind:'capitol_dome',time:'dusk'}]]as [string,any][])
    add('shade.'+name,{template:'scene',set,actors:two,actorShade:true},45);
  add('foreground.courtroom',{template:'scene',set:{kind:'courtroom'},actors:two,foreground:['plant','chair_back','microphone']},45);
  add('foreground.railing',{template:'scene',set:{kind:'capitol_dome'},actors:two,foreground:['railing']},45);
  add('depthfade.room',{template:'scene',set:{kind:'oval_office'},actors:two,depthFade:true},45);
  add('depthfade.exterior',{template:'scene',set:{kind:'capitol_dome'},actors:two,depthFade:true},45);
  for(const [name,set]of[['oval_office_off',{kind:'oval_office',state:{lightsOff:true}}],['courtroom_off',{kind:'courtroom',state:{lightsOff:true}}],['tv_studio_off',{kind:'tv_studio',state:{lightsOff:true}}],['diner_off',{kind:'diner',state:{lightsOff:true}}],['capitol_night',{kind:'capitol_dome',time:'night'}],['suburb_night',{kind:'suburb_street',time:'night'}]]as [string,any][])
    add('light.pair_'+name,{template:'scene',set,actors:two},45);
}
add('light.snow_mountains',{template:'scene',set:{kind:'mountains_snow',weather:'snow'}},45);
add('light.snow_village',{template:'scene',set:{kind:'village_square',weather:'snow'}},45);
add('transition.cut',{template:'card',kind:'fact',text:'Fixture',out:'cut'});
// Exercise the actual scene routing for every committed mover.
for (const [name, def] of Object.entries(MOVERS)) {
  const scale = Math.min(1000 / def.w, 600 / def.h, 2);
  add('extension.mover.' + name, {template:'scene', set:{kind:'exterior'},
    props:[{prop:name, x:960, y:def.mid ? 560 : 800, scale}]});
}
const position = [-96,38];
const testMap = {...map, view:{from:{center:position,width:60}}};
const path = [[-112,32],position,[-82,44]];
const layers = {
  election:{election:{at:0,values:{NY:'#3889bb',CA:'#dd8855'},tally:{at:0,sides:[{name:'Fixture A',votes:1,colour:'#3889bb'}]}}},
  split:{split:{view:testMap.view,terrain:map.terrain,title:'Fixture B',markers:[{at:0,kind:'factory',place:position}]}},
  borders:{borders:[{at:0,points:path,style:'disputed'}]},
  flows:{flows:[{at:0,dur:2,points:path,kind:'money',icon:'truck'}]},
  sequence:{sequence:true,markers:path.map((place,i)=>({place,kind:'number',n:i+1,at:0}))},
  lettering:{lettering:[{at:0,text:'Fixture',along:path,style:'sea'}]},
  chips:{chips:[{at:0,place:position,look:'worker',name:'Fixture'}]},
  city:{plan:{seed:3,river:path,parks:[position],wall:path}},
};
for(const [name,layer] of Object.entries(layers)) add('extension.map.'+name,{...testMap,...layer});
// Flags added from looked-up specs (new 33; the seven earlier flags stay as they were). Appended last so older fixtures keep their order.
for(const code of Object.keys(FLAGS))if(!['US','DE','PL','IE','JP','UA','EU'].includes(code))add('flag.'+code,{template:'scene',set:{kind:'capitol_dome',flag:code}},45);
// Big flag variant (flagSize 'big' fills most of the frame).
for(const code of ['FR','KR','SA','IR','BR'])add('flagbig.'+code,{template:'scene',set:{kind:'capitol_dome',flag:code,flagSize:'big'}},45);
mkdirSync('engine/previews/golden',{recursive:true});
writeFileSync('engine/previews/golden/manifest.json',JSON.stringify({version:1,status:'Captured regression reference; not visual approval',thresholds:{phash:6,meanAbsolute:1.5,changedPixels:8},fixtures:rows},null,2)+'\n');
console.log(`${rows.length} golden fixtures`);


