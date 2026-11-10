// Election panels (Video 12, 6 Nov 2026), each the picture of a kind of sentence the old rows told with photos:
// flipmap: a US map; states pour into colour on their word, an optional clock in the corner runs through a night
// seats:   a hemicycle of seats; seats flip colour on the words; an optional line (a majority, two thirds)
// called:  "PROJECTED" banners sliding in, one per race, newsroom style but with no network logos
// post:    a social post card (no real logo) or a phone call card; the text types itself on the voice
// The flipmap map itself is React (an <Img> and CSS masks, under the canvas); everything else is canvas.
import {Img} from 'remotion';
import {PAINT} from '../paint/palette';
import {FONT, drawText, popIn} from '../paint/scenery';
import {asset} from '../paint/media';
import type {CalledLayer, FlipMapLayer, PostLayer, SeatsLayer, Theme} from '../schema';
import {NONE, RED, bg, clamp01, easeOut, fitSize, heading, source, stroke, when} from './explain';

export const BLUE = '#2a5bd7';
const MAP_ASPECT = 1200 / 742;
const PAPER = '#f3eee2';

// where the map sits in the frame
export const mapRect = (w: number, h: number, title?: string) => {
  const top = title ? 150 : 50;
  const bottom = h - 60;
  const maxW = w - 160;
  let mh = bottom - top;
  let mw = mh * MAP_ASPECT;
  if (mw > maxW) {
    mw = maxW;
    mh = mw / MAP_ASPECT;
  }
  return {x: (w - mw) / 2, y: top + (bottom - top - mh) / 2, w: mw, h: mh};
};

// ---------------------------------------------------------------- flipmap (React part)
export const FlipMapMedia: React.FC<{layer: FlipMapLayer; w: number; h: number; lt: number}> = ({layer, w, h, lt}) => {
  const r = mapRect(w, h, layer.title);
  return (
    <div style={{position: 'absolute', inset: 0, background: PAPER}}>
      <div style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h}}>
        <Img src={asset(layer.base)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
        {layer.states.map((s, i) => {
          const since = lt - when(layer.times, i, 1.2);
          if (since < 0) return null;
          // the colour pours out from the seed point, then the state gives one small pulse
          const p = easeOut(clamp01(since / 0.5));
          const radius = Math.round(p * 150);
          const pulse = since > 0.5 && since < 1.0 ? 0.25 * Math.sin(((since - 0.5) / 0.5) * Math.PI) : 0;
          const mask = `url(${asset(s.mask)})`;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                inset: 0,
                background: s.color ?? BLUE,
                WebkitMaskImage: mask,
                maskImage: mask,
                WebkitMaskSize: '100% 100%',
                maskSize: '100% 100%',
                clipPath: `circle(${radius}% at ${s.seed[0] * 100}% ${s.seed[1] * 100}%)`,
                filter: pulse ? `brightness(${1 + pulse})` : undefined,
              }}
            />
          );
        })}
      </div>
    </div>
  );
};

export const flipmapFiles = (l: FlipMapLayer) => [asset(l.base), ...l.states.map((s) => asset(s.mask))];

// ---------------------------------------------------------------- flipmap (canvas part: title, labels, clock)
export const paintFlipMap = (ctx: CanvasRenderingContext2D, l: FlipMapLayer, w: number, h: number, lt: number, theme: Theme) => {
  if (l.title) heading(ctx, l.title, w, theme);
  const r = mapRect(w, h, l.title);
  l.states.forEach((s, i) => {
    if (!s.label) return;
    const since = lt - when(l.times, i, 1.2) - 0.2;
    if (since < 0) return;
    const x = r.x + s.seed[0] * r.w;
    const y = r.y + s.seed[1] * r.h;
    const size = fitSize(ctx, s.label, 46, 520);
    popIn(ctx, x, y, since, () => drawText(ctx, {text: s.label!, x, y: y + 14, size, box: true}, theme.card));
  });
  if (l.clock?.length) {
    let cur = -1;
    l.clock.forEach((_, i) => {
      if (lt >= when(l.times, i, 1.2)) cur = i;
    });
    if (cur >= 0) {
      const text = l.clock[cur];
      ctx.save();
      ctx.font = `64px ${FONT}`;
      const tw = ctx.measureText(text).width;
      const bx = w - tw - 110;
      ctx.fillStyle = '#111827';
      ctx.fillRect(bx, 28, tw + 80, 96);
      ctx.restore();
      ctx.beginPath();
      ctx.arc(bx + 36, 76, 22, 0, Math.PI * 2);
      stroke(ctx, 5, PAINT.white);
      const turn = (lt * 2) % (Math.PI * 2);
      ctx.beginPath();
      ctx.moveTo(bx + 36, 76);
      ctx.lineTo(bx + 36 + Math.cos(turn - Math.PI / 2) * 15, 76 + Math.sin(turn - Math.PI / 2) * 15);
      stroke(ctx, 4, PAINT.white);
      popIn(ctx, bx + 40 + tw / 2, 76, lt - when(l.times, cur, 1.2), () => drawText(ctx, {text, x: bx + 70 + tw / 2, y: 98, size: 64, color: PAINT.white}, NONE));
    }
  }
  source(ctx, l.source, w, h);
};

