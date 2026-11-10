import type {Point} from '../../rig/motion';
import {smooth} from '../locomotion/queue';
import {rotateToolPoint} from '../../rig/geometry';

// Socket origin is the wrist; held hammer is PeriodProp translated by (12,32).
// Its flat right striking face centre is (25,-97.5) in source coordinates.
export const HAMMER_FACE:Point=[37,-65.5];
export const WORKER={x:650,y:820,scale:1.1};
export const NAIL_TOP:Point=[820,520];
export const HAMMER_STARTS=[0.75,2.25,3.75];
export const HAMMER_IMPACTS=HAMMER_STARTS.map(start=>start+0.85);
export function nailTopAt(t:number):Point {
  return [NAIL_TOP[0],NAIL_TOP[1]+HAMMER_IMPACTS.reduce((depth,impact)=>depth+3*smooth((t-impact)/0.12),0)];
}


/** Three bounded strokes with anticipation, quick contact and recovery.
 * Wrist and tool angle are authored together; exact contact is at each impact.
 */
export function hammerAt(t:number) {
  let raised=0,down=0;
  for(const start of HAMMER_STARTS) {
    const u=t-start;
    if(u>=0 && u<1.3) {
      raised=smooth(u/0.55)*(1-smooth((u-0.95)/0.35));
      down=smooth((u-0.55)/0.3)*(1-smooth((u-0.95)/0.35));
      break;
    }
  }
  const angle=25-50*raised+115*down;
  const offset=rotateToolPoint(HAMMER_FACE,90);
  const nail=nailTopAt(t);
  const contact:Point=[nail[0]-offset[0]*WORKER.scale,nail[1]-offset[1]*WORKER.scale];
  const wrist:Point=[735-6*raised+(contact[0]-729)*down,482-52*raised+(contact[1]-430)*down];
  return {wrist,angle,reaction:-(raised*0.12+down*0.18)};
}
