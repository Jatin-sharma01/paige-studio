import {CYCLE,STRIDE,type Point} from '../../rig/motion';
import {bodyAt} from '../../rig/posture';
import {journeyAt} from './journey';

export const CARRIER={x:310,y:815,scale:1};
export const CRATE_GRIPS={near:[10,75] as Point,far:[62,72] as Point};
/** Fixed profile carry, already holding the load. No pickup/stop/weight claim. */
export function carryAt(t:number,mode:'steady'|'journey'='steady') {
  const locomotion=mode==='journey'?journeyAt(t):undefined;
  const distance=locomotion?.pose.x ?? t/CYCLE*STRIDE,reaction=.15;
  const body=bodyAt({t,walking:true,reaction,locomotion}),x=CARRIER.x+distance;
  const origin:Point=[x+26,460+body.bob];
  const grip=(p:Point):Point=>[origin[0]+p[0],origin[1]+p[1]];
  return {distance,x,origin,nearWrist:grip(CRATE_GRIPS.near),farWrist:grip(CRATE_GRIPS.far),reaction,locomotion};
}
