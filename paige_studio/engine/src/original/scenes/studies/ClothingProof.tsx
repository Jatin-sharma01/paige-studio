import {useCurrentFrame,useVideoConfig} from 'remotion';
import {OriginalCharacter, ORIGINAL_CAST} from '../../characters/OriginalCharacter';
import {accentAt} from '../../rig/motion';

export const ClothingProof=()=>{
  const t=useCurrentFrame()/useVideoConfig().fps;
  const lift=accentAt(t,0.4,1.4);
  return <svg viewBox="0 0 1280 900" width="100%" height="100%" style={{background:'#e6dfd3'}}>
    <text x={45} y={55} fontSize={29} fontFamily="Georgia" fill="#302b31">Clothing continuity · shoulder, elbow and cuff</text>
    <path d="M0 795H1280V900H0Z" fill="#b8b0a3"/>
    {['Raised arm','Forward reach','Reach with torso reaction'].map((label,i)=><g key={label}>
      <text x={70+i*410} y={120} fontSize={20} fontFamily="sans-serif" fill="#302b31">{label}</text>
      <g transform={`translate(${170+i*410},250) scale(1.2) translate(-240,-300)`}>
        <OriginalCharacter t={t} walking={false} look={ORIGINAL_CAST[i]} gesture={lift*(i===1?0.65:1)} reaction={i===2?lift:0}/>
      </g>
    </g>)}
  </svg>;
};
