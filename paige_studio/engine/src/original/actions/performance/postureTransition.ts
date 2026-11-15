import {smooth} from '../locomotion/queue';
import type {Locomotion} from '../../rig/posture';
import type {Point} from '../../rig/motion';
export type PostureAction='sit'|'kneel';
export const BENCH_SEAT=648;

/** Complete six-second approach/lower/hold/recover phrase. Feet step separately;
 * there is always a planted foot, then the bench/rear knee shares support.
 * Kinematic posing, not a balance or cloth simulation.
 */
export function postureTransition(t:number,kind:PostureAction) {
  const time=Math.max(0,Math.min(6,t));
  const u=time<2.4?time*3.4/2.4:time<=3.6?3.4:(6-time)*3.4/2.4;
  const sit=kind==='sit',from=sit?[102,62]:[22,-18],to=sit?[50,30]:[50,-118];
  const feet:[Point,Point]=[[from[0],740],[from[1],740]],shoeAngles:[number,number]=[0,0];
  for(const i of [0,1] as const){
    const start=i===0?.5:1.3,p=Math.max(0,Math.min(1,(u-start)/.7)),lift=Math.sin(Math.PI*p)**2;
    feet[i]=[from[i]+(to[i]-from[i])*smooth(p),740-24*lift];shoeAngles[i]=-12*lift;
  }
  const pelvis=508+22*smooth((u-.4)/.8)+35*smooth((u-1.2)/.8)+57*smooth((u-2)/1.2);
  const x=sit?80*(1-smooth((u-.4)/1.6)):0;
  const lean=22*smooth(u/.8)*(1-smooth((u-2.6)/.8));
  const locomotion:Locomotion={elapsed:0,blend:0,pose:{x,pelvis,feet,shoeAngles}};
  return {locomotion,lean,seated:sit && pelvis>=620,kneeling:!sit && pelvis>=621.9};
}
