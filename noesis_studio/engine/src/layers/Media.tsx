import {Img, OffthreadVideo, useVideoConfig} from 'remotion';
import {tone} from '../library';
import {asset, gradeFilter, lerpMove, placeImage, type Rect} from '../paint/media';
import type {Cutout, DocumentLayer, ImageLayer, Layer, Move, Theme} from '../schema';
import {frameCss, type Frame} from './frame';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - (-2 * v + 2) ** 3 / 2);

export const MOVES: Record<string, {from: Move; to: Move}> = {
  in: {from: [0.5, 0.5, 1], to: [0.5, 0.5, 1.14]},
  out: {from: [0.5, 0.5, 1.14], to: [0.5, 0.5, 1]},
  left: {from: [0.58, 0.5, 1.15], to: [0.42, 0.5, 1.15]},
  right: {from: [0.42, 0.5, 1.15], to: [0.58, 0.5, 1.15]},
  up: {from: [0.5, 0.58, 1.15], to: [0.5, 0.42, 1.15]},
  down: {from: [0.5, 0.42, 1.15], to: [0.5, 0.58, 1.15]},
  none: {from: [0.5, 0.5, 1], to: [0.5, 0.5, 1]},
};

// Every image a scene shows, so their sizes can be measured up front.
export const imageFiles = (layers: Layer[]) =>
  layers.filter((l): l is ImageLayer | DocumentLayer => l.layer === 'image' || l.layer === 'document').map((l) => asset(l.file));

const imageCam = (l: ImageLayer, lt: number, ldur: number): Move => {
  const m = typeof l.move === 'object' ? {from: l.move.from ?? [0.5, 0.5, 1], to: l.move.to ?? l.move.from ?? [0.5, 0.5, 1]} : MOVES[l.move ?? 'in'];
  return lerpMove(m.from, m.to, smooth(clamp01(lt / ldur)));
};

// A document starts whole on the page, then the camera moves in on `focus`.
const DOC_MARGIN = 0.9;
const docCam = (l: DocumentLayer, size: [number, number], f: Frame, lt: number): Move => {
  const whole: Move = [0.5, 0.5, DOC_MARGIN];
  if (!l.focus) return whole;
  const [bx, by, bw, bh] = l.focus.box;
  const fit = Math.min(f.w / size[0], f.h / size[1]);
  const z = Math.min((f.w * 0.82) / (bw * size[0] * fit), (f.h * 0.6) / (bh * size[1] * fit));
  const target: Move = [bx + bw / 2, by + bh / 2, Math.max(DOC_MARGIN, z)];
  const at = l.focus.at ?? 0.6;
  return lerpMove(whole, target, smooth(clamp01((lt - at) / (l.focus.dur ?? 1.2))));
};

// Where the image of an image or document layer sits in its frame right now.
export const layerRect = (l: Layer, size: [number, number] | undefined, f: Frame, lt: number, ldur: number): Rect | null => {
  if (!size) return null;
  if (l.layer === 'image') return placeImage(size, f, imageCam(l, lt, ldur), l.fit ?? 'cover');
  if (l.layer === 'document') return placeImage(size, f, docCam(l, size, f, lt), 'contain');
  return null;
};

// The picture part of a layer (image, document page, video), drawn as HTML
// under the MS Paint canvas. Maps, charts and cards are drawn on the canvas.
export const LayerMedia: React.FC<{
  layer: Layer;
  frame: Frame;
  rect: Rect | null;
  lt: number;
  theme: Theme;
  background?: string;
}> = ({layer, frame, rect, lt, theme, background}) => {
  const {fps} = useVideoConfig();
  const filter = gradeFilter(('grade' in layer && layer.grade) || theme.media.grade);
  const box = {...frameCss(frame), background};
  if (layer.layer === 'video') {
    return (
      <div style={box}>
        <OffthreadVideo
          src={asset(layer.file)}
          trimBefore={Math.round((layer.from ?? 0) * fps)}
          volume={layer.volume ?? 0}
          playbackRate={layer.rate ?? 1}
          style={{width: '100%', height: '100%', objectFit: layer.fit ?? 'cover', filter}}
        />
      </div>
    );
  }
  if ((layer.layer === 'image' || layer.layer === 'document') && rect) {
    const page = layer.layer === 'document';
    return (
      <div style={box}>
        <Img
          src={asset(layer.file)}
          style={{
            position: 'absolute',
            left: rect.x,
            top: rect.y,
            width: rect.w,
            height: rect.h,
            maxWidth: 'none',
            filter,
            boxShadow: page ? '10px 12px 0 rgba(0,0,0,0.45)' : undefined,
          }}
        />
        {page ? <Highlights layer={layer} rect={rect} lt={lt} /> : null}
      </div>
    );
  }
  return null;
};

// Highlighter strokes on a document, as see-through yellow over the page.
const Highlights: React.FC<{layer: DocumentLayer; rect: Rect; lt: number}> = ({layer, rect, lt}) => (
  <>
    {(layer.marks ?? [])
      .filter((m) => m.type === 'highlight' && lt >= (m.at ?? 0))
      .map((m, i) => {
        const p = smooth(clamp01((lt - (m.at ?? 0)) / (m.dur ?? 0.6)));
        const [x, y, w, h] = m.box;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: rect.x + x * rect.w,
              top: rect.y + y * rect.h,
              width: w * rect.w * p,
              height: h * rect.h,
              background: m.color ?? '#ffe100',
              mixBlendMode: 'multiply',
              opacity: 0.75,
            }}
          />
        );
      })}
  </>
);

