import {useCurrentFrame,useVideoConfig} from 'remotion';
import {OriginalCharacter, ORIGINAL_CAST} from '../../characters/OriginalCharacter';
import {HeldHammer} from '../../props/hands/HeldHammer';
import {WorkBench} from '../../props/furniture/WorkBench';
import {HistoricalSetting} from '../../environments/HistoricalSetting';
import {dressCharacter} from '../../wardrobe/wardrobe';
import {bodyAt} from '../../rig/posture';
import {contactWrist} from '../../rig/contact';
import {HAMMER_IMPACTS, WORKER, hammerAt, nailTopAt} from '../../actions/props/toolMotion';
import {CYCLE, STRIDE} from '../../rig/motion';

export const ToolProof=({mode='work'}:{mode?:'work'|'carry'})=>{
  const t=useCurrentFrame()/useVideoConfig().fps;
  const look=dressCharacter(ORIGINAL_CAST[1],'craftsperson');
  if(mode==='carry') return <svg viewBox="0 0 1600 900" width="100%" height="100%" style={{background:'#e6dfd3'}}>
    <text x={60} y={65} fontFamily="Georgia" fontSize={32} fill="#302b31">Held-tool studies · hold and carry</text>
    <path d="M0 815H1600V900H0Z" fill="#b9ad95"/>
    {[false,true].map((walking,i)=><g key={i}>
      <ellipse cx={i?800+t/CYCLE*STRIDE*.9:320} cy={816} rx={60} ry={8} fill="#514739" opacity={0.16}/>
      <g transform={`translate(${i?800:320},815) scale(.9) translate(-240,-754)`}>
        <OriginalCharacter t={t} walking={walking} look={look} frontHandTarget={[38,488]} frontHandAngle={20}
          frontHandAttachment={<HeldHammer skin={look.skin}/>}/>
      </g>
    </g>)}
  </svg>;
  const action=hammerAt(t);
  const nail=nailTopAt(t);
  const body=bodyAt({t,walking:false,reaction:action.reaction});
  const target=contactWrist(action.wrist,WORKER.x,WORKER.y,WORKER.scale,1,body.bob,body.rotation);
  return <svg viewBox="0 0 1600 900" width="100%" height="100%">
    <HistoricalSetting kind="workshop">
      <ellipse cx={WORKER.x+8} cy={821} rx={60} ry={9} fill="#514739" opacity={0.18}/>
      <path d={`M${nail[0]} ${nail[1]}V531M${nail[0]-5} ${nail[1]}h10`} stroke="#666b61" strokeWidth={2.5}/>
      {/* Figure behind the workbench, sleeve and tool above its surface. */}
      <g transform={`translate(${WORKER.x},${WORKER.y}) scale(${WORKER.scale}) translate(-240,-754)`}>
        <OriginalCharacter t={t} walking={false} look={look} reaction={action.reaction} frontHandTarget={target}
          frontHandAngle={action.angle-body.rotation} frontHandAttachment={<HeldHammer skin={look.skin}/>}/>
      </g>
      <WorkBench/>
      {/* Small contact accent, not a whole-frame shake. */}
      {HAMMER_IMPACTS.map((impact,i)=>{
        const p=(t-impact)/0.13;
        return p>=0 && p<1?<g key={i} opacity={1-p} stroke="#d9bd80" strokeWidth={2} fill="none">
          <path d={`M${nail[0]-15} ${nail[1]-9}l-7-5M${nail[0]+14} ${nail[1]-12}l6-6`}/>
        </g>:null;
      })}
    </HistoricalSetting>
  </svg>;
};
