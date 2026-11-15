// Original walk prototype: feet remain fixed in world space during stance.
// No dependency on the legacy character rig or Noesis assets.
export type Point = [number, number];
export const CYCLE = 1.2;
export const STRIDE = 150;
export const UPPER_LEG = 118;
export const LOWER_LEG = 118;
// Keep the supporting leg nearly extended. The old fixed low pelvis produced
// a crouching walk. Both stance and swing ankles must remain reachable.
export function pelvisAt(t: number) {
  const root = t / CYCLE * STRIDE;
  return Math.max(...[0,0.5].map(offset => {
    const foot = footAt(t,offset);
    const dx=foot[0]-root;
    return foot[1]-Math.sqrt(232*232-dx*dx);
  }));
}
export function accentAt(t: number, start: number, hold = 0.5) {
  const ease = (x: number) => {const p = Math.max(0,Math.min(1,x)); return p*p*(3-2*p);};
  return ease((t-start)/0.45) * (1-ease((t-start-0.45-hold)/0.65));
}
// Shoes rotate only during swing, preserving the planted contact through stance.
export function shoeAngle(t: number, offset = 0) {
  const cycle = t / CYCLE + offset;
  const phase = cycle - Math.floor(cycle);
  if (phase < 0.6) return 0;
  return -22 * Math.sin(Math.PI * (phase - 0.6) / 0.4) ** 2;
}
export function footAt(t: number, offset = 0): Point {
  const cycle = t / CYCLE + offset;
  const n = Math.floor(cycle);
  const phase = cycle - n;
  const base = (n - offset) * STRIDE;
  if (phase < 0.6) return [base, 740];
  const p = (phase - 0.6) / 0.4;
  const ease = p * p * (3 - 2 * p);
  return [base + STRIDE * ease, 740 - Math.sin(Math.PI * p) ** 2 * 36];
}
export function kneeAt(hip: Point, foot: Point, upper = UPPER_LEG, lower = LOWER_LEG): Point {
  const dx = foot[0] - hip[0], dy = foot[1] - hip[1];
  const distance = Math.hypot(dx, dy);
  const d = Math.max(0.001, Math.min(upper + lower - 0.001, distance));
  const a = (upper * upper - lower * lower + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, upper * upper - a * a));
  const ux = distance ? dx / distance : 0, uy = distance ? dy / distance : 1;
  return [hip[0] + ux * a + uy * h, hip[1] + uy * a - ux * h];
}