// ---------------------------------------------------------------- seats
// seat positions of a hemicycle, ordered left to right by angle (the order a parliament chart is coloured in)
const seatCache = new Map<string, {x: number; y: number; r: number; a: number}[]>();
const seatsOf = (total: number, cx: number, cy: number, R: number) => {
  const key = `${total}|${cx}|${cy}|${R}`;
  const hit = seatCache.get(key);
  if (hit) return hit;
  const rows = total <= 120 ? 5 : total <= 300 ? 9 : 12;
  const inner = R * 0.42;
  const radii = Array.from({length: rows}, (_, i) => inner + ((R - inner) * i) / (rows - 1));
  const sum = radii.reduce((a, b) => a + b, 0);
  const counts = radii.map((rr) => Math.round((total * rr) / sum));
  counts[rows - 1] += total - counts.reduce((a, b) => a + b, 0);
  const seatR = Math.min(((R - inner) / (rows - 1)) * 0.42, ((Math.PI * R) / counts[rows - 1]) * 0.42);
  const out: {x: number; y: number; r: number; a: number}[] = [];
  radii.forEach((rr, i) => {
    const n = counts[i];
    for (let k = 0; k < n; k++) {
      const a = Math.PI - (Math.PI * (k + 0.5)) / n;
      out.push({x: cx + Math.cos(a) * rr, y: cy - Math.sin(a) * rr, r: seatR, a});
    }
  });
  out.sort((p, q) => q.a - p.a);
  seatCache.set(key, out);
  return out;
};

export const paintSeats = (ctx: CanvasRenderingContext2D, l: SeatsLayer, w: number, h: number, lt: number, theme: Theme) => {
  bg(ctx, w, h, theme);
  const top = heading(ctx, l.title, w, theme);
  const cx = w / 2;
  const cy = h - 170;
  const R = Math.min(w * 0.4, cy - top - 30);
  const seats = seatsOf(l.total, cx, cy, R);
  // colours now: start counts, then each flip (count seats moving to a side), one seat after another
  let blue = l.start.blue;
  let red = l.start.red;
  const flipping: {index: number; since: number; to: string}[] = [];
  (l.flips ?? []).forEach((f, i) => {
    const t0 = when(l.times, i, 1.4);
    for (let k = 0; k < f.count; k++) {
      const since = lt - t0 - k * Math.min(0.18, 1.2 / Math.max(1, f.count));
      if (since < 0) break;
      if (f.to === 'blue') {
        flipping.push({index: blue, since, to: BLUE});
        blue += 1;
        red -= 1;
      } else {
        red += 1;
        blue -= 1;
        flipping.push({index: blue, since, to: RED});
      }
    }
  });
  const recent = new Map(flipping.map((f) => [f.index, f]));
  seats.forEach((s, i) => {
    const color = i < blue ? BLUE : i >= l.total - red ? RED : '#b9b4a8';
    const f = recent.get(i);
    const k = f && f.since < 0.3 ? 1 + 0.6 * Math.sin((f.since / 0.3) * Math.PI) : 1;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r * k, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    stroke(ctx, 2.5);
  });
  // a line at a seat count: a majority, or two thirds
  if (l.line) {
    const idx = Math.min(l.total - 1, Math.max(0, l.line.at - 1));
    const a = seats[idx].a;
    ctx.save();
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * R * 0.3, cy - Math.sin(a) * R * 0.3);
    ctx.lineTo(cx + Math.cos(a) * (R + 50), cy - Math.sin(a) * (R + 50));
    stroke(ctx, 6, PAINT.black);
    ctx.restore();
    drawText(ctx, {text: l.line.label, x: cx + Math.cos(a) * (R + 70), y: cy - Math.sin(a) * (R + 70), size: 40, box: true}, theme.card);
  }
  const left = `${l.leftLabel ?? 'Democrats'}  ${blue}`;
  const right = `${l.rightLabel ?? 'Republicans'}  ${red}`;
  drawText(ctx, {text: left, x: cx - R * 0.62, y: cy + 90, size: fitSize(ctx, left, 60, R * 0.9), color: BLUE}, NONE);
  drawText(ctx, {text: right, x: cx + R * 0.62, y: cy + 90, size: fitSize(ctx, right, 60, R * 0.9), color: RED}, NONE);
  source(ctx, l.source, w, h);
};

