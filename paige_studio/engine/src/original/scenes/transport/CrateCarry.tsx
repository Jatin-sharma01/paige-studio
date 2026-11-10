import {OriginalCharacter,ORIGINAL_CAST,type CharacterLook} from '../../characters/OriginalCharacter';
import {dressCharacter} from '../../wardrobe/wardrobe';
import {bodyAt} from '../../rig/posture';
import {contactWrist} from '../../rig/contact';
import {CARRIER,carryAt} from '../../actions/locomotion/carryMotion';
import {CarriedCrate} from '../../props/CarriedCrate';
import type {Point} from '../../rig/motion';

const SupportHand=({skin}:{skin:string})=><g fill={skin} stroke="#302b31" strokeWidth={1.4} strokeLinejoin="round">
  <path d="M-8-4L1-7L10-6L15-3L15 1L5 3L-3 3L-8 0Z"/>
  <path d="M3-3L12-2M2 0L11 0" fill="none" stroke="#80533f" strokeWidth={.9}/>
</g>;
export const CrateCarry=({t,look=dressCharacter(ORIGINAL_CAST[1],'laborer'),mode='steady'}:{t:number;look?:CharacterLook;mode?:'steady'|'journey'})=>{
  const a=carryAt(t,mode),body=bodyAt({t,walking:true,reaction:a.reaction,locomotion:a.locomotion});
  const local=(p:Point)=>contactWrist(p,CARRIER.x,CARRIER.y,1,1,body.bob,body.rotation,body.x-240);
  return <g>
      <ellipse cx={a.x+10} cy={816} rx={68} ry={8} fill="#514739" opacity={.17}/>
      <g transform={`translate(${CARRIER.x},${CARRIER.y}) translate(-240,-754)`}>
        <OriginalCharacter t={t} walking locomotion={a.locomotion} look={look} reaction={a.reaction} headPitch={1}
          frontHandTarget={local(a.nearWrist)} frontHandOpacity={0}
          backHandTarget={local(a.farWrist)} backHandAttachment={<g/>}/>
      </g>
      <g transform={`translate(${a.origin})`}><CarriedCrate/></g>
      {[a.farWrist,a.nearWrist].map((p,i)=><g key={i} transform={`translate(${p})`}><SupportHand skin={look.skin}/></g>)}
  </g>;
};
