import type {Point} from '../../rig/motion';
import {smooth} from '../locomotion/queue';

const mix = (a:number,b:number,t:number) => a+(b-a)*t;
export function documentGrip(center:Point, angle:number, side:-1|1):Point {
  const a=angle*Math.PI/180, x=side*45, y=14;
  return [center[0]+Math.cos(a)*x-Math.sin(a)*y,center[1]+Math.sin(a)*x+Math.cos(a)*y];
}

/** Seek-safe offer, shared hold, release, and receive. Positions are stage pixels.
 * One prop follows a continuous path throughout; ownership never respawns it.
 */
export function exchangeAt(t:number) {
  const offer=smooth((t-0.45)/1.15);
  const receive=smooth((t-3)/1.4);
  const center:Point=[mix(535,640,offer)+105*receive,mix(470,410,offer)+60*receive];
  const angle=mix(-8,0,offer)+8*receive;
  const giverGrip=1-smooth((t-2.55)/0.35);
  const receiverGrip=smooth((t-1.8)/0.15);
  return {
    center,angle,giverGrip,receiverGrip,
    giverReach:1-smooth((t-2.9)/0.8),
    receiverReach:smooth((t-0.95)/0.85),
    giverLean:smooth((t-0.4)/1.1)*(1-smooth((t-2.9)/0.9))*0.35,
    receiverLean:smooth((t-1)/0.9)*(1-smooth((t-3)/1.4))*0.3,
    owner:t<1.95?'giver' as const:t<2.9?'both' as const:'receiver' as const,
  };
}