// ---------------------------------------------------------------- called
export const paintCalled = (ctx: CanvasRenderingContext2D, l: CalledLayer, w: number, h: number, lt: number, theme: Theme) => {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#0f1a33');
  g.addColorStop(1, '#1d2f5c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // a slow sweep of light, so the studio feels live
  const sx = ((lt * 220) % (w + 600)) - 300;
  const sweep = ctx.createLinearGradient(sx - 200, 0, sx + 200, 0);
  sweep.addColorStop(0, 'rgba(255,255,255,0)');
  sweep.addColorStop(0.5, 'rgba(255,255,255,0.06)');
  sweep.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sweep;
  ctx.fillRect(0, 0, w, h);
  if (l.title) drawText(ctx, {text: l.title, x: w / 2, y: 110, size: fitSize(ctx, l.title, 64, w - 160), color: PAINT.white}, NONE);
  const n = l.calls.length;
  const bh = 170;
  const gap = 34;
  const y0 = h / 2 - (n * bh + (n - 1) * gap) / 2 + 30;
  l.calls.forEach((c, i) => {
    const since = lt - when(l.times, i, 1.5);
    if (since < 0) return;
    const k = easeOut(clamp01(since / 0.45));
    const y = y0 + i * (bh + gap);
    const x = -w + k * (w + 120);
    const bw = w - 240;
    // the banner
    ctx.fillStyle = PAINT.white;
    ctx.fillRect(x, y, bw, bh);
    ctx.fillStyle = c.color ?? BLUE;
    ctx.fillRect(x, y, 360, bh);
    ctx.strokeStyle = PAINT.black;
    ctx.lineWidth = 5;
    ctx.strokeRect(x, y, bw, bh);
    drawText(ctx, {text: 'PROJECTED', x: x + 180, y: y + bh / 2 + 22, size: 56, color: PAINT.white}, NONE);
    const race = c.race.toUpperCase();
    drawText(ctx, {text: race, x: x + 400, y: y + 74, size: fitSize(ctx, race, 70, bw - 440), align: 'left'}, NONE);
    drawText(ctx, {text: c.winner, x: x + 400, y: y + 140, size: fitSize(ctx, c.winner, 52, bw - 440), align: 'left', color: c.color ?? BLUE}, NONE);
  });
  if (l.clock?.length) {
    let cur = -1;
    l.clock.forEach((_, i) => {
      if (lt >= when(l.times, i, 1.5)) cur = i;
    });
    if (cur >= 0) drawText(ctx, {text: l.clock[cur], x: w - 60, y: 110, size: 60, align: 'right', color: PAINT.gold}, NONE);
  }
  if (l.source) drawText(ctx, {text: `Source: ${l.source}`, x: w - 26, y: h - 14, size: 28, align: 'right', color: '#9aa7c7'}, NONE);
};

// ---------------------------------------------------------------- post
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((x) => x[0].toUpperCase())
    .join('');

export const paintPost = (ctx: CanvasRenderingContext2D, l: PostLayer, w: number, h: number, lt: number, theme: Theme) => {
  bg(ctx, w, h, theme);
  const t0 = when(l.times, 0, 0.3);
  const since = lt - t0;
  const k = easeOut(clamp01((lt - 0.1) / 0.35));
  const cw = Math.min(1300, w - 200);
  ctx.font = `60px ${FONT}`;
  // the text, wrapped, typed on at about 24 characters a second (or ending on its last time)
  const words = l.text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > cw - 120 && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  const ch = 260 + lines.length * 70 + 70;
  const cx = (w - cw) / 2;
  const cy = (h - ch) / 2;
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.scale(0.85 + 0.15 * k, 0.85 + 0.15 * k);
  ctx.translate(-w / 2, -h / 2);
  ctx.globalAlpha = k;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(cx + 16, cy + 18, cw, ch);
  ctx.fillStyle = PAINT.white;
  ctx.fillRect(cx, cy, cw, ch);
  ctx.strokeStyle = PAINT.black;
  ctx.lineWidth = 6;
  ctx.strokeRect(cx, cy, cw, ch);
  // who: an initials avatar (never a real logo or photo here), the name, the handle
  const ax = cx + 100;
  const ay = cy + 110;
  ctx.beginPath();
  ctx.arc(ax, ay, 58, 0, Math.PI * 2);
  ctx.fillStyle = l.kind === 'call' ? '#2e9d58' : '#3b4b6b';
  ctx.fill();
  stroke(ctx, 5);
  drawText(ctx, {text: initials(l.name), x: ax, y: ay + 20, size: 56, color: PAINT.white}, NONE);
  drawText(ctx, {text: l.name, x: cx + 190, y: cy + 100, size: 58, align: 'left'}, NONE);
  if (l.handle) drawText(ctx, {text: l.handle, x: cx + 190, y: cy + 152, size: 40, align: 'left', color: PAINT.gray}, NONE);
  const total = l.text.length;
  const end = l.times && l.times.length > 1 ? l.times[l.times.length - 1] : t0 + total / 24;
  const shown = since < 0 ? 0 : Math.min(total, Math.floor((since / Math.max(0.5, end - t0)) * total) + 1);
  let left = shown;
  lines.forEach((ln, i) => {
    if (left <= 0) return;
    const part = ln.slice(0, left);
    left -= ln.length + 1;
    drawText(ctx, {text: part, x: cx + 60, y: cy + 250 + i * 70, size: 60, align: 'left'}, NONE);
  });
  if (l.note) drawText(ctx, {text: l.note, x: cx + cw - 40, y: cy + ch - 30, size: 34, align: 'right', color: PAINT.gray}, NONE);
  ctx.restore();
  source(ctx, l.source, w, h);
};
