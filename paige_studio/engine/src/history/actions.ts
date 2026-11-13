import {PROPS} from './props';
export const ACTIONS='walk_to run_to sit stand_up kneel bow nod shake_head wave clap cheer_arms_up raise_hand point_at shrug facepalm cross_arms hands_on_hips lean_in step_back turn_to look_at laugh cry shout whisper handshake hug argue sign_document bang_gavel take_oath salute hold_up toss drop slam_table fall collapse_relieved walk_out enter phone_call type_on_laptop read_paper count_cash vote_cast counting_ballots march_in_place pace_back_forth stare_at_screen'.split(' ');
export type Action={at:number;do:string;with?:number;x?:number};
type Event={action:Action;name:string;arg:string;start:number;end:number;actor:number;partner?:number};
const paired=['handshake','hug','argue'];
export function actionWarnings(shots:readonly unknown[]){
 const warnings:string[]=[];
 shots.forEach((raw,i)=>{
  const actors=(raw as {actors?:{actions?:Action[]}[]}).actors??[];
  actors.forEach((actor,j)=>(actor.actions??[]).forEach((a,k)=>{
   const where=`shot ${i+1} actors[${j}].actions[${k}]`;
   const [name,arg]=(typeof a.do==='string'?a.do:'').split(':');
   if(!ACTIONS.includes(name))warnings.push(`${where}: unknown action ${name}`);
   if((paired.includes(name)||a.with!==undefined)&&(!Number.isInteger(a.with)||!actors[a.with!]||a.with===j))warnings.push(`${where}: with must name another existing actor`);
   if(['hold_up','toss','drop'].includes(name)&&!Object.hasOwn(PROPS,arg??''))warnings.push(`${where}: missing prop ${arg??''}`);
  }));
 });
 return warnings;
}
export function schedule(actors:{actions?:Action[]}[]){
 const free=actors.map(()=>0),events:Event[]=[];
 const requests=actors.flatMap((actor,i)=>(actor.actions??[]).map(action=>({actor:i,action}))).sort((a,b)=>a.action.at-b.action.at);
 for(const {actor,action} of requests){
  const [name,arg='']=action.do.split(':');if(!ACTIONS.includes(name))continue;
  const partner=paired.includes(name)?action.with:undefined;
  if(paired.includes(name)&&(partner===undefined||!actors[partner]||partner===actor))continue;
  const start=Math.max(action.at,free[actor],partner===undefined?0:free[partner]);
  const end=start+(name==='handshake'?.94:name==='argue'?1.6:1.2);
  free[actor]=end;if(partner!==undefined)free[partner]=end;
  events.push({actor,partner,action,name,arg,start,end});
 }
 return events;
}
