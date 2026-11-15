import type {Point} from '../../rig/motion';
import {bodyAt} from '../../rig/posture';
import {smooth} from '../locomotion/queue';

export const COUNTER_ACTOR={x:610,y:815};
export const COUNTER_TOP=499;
export const COUNTER_CRATE={rest:[648,427] as Point,grips:[[0,38],[71,38]] as readonly [Point,Point]};
/** Reach, acquire both side grips, lift, hold, replace, release, withdraw.
 * One continuous object, supported-height surface; no floor lift or load physics.
 */
export function crateCounterAt(t:number) {
  const reach=smooth((t-.4)/.9)*(1-smooth((t-4.45)/.85));
  const lift=smooth((t-1.65)/.8)*(1-smooth((t-3.1)/1));
  const reaction=-.18*reach,body=bodyAt({t,walking:false,reaction});
  const origin:Point=[COUNTER_CRATE.rest[0]-10*lift,COUNTER_CRATE.rest[1]-30*lift];
  const wrists=COUNTER_CRATE.grips.map((grip,i)=>{
    const rest:Point=[COUNTER_ACTOR.x+(i===0?12:-12),COUNTER_ACTOR.y+505+body.bob-754];
    return [rest[0]+(origin[0]+grip[0]-rest[0])*reach,rest[1]+(origin[1]+grip[1]-rest[1])*reach] as Point;
  }) as [Point,Point];
  return {origin,wrists,reach,lift,reaction,owner:t<=1.65 || t>=4.1?'counter' as const:'character' as const};
}
