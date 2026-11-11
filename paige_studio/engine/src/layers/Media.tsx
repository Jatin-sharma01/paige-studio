import {Img, OffthreadVideo, Sequence, useVideoConfig} from 'remotion';
import {tone} from '../library';
import {asset, gradeFilter, lerpMove, placeImage, type Rect} from '../paint/media';
import type {Cutout, DocumentLayer, ImageLayer, Layer, Move, Theme} from '../schema';
import {activeLayer, frameCss, type Frame} from './frame';
import {BoardMedia, PileMedia, photoFiles} from './Photos';
import {FlipMapMedia, flipmapFiles} from './Election';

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
export const terrainFiles = (layers: Layer[]) =>
  [...new Set(layers.flatMap((l) => l.layer === 'map' && l.terrain ? [asset(l.terrain.file)] : []))];

export const imageFiles = (layers: Layer[]) =>
  [...layers.filter((l): l is ImageLayer | DocumentLayer => l.layer === 'image' || l.layer === 'document').map((l) => asset(l.file)), ...layers.flatMap(photoFiles), ...layers.flatMap((l) => (l.layer === 'flipmap' ? flipmapFiles(l) : []))];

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

// How long a new layer takes to push the one before it out of the frame.
export const SWAP = 0.45;

// A layer on screen right now: where its picture sits and how far it is slid
// sideways (dx, in pixels) while it pushes in or is pushed out.
export type Shown = {layer: Layer; index: number; at: number; lt: number; ldur: number; rect: Rect | null; dx: number; alpha: number; wipe?: number};

// The layers on screen at time t. Normally just the active one; for the first
// SWAP seconds of a layer (unless it says enter: "cut") also the one before it,
// so the new layer slides in from the right as the old one leaves to the left.
// The swap is shortened for very short layers so one swap ends before the next.
export const showing = (layers: Layer[], t: number, dur: number, f: Frame, sizes: Record<string, [number, number]> | null): Shown[] => {
  const act = activeLayer(layers, t, dur);
  if (!act) return [];
  const shown = (layer: Layer, index: number, lt: number, ldur: number, dx: number, alpha = 1, wipe?: number): Shown => {
    const file = 'file' in layer ? asset(layer.file) : null;
    return {layer, index, at: layer.at ?? 0, lt, ldur, dx, alpha, wipe, rect: layerRect(layer, file ? sizes?.[file] : undefined, f, lt, ldur)};
  };
  const prev = act.index > 0 ? layers[act.index - 1] : null;
  const pdur = prev ? Math.max(0.01, (act.layer.at ?? 0) - (prev.at ?? 0)) : 0;
  const swap = Math.min(SWAP, pdur / 2, act.ldur / 2);
  // owner, 24 Oct: the default is a dissolve (the new layer fades in over the old one); "slide" pushes it sideways
  const mode = act.layer.enter ?? 'fade';
  const e = prev && mode !== 'cut' ? smooth(clamp01(act.lt / swap)) : 1;
  const out: Shown[] = [];
  if (mode === 'wipe') {
    // then/now: the new picture is revealed left to right behind a white bar, over a slower 1.1 s sweep
    const ew = prev ? smooth(clamp01(act.lt / Math.min(1.1, act.ldur / 2))) : 1;
    if (prev && ew < 1) out.push(shown(prev, act.index - 1, t - (prev.at ?? 0), pdur, 0));
    out.push(shown(act.layer, act.index, act.lt, act.ldur, 0, 1, ew < 1 ? ew : undefined));
    return out;
  }
  if (mode === 'fade') {
    // a cross-dissolve: the old layer fades out as the new one fades in (pictures sit under the drawing canvas,
    // so an opaque old chart or card would otherwise cover the new picture until the swap ends)
    if (prev && e < 1) out.push(shown(prev, act.index - 1, t - (prev.at ?? 0), pdur, 0, 1 - e));
    out.push(shown(act.layer, act.index, act.lt, act.ldur, 0, e));
    return out;
  }
  if (prev && e < 1) out.push(shown(prev, act.index - 1, t - (prev.at ?? 0), pdur, -e * f.w));
  out.push(shown(act.layer, act.index, act.lt, act.ldur, (1 - e) * f.w));
  return out;
};

