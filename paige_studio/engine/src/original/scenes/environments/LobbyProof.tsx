import {useCurrentFrame,useVideoConfig} from 'remotion';
import {BankLobby} from '../../environments/BankLobby';
import {OriginalCharacter, ORIGINAL_CAST} from '../../characters/OriginalCharacter';
import {DocumentExchange} from '../interactions/DocumentExchange';
import {accentAt} from '../../rig/motion';

/** Fictional environment and generic paperwork, not a historical reenactment. */
export const LobbyProof=({edited=false}:{edited?:boolean})=>{
  const t=useCurrentFrame()/useVideoConfig().fps;
  const activity=<g>
    {[{x:220,y:658,s:0.46,look:2},{x:341,y:665,s:0.48,look:1},
      {x:1190,y:595,s:0.49,look:4},{x:1418,y:595,s:0.48,look:5}].map((actor,i)=><g key={i}>
      <ellipse cx={actor.x+8} cy={actor.y+1} rx={31} ry={5} fill="#514b40" opacity={0.14}/>
      <g transform={`translate(${actor.x},${actor.y}) scale(${actor.s}) translate(-240,-754)`}>
        <OriginalCharacter t={t+i*0.91} walking={false} look={ORIGINAL_CAST[actor.look]}
          headTurn={i===1?accentAt(t,2.8,0.8)*0.45:0}
          gesture={i===2?accentAt(t,1.8,1)*0.32:0}/>
      </g>
    </g>)}
  </g>;
  // Static shot changes, not a continuous camera drift. Local action time never resets.
  const close=edited && t>=1.65 && t<5.1;
  return <svg viewBox={close?'450 190 700 393.75':'0 0 1600 900'} width="100%" height="100%">
    <BankLobby activity={activity}>
      {/* Shoes are on the same plane as the shadows after whole-action scaling. */}
      <ellipse cx={660} cy={816} rx={50} ry={8} fill="#514b40" opacity={0.18}/>
      <ellipse cx={948} cy={816} rx={52} ry={8} fill="#514b40" opacity={0.18}/>
      <g transform="translate(288,143) scale(0.8)">
        <DocumentExchange t={Math.max(0,t-0.55)}/>
      </g>
    </BankLobby>
  </svg>;
};
