import type {Camera} from '../schema';
import {H, W} from './PaintCanvas';

// screen = centre of frame + (world point - c) * z
export type Cam = {z: number; cx: number; cy: number};

const CX = W / 2;
const CY = H / 2;
const ease = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - (-2 * v + 2) ** 3 / 2); // ease in-out cubic
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

// Keep the frame inside the 1920x1080 world so no empty edge shows.
const contain = (c: Cam): Cam => {
  if (c.z < 1) return c;
  return {z: c.z, cx: clamp(c.cx, CX / c.z, W - CX / c.z), cy: clamp(c.cy, CY / c.z, H - CY / c.z)};
};

export const cameraAt = (cam: Camera | undefined, t: number, dur: number, head: (i: number) => [number, number] | undefined): Cam => {
  const [z0, z1] = cam?.zoom ?? [1, 1];
  const z = z0 + (z1 - z0) * clamp(t / Math.max(0.01, dur), 0, 1);
  const [fx, fy] = cam?.focus ?? [CX, CY];
  // scaling about a focus point, written as a centre
  let cur: Cam = {z, cx: fx + (CX - fx) / z, cy: fy + (CY - fy) / z};
  for (const k of [...(cam?.keys ?? [])].sort((a, b) => a.at - b.at)) {
    if (k.at > t) break;
    const h = k.follow !== undefined ? head(k.follow) : undefined;
    // a followed head sits a little above the frame centre, leaving room for the shoulders
    const target: Cam = h
      ? {z: k.zoom, cx: h[0], cy: h[1] + 110 / k.zoom}
      : k.focus
        ? {z: k.zoom, cx: k.focus[0], cy: k.focus[1]}
        : {z: k.zoom, cx: CX, cy: CY};
    const d = k.dur ?? 0.45;
    const p = d <= 0 ? 1 : ease(clamp((t - k.at) / d, 0, 1));
    cur = {z: cur.z + (target.z - cur.z) * p, cx: cur.cx + (target.cx - cur.cx) * p, cy: cur.cy + (target.cy - cur.cy) * p};
  }
  return contain(cur);
};

// The background moves less than the characters, which reads as depth.
export const parallax = (c: Cam, amount: number): Cam =>
  contain({z: 1 + (c.z - 1) * amount, cx: CX + (c.cx - CX) * amount, cy: CY + (c.cy - CY) * amount});

// The shift is snapped to whole MS Paint pixels: a slow pan by fractions of a
// pixel would make every jagged edge flicker from frame to frame.
const shift = (c: Cam, px: number): [number, number] => [
  Math.round((CX - c.cx * c.z) / px) * px,
  Math.round((CY - c.cy * c.z) / px) * px,
];

export const applyCam = (ctx: CanvasRenderingContext2D, c: Cam, px: number) => {
  const [tx, ty] = shift(c, px);
  ctx.translate(tx, ty);
  ctx.scale(c.z, c.z);
};

export const camCss = (c: Cam, px: number): React.CSSProperties => {
  const [tx, ty] = shift(c, px);
  return {position: 'absolute', inset: 0, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${c.z})`};
};
