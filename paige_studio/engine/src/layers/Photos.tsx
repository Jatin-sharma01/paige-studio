// Photo panels: real pictures handled like real pictures. The photos are HTML under the MS Paint canvas (as in Media.tsx);
// titles, notes, pins and string are drawn on the canvas above them. Pictures are always shown whole, never cropped.
// pile: photos tossed onto a desk one per beat, so a long passage over one subject keeps moving
// board: a cork evidence board, photos and notes pinned up, red string drawn between them on the words that link them
import {Img} from 'remotion';
import {asset, knownSize} from '../paint/media';
import {PAINT} from '../paint/palette';
import {FONT, drawCredit, drawText, popIn} from '../paint/scenery';
import type {AssetInfo, BoardLayer, Layer, PileLayer, Theme} from '../schema';
import {NONE, clamp01, easeOut, fitSize, stroke, when, wrap} from './explain';

export const photoFiles = (l: Layer): string[] => {
  if (l.layer === 'pile') return l.photos.map((p) => asset(p.file));
  if (l.layer === 'board') return l.items.flatMap((it) => (it.file ? [asset(it.file)] : []));
  return [];
};

const creditsOf = (files: string[], assets?: Record<string, AssetInfo>) => [...new Set(files.flatMap((f) => (assets?.[f]?.credit ? [assets[f].credit!] : [])))];
// A CC BY picture's credit stays on screen while it is (rules A03), so with several photos up the credits stack in lines.
const drawCredits = (ctx: CanvasRenderingContext2D, credits: string[], w: number, h: number) => {
  ctx.font = `30px ${FONT}`;
  const lines: string[] = [];
  for (const c of credits) {
    const joined = lines.length ? `${lines[lines.length - 1]} · ${c}` : c;
    if (lines.length && ctx.measureText(joined).width <= w - 60) lines[lines.length - 1] = joined;
    else lines.push(c);
  }
  lines.forEach((line, i) => drawCredit(ctx, line, w - 12, h - 10 - (lines.length - 1 - i) * 38));
};

// A picture's outer size when it fits a box whole, with its white border.
const fitBox = (file: string, maxW: number, maxH: number, border: number) => {
  const [iw, ih] = knownSize(asset(file)) ?? [4, 3];
  const s = Math.min((maxW - border * 2) / iw, (maxH - border * 2) / ih);
  return {w: Math.round(iw * s) + border * 2, h: Math.round(ih * s) + border * 2};
};

// ---------------------------------------------------------------- pile
const SPOTS: [number, number, number][] = [[0, 0, -3], [0.17, 0.05, 5], [-0.16, 0.06, -6], [0.1, -0.07, 3], [-0.09, -0.05, 7], [0.18, -0.02, -5], [-0.18, -0.03, 4], [0.02, 0.07, -2]];
const WOOD = 'repeating-linear-gradient(92deg, #7b5433 0 26px, #84593a 26px 70px, #744e2f 70px 118px, #8a5f3d 118px 190px)';

export const PileMedia: React.FC<{layer: PileLayer; w: number; h: number; lt: number}> = ({layer, w, h, lt}) => {
  const dark = layer.desk === 'dark';
  return (
    <div style={{position: 'absolute', inset: 0, background: dark ? '#20242a' : WOOD}}>
      {layer.photos.map((p, i) => {
        const since = lt - when(layer.times, i, 1.4);
        if (since < 0) return null;
        const {w: pw, h: ph} = fitBox(p.file, w * 0.62, h * 0.74, Math.round(w * 0.012));
        const [ox, oy, rot] = SPOTS[i % SPOTS.length];
        const k = easeOut(clamp01(since / 0.34));
        // thrown in from the side it will land nearest, spinning a little, and hits with a small squash
        const from = i % 2 ? 1 : -1;
        const x = w / 2 + ox * w - pw / 2 + from * (1 - k) * w * 0.95;
        const y = h / 2 + oy * h - ph / 2 + (1 - k) * h * 0.25;
        const land = since > 0.34 && since < 0.46 ? 1 + 0.02 * Math.sin(((since - 0.34) / 0.12) * Math.PI) : 1;
        const lift = (1 - k) * 0.14;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: pw,
              height: ph,
              background: '#ffffff',
              padding: Math.round(w * 0.012),
              boxSizing: 'border-box',
              transform: `translate(${x}px, ${y}px) rotate(${rot + from * (1 - k) * 24}deg) scale(${(1 + lift) * land})`,
              boxShadow: `${8 + lift * 90}px ${10 + lift * 110}px ${14 + lift * 80}px rgba(0,0,0,0.5)`,
            }}
          >
            <Img src={asset(p.file)} style={{width: '100%', height: '100%', display: 'block'}} />
          </div>
        );
      })}
    </div>
  );
};

