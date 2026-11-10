import {OriginalCharacter,ORIGINAL_CAST,type CharacterLook} from '../../characters/OriginalCharacter';
import {dressCharacter} from '../../wardrobe/wardrobe';
import {bodyAt} from '../../rig/posture';
import {contactWrist} from '../../rig/contact';
import {COUNTER_ACTOR,crateCounterAt} from '../../actions/props/crateCounter';
import {CarriedCrate} from '../../props/CarriedCrate';
import {CrateCounter} from '../../props/furniture/CrateCounter';
import type {Point} from '../../rig/motion';

const SideGrip=({skin,mirror=false}:{skin:string;mirror?:boolean})=><g transform={mirror?'scale(-1,1)':undefined} stroke="#302b31" strokeWidth={1.4} fill={skin} strokeLinejoin="round">
  <path d="M-7-9L1-11L6-8L11-7L13-3L11 4L5 7L-2 8L-7 4Z"/>
  <path d="M3-6L8-4M3-1L9 0M2 4L7 4" fill="none" stroke="#80533f" strokeWidth={1}/>
</g>;
export const CrateHandling=({t,look=dressCharacter(ORIGINAL_CAST[1],'laborer')}:{t:number;look?:CharacterLook})=>{
  const a=crateCounterAt(t),body=bodyAt({t,walking:false,reaction:a.reaction});
  const local=(p:Point)=>contactWrist(p,COUNTER_ACTOR.x,COUNTER_ACTOR.y,1,1,body.bob,body.rotation);
  return <g>
    <ellipse cx={COUNTER_ACTOR.x} cy={816} rx={61} ry={8} fill="#514739" opacity={.17}/>
    <CrateCounter/>
    <g transform={`translate(${COUNTER_ACTOR.x},${COUNTER_ACTOR.y}) translate(-240,-754)`}>
      <OriginalCharacter t={t} walking={false} look={look} reaction={a.reaction} headPitch={a.reach*3}
        frontHandTarget={local(a.wrists[0])} frontHandOpacity={0} backHandTarget={local(a.wrists[1])} backHandAttachment={<g/>}/>
    </g>
    <g transform={`translate(${a.origin})`}><CarriedCrate/></g>
    {a.wrists.map((p,i)=><g key={i} transform={`translate(${p})`}><SideGrip skin={look.skin} mirror={i===1}/></g>)}
  </g>;
};
