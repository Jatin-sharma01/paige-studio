import {useCurrentFrame,useVideoConfig} from 'remotion';
import {OriginalCharacter, ORIGINAL_CAST} from '../../characters/OriginalCharacter';
import {HistoricalSetting} from '../../environments/HistoricalSetting';
import {dressCharacter} from '../../wardrobe/wardrobe';
import {bodyAt} from '../../rig/posture';
import {contactWrist} from '../../rig/contact';
import {CART_PUSHER, cartAt} from '../../actions/locomotion/cartMotion';
import {PushCart} from '../../props/vehicles/PushCart';
import type {Point} from '../../rig/motion';

const HandleGrip=({skin}:{skin:string})=><g fill={skin} stroke="#302b31" strokeWidth={1.6} strokeLinejoin="round">
  <path d="M0-8L9-11L19-7L21 4Q18 13 9 11L1 7Z"/>
  <path d="M9-5L17-3M8 0L17 2M8 5L15 6" fill="none" stroke="#80533f" strokeWidth={1.1}/>
</g>;

export const CartProof=()=>{
  const t=useCurrentFrame()/useVideoConfig().fps,a=cartAt(t),look=dressCharacter(ORIGINAL_CAST[1],'laborer');
  const body=bodyAt({t,walking:true,reaction:a.reaction});
  const local=(point:Point)=>contactWrist(point,CART_PUSHER.x,CART_PUSHER.y,CART_PUSHER.scale,1,body.bob,body.rotation,body.x-240);
  return <svg viewBox="0 0 1600 900" width="100%" height="100%">
    <HistoricalSetting kind="market" foreground={false}>
      <ellipse cx={a.x+12} cy={816} rx={62} ry={8} fill="#514739" opacity={0.17}/>
      <ellipse cx={a.x+285} cy={816} rx={145} ry={9} fill="#514739" opacity={0.16}/>
      <PushCart t={t}/>
      {/* Only the rig adds actor travel; cart uses the same distance independently. */}
      <g transform={`translate(${CART_PUSHER.x},${CART_PUSHER.y}) scale(${CART_PUSHER.scale}) translate(-240,-754)`}>
        <OriginalCharacter t={t} walking={true} look={look} reaction={a.reaction} headPitch={2}
          backHandTarget={local(a.backWrist)} backHandAngle={-body.rotation} backHandAttachment={<HandleGrip skin={look.skin}/>}
          frontHandTarget={local(a.frontWrist)} frontHandAngle={-body.rotation} frontHandAttachment={<HandleGrip skin={look.skin}/>}/>
      </g>
    </HistoricalSetting>
  </svg>;
};
