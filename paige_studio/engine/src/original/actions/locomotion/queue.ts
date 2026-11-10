import {CYCLE, STRIDE} from '../../rig/motion';

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const smooth = (v: number) => {const p = clamp01(v); return p * p * (3 - 2 * p);};
// Integrate a smooth velocity ramp, with constant speed between acceleration
// and deceleration. The result is distance progress, not an eased body sprite.
export function travelProgress(u: number) {
  const p = clamp01(u), ramp = 0.18;
  const integral = (v: number) => {const a=v/ramp; return ramp*(a*a*a-0.5*a*a*a*a);};
  if (p < ramp) return integral(p)/(1-ramp);
  if (p > 1-ramp) return 1-integral(1-p)/(1-ramp);
  return (p-ramp/2)/(1-ramp);
}
// Front starts first. Every person takes one complete stride, then settles.
// These schedules are deterministic so seeking and rendering agree.
export function queueStep(t: number, index: number, count: number, strides = 1) {
  const start = 2.2 + (count - 1 - index) * 0.18;
  const duration = CYCLE * strides;
  const elapsed = duration * travelProgress((t-start)/duration);
  const blend = smooth((t - start) / 0.22) * (1 - smooth((t - start - duration + 0.22) / 0.22));
  return {elapsed, blend, distance: elapsed / CYCLE * STRIDE};
}
export function doorOpen(t: number) {return smooth((t - 1.1) / 0.9);}
