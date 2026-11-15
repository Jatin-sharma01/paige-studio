import type {Point} from '../../rig/motion';
import {smooth} from '../locomotion/queue';
import {rotateToolPoint} from '../../rig/geometry';

export const READER={x:650,y:820,scale:1.1};
export const PAPER_WRIST:Point=[742,483];
export const POINTING_TIP:Point=[37,-3];
/** Hold/read, raise index finger, trace a line, settle. Generic paper only. */
export function readingAt(t:number) {
  const reach=smooth((t-0.8)/0.7)*(1-smooth((t-3.8)/0.8));
  const trace=smooth((t-1.8)/1.1);
  const angle=60*(1-reach);
  const tip:Point=[800+8*trace,456.6+8*trace];
  const offset=rotateToolPoint(POINTING_TIP,angle);
  return {reach,angle,tip,wrist:[tip[0]-offset[0]*READER.scale,tip[1]-offset[1]*READER.scale] as Point,
    headPitch:7*smooth(t/0.6)*(1-smooth((t-4.3)/0.8))};
}