export const paintPile = (ctx: CanvasRenderingContext2D, l: PileLayer, w: number, h: number, lt: number, theme: Theme, assets?: Record<string, AssetInfo>) => {
  if (l.title) drawText(ctx, {text: l.title, x: w / 2, y: 80, size: fitSize(ctx, l.title, 60, w - 120), box: true}, theme.card);
  let cur = -1;
  l.photos.forEach((_, i) => {
    if (lt >= when(l.times, i, 1.4)) cur = i;
  });
  if (cur < 0) return;
  const label = l.photos[cur].label;
  if (label) popIn(ctx, w / 2, h - 100, lt - when(l.times, cur, 1.4) - 0.3, () => lt - when(l.times, cur, 1.4) >= 0.3 && drawText(ctx, {text: label, x: w / 2, y: h - 92, size: fitSize(ctx, label, 60, w - 120), box: true}, theme.card));
  drawCredits(ctx, creditsOf(l.photos.slice(0, cur + 1).map((p) => p.file), assets), w, h);
};

// ---------------------------------------------------------------- board
// where n pinned things go, as fractions of the frame: spread round the board, staggered so string crosses it
const BOARD_SPOTS: Record<number, [number, number][]> = {
  2: [[0.27, 0.54], [0.73, 0.54]],
  3: [[0.5, 0.33], [0.22, 0.68], [0.78, 0.68]],
  4: [[0.22, 0.34], [0.77, 0.32], [0.3, 0.74], [0.72, 0.74]],
  5: [[0.5, 0.3], [0.17, 0.36], [0.83, 0.36], [0.31, 0.76], [0.69, 0.76]],
  6: [[0.18, 0.33], [0.5, 0.28], [0.82, 0.33], [0.18, 0.75], [0.5, 0.77], [0.82, 0.75]],
};
const spot = (n: number, i: number): [number, number] => {
  const table = BOARD_SPOTS[Math.max(2, Math.min(6, n))];
  return table[i % table.length];
};
const tiltOf = (i: number) => [-3, 2.5, -1.5, 3, -2.5, 1.5][i % 6];
const cellOf = (n: number, w: number, h: number) => ({cw: w * (n > 4 ? 0.25 : 0.31), ch: h * (n > 4 ? 0.34 : 0.42)});
const landed = (l: BoardLayer, i: number) => when(l.times, i, 1.1);

// the top of a pinned thing, where its pin and its string go
const pinAt = (l: BoardLayer, i: number, w: number, h: number): [number, number] => {
  const n = l.items.length;
  const [fx, fy] = spot(n, i);
  const {cw, ch} = cellOf(n, w, h);
  const it = l.items[i];
  const ih = it.file ? fitBox(it.file, cw, ch, 12).h : ch * 0.62;
  return [fx * w, fy * h - ih / 2 + 8];
};

export const BoardMedia: React.FC<{layer: BoardLayer; w: number; h: number; lt: number}> = ({layer, w, h, lt}) => (
  <div style={{position: 'absolute', inset: 0, background: '#b98a5a', backgroundImage: 'radial-gradient(rgba(70,40,15,0.32) 1.5px, transparent 2px), radial-gradient(rgba(255,235,200,0.2) 1.5px, transparent 2px)', backgroundSize: '13px 13px, 19px 19px'}}>
    {layer.items.map((it, i) => {
      const since = lt - landed(layer, i);
      if (!it.file || since < 0) return null;
      const [fx, fy] = spot(layer.items.length, i);
      const {cw, ch} = cellOf(layer.items.length, w, h);
      const {w: pw, h: ph} = fitBox(it.file, cw, ch, 12);
      const k = since < 0.22 ? 1.5 - 0.5 * easeOut(since / 0.22) : 1;
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: Math.round(fx * w - pw / 2),
            top: Math.round(fy * h - ph / 2),
            width: pw,
            height: ph,
            padding: 12,
            boxSizing: 'border-box',
            background: '#ffffff',
            opacity: clamp01(since / 0.1),
            transform: `rotate(${tiltOf(i)}deg) scale(${k})`,
            boxShadow: '6px 8px 10px rgba(0,0,0,0.45)',
          }}
        >
          <Img src={asset(it.file)} style={{width: '100%', height: '100%', display: 'block'}} />
        </div>
      );
    })}
  </div>
);

