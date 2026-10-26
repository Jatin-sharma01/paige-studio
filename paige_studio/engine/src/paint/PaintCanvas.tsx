import {useLayoutEffect, useRef} from 'react';
import {quantize} from './palette';

export const W = 1920;
export const H = 1080;

// Records every colour assigned to fillStyle / strokeStyle during a frame.
const instrumented = new WeakMap<CanvasRenderingContext2D, Set<string>>();
const record = (ctx: CanvasRenderingContext2D) => {
  let used = instrumented.get(ctx);
  if (used) return used;
  used = new Set();
  const set = used;
  for (const prop of ['fillStyle', 'strokeStyle'] as const) {
    const desc = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, prop)!;
    Object.defineProperty(ctx, prop, {
      configurable: true,
      get: () => desc.get!.call(ctx),
      set: (v) => {
        desc.set!.call(ctx, v);
        const n = desc.get!.call(ctx);
        if (typeof n === 'string') set.add(n);
      },
    });
  }
  instrumented.set(ctx, used);
  return used;
};

// Paints every empty pixel within about `r` pixels of a drawn one, like a sticker edge.
// Done on the pixels rather than with a CSS filter, which is very slow to render. A two-pass chamfer distance
// (3 for a step, 4 for a diagonal) costs about 30 ms a frame; checking every neighbour of every empty pixel
// took about 360 ms, which made the review page lag and every export take hours.
let distBuf: Uint16Array | null = null;
const addOutline = (img: ImageData, color: string, r: number) => {
  const {width: w, height: h, data: d} = img;
  const n = parseInt(color.replace('#', ''), 16);
  const [cr, cg, cb] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const INF = 65535;
  const lim = Math.round((r + 0.5) * 3);
  // only the box around what was drawn (plus the outline width) needs work; a host scene is mostly empty
  let x0 = w, x1 = -1, y0 = h, y1 = -1;
  for (let y = 0; y < h; y++) {
    const row = y * w * 4 + 3;
    for (let x = 0; x < w; x++) {
      if (d[row + x * 4] > 127) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) return;
  x0 = Math.max(0, x0 - r - 1);
  y0 = Math.max(0, y0 - r - 1);
  x1 = Math.min(w - 1, x1 + r + 1);
  y1 = Math.min(h - 1, y1 + r + 1);
  if (!distBuf || distBuf.length !== w * h) distBuf = new Uint16Array(w * h);
  const dist = distBuf;
  dist.fill(INF);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (d[(y * w + x) * 4 + 3] > 127) dist[y * w + x] = 0;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const i = y * w + x;
      let v = dist[i];
      if (!v) continue;
      if (x > 0 && dist[i - 1] + 3 < v) v = dist[i - 1] + 3;
      if (y > 0) {
        if (dist[i - w] + 3 < v) v = dist[i - w] + 3;
        if (x > 0 && dist[i - w - 1] + 4 < v) v = dist[i - w - 1] + 4;
        if (x < w - 1 && dist[i - w + 1] + 4 < v) v = dist[i - w + 1] + 4;
      }
      dist[i] = v;
    }
  }
  for (let y = y1; y >= y0; y--) {
    for (let x = x1; x >= x0; x--) {
      const i = y * w + x;
      let v = dist[i];
      if (!v) continue;
      if (x < w - 1 && dist[i + 1] + 3 < v) v = dist[i + 1] + 3;
      if (y < h - 1) {
        if (dist[i + w] + 3 < v) v = dist[i + w] + 3;
        if (x < w - 1 && dist[i + w + 1] + 4 < v) v = dist[i + w + 1] + 4;
        if (x > 0 && dist[i + w - 1] + 4 < v) v = dist[i + w - 1] + 4;
      }
      dist[i] = v;
      if (v <= lim) {
        d[i * 4] = cr;
        d[i * 4 + 1] = cg;
        d[i * 4 + 2] = cb;
        d[i * 4 + 3] = 255;
      }
    }
  }
};

// A canvas that looks drawn in MS Paint. Everything is drawn in 1920x1080
// coordinates onto a canvas that is `px` times smaller, then every pixel is
// snapped to the colours used, with no anti-aliasing, and the canvas is shown
// scaled up with nearest-neighbour. That gives the jagged pixel edges.
//
// `draw` must be pure for a given frame: no Math.random, no clocks.
export const PaintCanvas: React.FC<{
  px: number;
  frame: number;
  draw: (ctx: CanvasRenderingContext2D) => void;
  outline?: string; // sticker outline colour around everything drawn, for real-image backgrounds
}> = ({px, frame, draw, outline}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const w = Math.round(W / px);
  const h = Math.round(H / px);

  useLayoutEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', {willReadFrequently: true});
    if (!ctx) return;
    const used = record(ctx);
    used.clear();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.setTransform(1 / px, 0, 0, 1 / px, 0, 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    draw(ctx);
    if (px > 1 || outline) {
      const img = ctx.getImageData(0, 0, w, h);
      if (px > 1) quantize(img.data, [...used]);
      if (outline) addOutline(img, outline, Math.max(1, Math.round(4 / px)));
      ctx.putImageData(img, 0, 0);
    }
  }, [frame, px, w, h, draw, outline]);

  return (
    <canvas
      ref={ref}
      width={w}
      height={h}
      style={{position: 'absolute', inset: 0, width: W, height: H, imageRendering: 'pixelated'}}
    />
  );
};
