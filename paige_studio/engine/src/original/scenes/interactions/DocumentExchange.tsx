import {OriginalCharacter, ORIGINAL_CAST, type CharacterLook} from '../../characters/OriginalCharacter';
import {exchangeAt, documentGrip} from '../../actions/props/exchange';
import {contactWrist} from '../../rig/contact';
import {bodyAt} from '../../rig/posture';
import type {Point} from '../../rig/motion';

import {DocumentProp, type DocumentKind} from '../../props/documents/DocumentProp';

export const DocumentExchange=({t,kind='folder',giverLook=ORIGINAL_CAST[0],receiverLook=ORIGINAL_CAST[3]}:{t:number;kind?:DocumentKind;giverLook?:CharacterLook;receiverLook?:CharacterLook})=>{
  const a=exchangeAt(t), scale=1.3, rootY=840;
  const actors=[
    {x:460,facing:1 as const,look:giverLook,phase:0,reach:a.giverReach,grip:a.giverGrip,lean:a.giverLean,side:-1 as const},
    {x:820,facing:-1 as const,look:receiverLook,phase:0.7,reach:a.receiverReach,grip:a.receiverGrip,lean:a.receiverLean,side:1 as const},
  ];
  const wrists=actors.map(actor=>{
    const grip=documentGrip(a.center,a.angle,actor.side);
    return [grip[0]-actor.facing*10,grip[1]] as Point;
  });
  return <g>
    {actors.map((actor,i)=>{
      const reaction=-actor.lean;
      const body=bodyAt({t:t+actor.phase,walking:false,reaction});
      const aim=contactWrist(wrists[i],actor.x,rootY,scale,actor.facing,body.bob,body.rotation,body.x-240);
      const target:Point=[12+(aim[0]-12)*actor.reach,505+(aim[1]-505)*actor.reach];
      return <g key={i} transform={`translate(${actor.x},${rootY}) scale(${scale*actor.facing},${scale}) translate(-240,-754)`}>
        <OriginalCharacter t={t+actor.phase} walking={false} look={actor.look} reaction={reaction} frontHandTarget={target} frontHandOpacity={1-actor.grip}/>
      </g>;
    })}
    <g transform={`translate(${a.center[0]},${a.center[1]}) rotate(${a.angle})`}><DocumentProp kind={kind}/></g>
    {/* Grip overlays cover the prop edge; individual free hands crossfade only at contact. */}
    {actors.map((actor,i)=><g key={i} opacity={actor.grip} transform={`translate(${wrists[i][0]},${wrists[i][1]}) scale(${actor.facing},1)`} stroke="#302b31" strokeWidth={1.8} strokeLinejoin="round">
      <path d="M-1-10L7-10Q14-14 20-9L24-2Q25 4 19 5L11 4L6 9L0 7Z" fill={actor.look.skin}/>
      <path d="M8-5Q13-8 18-4L20 0M11 4L16 1" fill="none" stroke="#80533f" strokeWidth={1.2}/>
    </g>)}
  </g>;
};
