import {PillTag} from './devices';
import {H,W} from './theme';
import type {Pill} from './types';

// Scene and studio already render their own pills. Other templates use this overlay.
export function StandinTags({shot,t}:{shot:{template:string};t:number}) {
 if(shot.template==='scene'||shot.template==='studio')return null;
 const pills=(shot as {pills?:(Pill & {scale?:number})[]}).pills??[];
 if(!pills.length)return null;
 return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position:'absolute',pointerEvents:'none'}}>
  {pills.map((p,i)=><g key={i} transform={`translate(${p.x} ${p.y}) scale(${p.scale??1})`}><PillTag p={{...p,x:0,y:0}} t={t}/></g>)}
 </svg>;
}