export const paintBoard = (ctx: CanvasRenderingContext2D, l: BoardLayer, w: number, h: number, lt: number, theme: Theme, assets?: Record<string, AssetInfo>) => {
  const n = l.items.length;
  const {cw, ch} = cellOf(n, w, h);
  // paper notes first, then the string over them, then the pins on top
  l.items.forEach((it, i) => {
    const since = lt - landed(l, i);
    if (since < 0) return;
    const [fx, fy] = spot(n, i);
    const x = fx * w;
    const y = fy * h;
    if (!it.file) {
      const nh = ch * 0.62;
      const k = since < 0.2 ? 1.4 - 0.4 * easeOut(since / 0.2) : 1;
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      ctx.rotate((tiltOf(i) * Math.PI) / 180);
      ctx.scale(k, k);
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(-cw / 2 + 7, -nh / 2 + 9, cw, nh);
      ctx.beginPath();
      ctx.rect(-cw / 2, -nh / 2, cw, nh);
      ctx.fillStyle = PAINT.cream;
      ctx.fill();
      stroke(ctx, 4);
      const text = it.text ?? '';
      let size = 54;
      let lines = wrap(ctx, text, size, cw - 34);
      while ((lines.length > 3 || Math.max(...lines.map((s) => ctx.measureText(s).width)) > cw - 34) && size > 26) lines = wrap(ctx, text, (size -= 2), cw - 34);
      const top = (it.sub ? -size * 0.5 : size * 0.3) - ((lines.length - 1) * size * 1.1) / 2;
      drawText(ctx, {text: lines.join('\n'), x: 0, y: top, size}, NONE);
      if (it.sub) drawText(ctx, {text: it.sub, x: 0, y: nh / 2 - 22, size: fitSize(ctx, it.sub, 34, cw - 30, 22), color: PAINT.gray}, NONE);
      ctx.restore();
    } else if (it.text) {
      const y2 = y + fitBox(it.file, cw, ch, 12).h / 2 + 8;
      popIn(ctx, x, y2, since - 0.2, () => since >= 0.2 && drawText(ctx, {text: it.text!, x, y: y2, size: fitSize(ctx, it.text!, 42, cw + 40, 26), box: true}, theme.card));
    }
  });
  l.links.forEach((k, i) => {
    const since = lt - (l.linkTimes?.[i] ?? Math.max(landed(l, k.from), landed(l, k.to)) + 0.4);
    if (since < 0) return;
    const p = easeOut(clamp01(since / 0.45));
    const [ax, ay] = pinAt(l, k.from, w, h);
    const [bx, by] = pinAt(l, k.to, w, h);
    const sag = Math.hypot(bx - ax, by - ay) * 0.07;
    const pt = (u: number): [number, number] => [ax + (bx - ax) * u, ay + (by - ay) * u + Math.sin(u * Math.PI) * sag];
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    for (let u = 0.02; u <= p; u += 0.02) ctx.lineTo(...pt(u));
    ctx.lineTo(...pt(p));
    stroke(ctx, 6, '#c8141c');
    if (k.label && p >= 1) {
      const [mx, my] = pt(0.5);
      popIn(ctx, mx, my, since - 0.45, () => drawText(ctx, {text: k.label!, x: mx, y: my + 16, size: fitSize(ctx, k.label!, 40, w * 0.26, 24), box: true}, theme.card));
    }
  });
  l.items.forEach((_, i) => {
    if (lt < landed(l, i)) return;
    const [x, y] = pinAt(l, i, w, h);
    ctx.beginPath();
    ctx.arc(x, y, 13, 0, Math.PI * 2);
    ctx.fillStyle = '#d01818';
    ctx.fill();
    stroke(ctx, 4);
  });
  if (l.title) drawText(ctx, {text: l.title, x: w / 2, y: 74, size: fitSize(ctx, l.title, 58, w - 100), box: true}, theme.card);
  drawCredits(ctx, creditsOf(l.items.flatMap((it, i) => (it.file && lt >= landed(l, i) ? [it.file] : [])), assets), w, h);
};
