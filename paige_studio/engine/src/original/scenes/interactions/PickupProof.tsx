import {useCurrentFrame,useVideoConfig} from 'remotion';
import {OriginalCharacter, ORIGINAL_CAST} from '../../characters/OriginalCharacter';
import {HistoricalSetting} from '../../environments/HistoricalSetting';
import {dressCharacter} from '../../wardrobe/wardrobe';
import {PeriodProp} from '../../props/PeriodProps';
import {HammerGrip} from '../../props/hands/HeldHammer';
import {WorkBench} from '../../props/furniture/WorkBench';
import {pickupAt} from '../../actions/props/pickup';
import {WORKER} from '../../actions/props/toolMotion';
import {bodyAt} from '../../rig/posture';
import {contactWrist} from '../../rig/contact';
import type {Point} from '../../rig/motion';

export const PickupProof=()=>{
  const t=useCurrentFrame()/useVideoConfig().fps;
  const action=pickupAt(t),look=dressCharacter(ORIGINAL_CAST[1],'craftsperson');
  const body=bodyAt({t,walking:false});
  const aim=contactWrist(action.wrist,WORKER.x,WORKER.y,WORKER.scale,1,body.bob,body.rotation);
  const target:Point=[12+(aim[0]-12)*action.reach,505+(aim[1]-505)*action.reach];
  const socket=`translate(${action.wrist[0]},${action.wrist[1]}) scale(${WORKER.scale}) rotate(${action.angle})`;
  return <svg viewBox="0 0 1600 900" width="100%" height="100%">
    <HistoricalSetting kind="workshop">
      <ellipse cx={WORKER.x+8} cy={821} rx={60} ry={9} fill="#514739" opacity={0.18}/>
      <g transform={`translate(${WORKER.x},${WORKER.y}) scale(${WORKER.scale}) translate(-240,-754)`}>
        <OriginalCharacter t={t} walking={false} look={look} frontHandTarget={target} frontHandOpacity={1-action.grip}/>
      </g>
      <WorkBench/>
      {/* Single prop instance; grip fades only while wrist and prop coincide. */}
      <g transform={socket}>
        <g transform="translate(12,32)"><PeriodProp kind="hammer"/></g>
        <g opacity={action.grip}><HammerGrip skin={look.skin}/></g>
      </g>
    </HistoricalSetting>
  </svg>;
};
