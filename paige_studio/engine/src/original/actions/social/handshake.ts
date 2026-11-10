import type {Point} from '../../rig/motion';
import {smooth} from '../locomotion/queue';

export function handshakeAt(t:number) {
  const reach=smooth((t-0.5)/0.8)*(1-smooth((t-3.7)/0.8));
  const contact=t>=1.3 && t<=3.7;
  const pump=contact ? Math.sin((t-1.3)/2.4*Math.PI*4)*Math.sin((t-1.3)/2.4*Math.PI)**2*5 : 0;
  const clasp=smooth((t-1.24)/0.12)*(1-smooth((t-3.64)/0.12));
  return {reach,contact,clasp,point:[640,407+pump] as Point};
}
export function handshakeLeanAt(t:number, actor:0|1) {
  return smooth((t-0.35-actor*0.12)/0.95)
    *(1-smooth((t-3.7-actor*0.08)/0.9))*(actor===0?0.45:0.32);
}
