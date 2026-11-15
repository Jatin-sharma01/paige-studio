import {memo,useMemo,useId} from 'react';
import {actorAt, handOfLook, lookOf, Person, type ActorPose,type Face} from './Cast';
import {clearSign,type CrowdBox} from './crowdLayout';
import {C,FONT,W,clamp01} from './theme';

type Mood='calm'|'cheer'|'angry'|'fear'|'bored'|'pray'|'wave';
type Reaction='cheer'|'boo'|'gasp'|'sit'|'stand'|'scatter'|'freeze'|`turn_to:${number}`;
type Sign={text?:string; symbol?:'fist'|'scales'|'heart'|'X'|'dollar'; colour?:string; share:number};
export type LayeredCrowd={
  count:number; layout:'rows'|'arc'|'blob'|'queue'|'ring'|'march'|'stands';
  looks?:{look:string;weight:number}[]; mood?:Mood; facing?:'camera'|number;
  reactions?:{at:number;react:Reaction}[]; featured?:{index:number;look:string;react?:Reaction}[];
  spotlight?:{index:number;at:number;until?:number;zoom?:number};
  signs?:Sign[]; flags?:{country:string;share:number;colour?:string}[]; seated?:boolean;
};
const moods:Record<Mood,[ActorPose,Face]>={calm:['idle','neutral'],cheer:['cheer','happy'],angry:['hips','angry'],fear:['panic','scared'],bored:['shrug','sad'],pray:['heart','moved'],wave:['wave','happy']};
const defaults=['voter_young','teacher','worker_blue_collar','voter_old'].map(look=>({look,weight:1}));
function noise(i:number){const n=Math.sin(i*127.1+17.7)*43758.5453;return n-Math.floor(n)}
export function crowdPlan(c:LayeredCrowd){
  const count=Math.max(5,Math.min(80,Math.floor(c.count)));
  const pool=c.looks?.filter(v=>v.weight>0)??[];
  const choices=pool.length?pool:defaults;
  const total=choices.reduce((a,v)=>a+v.weight,0);
  const decorations=[...(c.signs??[]).map(sign=>({sign,flag:false})),...(c.flags??[]).map(f=>({sign:{colour:f.colour??C.blue,share:f.share} as Sign,flag:true}))];
  const carriers=Array.from({length:count},(_,i)=>i).sort((a,b)=>noise(a+79)-noise(b+79));
  const assigned=new Map<number,typeof decorations[number]>();
  for(const d of decorations)for(const i of carriers.splice(0,Math.round(count*clamp01(d.sign.share))))assigned.set(i,d);
  return Array.from({length:count},(_,i)=>{
    const row=Math.min(2,Math.floor(i*3/count)), start=Math.ceil(row*count/3), size=Math.ceil((row+1)*count/3)-start;
    const u=size===1?.5:(i-start)/(size-1), angle=i*2*Math.PI/count;
    let x=40+u*(W-80)+(row%2)*24, y=row*124;
    if(c.layout==='arc')y+=85*(2*u-1)**2;
    if(c.layout==='blob'){x+=48*(noise(i)-.5);y+=45*(noise(i+40)-.5)}
    if(c.layout==='ring'){x=W/2+820*Math.cos(angle);y=105+150*Math.sin(angle)}
    if(c.layout==='queue'){x=90+(W-180)*i/(count-1);y=240*i/(count-1)}
    if(c.layout==='march')x-=row*45;
    let pick=noise(i+11)*total;
    const choice=choices.find(v=>(pick-=v.weight)<0)??choices[0];
    const featured=c.featured?.find(v=>v.index===i);
    const look=lookOf(featured?.look??choice.look,{occurrence:i+1,skin:(['light','tan','brown','dark'] as const)[i%4]});
    if(look.recipe){look.recipe={...look.recipe,pose:undefined,expression:undefined,view:undefined}}
    return {i,x,y,scale:.38+.13*row,look,delay:.4*noise(i+2),decoration:assigned.get(i),featured};
  }).sort((a,b)=>a.y-b.y);
}
const symbols={heart:'♥',fist:'✊',scales:'⚖',X:'×',dollar:'$'};
export function crowdFrame(crowd:LayeredCrowd,t:number,ground:number,actorHeads:CrowdBox[],members=crowdPlan(crowd)){
  const frame=members.map(m=>{
    const tick=t-m.delay;
    const event=crowd.reactions?.filter(e=>e.at<=tick).at(-1);
    const reaction=event?.react??m.featured?.react;
    const elapsed=Math.max(0,tick-(event?.at??0));
    const mood=reaction==='cheer'?'cheer':reaction==='boo'?'angry':reaction==='scatter'||reaction==='gasp'?'fear':reaction==='freeze'?'calm':crowd.mood??'calm';
    const [pose,face]=moods[mood];
    const x=m.x+(reaction==='scatter'?(m.x<W/2?-1:1)*260*elapsed:crowd.layout==='march'?55*t:0);
    const target=reaction?.startsWith('turn_to:')?Number(reaction.slice(8)):crowd.facing;
    const state=actorAt(t,{x,pose:m.decoration?'hold':pose,face,side:typeof target==='number'||crowd.layout==='march',facing:typeof target==='number'&&target<x?-1:1});
    state.walking=reaction==="scatter"||crowd.layout==="march";
    const g=ground-210+m.y, sit=reaction==='sit'||(reaction!=='stand'&&!!crowd.seated);
    const time=reaction==='freeze'?(event?.at??0):t;
    const hand=handOfLook(m.look,state,g,m.scale,time,m.i,sit);
    return {m,state,g,sit,time,hand};
  });
  const occupied=frame.map(({m,state,g,sit})=>{
    const height=({short:.9,tall:1.1,child:.7,average:1})[m.look.recipe?.height??'average'];
    const scale=m.scale*height;
    return {x:state.x,y:g-(sit?285:340)*scale,w:230*scale,h:245*scale};
  });
  const focus=crowd.spotlight;
  const target=focus && t>=focus.at && t<(focus.until??Infinity)
    ? occupied[frame.findIndex(member=>member.m.i===focus.index)] : undefined;
  const progress=target && focus ? clamp01((t-focus.at)/.3) : 0;
  const zoom=1+progress*(Math.max(1,Math.min(2,focus?.zoom??1.35))-1);
  const dx=target?Math.max(W*(1-zoom),Math.min(0,W/2-target.x*zoom))*progress:0;
  const dy=target?Math.max(1080*(1-zoom),Math.min(0,540-target.y*zoom))*progress:0;
  const view={x:(W/2-dx)/zoom,y:(540-dy)/zoom,w:W/zoom,h:1080/zoom};
  for(const h of actorHeads)occupied.push({x:(h.x-dx)/zoom,y:(h.y-dy)/zoom,w:h.w/zoom,h:h.h/zoom});
  const transform=target?`translate(${dx} ${dy}) scale(${zoom})`:undefined;
  const people=frame.map(member=>{
    const {m,state,g,sit,time,hand}=member;
    const d=state.x>=0 && state.x<=W ? m.decoration : undefined;
    const label=d?.sign.text??(d?.sign.symbol?symbols[d.sign.symbol]:'');
    const board=d?clearSign(hand[0],hand[1]-330*m.scale,190*m.scale,82*m.scale,occupied,view):undefined;
    if(board)occupied.push(board);
    return {...member,d,label,board};
  });
  return {people,target,progress,transform};
}
export const CrowdLayer=memo(function CrowdLayer({crowd,t,ground,actorHeads=[]}:{crowd:LayeredCrowd;t:number;ground:number;actorHeads?:CrowdBox[]}){
  const spotlightId=useId();
  const members=useMemo(()=>crowdPlan(crowd),[crowd]);
  const {people,target,progress,transform}=crowdFrame(crowd,t,ground,actorHeads,members);
  return <g transform={transform}>{crowd.layout==="stands" && [0,1,2].map(row=><g key={row}><rect x={0} y={ground-210+row*124-60} width={W} height={122} fill={row%2?C.parchmentBlot:C.studio} stroke={C.ink} strokeWidth={4}/><path d={`M0 ${ground-210+row*124+15} H1920`} stroke={C.white} strokeWidth={8}/></g>)}{people.map(({m,state,g,sit,time,hand,d,label,board})=>{
    return <g key={m.i} style={{filter:`saturate(${.65+.35*clamp01(m.y/248)})`}}>
      <Person look={m.look} state={state} ground={g} scale={m.scale} t={time} seed={m.i} sit={sit} bare/>
      {d&&board&&<g>
        <path d={`M${hand.join(' ')} L${board.x} ${board.y}`} stroke={C.wood} strokeWidth={7*m.scale}/>
        <rect x={board.x-board.w/2} y={board.y-board.h/2} width={board.w} height={board.h} rx={3} fill={d.sign.colour??C.parchment} stroke={C.ink} strokeWidth={3*m.scale}/>
        <text x={board.x} y={board.y} dominantBaseline="central" textAnchor="middle" fill={C.ink} fontFamily={FONT} fontSize={m.scale*Math.min(52,310/Math.max(1,label.length))}>{label}</text>
      </g>}
    </g>;
  })}{target && <g>
    <defs><mask id={spotlightId}><rect width={W} height={1080} fill="white"/><ellipse cx={target.x} cy={target.y} rx={target.w*.86} ry={target.h*.86} fill="black"/></mask></defs>
    <rect width={W} height={1080} fill={C.ink} opacity={.48*progress} mask={`url(#${spotlightId})`}/>
  </g>}</g>;
});
