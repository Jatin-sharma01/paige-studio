import {interpolate, Easing} from 'remotion';
import type {Arrow, Background, Border, Pin, Spot, View} from '../schema';
import {H, W} from './PaintCanvas';
import {PAINT} from './palette';
import {drawText} from './scenery';

// The visible window of a background image at time t (fractions of the image).
export const viewAt = (bg: Background, t: number, dur: number): View => {
  const from = bg.view?.from ?? [0.5, 0.5, 1];
  const to = bg.view?.to ?? from;
  const p = interpolate(t, [0, Math.max(0.01, dur)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: bg.view?.ease === false ? Easing.linear : Easing.inOut(Easing.quad),
  });
  return [0, 1, 2].map((i) => from[i] + (to[i] - from[i]) * p) as View;
};

const uvOf = (bg: Background, s: Spot): [number, number] => {
  if (s.uv) return s.uv;
  if (s.lonlat && bg.map === 'equirectangular') return [(s.lonlat[0] + 180) / 360, (90 - s.lonlat[1]) / 180];
  throw new Error('A pin or arrow needs `uv`, or `lonlat` with background.map = "equirectangular"');
};

// Image fraction to screen pixels for the current view.
export const projector = (bg: Background, view: View) => {
  const [iw, ih] = bg.size ?? [W, H];
  const [cx, cy, w] = view;
  const h = (w * iw * (H / W)) / ih; // view height as a fraction of the image
  return (s: Spot): [number, number] => {
    const [u, v] = uvOf(bg, s);
    return [((u - (cx - w / 2)) / w) * W, ((v - (cy - h / 2)) / h) * H];
  };
};

// CSS for the <Img> so the view fills the frame.
export const imageStyle = (bg: Background, view: View): React.CSSProperties => {
  if (!bg.size) return {position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'};
  const [iw, ih] = bg.size;
  const [cx, cy, w] = view;
  const dispW = W / w;
  const dispH = dispW * (ih / iw);
  return {position: 'absolute', width: dispW, height: dispH, left: W / 2 - cx * dispW, top: H / 2 - cy * dispH, maxWidth: 'none'};
};

// Softening for a real background image: CSS blur, plus a dark veil drawn over it.
export const softness = (bg: Background, host: boolean) => ({blur: bg.blur ?? (host ? 8 : 0), dim: bg.dim ?? (host ? 0.25 : 0)});

// MS Paint pins and arrows on top of a real image. They stay locked to their
// spot while the view pans and zooms.
export const drawMarkers = (ctx: CanvasRenderingContext2D, bg: Background, view: View, t: number) => {
  const at = projector(bg, view);
  for (const b of bg.borders ?? []) drawBorder(ctx, b, at, t);
  for (const a of bg.arrows ?? []) drawArrow(ctx, a, at, t);
  for (const p of bg.pins ?? []) drawPin(ctx, p, at, t);
};

const drawPin = (ctx: CanvasRenderingContext2D, p: Pin, at: (s: Spot) => [number, number], t: number) => {
  const start = p.at ?? 0;
  if (t < start) return;
  const [x, y] = at(p);
  const drop = Math.max(0, 1 - (t - start) / 0.2); // falls in over 0.2 s
  const py = y - drop * 120;
  const color = p.color ?? PAINT.red;
  ctx.strokeStyle = PAINT.black;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x, py);
  ctx.lineTo(x, py - 60);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, py - 72, 24, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.stroke();
  if (p.label && drop === 0) drawText(ctx, {text: p.label, x, y: py - 120, size: 56, box: true});
};

const drawArrow = (ctx: CanvasRenderingContext2D, a: Arrow, at: (s: Spot) => [number, number], t: number) => {
  const start = a.at ?? 0;
  if (t < start) return;
  const p = Math.min(1, (t - start) / (a.dur ?? 0.8));
  const [x0, y0] = at(a.from);
  const [x1, y1] = at(a.to);
  // a curved arrow, bowed upwards like a hand-drawn route
  const mx = (x0 + x1) / 2;
  const my = (y0 + y1) / 2 - Math.hypot(x1 - x0, y1 - y0) * 0.25;
  const pt = (k: number): [number, number] => [
    (1 - k) ** 2 * x0 + 2 * (1 - k) * k * mx + k ** 2 * x1,
    (1 - k) ** 2 * y0 + 2 * (1 - k) * k * my + k ** 2 * y1,
  ];
  const color = a.color ?? PAINT.yellow;
  for (const [stroke, width] of [[PAINT.black, 20], [color, 10]] as [string, number][]) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const [x, y] = pt((i / 40) * p);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  if (p > 0.05) {
    const [hx, hy] = pt(p);
    const [bx, by] = pt(Math.max(0, p - 0.05));
    const ang = Math.atan2(hy - by, hx - bx);
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(-24, -22);
    ctx.lineTo(-24, 22);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = PAINT.black;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();
  }
};

const drawBorder = (ctx: CanvasRenderingContext2D, b: Border, at: (s: Spot) => [number, number], t: number) => {
  const start = b.at ?? 0;
  if (t < start || b.points.length < 2) return;
  const p = Math.min(1, (t - start) / (b.dur ?? 1.2));
  const pts = [...b.points, b.points[0]].map(at);
  const lens = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
  const total = lens.reduce((a, c) => a + c, 0);
  const color = b.color ?? PAINT.yellow;
  if (p >= 1) {
    // once drawn, the shape fills with a light tint
    const fade = Math.min(1, (t - start - (b.dur ?? 1.2)) / 0.4);
    ctx.save();
    ctx.globalAlpha = 0.22 * fade;
    ctx.fillStyle = color;
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.fill();
    ctx.restore();
  }
  for (const [stroke, width] of [[PAINT.black, 16], [color, 8]] as [string, number][]) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    let left = total * p;
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length && left > 0; i++) {
      const k = Math.min(1, left / (lens[i - 1] || 1));
      ctx.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k);
      left -= lens[i - 1];
    }
    ctx.stroke();
  }
  if (b.label && p >= 1) {
    const cx = pts.slice(0, -1).reduce((a, q) => a + q[0], 0) / (pts.length - 1);
    const cy = pts.slice(0, -1).reduce((a, q) => a + q[1], 0) / (pts.length - 1);
    drawText(ctx, {text: b.label, x: cx, y: cy, size: 56, box: true});
  }
};
