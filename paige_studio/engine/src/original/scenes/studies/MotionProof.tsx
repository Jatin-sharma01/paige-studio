import {useCurrentFrame, useVideoConfig} from 'remotion';
import {OriginalCharacter, ORIGINAL_CAST} from '../../characters/OriginalCharacter';
import {accentAt} from '../../rig/motion';

export const MotionProof = () => {
  const t=useCurrentFrame()/useVideoConfig().fps;
  const gesture=accentAt(t,0.7,1.0);
  const reaction=accentAt(t,1.4,0.25);
  return <svg viewBox="0 0 1280 900" width="100%" height="100%" style={{background:'#e6dfd3'}}>
    <text x={50} y={55} fontFamily="Georgia" fontSize={29} fill="#302b31">Original motion refinement · walk, explain, react</text>
    <path d="M0 500H1280V510H0ZM0 850H1280V900H0Z" fill="#b8b0a3"/>
    <text x={50} y={105} fontFamily="sans-serif" fontSize={21}>Walk: support-aware hips, planted stance, delayed forearms</text>
    <g transform="translate(-45,32.5) scale(0.62)"><OriginalCharacter t={t} look={ORIGINAL_CAST[0]}/></g>
    <text x={75} y={555} fontFamily="sans-serif" fontSize={21}>Explain · raise, hold, settle</text>
    <g transform="translate(130,450.4) scale(0.53)"><OriginalCharacter t={t} walking={false} gesture={gesture} headTurn={gesture*0.7} look={ORIGINAL_CAST[1]}/></g>
    <text x={690} y={555} fontFamily="sans-serif" fontSize={21}>Concern · brief reaction and recovery</text>
    <g transform="translate(735,450.4) scale(0.53)"><OriginalCharacter t={t+0.5} walking={false} reaction={reaction} gesture={reaction*0.4} headTurn={reaction*0.85} expression={reaction>0.2?'concerned':'neutral'} look={ORIGINAL_CAST[4]}/></g>
  </svg>;
};
