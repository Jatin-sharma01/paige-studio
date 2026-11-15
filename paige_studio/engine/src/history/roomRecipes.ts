import {C,RIG} from './theme';
const ROOM_LIGHTS=['day','evening','night','dawn','golden','overcast','lamplit'];
const AMBIENT_MODES=['auto','full','off'];
const p=RIG.costume;
type Item=[name:string,x:number,y:number,scale:number];
const row=(name:string,n:number,x:number,step:number,y:number,scale:number):Item[]=>Array.from({length:n},(_,i)=>[name,x+i*step,y,scale]);
const item=(name:string,x:number,y:number,scale=1):Item=>[name,x,y,scale];
function room(wall:string,accent:string,items:Item[],front='rail'){return {wall,accent,items,front}}
const windows=row('window',3,520,440,330,.86),flags=[item('flag',360,620,.9),item('flag',1570,620,.9)];
const chairs=(n:number)=>row('chair',n,380,1160/(n-1),640,.72);
const desks=row('desk',3,420,530,685,.65);
const screens=row('monitor',4,420,350,328,.75);
export const ROOMS={
 oval_office:room(p.linen,p.blue,[...windows,...flags,item('ovalrug',960,831,1.5),item('desk',950,700,1.6),item('phone_old',1135,585,.26),item('red_folder',820,595,.22)],'plant'),
 cabinet_room:room(C.parchment,p.moss,[...chairs(12),item('clock',960,250),...flags,item('conference',960,745,1.55)],'chair'),
 legislature_chamber:room(C.parchment,'#5b2c34',[item('gallery_wide',960,190),item('hung_flag',960,445),item('rostrum',960,752),...[[400,690,.55],[345,765,.7],[285,850,.88]].flatMap(([x,y,s])=>[item('bench',x,y,s),item('bench',1920-x,y,s)])],'rail'),
 parliament_benches:room(p.linen,p.moss,[item('chair',960,535,1.35),...row('bench',3,470,0,625,1).map((v,i)=>item(v[0],v[1]-i*100,v[2]+i*100,1+i*.15)),...row('bench',3,1440,0,625,1).map((v,i)=>item(v[0],v[1]+i*100,v[2]+i*100,1+i*.15)),item('conference',960,736,.67),item('red_folder',968,664,.28)],'bench'),
 senate_floor:room(p.steel,p.night,[...flags,item('gallery',960,295,1.65),item('lectern_with_mics',960,510,.68),...desks,...row('desk',4,270,450,803,.57)],'chair'),
 hearing_room:room(p.brown,p.teal,[...chairs(6),item('desk',960,681,2.6),...row('nameplate',5,490,240,550,.24),item('conference',870,819,.86),item('microphone',860,750,.29),item('camera',1620,680,.67)],'camera'),
 courtroom:room(p.brown,p.plum,[item('panel',960,330,1.6),item('scales_of_justice',960,322,.64),item('chair',960,580,1.1),item('desk',955,645,1.55),item('jury',1475,682,1),item('desk',445,721,.66),item('desk',992,819,.8),item('oath_book',459,663,.24)],'rail'),
 supreme_bench:room(p.linen,p.plum,[item('curtain',960,416,1.65),...chairs(9),item('arcdesk',960,748,2),item('scales_of_justice',960,255,.48)],'rail'),
 press_briefing_room:room(p.steel,p.night,[item('panel',960,410,1.6),item('rosette',960,335,.78),item('lectern_with_mics',960,638,.95),...flags,...[120,290,460,1460,1630,1800].map(x=>item('chair',x,1015,.9)),item('camera',1570,720,.94)],'camera'),
 debate_stage:room(p.night,p.plum,[item('curtain',960,425,1.65),...row('spot',6,330,240,125,.6),item('lectern_with_mics',640,666,1.05),item('lectern_with_mics',1280,666,1.05),item('desk',960,867,.76)],'chair'),
 tv_studio:room(p.night,p.teal,[...screens,item('arcdesk',960,730,1.45),item('camera',380,716,1.05),item('camera',1580,685,.86),...row('spot',5,450,250,136,.65)],'camera'),
 newsroom:room(p.steel,p.blue,[...screens,item('ticker',960,195,1.5),...desks,...row('desktop_monitor',3,410,530,588,.45),item('newspaper_stack',1100,630,.26)],'desk'),
 campaign_hq:room(C.parchment,p.plum,[item('board',730,350,1.22),item('banner',1430,313,1.2),...desks,...row('phone_old',3,395,525,595,.32),item('boxes',1190,725,.8)],'desk'),
 polling_place:room(p.linen,p.teal,[...row('voting_booth',3,590,390,500,.82),item('flag',1540,620),item('desk',520,723,.9),item('ballot_box_slot',500,591,.45),item('barrier',1230,775,1.2)],'rail'),
 war_room:room(p.night,p.moss,[...screens,item('radar_dish',1480,555,.53),item('conference',965,780,1.65),item('map_table',960,632,.94),item('phone_old',1380,665,.3)],'desk'),
 boardroom:room(p.steel,p.teal,[...windows,...chairs(8),item('conference',960,750,1.68),item('laptop',970,621,.42)],'chair'),
 trading_floor:room(p.night,p.moss,[...screens,item('ticker',960,165,1.55),...desks,...row('phone_old',3,450,520,585,.3),...row('receipt',3,590,360,820,.23)],'monitor'),
 bank_lobby:room(p.linen,p.teal,[...row('window',3,530,395,360,.72),item('desk',960,665,2.55),...row('desktop_monitor',3,530,395,505,.33),item('atm',1590,620,.85),item('barrier',830,800,1.3)],'plant'),
 bank_vault:room(p.steel,p.night,[item('deposit',570,430,1.18),item('deposit',1440,430,.95),item('vault_door',980,480,1.55),...row('gold_bar_stack',3,520,440,725,.56)],'rail'),
 central_bank_hall:room(p.linen,p.gold,[...row('column',6,340,246,685,1),item('clock',960,265,1.35),item('arcdesk',960,776,1.18)],'plant'),
 prison_cell:room(p.steel,p.night,[item('bars',680,325,.82),item('bed',610,724,1.3),item('sink',1400,610,.85),item('bars',1560,570,1.1)],'bars'),
 hospital_ward:room(p.linen,p.teal,[item('window',510,310,.85),item('curtain',1430,375,.75),...row('bed',2,620,700,740,1.12),...row('iv',2,890,680,718,1),item('monitor',960,360,.67)],'bed'),
 factory_floor:room(p.steel,p.gold,[...row('window',4,385,375,255,.57),...row('machine',3,510,450,595,.96),item('conveyor',960,770,1.7)],'machine'),
 kitchen_table:room(C.parchment,p.moss,[item('window',920,337,.72),item('cupboards',475,437,.96),item('stove',540,680,.95),item('monitor',1450,372,.57),item('conference',990,777,1.04),item('bill_pile',1070,687,.34),item('bread_loaf',836,688,.35)],'chair'),
 living_room_tv:room(C.parchment,p.plum,[item('window',485,335,.8),item('monitor',1240,368,1.35),item('desk',1250,622,1.1),item('sofa',670,768,1.24),item('ovalrug',1040,860,1.2)],'plant'),
 diner:room(p.linen,p.red,[...windows,...row('booth',3,450,520,740,.85),...row('pendant',3,450,520,250,.84)],'bench'),
 classroom:room(p.linen,p.moss,[item('chalkboard',970,350,1.65),item('clock',1530,280,.75),...desks,...row('desk',3,370,585,820,.7)],'desk'),
 church_sanctuary:room(p.linen,p.plum,[...[440,680,1240,1480].map(x=>item('arched_window',x,343,.85)),item('cross',960,380,1),item('church_pulpit',1300,676,.9),item('pew',440,690,.72),item('pew',760,690,.72),item('pew',520,805,.88),item('pew',880,805,.88)],'rail'),
 hotel_room:room(C.parchment,p.red,[item('painting',560,300,.8),item('city_window',1000,400,.76),item('hotel_bed',580,735,1.05),item('bedside_lamp',860,715,.9),item('desk',1300,700,.78),item('desk_lamp',1370,598,.8),item('chair',1210,790,.9)],'plant'),
 reception_room:room(p.linen,p.red,[item('window',500,340,.86),item('window',1420,340,.86),item('painting',960,390,.9),item('sconce',760,380,1),item('sconce',1160,380,1),item('ovalrug',960,880,1.6),item('side_table',1560,705,.9),item('side_table',330,705,.9)],'plant'),
 school_gym:room(C.parchment,p.red,[item('court_lines',0,0,1),...[420,620,1300,1500].map(x=>item('high_window',x,262,.9)),item('hoop',960,420,1),item('banner',1480,400,1),item('bleachers',560,740,1)],'rail'),
 speech_hall:room(p.linen,p.night,[item('curtain',960,470,1.55),item('stage_riser',960,690,1),...[600,740,1180,1320].map(x=>item('us_flag',x,700,.85)),item('lectern_with_mics',960,666,1.05)],'rail'),
 airport_lounge:room(p.steel,p.blue,[...windows,item('departures',550,300,.84),...row('bench',3,430,500,730,.9),item('barrier',1480,840,.78)],'chair'),
};
export type RoomName=keyof typeof ROOMS;
export type RoomSet={kind:RoomName;light?:'day'|'evening'|'night'|'dawn'|'golden'|'overcast'|'lamplit';ambient?:'auto'|'full'|'off';state?:{doorOpen?:boolean;lightsOff?:boolean;papers?:boolean;banner?:boolean}};
export const isRoom=(set:{kind:string}):set is RoomSet=>Object.hasOwn(ROOMS,set.kind);
export function roomMarks(kind:RoomName){
 const chairs=ROOMS[kind].items.filter(v=>['chair','bench','bed','booth','sofa','pew'].includes(v[0]));
 const marks:Record<string,{x:number;sit:boolean;ground?:number}>={desk_left:{x:610,sit:false},desk_right:{x:1360,sit:false},lectern:{x:ROOMS[kind].items.find(v=>v[0].includes('lectern'))?.[1]??900,sit:false},witness:{x:825,sit:false}};
 chairs.forEach((v,i)=>marks['seat_'+(i+1)]={x:v[1],sit:true,ground:v[2]+64});
 const pews=chairs.filter(v=>v[0]==='pew'),pulpit=ROOMS[kind].items.find(v=>v[0]==='church_pulpit');
 if(pulpit)marks.pulpit={x:pulpit[1],sit:false};
 if(pews.length){const front=pews.reduce((b,v)=>v[2]>b[2]?v:b);marks.pews={x:front[1],sit:true,ground:front[2]+64};pews.forEach((v,i)=>marks['pew_'+(i+1)]={x:v[1],sit:true,ground:v[2]+64})}
 if(kind==='hotel_room'){const c=ROOMS[kind].items.find(v=>v[0]==='chair')!;marks.desk={x:c[1],sit:true,ground:c[2]+64};marks.window={x:1000,sit:false}}
 if(kind==='reception_room'){marks.speaker={x:1250,sit:false};marks.guests={x:700,sit:false};marks.guests_left={x:520,sit:false};marks.guests_right={x:880,sit:false}}
 if(kind==='school_gym'){marks.court={x:960,sit:false};marks.hoop={x:960,sit:false};marks.bleachers={x:560,sit:false}}
 return marks;
}
export const FOREGROUND_ITEMS=['plant','chair_back','railing','microphone'] as const;
// T17b: actorShade and depthFade are booleans, foreground is a list of known piece names
export function lookWarnings(s:{actorShade?:unknown;depthFade?:unknown;foreground?:unknown},i:number){
 const warnings:string[]=[];
 for(const f of ['actorShade','depthFade'] as const)if(s[f]!==undefined&&typeof s[f]!=='boolean')warnings.push(`shot ${i+1}: ${f} must be true or false`);
 if(s.foreground!==undefined){
  if(!Array.isArray(s.foreground))warnings.push(`shot ${i+1}: foreground must be a list (use ${FOREGROUND_ITEMS.join(', ')})`);
  else for(const n of s.foreground)if(!(FOREGROUND_ITEMS as readonly string[]).includes(n))warnings.push(`shot ${i+1}: foreground unknown piece "${String(n)}" (use ${FOREGROUND_ITEMS.join(', ')})`);
 }
 return warnings;
}
export function roomWarnings(shots:readonly unknown[]){
 const warnings:string[]=[];
 shots.forEach((raw,i)=>{
  const s=raw as {set?:{kind:string;light?:unknown;ambient?:unknown};actors?:{at?:unknown}[]};
  warnings.push(...lookWarnings(raw as {},i));
  if(!s.set||!isRoom(s.set))return;
  if(s.set.light!==undefined&&!ROOM_LIGHTS.includes(s.set.light as string))warnings.push(`shot ${i+1}: set.light invalid value "${String(s.set.light)}" in ${s.set.kind} (use ${ROOM_LIGHTS.join(', ')})`);
  if(s.set.ambient!==undefined&&!AMBIENT_MODES.includes(s.set.ambient as string))warnings.push(`shot ${i+1}: set.ambient invalid value "${String(s.set.ambient)}" in ${s.set.kind} (use ${AMBIENT_MODES.join(', ')})`);
  const marks=roomMarks(s.set.kind);
  s.actors?.forEach((a,j)=>{if(typeof a.at==='string'&&a.at.startsWith('mark:')&&!Object.hasOwn(marks,a.at.slice(5)))warnings.push(`shot ${i+1}: actors[${j}].at unknown mark ${a.at} in ${s.set!.kind}`)});
 });
 return warnings;
}
