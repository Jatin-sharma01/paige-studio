// Explainer panels: show how a thing works or how it changed, so the viewer sees it instead of remembering it.
// flow: who pays whom, coins travelling along arrows between boxes
// trend: a line that draws itself through the recorded points, with notes popping up as it reaches them
// flap: an airport split-flap board; each row's value flips through letters and lands
// myth: the popular claim, struck through, then what the record says
// build: houses building themselves, foundation to roof
// calendar: a tear-off calendar flipping from one year to another
// All text goes through drawText (whole pixels: no shimmer). Each part lands on its `times` entry (from the voice).
import {PAINT} from '../paint/palette';
import {FONT, drawText, fitHeading, popIn} from '../paint/scenery';
import type {BuildLayer, CalendarLayer, FlapLayer, FlowLayer, MythLayer, Theme, TrendLayer} from '../schema';
import {axisRange} from './axis';
import {drawIcon} from './visuals';

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const easeOut = (v: number) => 1 - (1 - v) ** 3;
export const easeInOut = (v: number) => (v < 0.5 ? 4 * v ** 3 : 1 - (-2 * v + 2) ** 3 / 2);
export const RED = '#d01818';
export const GREEN = '#2a9d3a';
export const NONE = {fill: 'transparent', line: 'transparent', text: PAINT.black};
export const when = (times: number[] | undefined, i: number, step = 1) => times?.[i] ?? 0.3 + step * i;

export const bg = (ctx: CanvasRenderingContext2D, w: number, h: number, theme: Theme) => {
  ctx.fillStyle = theme.card.fill;
  ctx.fillRect(0, 0, w, h);
};
export const heading = (ctx: CanvasRenderingContext2D, text: string | undefined, w: number, theme: Theme) => {
  if (!text) return 40;
  const f = fitHeading(ctx, text, w, 64);
  drawText(ctx, {text: f.text, x: w / 2, y: 96, size: f.size}, theme.card);
  return 130 + (f.lines - 1) * f.size * 1.1;
};
export const source = (ctx: CanvasRenderingContext2D, text: string | undefined, w: number, h: number) => {
  if (text) drawText(ctx, {text: `Source: ${text}`, x: w - 26, y: h - 14, size: 28, align: 'right', color: PAINT.gray}, NONE);
};
export const fitSize = (ctx: CanvasRenderingContext2D, text: string, size: number, maxW: number, min = 22) => {
  let s = size;
  for (; s > min; s -= 2) {
    ctx.font = `${s}px ${FONT}`;
    if (Math.max(...text.split('\n').map((l) => ctx.measureText(l).width)) <= maxW) break;
  }
  return s;
};
export const stroke = (ctx: CanvasRenderingContext2D, lw = 6, color: string = PAINT.black) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
};

