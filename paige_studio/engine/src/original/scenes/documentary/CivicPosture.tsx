import {CivicStage} from '../../environments/CivicStage';
import {OriginalCharacter,type CharacterLook} from '../../characters/OriginalCharacter';
import {postureTransition,type PostureAction} from '../../actions/performance/postureTransition';
import {SideBench} from '../../props/furniture/SideBench';

export const CivicPosture=({t,kind,look}:{t:number;kind:PostureAction;look:CharacterLook})=>{
  const pose=postureTransition(t,kind);
  if(kind==='sit' && look.garment!=='workshirt')throw new Error('Bench sitting currently requires the supported short work shirt; long-coat seating must be authored separately');
  return <svg viewBox="0 0 1920 1080" width="100%" height="100%">
    <CivicStage setting="civic"/>
    <rect x={1090} y={40} width={778} height={48} rx={6} fill="#eee8da" stroke="#968c78"/>
    <text x={1110} y={73} fontFamily="sans-serif" fontSize={26} fill="#4e4b44">ORIGINAL ILLUSTRATION · {kind==='sit'?'SIT / STAND':'KNEEL / RISE'}</text>
    <g transform="translate(920,1030) scale(1.18) translate(-240,-754)">
      <ellipse cx={270} cy={755} rx={170} ry={10} fill="#63584a" opacity={.15}/>
      {kind==='sit'?<SideBench/>:null}
      <OriginalCharacter t={t} walking={false} locomotion={pose.locomotion} bodyLean={pose.lean} look={look}/>
    </g>
  </svg>;
};
