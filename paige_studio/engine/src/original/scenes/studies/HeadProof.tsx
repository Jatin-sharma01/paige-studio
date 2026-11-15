import {useCurrentFrame, useVideoConfig} from 'remotion';
import {OriginalHead} from '../../characters/OriginalHead';
import {ORIGINAL_CAST} from '../../characters/OriginalCharacter';
import {smooth} from '../../actions/locomotion/queue';

export const HeadProof = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const turn = smooth(t / 1.1) * (1 - smooth((t - 2) / 1.1));
  return <svg viewBox="0 0 1280 900" width="100%" height="100%" style={{background:'#e6dfd3'}}>
    <text x={50} y={65} fontSize={30} fontFamily="Georgia" fill="#302b31">Original cast · head attention and expressions</text>
    {(['neutral', 'concerned', 'pleasant'] as const).map((expression,row) => <g key={expression}>
      <text x={40} y={140+row*245} fontSize={22} fontFamily="sans-serif" fill="#655c51">{expression}</text>
      {ORIGINAL_CAST.map((look,i) => <g key={i} transform={`translate(${110+i*205},${190+row*245}) scale(1.7) translate(0,-280)`}>
        <OriginalHead look={look} t={t+i*0.6} turn={turn} expression={expression}/>
      </g>)}
    </g>)}
  </svg>;
};
