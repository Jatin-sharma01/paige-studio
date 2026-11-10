import {useCurrentFrame,useVideoConfig} from 'remotion';
import {ORIGINAL_CAST} from '../../characters/OriginalCharacter';
import {TurningCharacter} from '../../characters/TurningCharacter';
import {CivicStage} from '../../environments/CivicStage';

export const TurnProof=()=>{
  const t=useCurrentFrame()/useVideoConfig().fps;
  return <svg viewBox="0 0 1920 1080" width="100%" height="100%">
    <CivicStage setting="civic"/>
    <text x={1030} y={73} fontFamily="sans-serif" fontSize={30} fill="#4e4b44">ORIGINAL STUDY · FRONT / SIDE / REAR</text>
    {[0,1,2].map((id,i)=><g key={id} transform={`translate(${380+i*580},1030) scale(1.45) translate(0,-754)`}>
      <TurningCharacter look={ORIGINAL_CAST[id]} t={t}/>
    </g>)}
  </svg>;
};
