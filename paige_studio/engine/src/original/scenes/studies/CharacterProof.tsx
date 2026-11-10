import {useCurrentFrame,useVideoConfig} from 'remotion';
import {OriginalCharacter, ORIGINAL_CAST} from '../../characters/OriginalCharacter';
const ink='#302b31';
export const CharacterProof = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return <svg viewBox="0 0 1280 900" width="100%" height="100%" style={{background: '#e6dfd3'}}>
    <rect y={755} width={1280} height={145} fill="#c6beb1" />
    <text x={60} y={70} fontFamily="Georgia" fontSize={29} fill={ink}>ORIGINAL CAST · WALK STUDIES</text>
    <text x={60} y={110} fontFamily="sans-serif" fontSize={19} fill="#665e57">Independent timing · filled silhouettes · reusable appearance</text>
    {ORIGINAL_CAST.map((look, i) => <g key={i} transform={`translate(${-70 + i * 365},286.9) scale(0.62)`}>
      <OriginalCharacter t={frame / fps + i * 0.23} look={look} />
    </g>)}
  </svg>;
};