// Hand-drawn marks on a document: circles, underlines, boxes and crosses,
// drawn on the MS Paint canvas so they match the rest of the drawing.
export const paintDocMarks = (ctx: CanvasRenderingContext2D, layer: DocumentLayer, rect: Rect, lt: number, theme: Theme) => {
  for (const m of layer.marks ?? []) {
    if (m.type === 'highlight' || lt < (m.at ?? 0)) continue;
    const p = smooth(clamp01((lt - (m.at ?? 0)) / (m.dur ?? 0.6)));
    const [bx, by, bw, bh] = m.box;
    const x = rect.x + bx * rect.w;
    const y = rect.y + by * rect.h;
    const w = bw * rect.w;
    const h = bh * rect.h;
    ctx.strokeStyle = tone(m.color, theme, theme.accent);
    ctx.lineWidth = 9;
    ctx.beginPath();
    if (m.type === 'circle') {
      // a loose ellipse that overshoots its start, like a pen circling a word
      const n = 48;
      for (let i = 0; i <= n * p; i++) {
        const a = -Math.PI * 0.6 + (i / n) * Math.PI * 2.15;
        const wob = 1 + 0.04 * Math.sin(i * 0.9);
        const px = x + w / 2 + Math.cos(a) * (w / 2 + 18) * wob;
        const py = y + h / 2 + Math.sin(a) * (h / 2 + 14) * wob;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
    } else if (m.type === 'underline') {
      ctx.moveTo(x, y + h + 6);
      ctx.lineTo(x + w * p, y + h + 6 - 4 * p);
    } else if (m.type === 'box') {
      const per = 2 * (w + h);
      let left = per * p;
      const pts: [number, number][] = [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];
      ctx.moveTo(x, y);
      for (let i = 1; i < pts.length && left > 0; i++) {
        const [ax, ay] = pts[i - 1];
        const [cx, cy] = pts[i];
        const seg = Math.hypot(cx - ax, cy - ay);
        const k = Math.min(1, left / seg);
        ctx.lineTo(ax + (cx - ax) * k, ay + (cy - ay) * k);
        left -= seg;
      }
    } else if (m.type === 'cross') {
      const k1 = clamp01(p * 2);
      const k2 = clamp01(p * 2 - 1);
      ctx.moveTo(x, y);
      ctx.lineTo(x + w * k1, y + h * k1);
      if (k2 > 0) {
        ctx.moveTo(x + w, y);
        ctx.lineTo(x + w - w * k2, y + h * k2);
      }
    }
    ctx.stroke();
  }
};

// Photo cutouts: transparent PNGs that pop, slide or drop in, then float a little.
export const Cutouts: React.FC<{items: Cutout[]; t: number; dur: number; depth: 'front' | 'back'}> = ({items, t, dur, depth}) => (
  <>
    {items
      .filter((c) => (c.depth ?? 'back') === depth && t >= (c.at ?? 0) && t < (c.until ?? dur))
      .map((c, i) => {
        const since = t - (c.at ?? 0);
        const left = (c.until ?? dur) - t;
        const enter = c.enter ?? 'pop';
        const exit = c.exit ?? 'fade';
        const pin = smooth(clamp01(since / 0.35));
        const pout = c.until !== undefined ? smooth(clamp01(left / 0.3)) : 1;
        let dx = 0;
        let dy = 0;
        let s = 1;
        let o = 1;
        if (enter === 'pop') s *= 0.6 + 0.4 * pin + Math.sin(Math.PI * pin) * 0.08;
        if (enter === 'slide-left') dx += (1 - pin) * -900;
        if (enter === 'slide-right') dx += (1 - pin) * 900;
        if (enter === 'slide-up') dy += (1 - pin) * 700;
        if (enter === 'drop') dy += (1 - pin) * -700;
        if (enter === 'fade') o *= pin;
        if (exit === 'pop') s *= pout;
        if (exit === 'slide-left') dx += (1 - pout) * -900;
        if (exit === 'slide-right') dx += (1 - pout) * 900;
        if (exit === 'slide-down') dy += (1 - pout) * 700;
        if (exit === 'fade') o *= pout;
        const motion = c.motion ?? 'float';
        if (motion === 'float') dy += Math.sin(t * 1.4 + i) * 6;
        const rot = (c.tilt ?? 0) + (motion === 'sway' ? Math.sin(t * 1.1 + i) * 2.5 : 0);
        const h = c.h ?? 400;
        return (
          <Img
            key={i}
            src={asset(c.file)}
            style={{
              position: 'absolute',
              left: c.x,
              top: c.y - h,
              height: h,
              opacity: o,
              transformOrigin: '50% 100%',
              transform: `translateX(-50%) translate(${dx}px, ${dy}px) scale(${c.flip ? -s : s}, ${s}) rotate(${rot}deg)`,
            }}
          />
        );
      })}
  </>
);
