import {useId} from 'react';
import type {Point} from '../rig/motion';
import {sleevePath} from '../rig/clothing';
import type {CharacterLook} from '../characters/OriginalCharacter';

/** Details follow the solved forearm and are clipped INSIDE its continuous cloth. */
export const SleeveDetails=({shoulder,elbow,wrist,look,capDepth=0}:{shoulder:Point;elbow:Point;wrist:Point;look:CharacterLook;capDepth?:number})=>{
  const id=useId().replace(/:/g,'')+'-sleeve';
  const length=Math.hypot(wrist[0]-elbow[0],wrist[1]-elbow[1]) || 1;
  const v:Point=[(wrist[0]-elbow[0])/length,(wrist[1]-elbow[1])/length],n:Point=[-v[1],v[0]];
  const p=(back:number,side:number)=>[wrist[0]-v[0]*back+n[0]*side,wrist[1]-v[1]*back+n[1]*side].join(',');
  const upper=Math.hypot(elbow[0]-shoulder[0],elbow[1]-shoulder[1]) || 1;
  const dot=((elbow[0]-shoulder[0])*v[0]+(elbow[1]-shoulder[1])*v[1])/upper;
  const bend=Math.max(0,Math.min(1,(1-dot)*0.65));
  const coat=!look.garment || look.garment==='coat';
  const court=look.garment==='courtcoat1780';
  return <g clipPath={`url(#${id})`}>
    <defs><clipPath id={id}><path d={sleevePath(shoulder,elbow,wrist,capDepth)}/></clipPath></defs>
    <path d={`M${elbow}L${p(0,-11)}L${p(0,-4)}Z`} fill="#1d2029" opacity={0.1} stroke="none"/>
    <path d={`M${p(12,-14)}L${p(12,14)}L${p(0,14)}L${p(0,-14)}Z`} fill="#eee0c7" opacity={coat?0.06:0.1} stroke="none"/>
    <path d={`M${p(10,-13)}L${p(10,13)}`} fill="none" stroke="#302b31" strokeWidth={1.2} opacity={0.55}/>
    {coat && <>
      <path d={`M${p(3,-14)}L${p(3,14)}L${p(0,14)}L${p(0,-14)}Z`} fill={look.shirt} stroke="none"/>
      <circle cx={wrist[0]-v[0]*7-n[0]*6} cy={wrist[1]-v[1]*7-n[1]*6} r={1.3} fill="#c9b697" stroke="none"/>
    </>}
    {court && <>
      <path d={`M${p(24,-14)}L${p(24,14)}L${p(0,14)}L${p(0,-14)}Z`} fill="#514e42" opacity={.82} stroke="none"/>
      <path d={`M${p(22,-14)}L${p(22,14)}M${p(5,-14)}L${p(5,14)}`} fill="none" stroke="#baa276" strokeWidth={1.8}/>
      <path d={`M${p(3,-14)}L${p(3,14)}L${p(0,14)}L${p(0,-14)}Z`} fill="#e9dfc9" stroke="none"/>
    </>}
    <path d={`M${elbow[0]+v[0]*7-n[0]*6},${elbow[1]+v[1]*7-n[1]*6}l${n[0]*11-v[0]*4},${n[1]*11-v[1]*4}`}
      fill="none" stroke="#302b31" strokeWidth={1.3} opacity={bend}/>
  </g>;
};