// The picture part of a layer (image, document page, video), drawn as HTML
// under the MS Paint canvas. Maps, charts and cards are drawn on the canvas.
// The frame clips; the inside (with its background) slides by dx, so two of
// these stacked show a push from one layer to the next.
export const LayerMedia: React.FC<{
  shown: Shown;
  frame: Frame;
  theme: Theme;
  background?: string;
  // fast lane: 'plate' leaves out the moving picture (keeps its blurred fill), 'fg' leaves out the fill and keeps the picture
  lane?: 'plate' | 'fg';
}> = ({shown, frame, theme, background, lane}) => {
  const {fps} = useVideoConfig();
  const {layer, rect, lt, dx} = shown;
  const filter = gradeFilter(('grade' in layer && layer.grade) || theme.media.grade);
  const inside: React.CSSProperties = {position: 'absolute', inset: 0, background, transform: dx ? `translateX(${dx}px)` : undefined, opacity: shown.alpha < 1 ? shown.alpha : undefined};
  let media: React.ReactNode = null;
  if (layer.layer === 'video') {
    // its own Sequence, so the clip starts at `from` when the layer appears, not when the scene does
    media = (
      <Sequence from={Math.round(shown.at * fps)}>
        <OffthreadVideo
          src={asset(layer.file)}
          trimBefore={Math.round((layer.from ?? 0) * fps)}
          volume={layer.volume ?? 0}
          playbackRate={layer.rate ?? 1}
          style={{width: '100%', height: '100%', objectFit: layer.fit ?? 'cover', filter}}
        />
      </Sequence>
    );
  } else if ((layer.layer === 'image' || layer.layer === 'document') && rect) {
    const page = layer.layer === 'document';
    // A picture shown whole (fit: contain) sits on a soft, darker blur of itself filling the box, instead of flat
    // bars of the box colour beside it (owner, 24 Oct: the plain bars in host scenes looked unfinished).
    const fill = !page && layer.fit === 'contain' && lane !== 'fg';
    media = (
      <>
        {fill ? (
          <Img
            src={asset(layer.file)}
            style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.15)', filter: `${filter ?? ''} blur(22px) brightness(0.7)`.trim()}}
          />
        ) : null}
        {lane === 'plate' ? null : (
        <Img
          src={asset(layer.file)}
          style={{
            // A fixed layout size moved and scaled by a transform: left/top/width/height are rounded to whole
            // pixels each frame (separately), which made a slow zoom step and wobble; a transform is sub-pixel.
            position: 'absolute',
            left: 0,
            top: 0,
            width: 1000,
            height: (1000 * rect.h) / rect.w,
            maxWidth: 'none',
            transformOrigin: '0 0',
            transform: `translate(${rect.x}px, ${rect.y}px) scale(${rect.w / 1000})`,
            willChange: 'transform',
            filter,
            boxShadow: page ? `${10 / (rect.w / 1000)}px ${12 / (rect.w / 1000)}px 0 rgba(0,0,0,0.45)` : undefined,
          }}
        />
        )}
        {page ? <Highlights layer={layer} rect={rect} lt={lt} /> : null}
      </>
    );
  } else if (layer.layer === 'pile') {
    media = <PileMedia layer={layer} w={frame.w} h={frame.h} lt={lt} />;
  } else if (layer.layer === 'board') {
    media = <BoardMedia layer={layer} w={frame.w} h={frame.h} lt={lt} />;
  } else if (layer.layer === 'flipmap') {
    media = <FlipMapMedia layer={layer} w={frame.w} h={frame.h} lt={lt} />;
  } else return null;
  const wipe = shown.wipe;
  return (
    <div style={frameCss(frame)}>
      <div style={wipe !== undefined ? {...inside, clipPath: `inset(0 ${Math.round((1 - wipe) * frame.w)}px 0 0)`} : inside}>{media}</div>
      {wipe !== undefined ? (
        <div style={{position: 'absolute', top: 0, bottom: 0, left: Math.round(wipe * frame.w) - 6, width: 12, background: '#ffffff', boxShadow: '0 0 0 4px #000000'}} />
      ) : null}
    </div>
  );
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
