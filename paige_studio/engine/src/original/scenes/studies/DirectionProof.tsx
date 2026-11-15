import {useCurrentFrame, useVideoConfig} from 'remotion';
import {RearCharacter} from '../../characters/RearCharacter';
import {ORIGINAL_CAST} from '../../characters/OriginalCharacter';
import {smooth} from '../../actions/locomotion/queue';

export const DirectionProof = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  return <svg viewBox="0 0 1280 900" width="100%" height="100%" style={{background:'#e6dfd3'}}>
    <text x={50} y={70} fontFamily="Georgia" fontSize={30} fill="#302b31">Original rear-view walk · directional artwork study</text>
    <path d="M0 790H1280V900H0Z" fill="#c6beb1"/>
    {ORIGINAL_CAST.slice(0,3).map((look,i) => <g key={i} transform={`translate(${260+i*365},${790-t*12}) scale(${0.8-t*0.015}) translate(0,-754)`}>
      <ellipse cy={754} rx={55} ry={9} opacity={0.12}/>
      <RearCharacter t={t+i*0.21} look={look} turn={smooth(t/1.2)}/>
    </g>)}
  </svg>;
};
