import {useCurrentFrame,useVideoConfig} from 'remotion';
import {OriginalCharacter, ORIGINAL_CAST} from '../../characters/OriginalCharacter';
import {contactWrist} from '../../rig/contact';
import {handshakeAt, handshakeLeanAt} from '../../actions/social/handshake';
import {bodyAt} from '../../rig/posture';
import type {Point} from '../../rig/motion';

export const HandshakeProof=()=>{
  const t=useCurrentFrame()/useVideoConfig().fps;
  const action=handshakeAt(t);
  const scale=1.3, rootY=840;
  return <svg viewBox="0 0 1280 900" width="100%" height="100%" style={{background:'#e6dfd3'}}>
    <text x={45} y={55} fontFamily="Georgia" fontSize={29} fill="#302b31">Original interaction · reach, clasp, shake, release</text>
    <path d="M0 840H1280V900H0Z" fill="#b8b0a3"/>
    {[{x:490,facing:1 as const,look:ORIGINAL_CAST[0],phase:0}, {x:790,facing:-1 as const,look:ORIGINAL_CAST[3],phase:0.7}].map((actor,i)=>{
      // Existing positive reaction recoils; a greeting inclines toward the partner.
      const reaction=-handshakeLeanAt(t,i as 0|1);
      const body=bodyAt({t:t+actor.phase,walking:false,reaction});
      const wristWorld:Point=[action.point[0]-actor.facing*13,action.point[1]];
      const aim=contactWrist(wristWorld,actor.x,rootY,scale,actor.facing,body.bob,body.rotation,body.x-240);
      const target:Point=[12*(1-action.reach)+aim[0]*action.reach,505*(1-action.reach)+aim[1]*action.reach];
      return <g key={i} transform={`translate(${actor.x},${rootY}) scale(${scale*actor.facing},${scale}) translate(-240,-754)`}>
        <OriginalCharacter t={t+actor.phase} walking={false} look={actor.look} reaction={reaction} frontHandTarget={target} frontHandOpacity={1-action.clasp} expression="pleasant"/>
      </g>;
    })}
    {action.clasp > 0 && <g opacity={action.clasp} transform={`translate(${action.point[0]},${action.point[1]})`} stroke="#302b31" strokeWidth={2.5}>
      <path d="M-16-11Q-7-15 2-8L17-3L16 10Q4 16-5 7L-18 4Z" fill={ORIGINAL_CAST[0].skin}/>
      <path d="M16-9L2-11Q-8-6-2 0L4 3L-6 10Q1 18 11 9L18 4Z" fill={ORIGINAL_CAST[3].skin}/>
      <path d="M-3 5L4 9M0 1L8 6" fill="none" stroke="#80533f" strokeWidth={1.5}/>
    </g>}
  </svg>;
};