// ---------------------------------------------------------------- flow
export const paintFlow = (ctx: CanvasRenderingContext2D, l: FlowLayer, w: number, h: number, lt: number, theme: Theme) => {
  bg(ctx, w, h, theme);
  const top = heading(ctx, l.title, w, theme);
  const n = l.nodes.length;
  const cy = top + (h - top) * 0.52;
  const slot = w / n;
  const bw = Math.min(260, slot * 0.78);
  const bh = 150;
  const xs = l.nodes.map((_, i) => slot * (i + 0.5));
  // a node shows from the first link that uses it (or at once if no link does)
  const first = l.nodes.map((_, i) => {
    const k = l.links.findIndex((k2) => k2.from === i || k2.to === i);
    return k < 0 ? 0 : when(l.times, k, 1.6);
  });
  l.links.forEach((k, i) => {
    const since = lt - when(l.times, i, 1.6);
    if (since < 0) return;
    const a = xs[k.from];
    const b = xs[k.to];
    const up = a < b ? -1 : 1; // forward arrows arc over the boxes, backward ones under
    const y0 = cy + up * (bh / 2 + 10);
    const lift = up * Math.min(Math.max(60, (up < 0 ? cy - bh / 2 - top - 40 : h - cy - bh / 2 - 90)), Math.abs(b - a) * 0.25 + 50);
    const p = easeOut(clamp01(since / 0.5));
    const pt = (u: number): [number, number] => {
      const x = a + (b - a) * u;
      return [x, y0 + lift * 4 * u * (1 - u)];
    };
    ctx.beginPath();
    for (let u = 0; u <= p + 1e-9; u += 0.02) {
      const [x, y] = pt(u);
      if (u === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    stroke(ctx, 7, k.color ?? PAINT.black);
    if (p >= 1) {
      const [ex, ey] = pt(1);
      const [px, py] = pt(0.96);
      const ang = Math.atan2(ey - py, ex - px);
      ctx.beginPath();
      ctx.moveTo(ex - Math.cos(ang - 0.5) * 30, ey - Math.sin(ang - 0.5) * 30);
      ctx.lineTo(ex, ey);
      ctx.lineTo(ex - Math.cos(ang + 0.5) * 30, ey - Math.sin(ang + 0.5) * 30);
      stroke(ctx, 7, k.color ?? PAINT.black);
      if (k.label) {
        const [mx, my] = pt(0.5);
        drawText(ctx, {text: k.label, x: mx, y: my + (up < 0 ? -16 : 46), size: fitSize(ctx, k.label, 40, Math.abs(b - a) + 80), color: PAINT.gray}, NONE);
      }
      // coins keep travelling along the arrow, one every 0.9 s
      for (let c = 0; c < 3; c++) {
        const u = ((since - 0.5) / 0.9 + c / 3) % 1;
        const [x, y] = pt(u);
        drawIcon(ctx, k.icon ?? 'coin', x, y, 46, PAINT.gold, 3);
      }
    }
  });
  l.nodes.forEach((nd, i) => {
    const since = lt - first[i];
    if (since < 0) return;
    popIn(ctx, xs[i], cy, since, () => {
      ctx.beginPath();
      ctx.rect(xs[i] - bw / 2, cy - bh / 2, bw, bh);
      ctx.fillStyle = i === n - 1 && l.accentLast ? theme.accent : PAINT.white;
      ctx.fill();
      stroke(ctx, 7);
      if (nd.icon) drawIcon(ctx, nd.icon, xs[i], cy - 22, 70, PAINT.sky);
      drawText(ctx, {text: nd.label, x: xs[i], y: cy + (nd.icon ? 50 : 16), size: fitSize(ctx, nd.label, 44, bw - 24)}, NONE);
    });
  });
  source(ctx, l.source, w, h);
};

// ---------------------------------------------------------------- trend
export const paintTrend = (ctx: CanvasRenderingContext2D, l: TrendLayer, w: number, h: number, lt: number, theme: Theme) => {
  bg(ctx, w, h, theme);
  const top = heading(ctx, l.title, w, theme) + 40;
  const left = 150;
  const right = w - 90;
  const bottom = h - (l.source ? 110 : 80);
  const vals = l.points.map((p) => p.value);
  const {lo, hi} = axisRange(vals, l.min, l.max);
  const n = l.points.length;
  const X = (i: number) => left + ((right - left) * i) / Math.max(1, n - 1);
  // always inside the plot: the line, its dots and its labels can never leave the axes
  const Y = (v: number) => Math.max(top, Math.min(bottom, bottom - ((v - lo) / (hi - lo || 1)) * (bottom - top)));
  ctx.beginPath();
  ctx.moveTo(left, top - 10);
  ctx.lineTo(left, bottom);
  ctx.lineTo(right + 20, bottom);
  stroke(ctx, 5);
  // a zero line when the data crosses or touches zero, so a fall below it reads as a fall
  if (lo < 0 && hi > 0) {
    ctx.save();
    ctx.setLineDash([14, 12]);
    ctx.beginPath();
    ctx.moveTo(left, Y(0));
    ctx.lineTo(right + 20, Y(0));
    stroke(ctx, 3, PAINT.silver);
    ctx.restore();
    drawText(ctx, {text: `0${l.unit ?? ''}`, x: left - 52, y: Y(0), size: 30, color: PAINT.silver}, NONE);
  }
  // how far along the line is: from `times` (one per point) or evenly over dur
  const t = l.times;
  let pos: number;
  if (t?.length === n) {
    let i = 0;
    while (i < n - 1 && lt >= t[i + 1]) i++;
    pos = lt < t[0] ? 0 : i >= n - 1 ? n - 1 : i + easeInOut(clamp01((lt - t[i]) / Math.max(0.3, Math.min(1.2, t[i + 1] - t[i]))));
  } else pos = (n - 1) * easeInOut(clamp01(lt / (l.dur ?? 2.5)));
  const at = (u: number): [number, number] => {
    const i = Math.min(n - 2, Math.floor(u));
    const k = u - i;
    return [X(i) + (X(i + 1) - X(i)) * k, Y(vals[i] + (vals[i + 1] - vals[i]) * k)];
  };
  ctx.beginPath();
  ctx.moveTo(X(0), Y(vals[0]));
  for (let u = 0; u <= pos; u += 0.02) ctx.lineTo(...at(Math.min(u, n - 1.0001)));
  ctx.lineTo(...at(Math.min(pos, n - 1.0001)));
  stroke(ctx, 10, theme.accent);
  const unit = l.unit ?? '';
  l.points.forEach((p, i) => {
    drawText(ctx, {text: p.label, x: X(i), y: bottom + 44, size: 34, color: i <= pos + 0.01 ? PAINT.black : PAINT.silver}, NONE);
    if (i > pos + 0.01) return;
    ctx.beginPath();
    ctx.arc(X(i), Y(p.value), 12, 0, Math.PI * 2);
    ctx.fillStyle = theme.accent;
    ctx.fill();
    stroke(ctx, 4);
    const above = i === 0 || p.value >= vals[i - 1];
    if ((l.notes ?? []).some((nt) => nt.i === i)) return; // the note says it
    drawText(ctx, {text: `${p.text ?? p.value}${p.text ? '' : unit}`, x: X(i), y: Y(p.value) + (above ? -24 : 50), size: 38}, NONE);
  });
  // the moving tip
  if (pos < n - 1) {
    const [x, y] = at(pos);
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.fillStyle = PAINT.white;
    ctx.fill();
    stroke(ctx, 6, theme.accent);
  }
  for (const note of l.notes ?? []) {
    const reached = pos >= note.i - 0.001;
    if (!reached) continue;
    const since = t?.length === n ? lt - t[note.i] : lt - (note.i / Math.max(1, n - 1)) * (l.dur ?? 2.5);
    const x = X(note.i);
    const y = Y(vals[note.i]);
    // a low point (below both neighbours) gets its note underneath, a high one above
    const low = vals[note.i] < (vals[note.i - 1] ?? Infinity) && vals[note.i] < (vals[note.i + 1] ?? Infinity);
    const ny = low ? Math.min(bottom - 20, y + 62) : Math.max(top + 10, y - 70);
    const tx = Math.max(170, Math.min(w - 170, x));
    popIn(ctx, tx, ny, since, () => {
      ctx.beginPath();
      ctx.moveTo(x, y + (low ? 14 : -14));
      ctx.lineTo(tx, ny + (low ? -36 : 16));
      stroke(ctx, 3, RED);
      const txt = `${note.text}: ${l.points[note.i].text ?? l.points[note.i].value}${l.points[note.i].text ? '' : unit}`;
      drawText(ctx, {text: txt, x: tx, y: ny, size: fitSize(ctx, txt, 38, 320), color: RED, box: true}, theme.card);
    });
  }
  source(ctx, l.source, w, h);
};

// ---------------------------------------------------------------- flap
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$%';
export const paintFlap = (ctx: CanvasRenderingContext2D, l: FlapLayer, w: number, h: number, lt: number, theme: Theme) => {
  ctx.fillStyle = '#1c1f24';
  ctx.fillRect(0, 0, w, h);
  if (l.title) drawText(ctx, {text: l.title.toUpperCase(), x: w / 2, y: 92, size: fitSize(ctx, l.title.toUpperCase(), 56, w - 80), color: PAINT.gold}, NONE);
  const top = l.title ? 140 : 50;
  const n = l.rows.length;
  // one or two rows fill the board: the figure big and centred with its label over it, not a thin line along the top of an empty board
  const few = n <= 2;
  const room = h - top - (l.source ? 60 : 30);
  const cols = Math.max(...l.rows.map((r) => r.value.length));
  const cw = few ? Math.min(130, (w - 120) / cols) : Math.min(64, (w * 0.5) / cols);
  const ch = few ? Math.min(cw * 1.6, room / n - 110) : Math.min(120, room / n) * 0.78;
  const rowH = few ? ch + 110 : Math.min(120, room / n);
  const start = few ? top + (room - rowH * n) / 2 : top;
  l.rows.forEach((r, i) => {
    const y = start + rowH * i + (few ? 70 : 0);
    const since = lt - when(l.times, i, 0.9);
    if (few) drawText(ctx, {text: r.label.toUpperCase(), x: w / 2, y: y - 18, size: fitSize(ctx, r.label.toUpperCase(), 52, w - 120), color: PAINT.white}, NONE);
    else drawText(ctx, {text: r.label.toUpperCase(), x: 50, y: y + ch * 0.72, size: fitSize(ctx, r.label.toUpperCase(), Math.min(52, ch * 0.62), w - cols * cw - 140), align: 'left', color: PAINT.white}, NONE);
    const x0 = few ? (w - cols * cw) / 2 : w - 50 - cols * cw;
    const val = r.value.padStart(cols, ' ');
    [...val].forEach((c, j) => {
      const x = x0 + j * cw;
      ctx.fillStyle = '#2d323a';
      ctx.fillRect(x + 3, y, cw - 6, ch);
      ctx.fillStyle = '#14171b';
      ctx.fillRect(x + 3, y + ch / 2 - 1, cw - 6, 3);
      // each cell flips through letters, the left ones stopping first
      const stop = 0.5 + j * 0.07;
      let shown = ' ';
      if (since >= 0) shown = since >= stop || c === ' ' ? c : GLYPHS[Math.floor((since * 30 + j * 7 + i * 3) % GLYPHS.length)];
      if (shown !== ' ') drawText(ctx, {text: shown, x: x + cw / 2, y: y + ch * 0.78, size: ch * 0.78, color: since >= stop ? (i === n - 1 ? PAINT.gold : PAINT.white) : '#9aa3ad'}, NONE);
    });
  });
  if (l.source) drawText(ctx, {text: `Source: ${l.source}`, x: w - 26, y: h - 14, size: 28, align: 'right', color: '#9aa3ad'}, NONE);
};

// ---------------------------------------------------------------- myth
export const wrap = (ctx: CanvasRenderingContext2D, text: string, size: number, maxW: number) => {
  ctx.font = `${size}px ${FONT}`;
  const out: string[] = [];
  for (const word of text.split(/\s+/)) {
    const line = out.length ? `${out[out.length - 1]} ${word}` : word;
    if (out.length && ctx.measureText(line).width <= maxW) out[out.length - 1] = line;
    else out.push(word);
  }
  return out;
};

export const paintMyth = (ctx: CanvasRenderingContext2D, l: MythLayer, w: number, h: number, lt: number, theme: Theme) => {
  bg(ctx, w, h, theme);
  const factAt = l.factAt ?? 2.5;
  let cs = 60;
  let lines = wrap(ctx, `“${l.claim}”`, cs, w * 0.78);
  while (lines.length > 2 && cs > 40) lines = wrap(ctx, `“${l.claim}”`, (cs -= 4), w * 0.78);
  const lh = cs * 1.12;
  const cy = 170;
  drawText(ctx, {text: l.by ? `THE CLAIM · ${l.by}` : 'THE CLAIM', x: w / 2, y: cy - 70, size: 34, color: PAINT.gray}, NONE);
  // the claim types on word by word
  const total = l.claim.split(' ').length;
  let left = Math.ceil(total * clamp01((lt - 0.2) / 1.2));
  lines.forEach((ln, i) => {
    const ws = ln.split(' ');
    const take = Math.max(0, Math.min(ws.length, left));
    left -= ws.length;
    if (take) drawText(ctx, {text: ws.slice(0, take).join(' '), x: w / 2, y: cy + i * lh, size: cs}, NONE);
  });
  const since = lt - factAt;
  if (since >= 0) {
    // a red pen strikes through each line
    lines.forEach((ln, i) => {
      ctx.font = `${cs}px ${FONT}`;
      const tw = ctx.measureText(ln).width;
      const p = easeOut(clamp01((since - i * 0.15) / 0.3));
      if (p <= 0) return;
      const y = cy + i * lh - cs * 0.3;
      ctx.beginPath();
      ctx.moveTo(w / 2 - tw / 2 - 10, y);
      ctx.lineTo(w / 2 - tw / 2 - 10 + (tw + 20) * p, y + 6 * Math.sin(p * 9));
      stroke(ctx, 8, RED);
    });
    const v = l.verdict ?? 'NOT QUITE';
    const k = since < 0.22 ? 2 - easeOut(since / 0.22) : 1;
    ctx.save();
    ctx.translate(Math.round(w * 0.74), Math.round(cy + lh * lines.length + 30));
    ctx.rotate(-0.12);
    ctx.scale(k, k);
    const vs = 56;
    ctx.font = `${vs}px ${FONT}`;
    const vw = ctx.measureText(v).width + 50;
    ctx.strokeStyle = RED;
    ctx.lineWidth = 9;
    ctx.strokeRect(-vw / 2, -vs * 0.8, vw, vs * 1.25);
    drawText(ctx, {text: v, x: 0, y: vs * 0.25, size: vs, color: RED}, NONE);
    ctx.restore();
  }
  const fs = lt - factAt - 0.5;
  if (fs >= 0) {
    let s = 56;
    let fl = wrap(ctx, l.fact, s, w * 0.78);
    while (fl.length > 2 && s > 38) fl = wrap(ctx, l.fact, (s -= 4), w * 0.78);
    ctx.font = `${s}px ${FONT}`;
    const bw = Math.min(w - 80, Math.max(...fl.map((x) => ctx.measureText(x).width)) + 80);
    const bh = 56 + fl.length * s * 1.12 + 20;
    const lift = (1 - easeOut(clamp01(fs / 0.35))) * 60;
    const y0 = Math.round(h - (l.source ? 70 : 40) - bh + lift);
    ctx.globalAlpha = clamp01(fs / 0.2);
    ctx.beginPath();
    ctx.rect(w / 2 - bw / 2, y0, bw, bh);
    ctx.fillStyle = '#e6f6e6';
    ctx.fill();
    stroke(ctx, 6, GREEN);
    drawText(ctx, {text: l.label ?? 'THE RECORD', x: w / 2, y: y0 + 40, size: 32, color: GREEN}, NONE);
    fl.forEach((ln, i) => drawText(ctx, {text: ln, x: w / 2, y: y0 + 56 + s * 0.95 + i * s * 1.12, size: s}, NONE));
    ctx.globalAlpha = 1;
  }
  source(ctx, l.source, w, h);
};

// ---------------------------------------------------------------- build
const house = (ctx: CanvasRenderingContext2D, x: number, ground: number, s: number, p: number, color: string) => {
  // p: 0 nothing, 0-0.2 foundation, 0.2-0.55 walls rise, 0.55-0.8 roof drops, 0.8-1 door and windows
  const fw = s;
  const wh = s * 0.62;
  if (p > 0) {
    ctx.fillStyle = PAINT.gray;
    const k = clamp01(p / 0.2);
    ctx.fillRect(x - (fw / 2) * k - 8, ground - 14, (fw + 16) * k, 14);
  }
  if (p > 0.2) {
    const k = easeOut(clamp01((p - 0.2) / 0.35));
    ctx.beginPath();
    ctx.rect(x - fw / 2, ground - 14 - wh * k, fw, wh * k);
    ctx.fillStyle = color;
    ctx.fill();
    stroke(ctx, 6);
  }
  if (p > 0.55) {
    const k = easeOut(clamp01((p - 0.55) / 0.25));
    const drop = (1 - k) * -160;
    const ry = ground - 14 - wh + drop;
    ctx.beginPath();
    ctx.moveTo(x - fw / 2 - 26, ry);
    ctx.lineTo(x, ry - s * 0.46);
    ctx.lineTo(x + fw / 2 + 26, ry);
    ctx.closePath();
    ctx.fillStyle = PAINT.maroon;
    ctx.fill();
    stroke(ctx, 6);
  }
  if (p > 0.8) {
    const k = clamp01((p - 0.8) / 0.2);
    ctx.globalAlpha = k;
    ctx.beginPath();
    ctx.rect(x - s * 0.08, ground - 14 - s * 0.34, s * 0.16, s * 0.34);
    ctx.fillStyle = PAINT.brown;
    ctx.fill();
    stroke(ctx, 4);
    for (const dx of [-0.3, 0.3]) {
      ctx.beginPath();
      ctx.rect(x + s * dx - s * 0.09, ground - 14 - s * 0.46, s * 0.18, s * 0.16);
      ctx.fillStyle = PAINT.ice;
      ctx.fill();
      stroke(ctx, 4);
    }
    ctx.globalAlpha = 1;
  }
};

export const paintBuild = (ctx: CanvasRenderingContext2D, l: BuildLayer, w: number, h: number, lt: number, theme: Theme) => {
  bg(ctx, w, h, theme);
  const top = heading(ctx, l.title, w, theme);
  const n = Math.max(1, Math.min(8, l.houses ?? 3));
  const ground = h - (l.source ? 130 : 100);
  ctx.fillStyle = PAINT.grass;
  ctx.fillRect(0, ground, w, 22);
  ctx.beginPath();
  ctx.moveTo(0, ground);
  ctx.lineTo(w, ground);
  stroke(ctx, 5);
  const s = Math.min(250, (w - 80) / n - 50, (ground - top - 40) / 1.2);
  const each = l.each ?? 1.3;
  for (let i = 0; i < n; i++) {
    const start = l.times?.[i] ?? 0.3 + i * (l.step ?? each * 0.7);
    const p = clamp01((lt - start) / each);
    const x = (w / n) * (i + 0.5);
    house(ctx, x, ground, s, p, [PAINT.cream, PAINT.ice, PAINT.white, PAINT.lavender][i % 4]);
  }
  if (l.label) {
    const at = l.labelAt ?? 0.3 + (n - 1) * (l.step ?? each * 0.7) + each;
    if (lt >= at) popIn(ctx, w / 2, ground + 60, lt - at, () => drawText(ctx, {text: l.label!, x: w / 2, y: ground + 70, size: fitSize(ctx, l.label!, 48, w - 80), box: true}, theme.card));
  }
  source(ctx, l.source, w, h);
};

// ---------------------------------------------------------------- calendar
export const paintCalendar = (ctx: CanvasRenderingContext2D, l: CalendarLayer, w: number, h: number, lt: number, theme: Theme) => {
  bg(ctx, w, h, theme);
  const top = heading(ctx, l.title, w, theme);
  const span = l.to - l.from;
  const dur = l.dur ?? Math.min(2.2, 0.6 + Math.abs(span) * 0.1);
  const p = easeInOut(clamp01((lt - 0.3) / dur));
  const cur = l.from + span * p;
  const year = Math.round(cur);
  const cw = Math.min(460, w * 0.42);
  const chh = Math.min(h - top - 140, cw * 0.95);
  const cx = w / 2;
  const cy = top + 20 + chh / 2;
  const page = (y: string, x: number, yoff: number, rot: number, alpha: number) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, cy + yoff);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.rect(-cw / 2, -chh / 2, cw, chh);
    ctx.fillStyle = PAINT.white;
    ctx.fill();
    stroke(ctx, 7);
    ctx.fillStyle = RED;
    ctx.fillRect(-cw / 2, -chh / 2, cw, chh * 0.22);
    ctx.strokeRect(-cw / 2, -chh / 2, cw, chh * 0.22);
    drawText(ctx, {text: l.unit === 'month' ? 'MONTH' : 'YEAR', x: 0, y: -chh / 2 + chh * 0.15, size: chh * 0.1, color: PAINT.white}, NONE);
    drawText(ctx, {text: y, x: 0, y: chh * 0.22, size: fitSize(ctx, y, chh * 0.42, cw - 40)}, NONE);
    ctx.restore();
  };
  page(String(year), cx, 0, 0, 1);
  // the page just torn off flies away up and to the side
  if (p > 0 && p < 1) {
    const frac = cur - Math.floor(cur);
    const prev = span > 0 ? Math.floor(cur) : Math.ceil(cur);
    if (prev !== year) page(String(prev), cx + frac * 300, -frac * 260, frac * 0.6, 1 - frac);
  }
  for (let r = 0; r < 2; r++) {
    ctx.beginPath();
    ctx.arc(cx - cw * 0.25 + r * cw * 0.5, cy - chh / 2, 16, 0, Math.PI * 2);
    ctx.fillStyle = PAINT.silver;
    ctx.fill();
    stroke(ctx, 5);
  }
  if (l.sub && p >= 1) popIn(ctx, cx, cy + chh / 2 + 70, lt - 0.3 - dur, () => drawText(ctx, {text: l.sub!, x: cx, y: cy + chh / 2 + 80, size: fitSize(ctx, l.sub!, 52, w - 80), box: true}, theme.card));
  source(ctx, l.source, w, h);
};
