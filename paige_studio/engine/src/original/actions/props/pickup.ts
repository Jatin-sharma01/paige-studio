import {smooth} from '../locomotion/queue';
import type {Point} from '../../rig/motion';

/** One prop throughout: rest, approach/grip, lift/hold, place/release, withdraw. */
export function pickupAt(t:number) {
  const lift=smooth((t-1.6)/0.9)*(1-smooth((t-3.1)/1.1));
  return {
    wrist:[755-20*lift,490-32*lift] as Point,
    angle:90-65*lift,
    reach:smooth((t-0.45)/0.95)*(1-smooth((t-4.4)/0.9)),
    grip:smooth((t-1.4)/0.2)*(1-smooth((t-4.2)/0.2)),
    owner:t<1.6 || t>=4.2?'bench' as const:'character' as const,
  };
}
