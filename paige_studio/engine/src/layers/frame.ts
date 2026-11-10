import type {Layer} from '../schema';

// A rectangle a layer is shown in: the host's screen box, or the whole frame.
// zoom: canvas panels are laid out at w/zoom by h/zoom and drawn larger, so a bigger board means bigger text.
export type Frame = {x: number; y: number; w: number; h: number; tilt: number; zoom?: number};

export const FULL: Frame = {x: 0, y: 0, w: 1920, h: 1080, tilt: 0};

// The layer showing at time t: the last one whose `at` has passed.
export const activeLayer = (layers: Layer[], t: number, dur: number) => {
  let index = -1;
  layers.forEach((l, i) => {
    if ((l.at ?? 0) <= t) index = i;
  });
  const layer = layers[index];
  if (!layer) return null;
  const at = layer.at ?? 0;
  const next = layers[index + 1]?.at ?? dur;
  return {layer, index, lt: Math.max(0, t - at), ldur: Math.max(0.01, next - at)};
};

// Draws inside the frame: origin at its top-left corner, turned by its tilt,
// and clipped to it.
export const inFrame = (ctx: CanvasRenderingContext2D, f: Frame, draw: () => void) => {
  ctx.save();
  ctx.translate(f.x + f.w / 2, f.y + f.h / 2);
  ctx.rotate((f.tilt * Math.PI) / 180);
  ctx.translate(-f.w / 2, -f.h / 2);
  ctx.beginPath();
  ctx.rect(0, 0, f.w, f.h);
  ctx.clip();
  draw();
  ctx.restore();
};

export const frameCss = (f: Frame): React.CSSProperties => ({
  position: 'absolute',
  left: f.x,
  top: f.y,
  width: f.w,
  height: f.h,
  transform: f.tilt ? `rotate(${f.tilt}deg)` : undefined,
  overflow: 'hidden',
});
