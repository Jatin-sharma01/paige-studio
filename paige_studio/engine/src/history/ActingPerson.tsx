import {Person,handOfLook,actorAt,type CastLook,type ActorState,type ActorPose,type Face} from './Cast';
import {Prop,PROPS} from './props';
import {C,clamp01,easeInOut} from './theme';
import {schedule} from './actions';
type Events=ReturnType<typeof schedule>;
type Placement={x:number;s:number;g:number};
const poses:Record<string,ActorPose>={wave:'wave',cheer_arms_up:'cheer',raise_hand:'wave',point_at:'point',shrug:'shrug',facepalm:'weep',hands_on_hips:'hips',look_at:'idle',cry:'weep',shout:'shrug',whisper:'weep',handshake:'point',hug:'hold',argue:'point',sign_document:'hold',bang_gavel:'hold',take_oath:'wave',salute:'weep',hold_up:'wave',toss:'point',drop:'hold',slam_table:'hold',phone_call:'weep',read_paper:'hold',count_cash:'hold',vote_cast:'hold',counting_ballots:'hold',stare_at_screen:'hold'};
const held:Record<string,string>={phone_call:'phone_smart',sign_document:'signature_pen',bang_gavel:'gavel_hand',take_oath:'oath_book',read_paper:'newspaper',count_cash:'envelope_cash',vote_cast:'ballot_paper',counting_ballots:'ballot_paper'};
type Props={events:Events;i:number;t:number;places:Placement[];look:CastLook;state:ActorState;seated:boolean;talk:number;bare:boolean};
export function ActingPerson({events,i,t,places,look,state,seated,talk,bare}:Props){
 const {g,s}=places[i];
 const first=events.find(e=>e.actor===i);
 if(first?.name==='enter'&&t<first.start)return null;
 let x=state.x,sit=seated,kneel=false;
 let active:Events[number]|undefined;
 for(const e of events){
  if(e.start>t||(e.actor!==i&&e.partner!==i))continue;
  const p=easeInOut((t-e.start)/(e.end-e.start));
  if(['walk_to','run_to','enter','walk_out','step_back'].includes(e.name)){
   const dest=e.action.x??(e.name==='walk_out'?(state.facing===1?2110:-190):e.name==='step_back'?x-140*state.facing:x);
   const from=e.name==='enter'?(dest<960?-180:2100):x;
   x=from+(dest-from)*p;
  }
  if(t>=e.start+.15){if(['sit','collapse_relieved'].includes(e.name)){sit=true;kneel=false}if(e.name==='stand_up'){sit=false;kneel=false}if(e.name==='kneel'){kneel=true;sit=false}}
  if(t<e.end)active=e;
 }
 const name=active?.name??'',dt=t-(active?.start??0),duration=active?active.end-active.start:1;
 const amount=active?Math.min(easeInOut(dt/.167),easeInOut((duration-dt)/.167)):0;
 const cycle=Math.sin(dt*12),p=clamp01(dt/duration);
 const peer=active?.partner===undefined?undefined:(active.actor===i?active.partner:active.actor);
 const dir=peer!==undefined?(places[peer].x>=x?1:-1):state.facing;
 if(peer!==undefined){
  const mid=(places[active!.actor].x+places[active!.partner!].x)/2;
  const gap=(name==='hug'?51:name==='argue'?194:110)*s;
  x+=(mid-dir*gap-x)*amount;
 }
 if(name==='pace_back_forth')x+=Math.sin(2*Math.PI*p)*145*s;
 const target=active?.action.with!==undefined?places[active.action.with]?.x:name==='turn_to'?places[Number(active?.arg)]?.x:Number(active?.arg.split(',')[0]);
 const facing=(['turn_to','point_at','look_at'].includes(name)&&Number.isFinite(target)?(target!>=x?1:-1):dir) as 1|-1;
 const face:Face=name==='argue'||name==='shout'?'angry':name==='cry'?'sad':['laugh','cheer_arms_up','hug','collapse_relieved'].includes(name)?'happy':state.face;
 const pose=name==='argue'&&((p>.5)===(active?.actor===i))?'hips':poses[name]??'idle';
 const goal=actorAt(t,{x,pose,face,facing,side:peer!==undefined||['turn_to','look_at','point_at','walk_to','run_to','walk_out','enter'].includes(name)});
 const arms=goal.arms;
 if(name==='clap'){arms.l=[[-68,-205],[-8-18*(1+cycle),-233]];arms.r=[[68,-205],[8+18*(1+cycle),-233]]}
 if(name==='cross_arms'){arms.l=[[-58,-193],[32,-226]];arms.r=[[59,-202],[-30,-229]]}
 if(name==='handshake'){arms.r=[[78,-210],[112,-222+cycle*4]]}
 if(name==='hug'){arms.r=[[78,-250],[117,-261]];arms.l=[[-25,-207],[74,-222]]}
 if(name==='take_oath'){arms.l=[[-77,-210],[-100,-204]]}
 if(name==='salute'||name==='facepalm'||name==='phone_call'||name==='whisper'){arms.r=[[83,-255],[name==='facepalm'?12:51,name==='whisper'?-303:name==='salute'?-353:-330]]}
 if(name==='wave')arms.r[1][0]+=cycle*16;
 if(['sign_document','bang_gavel','slam_table','vote_cast','counting_ballots','type_on_laptop','count_cash'].includes(name)){
  arms.r=[[80,-199],[112+(name==='sign_document'?p*34:0),-181+(name==='bang_gavel'?34-118*Math.sin(Math.PI*clamp01(p/.7)):name==='vote_cast'?p*47:cycle*9)]];
  if(name==='type_on_laptop')arms.l=[[-20,-192],[75,-178-cycle*9]];
 }
 const current={...state,x,facing,face,turn:(state.turn??0)+((goal.turn??0)-(state.turn??0))*amount,walking:state.walking||['walk_to','run_to','enter','walk_out','march_in_place','pace_back_forth'].includes(name),activePose:active?true:state.activePose,arms:structuredClone(state.arms)};
 for(const side of ['l','r'] as const)for(const n of [0,1] as const)for(const axis of [0,1] as const)current.arms[side][n][axis]+=(arms[side][n][axis]-current.arms[side][n][axis])*amount;
 const art=look.recipe?{...look,recipe:{...look.recipe,stance:kneel?'kneel' as const:sit?'chair' as const:'stand' as const,expression:active?undefined:look.recipe.expression,view:active?undefined:look.recipe.view}}:look;
 const ground=g-(sit?96:0),clock=name==='run_to'?t*1.75:t;
 let hand=handOfLook(art,current,ground,s,clock,i,sit);
 if(name==='handshake'&&peer!==undefined){
  const claspX=(places[active!.actor].x+places[active!.partner!].x)/2;
  const claspY=(places[peer].g+g)/2-218*(places[peer].s+s)/2+cycle*3;
  const arm=current.arms.r[1];
  arm[1]+=1;
  const unit=handOfLook(art,current,ground,s,clock,i,sit)[1]-hand[1];
  arm[1]-=1;
  if(Math.abs(unit)>.01)arm[1]+=(claspY-hand[1])*amount/unit;
  x+=(claspX-hand[0])*amount;current.x=x;
  hand=handOfLook(art,current,ground,s,clock,i,sit);
 }
 const angle=amount*(name==='fall'?69:name==='bow'?26:['whisper','lean_in'].includes(name)?12:name==='nod'?7*cycle:name==='shake_head'?-4*cycle:0)*facing;
 const idle=Math.sin((t+i*.71)*2*Math.PI/(5+i%5))*(active?0:sit?2:3)*s;
 const prop=['hold_up','toss','drop'].includes(name)?active?.arg:held[name];
 const fx=name==='toss'?150*p*facing:0,fy=name==='toss'?-95*Math.sin(Math.PI*p):name==='drop'?170*p*p:0;
 return <g transform={`translate(${idle} ${name==='laugh'?-Math.abs(cycle)*8*amount:0}) rotate(${angle} ${x} ${ground})`}>
  {['sign_document','bang_gavel','slam_table','type_on_laptop','stare_at_screen','vote_cast','counting_ballots'].includes(name)&&<g transform={`translate(${x+125*s*facing} ${ground-145*s}) scale(${s})`}>
    <path d="M-86 4 H86 V14 H-86Z M-72 14 V90 M72 14 V90" fill={C.wood} stroke={C.ink} strokeWidth={5}/>
    {['type_on_laptop','stare_at_screen','vote_cast','counting_ballots'].includes(name)&&<g transform="translate(0 -33) scale(.4)"><Prop name={name==='vote_cast'||name==='counting_ballots'?'ballot_box_slot':'laptop'}/></g>}
    {name==='sign_document'&&<><path d="M-66 0 L-51 -25 H68 L53 0Z" fill={C.white} stroke={C.ink} strokeWidth={2}/><path d="M-35 -9 q7 -14 9 -1 t12 -2 t13 1" pathLength={1} strokeDasharray={`${p} 1`} fill="none" stroke={C.ink} strokeWidth={3}/></>}
  </g>}
  <Person look={art} state={current} ground={ground} scale={s} t={clock} seed={i} sit={sit} bare={bare||!!active} talk={name==='shout'?3:name==='laugh'||name==='argue'||name==='whisper'?1+Math.abs(cycle):talk}/>
  {['facepalm','salute','whisper','cry'].includes(name)&&<ellipse cx={hand[0]} cy={hand[1]} rx={12*s} ry={10*s} fill={look.skin??C.skin} stroke={C.ink} strokeWidth={3*s}/>}
  {prop&&Object.hasOwn(PROPS,prop)&&<g transform={`translate(${name==='take_oath'?x-98*facing*s:hand[0]+fx*s} ${name==='take_oath'?ground-185*s:hand[1]+fy*s}) scale(${.31*s*facing} ${.31*s})`}><Prop name={prop} held/></g>}
  {(name==='shout'||(name==='bang_gavel'&&p>.63))&&<path d="M0 0l15 -9 M4 8h18 M0 16l15 8" transform={`translate(${name==='shout'?x+65*facing*s:hand[0]+22*s} ${name==='shout'?ground-300*s:hand[1]}) scale(${s*facing} ${s})`} stroke={C.ink} strokeWidth={4}/>}
 </g>;
}
