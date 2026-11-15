// Story panels: the shape of an idea, not just its number.
// bubble: a balloon inflating with each figure, then bursting
// ticker: a dark market screen, the line green going up and red coming down, with a change banner
// domino: a chain of cause and effect, each domino falling on its word
// gauge: a dial whose needle swings into the red
// iceberg: what everyone sees, then the camera dives to what they do not
// race: a bar chart race through recorded periods
// stairs: a little figure climbing or falling one step per figure
// chapter: the chapter opener
// All text goes through drawText (whole pixels: no shimmer). Each part lands on its `times` entry (from the voice).
import {PAINT} from '../paint/palette';
import {FONT, drawText, fitHeading, popIn} from '../paint/scenery';
import {drawBurst} from '../paint/stamps';
import type {BubbleLayer, ChapterLayer, DominoLayer, GaugeLayer, IcebergLayer, RaceLayer, StairsLayer, Theme, TickerLayer} from '../schema';
import {axisRange} from './axis';
import {NONE, RED, bg, clamp01, easeInOut, easeOut, fitSize, heading, source, stroke, when, wrap} from './explain';
import {outlined} from './intro';
import {drawIcon} from './visuals';

// a value that overshoots and settles, for anything that jumps to a new size or angle
const spring = (since: number) => (since <= 0 ? 0 : 1 - Math.exp(-since * 7) * Math.cos(since * 14));

// ---------------------------------------------------------------- bubble
export const paintBubble = (ctx: CanvasRenderingContext2D, l: BubbleLayer, w: number, h: number, lt: number, theme: Theme) => {
  ctx.fillStyle = '#dff1ff';
  ctx.fillRect(0, 0, w, h);
  const top = heading(ctx, l.title, w, {...theme, card: {...theme.card, fill: 'transparent'}});
  const cx = l.steps.some((s) => s.label) ? w * 0.64 : w / 2;
  const cy = top + (h - top) * 0.46;
  const maxR = Math.min((h - top) * 0.4, w * 0.27);
  const biggest = Math.max(...l.steps.map((s) => s.size), 1);
  const radius = (s: number) => maxR * Math.sqrt(s / biggest);
  let r = maxR * 0.1;
  let cur = -1;
  l.steps.forEach((s, i) => {
    const since = lt - when(l.times, i, 1.2);
    if (since < 0) return;
    r += (radius(s.size) - r) * spring(since);
    cur = i;
  });
  const popAt = l.popAt;
  const popped = popAt !== undefined && lt >= popAt;
  // the list of figures on the left, the newest one bold
  const rowH = Math.min(92, (h - top - 60) / Math.max(1, l.steps.length));
  l.steps.forEach((s, i) => {
    const since = lt - when(l.times, i, 1.2);
    if (since < 0) return;
    if (!s.label) return;
    const y = top + 30 + rowH * (i + 0.6);
    const text = s.value ? `${s.label}: ${s.value}` : s.label;
    popIn(ctx, 40, y, since, () => drawText(ctx, {text, x: 40, y, size: fitSize(ctx, text, 46, w * 0.34), align: 'left', color: i === cur && !popped ? RED : PAINT.black}, NONE));
  });
  if (!popped) {
    // it strains as the burst gets close
    const strain = popAt !== undefined ? clamp01(1 - (popAt - lt) / 1.6) : 0;
    const rr = r * (1 + Math.sin(lt * 34) * 0.012 * strain);
    ctx.beginPath();
    ctx.moveTo(cx, cy + rr);
    ctx.bezierCurveTo(cx - 34, cy + rr + 70, cx + 34, cy + rr + 120, cx - 6, h - 16);
    stroke(ctx, 4);
    ctx.beginPath();
    ctx.ellipse(cx, cy, rr, rr * 1.08, 0, 0, Math.PI * 2);
    ctx.fillStyle = theme.accent;
    ctx.fill();
    stroke(ctx, 7);
    ctx.beginPath();
    ctx.ellipse(cx - rr * 0.38, cy - rr * 0.44, rr * 0.17, rr * 0.26, 0.7, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy + rr * 1.08);
    ctx.lineTo(cx + 14, cy + rr * 1.08);
    ctx.lineTo(cx, cy + rr * 1.08 + 22);
    ctx.closePath();
    ctx.fillStyle = theme.accent;
    ctx.fill();
    stroke(ctx, 5);
    const val = cur >= 0 ? l.steps[cur].value : undefined;
    if (val && rr > 60) {
      const size = fitSize(ctx, val, Math.min(96, rr * 0.5), rr * 1.6, 26);
      ctx.font = `${size}px ${FONT}`;
      const tw = ctx.measureText(val).width;
      outlined(ctx, val, Math.round(cx - tw / 2), Math.round(cy + size * 0.32), size, PAINT.white);
    }
  } else {
    const since = lt - popAt!;
    // scraps of rubber fly out and fall
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + i * 0.37;
      const v = maxR * (1.3 + (i % 5) * 0.28);
      const x = cx + Math.cos(a) * v * easeOut(clamp01(since / 0.5));
      const y = cy + Math.sin(a) * v * easeOut(clamp01(since / 0.5)) + 620 * Math.max(0, since - 0.2) ** 2;
      if (y > h + 30) continue;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a + since * (i % 2 ? 7 : -6));
      ctx.beginPath();
      ctx.moveTo(-16, -8);
      ctx.quadraticCurveTo(0, -20, 18, -6);
      ctx.lineTo(10, 12);
      ctx.lineTo(-12, 8);
      ctx.closePath();
      ctx.fillStyle = theme.accent;
      ctx.fill();
      stroke(ctx, 4);
      ctx.restore();
    }
    const k = since < 0.14 ? 0.3 + 0.85 * easeOut(since / 0.14) : since < 0.26 ? 1.15 - 0.15 * ((since - 0.14) / 0.12) : 1;
    ctx.save();
    ctx.translate(Math.round(cx), Math.round(cy));
    ctx.scale(k, k);
    drawBurst(ctx, 0, 0, Math.min(maxR * 0.95, 210), PAINT.gold, 14);
    const pop = l.popText ?? 'POP!';
    drawText(ctx, {text: pop, x: 0, y: 40, size: fitSize(ctx, pop, 120, Math.min(maxR * 1.5, 340)), color: RED}, NONE);
    ctx.restore();
    if (l.after && since > 0.5) {
      const at = since - 0.5;
      const size = fitSize(ctx, l.after, 54, w * 0.6, 34);
      popIn(ctx, cx, h - 60, at, () => drawText(ctx, {text: l.after!, x: Math.min(cx, w - w * 0.32), y: h - 54, size, box: true}, theme.card));
    }
  }
  source(ctx, popped && l.after ? undefined : l.source, w, h);
};

// ---------------------------------------------------------------- ticker
export const paintTicker = (ctx: CanvasRenderingContext2D, l: TickerLayer, w: number, h: number, lt: number) => {
  ctx.fillStyle = '#0f1419';
  ctx.fillRect(0, 0, w, h);
  const n = l.points.length;
  const vals = l.points.map((p) => p.value);
  const top = 190;
  const left = 130;
  const right = w - 70;
  const bottom = h - (l.source ? 104 : 74);
  const {lo, hi} = axisRange(vals, l.min, l.max);
  const X = (i: number) => left + ((right - left) * i) / Math.max(1, n - 1);
  const Y = (v: number) => Math.max(top, Math.min(bottom, bottom - ((v - lo) / (hi - lo || 1)) * (bottom - top)));
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#26303a';
  ctx.beginPath();
  for (let i = 0; i <= 4; i++) {
    const y = Math.round(top + ((bottom - top) * i) / 4);
    ctx.moveTo(left, y);
    ctx.lineTo(right, y);
    const v = hi - ((hi - lo) * i) / 4;
    drawText(ctx, {text: `${hi - lo > 10 ? Math.round(v) : Math.round(v * 10) / 10}${l.unit ?? ''}`, x: left - 14, y: y + 10, size: 28, align: 'right', color: '#7f8c99'}, NONE);
  }
  ctx.stroke();
  const t = l.times;
  let pos: number;
  if (t?.length === n) {
    let i = 0;
    while (i < n - 1 && lt >= t[i + 1]) i++;
    pos = lt < t[0] ? 0 : i >= n - 1 ? n - 1 : i + easeInOut(clamp01((lt - t[i]) / Math.max(0.25, Math.min(1, t[i + 1] - t[i]))));
  } else pos = (n - 1) * easeInOut(clamp01(lt / (l.dur ?? 3)));
  const at = (u: number): [number, number] => {
    const i = Math.min(n - 2, Math.floor(u));
    const k = u - i;
    return [X(i) + (X(i + 1) - X(i)) * k, Y(vals[i] + (vals[i + 1] - vals[i]) * k)];
  };
  // area under the line, then the line itself, a colour per direction
  const [ex, ey] = at(Math.min(pos, n - 1.0001));
  ctx.beginPath();
  ctx.moveTo(X(0), bottom);
  for (let i = 0; i <= Math.floor(pos); i++) ctx.lineTo(X(i), Y(vals[i]));
  ctx.lineTo(ex, ey);
  ctx.lineTo(ex, bottom);
  ctx.closePath();
  const seg = Math.min(n - 2, Math.floor(pos));
  const falling = vals[seg + 1] < vals[seg];
  ctx.fillStyle = falling ? 'rgba(232,63,63,0.16)' : 'rgba(61,214,108,0.14)';
  ctx.fill();
  for (let i = 0; i < n - 1 && i <= pos; i++) {
    const [ax, ay] = [X(i), Y(vals[i])];
    const [bx, by] = i + 1 <= pos ? [X(i + 1), Y(vals[i + 1])] : [ex, ey];
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    stroke(ctx, 8, vals[i + 1] < vals[i] ? '#e83f3f' : '#3dd66c');
  }
  l.points.forEach((p, i) => {
    drawText(ctx, {text: p.label, x: X(i), y: bottom + 40, size: 30, color: i <= pos + 0.01 ? '#d7dee5' : '#47535f'}, NONE);
  });
  ctx.beginPath();
  ctx.arc(ex, ey, 11, 0, Math.PI * 2);
  ctx.fillStyle = PAINT.white;
  ctx.fill();
  // the readout: the symbol on the left, the figure on the right, landing on the recorded text at each point
  drawText(ctx, {text: l.symbol ?? l.title ?? '', x: 40, y: 104, size: fitSize(ctx, l.symbol ?? l.title ?? '', 58, w * 0.56), align: 'left', color: PAINT.gold}, NONE);
  if (l.symbol && l.title) drawText(ctx, {text: l.title, x: 40, y: 146, size: fitSize(ctx, l.title, 34, w * 0.56), align: 'left', color: '#7f8c99'}, NONE);
  const near = Math.round(pos);
  const landed = Math.abs(pos - near) < 0.001;
  const cv = vals[Math.floor(pos)] + (vals[Math.min(n - 1, Math.floor(pos) + 1)] - vals[Math.floor(pos)]) * (pos - Math.floor(pos));
  const dec = Math.max(...vals.map((v) => (String(v).split('.')[1] ?? '').length));
  const read = landed ? l.points[near].text ?? `${vals[near]}${l.unit ?? ''}` : `${cv.toFixed(dec)}${l.unit ?? ''}`;
  drawText(ctx, {text: read, x: w - 40, y: 104, size: 76, align: 'right', color: falling ? '#ff5b5b' : '#3dd66c'}, NONE);
  if (l.change) {
    const since = lt - (l.changeAt ?? (t?.[n - 1] ?? l.dur ?? 3));
    if (since >= 0) {
      const k = since < 0.2 ? 2 - easeOut(since / 0.2) : 1;
      const size = 96;
      ctx.save();
      // the empty corner: over the fall if the line ends below its peak, else to the left of the climb
      ctx.translate(Math.round(vals[n - 1] < Math.max(...vals) ? w * 0.76 : w * 0.3), Math.round(top + (bottom - top) * 0.2));
      ctx.rotate(-0.05);
      ctx.scale(k, k);
      ctx.font = `${size}px ${FONT}`;
      const bw = ctx.measureText(l.change).width + 70;
      ctx.fillStyle = l.change.startsWith('+') ? '#1f8a3c' : '#d01818';
      ctx.fillRect(-bw / 2, -size * 0.72, bw, size * 1.36);
      ctx.strokeStyle = PAINT.white;
      ctx.lineWidth = 6;
      ctx.strokeRect(-bw / 2, -size * 0.72, bw, size * 1.36);
      drawText(ctx, {text: l.change, x: 0, y: size * 0.34, size, color: PAINT.white}, NONE);
      ctx.restore();
    }
  }
  if (l.source) drawText(ctx, {text: `Source: ${l.source}`, x: w - 26, y: h - 14, size: 26, align: 'right', color: '#7f8c99'}, NONE);
};

// ---------------------------------------------------------------- domino
export const paintDomino = (ctx: CanvasRenderingContext2D, l: DominoLayer, w: number, h: number, lt: number, theme: Theme) => {
  bg(ctx, w, h, theme);
  const top = heading(ctx, l.title, w, theme);
  const n = l.steps.length;
  const ground = h - (l.source ? 256 : 200);
  const slot = (w - 120) / n;
  const dw = Math.min(58, slot * 0.26);
  const dh = Math.min(slot * 1.1, ground - top - 30, 300);
  ctx.beginPath();
  ctx.moveTo(30, ground);
  ctx.lineTo(w - 30, ground);
  stroke(ctx, 6);
  const gap = slot - dw;
  const lean = Math.asin(Math.min(0.97, gap / dh));
  // back to front, so a falling domino lies over the one it hits
  for (let i = n - 1; i >= 0; i--) {
    const x = 60 + slot * i + (slot - dw) / 2;
    const since = lt - when(l.times, i, 1.1);
    const fall = since <= 0 ? 0 : Math.min(1, (since / 0.34) ** 2);
    const rest = i === n - 1 ? Math.PI / 2 : lean;
    // a little shiver before it goes, and a small rebound when it lands
    const rebound = since > 0.34 ? Math.exp(-(since - 0.34) * 12) * Math.sin((since - 0.34) * 22) * 0.04 : 0;
    ctx.save();
    ctx.translate(x + dw, ground);
    ctx.rotate(fall * rest - rebound);
    ctx.beginPath();
    ctx.rect(-dw, -dh, dw, dh);
    ctx.fillStyle = since > 0 ? theme.accent : PAINT.white;
    ctx.fill();
    stroke(ctx, 6);
    ctx.beginPath();
    ctx.moveTo(-dw, -dh / 2);
    ctx.lineTo(0, -dh / 2);
    stroke(ctx, 4);
    for (const dy of [0.25, 0.75]) {
      ctx.beginPath();
      ctx.arc(-dw / 2, -dh * dy, dw * 0.15, 0, Math.PI * 2);
      ctx.fillStyle = since > 0 ? PAINT.white : PAINT.black;
      ctx.fill();
    }
    ctx.restore();
    if (since >= 0) {
      const cx = 60 + slot * (i + 0.5);
      let size = 54;
      let lines = wrap(ctx, l.steps[i], size, slot - 14);
      while ((lines.length > 3 || Math.max(...lines.map((x2) => ctx.measureText(x2).width)) > slot - 14) && size > 26) lines = wrap(ctx, l.steps[i], (size -= 2), slot - 14);
      popIn(ctx, cx, ground + 60, since, () => drawText(ctx, {text: lines.join('\n'), x: cx, y: ground + 62, size}, NONE));
    }
  }
  source(ctx, l.source, w, h);
};

// ---------------------------------------------------------------- gauge
export const paintGauge = (ctx: CanvasRenderingContext2D, l: GaugeLayer, w: number, h: number, lt: number, theme: Theme) => {
  bg(ctx, w, h, theme);
  const top = heading(ctx, l.title, w, theme);
  const cx = w / 2;
  const cy = h - (l.source ? 170 : 130);
  const R = Math.min((cy - top) * 0.92, w * 0.38);
  const ang = (v: number) => Math.PI + (Math.max(0, Math.min(100, v)) / 100) * Math.PI;
  let prev = 0;
  const palette = ['#2a9d3a', '#e8c21c', '#e8841c', '#d01818'];
  l.zones.forEach((z, i) => {
    ctx.beginPath();
    ctx.arc(cx, cy, R, ang(prev), ang(z.to));
    ctx.arc(cx, cy, R * 0.68, ang(z.to), ang(prev), true);
    ctx.closePath();
    ctx.fillStyle = z.color ?? palette[Math.min(i, palette.length - 1)];
    ctx.fill();
    stroke(ctx, 6);
    if (z.label) {
      const mid = ang((prev + z.to) / 2);
      const size = fitSize(ctx, z.label, 46, R * 0.62, 24);
      ctx.font = `${size}px ${FONT}`;
      const lw = ctx.measureText(z.label).width;
      outlined(ctx, z.label, Math.round(cx + Math.cos(mid) * R * 0.84 - lw / 2), Math.round(cy + Math.sin(mid) * R * 0.84 + size * 0.32), size, PAINT.white);
    }
    prev = z.to;
  });
  // the needle swings past each new value and settles on it
  let v = 0;
  let cur = -1;
  l.steps.forEach((s, i) => {
    const since = lt - when(l.times, i, 1.4);
    if (since < 0) return;
    v += (s.value - v) * spring(since);
    cur = i;
  });
  const a = ang(v);
  ctx.beginPath();
  ctx.moveTo(cx + Math.cos(a + Math.PI / 2) * 16, cy + Math.sin(a + Math.PI / 2) * 16);
  ctx.lineTo(cx + Math.cos(a) * R * 0.94, cy + Math.sin(a) * R * 0.94);
  ctx.lineTo(cx + Math.cos(a - Math.PI / 2) * 16, cy + Math.sin(a - Math.PI / 2) * 16);
  ctx.closePath();
  ctx.fillStyle = PAINT.black;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, 32, 0, Math.PI * 2);
  ctx.fillStyle = PAINT.silver;
  ctx.fill();
  stroke(ctx, 6);
  if (cur >= 0 && l.steps[cur].label) {
    const text = l.steps[cur].label!;
    popIn(ctx, cx, cy + 76, lt - when(l.times, cur, 1.4), () => drawText(ctx, {text, x: cx, y: cy + 84, size: fitSize(ctx, text, 56, w - 120)}, NONE));
  }
  source(ctx, l.source, w, h);
};

// ---------------------------------------------------------------- iceberg
export const paintIceberg = (ctx: CanvasRenderingContext2D, l: IcebergLayer, w: number, h: number, lt: number, theme: Theme) => {
  const na = l.above.length;
  const nb = l.below.length;
  const dive = l.diveAt ?? (l.times?.[na] !== undefined ? l.times[na] - 0.7 : 0.4 + na * 1.1);
  const k = easeInOut(clamp01((lt - dive) / 0.9));
  // the waterline starts low in the frame, then rises to the top as the camera goes under
  const sea = Math.round(h * 0.62 + (h * 0.2 - h * 0.62) * k);
  ctx.fillStyle = '#cdeaff';
  ctx.fillRect(0, 0, w, Math.max(0, sea));
  ctx.fillStyle = '#0d3f73';
  ctx.fillRect(0, sea, w, h - sea);
  const grad = ctx.createLinearGradient(0, sea, 0, h);
  grad.addColorStop(0, '#2b7fc2');
  grad.addColorStop(1, '#0a2c54');
  ctx.fillStyle = grad;
  ctx.fillRect(0, sea, w, h - sea);
  const cx = w / 2;
  // the tip is small; the mass under the water is many times wider, and runs past the bottom of the frame
  const tipH = h * 0.36;
  const tipW = w * 0.16;
  ctx.beginPath();
  ctx.moveTo(cx - tipW, sea);
  ctx.lineTo(cx - tipW * 0.45, sea - tipH * 0.55);
  ctx.lineTo(cx - tipW * 0.1, sea - tipH);
  ctx.lineTo(cx + tipW * 0.32, sea - tipH * 0.62);
  ctx.lineTo(cx + tipW, sea);
  ctx.closePath();
  ctx.fillStyle = PAINT.white;
  ctx.fill();
  stroke(ctx, 7);
  const deep = h * 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - tipW, sea);
  ctx.lineTo(cx - w * 0.3, sea + deep * 0.14);
  ctx.lineTo(cx - w * 0.44, sea + deep * 0.36);
  ctx.lineTo(cx - w * 0.36, sea + deep * 0.66);
  ctx.lineTo(cx, sea + deep);
  ctx.lineTo(cx + w * 0.36, sea + deep * 0.62);
  ctx.lineTo(cx + w * 0.45, sea + deep * 0.3);
  ctx.lineTo(cx + w * 0.26, sea + deep * 0.12);
  ctx.lineTo(cx + tipW, sea);
  ctx.closePath();
  ctx.fillStyle = '#a9d8f5';
  ctx.fill();
  stroke(ctx, 7);
  ctx.beginPath();
  ctx.moveTo(0, sea);
  for (let x = 0; x <= w; x += 30) ctx.lineTo(x, sea + Math.sin(x / 38 + lt * 2.2) * 5);
  stroke(ctx, 6, PAINT.white);
  if (l.title && k < 0.5) drawText(ctx, {text: fitHeading(ctx, l.title, w, 60).text, x: w / 2, y: 80, size: fitHeading(ctx, l.title, w, 60).size}, NONE);
  l.above.forEach((text, i) => {
    const since = lt - when(l.times, i, 1.1);
    if (since < 0) return;
    const x = i % 2 ? cx + tipW * 1.25 : cx - tipW * 1.25;
    const y = sea - tipH * 0.28 - (i >> 1) * 76;
    const size = fitSize(ctx, text, 46, w * 0.28);
    popIn(ctx, x, y, since, () => drawText(ctx, {text, x, y, size, box: true, align: i % 2 ? 'left' : 'right'}, theme.card));
  });
  const cols = nb > 3 ? 2 : 1;
  const rows = Math.ceil(nb / cols);
  const firstRow = sea + deep * 0.2;
  l.below.forEach((text, i) => {
    const since = lt - when(l.times, na + i, 1.1);
    if (since < 0) return;
    const col = cols === 2 ? i % 2 : 0;
    const row = cols === 2 ? i >> 1 : i;
    const x = cols === 2 ? cx + (col ? 1 : -1) * w * 0.17 : cx;
    const y = firstRow + row * Math.min(130, (h - firstRow - 40) / rows);
    const size = fitSize(ctx, text, 76, cols === 2 ? w * 0.3 : w * 0.66);
    popIn(ctx, x, y, since, () => drawText(ctx, {text, x, y, size, color: '#0a2c54'}, NONE));
  });
  if (l.source) drawText(ctx, {text: `Source: ${l.source}`, x: w - 26, y: h - 14, size: 26, align: 'right', color: PAINT.white}, NONE);
};

// ---------------------------------------------------------------- race
const RACE_COLORS = ['#b3261e', '#1f4e8c', '#2a9d3a', '#e8841c', '#7d3c98', '#118a8a', '#c2185b', '#6d6d2a'];
export const paintRace = (ctx: CanvasRenderingContext2D, l: RaceLayer, w: number, h: number, lt: number, theme: Theme) => {
  bg(ctx, w, h, theme);
  const top = heading(ctx, l.title, w, theme);
  const n = l.frames.length;
  const t = l.times;
  let pos: number;
  if (t?.length === n) {
    let i = 0;
    while (i < n - 1 && lt >= t[i + 1]) i++;
    pos = lt < t[0] ? 0 : i >= n - 1 ? n - 1 : i + easeInOut(clamp01((lt - t[i]) / Math.max(0.4, t[i + 1] - t[i])));
  } else pos = (n - 1) * clamp01(lt / (l.dur ?? 4));
  const a = Math.min(n - 1, Math.floor(pos));
  const b = Math.min(n - 1, a + 1);
  const k = pos - a;
  const names = [...new Set(l.frames.flatMap((f) => Object.keys(f.values)))];
  const color = Object.fromEntries(names.map((name, i) => [name, RACE_COLORS[i % RACE_COLORS.length]]));
  const rank = (f: RaceLayer['frames'][number]) => {
    const order = [...names].sort((x, y) => (f.values[y] ?? 0) - (f.values[x] ?? 0));
    return Object.fromEntries(order.map((name, i) => [name, i]));
  };
  const ra = rank(l.frames[a]);
  const rb = rank(l.frames[b]);
  const value = (name: string) => (l.frames[a].values[name] ?? 0) * (1 - k) + (l.frames[b].values[name] ?? 0) * k;
  const shown = Math.min(l.top ?? 6, names.length);
  const bottom = h - (l.source ? 60 : 30);
  const rowH = (bottom - top - 10) / shown;
  const max = Math.max(...names.map(value), 1e-9);
  const labelW = Math.min(280, w * 0.24);
  const maxBar = w - labelW - 230;
  const dec = Math.max(...l.frames.flatMap((f) => Object.values(f.values).map((v) => (String(v).split('.')[1] ?? '').length)));
  for (const name of names) {
    const r = ra[name] * (1 - easeInOut(k)) + rb[name] * easeInOut(k);
    if (r > shown - 0.5) continue;
    const y = Math.round(top + 8 + r * rowH);
    const bw = Math.max(4, (value(name) / max) * maxBar);
    const bh = rowH * 0.74;
    ctx.beginPath();
    ctx.rect(labelW + 24, y, bw, bh);
    ctx.fillStyle = color[name];
    ctx.fill();
    stroke(ctx, 5);
    drawText(ctx, {text: name, x: labelW + 8, y: y + bh * 0.68, size: fitSize(ctx, name, Math.min(46, bh * 0.66), labelW - 10), align: 'right'}, NONE);
    const landed = k === 0 ? l.frames[a].values[name] : k === 1 ? l.frames[b].values[name] : value(name);
    const txt = `${l.prefix ?? ''}${(landed ?? 0).toLocaleString('en-US', {minimumFractionDigits: dec, maximumFractionDigits: dec})}${l.suffix ?? ''}`;
    drawText(ctx, {text: txt, x: labelW + 36 + bw, y: y + bh * 0.68, size: Math.min(42, bh * 0.6), align: 'left'}, NONE);
  }
  // the period, huge and quiet at the bottom right
  const period = l.frames[Math.round(pos)].label;
  drawText(ctx, {text: period, x: w - 40, y: bottom - 16, size: Math.min(120, h * 0.16), align: 'right', color: PAINT.silver}, NONE);
  source(ctx, l.source, w, h);
};

// ---------------------------------------------------------------- stairs
export const paintStairs = (ctx: CanvasRenderingContext2D, l: StairsLayer, w: number, h: number, lt: number, theme: Theme) => {
  bg(ctx, w, h, theme);
  const top = heading(ctx, l.title, w, theme) + 60;
  const n = l.steps.length;
  const bottom = h - (l.source ? 60 : 26);
  const sw = (w - 80) / n;
  const rise = Math.min(150, (bottom - top - 190) / Math.max(1, n - 1));
  const level = (i: number) => (l.down ? n - 1 - i : i);
  const stepY = (i: number) => bottom - 74 - level(i) * rise;
  l.steps.forEach((s, i) => {
    const x = 40 + i * sw;
    const y = Math.round(stepY(i));
    const on = lt >= when(l.times, i, 1);
    ctx.beginPath();
    ctx.rect(Math.round(x), y, Math.ceil(sw), bottom - y);
    ctx.fillStyle = on ? theme.accent : PAINT.silver;
    ctx.fill();
    stroke(ctx, 5);
    if (on) {
      const since = lt - when(l.times, i, 1);
      popIn(ctx, x + sw / 2, y + 44, since, () => {
        const size = fitSize(ctx, s.label, 46, sw - 14, 22);
        drawText(ctx, {text: s.label, x: x + sw / 2, y: y + 54, size, color: PAINT.white}, NONE);
        if (s.value) drawText(ctx, {text: s.value, x: x + sw / 2, y: y - 104, size: fitSize(ctx, s.value, 54, sw - 8, 24), color: PAINT.black}, NONE);
      });
    }
  });
  // the figure hops from step to step
  let cur = 0;
  while (cur < n - 1 && lt >= when(l.times, cur + 1, 1)) cur++;
  const since = lt - when(l.times, cur, 1);
  const hop = clamp01(since / 0.38);
  const from = Math.max(0, cur - 1);
  const x0 = 40 + from * sw + sw / 2;
  const x1 = 40 + cur * sw + sw / 2;
  const y0 = stepY(from);
  const y1 = stepY(cur);
  const px = x0 + (x1 - x0) * hop;
  const py = y0 + (y1 - y0) * hop - Math.sin(hop * Math.PI) * 70;
  drawIcon(ctx, 'person', Math.round(px), Math.round(py - 36), 80, PAINT.gold, 5);
  source(ctx, l.source, w, h);
};

// ---------------------------------------------------------------- chapter
export const paintChapter = (ctx: CanvasRenderingContext2D, l: ChapterLayer, w: number, h: number, lt: number, theme: Theme) => {
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(0, 0, w, h);
  // a fat brush stroke sweeps across behind the title
  const cy = Math.round(h * 0.56);
  const sw = easeOut(clamp01((lt - 0.05) / 0.42));
  const x0 = -30;
  const x1 = x0 + (w + 60) * sw;
  const band = 150;
  ctx.beginPath();
  ctx.moveTo(x0, cy - band);
  for (let x = x0; x < x1; x += 46) ctx.lineTo(x, cy - band + Math.sin(x * 0.37) * 9 + Math.sin(x * 0.11) * 12);
  ctx.lineTo(x1 + 30, cy - band * 0.5);
  ctx.lineTo(x1 + 8, cy);
  ctx.lineTo(x1 + 34, cy + band * 0.5);
  ctx.lineTo(x1, cy + band);
  for (let x = x1; x > x0; x -= 46) ctx.lineTo(x, cy + band + Math.sin(x * 0.29) * 10 + Math.cos(x * 0.13) * 11);
  ctx.closePath();
  ctx.fillStyle = theme.accent;
  ctx.fill();
  stroke(ctx, 7);
  // the number hits like a stamp, above the stroke
  const nAt = lt - 0.34;
  if (nAt >= 0) {
    const k = nAt < 0.18 ? 2.2 - 1.2 * easeOut(nAt / 0.18) : 1;
    ctx.save();
    ctx.translate(w / 2, cy - band - 92);
    ctx.scale(k, k);
    ctx.beginPath();
    ctx.arc(0, 0, 84, 0, Math.PI * 2);
    ctx.fillStyle = PAINT.gold;
    ctx.fill();
    stroke(ctx, 8);
    drawText(ctx, {text: String(l.n), x: 0, y: 40, size: 118, color: PAINT.black}, NONE);
    ctx.restore();
  }
  // the title drops in letter by letter
  const text = l.title;
  let size = Math.min(150, (w * 1.62) / Math.max(8, text.length));
  ctx.font = `${size}px ${FONT}`;
  while (ctx.measureText(text).width > w - 160 && size > 44) {
    size -= 4;
    ctx.font = `${size}px ${FONT}`;
  }
  let x = (w - ctx.measureText(text).width) / 2;
  const base = cy + size * 0.34;
  [...text].forEach((ch, i) => {
    const cw = ctx.measureText(ch).width;
    const since = lt - 0.42 - i * 0.022;
    if (since >= 0 && ch !== ' ') {
      const q = clamp01(since / 0.22);
      const fall = q < 0.7 ? -((1 - q / 0.7) ** 2) * 240 : -Math.sin(((q - 0.7) / 0.3) * Math.PI) * 14;
      outlined(ctx, ch, Math.round(x), Math.round(base + fall), size, PAINT.white);
    }
    x += cw;
  });
  // where we are in the video: a dot per chapter, this one lit
  if (l.total) {
    const y = Math.round(h - 130);
    const gap = Math.min(92, (w - 240) / Math.max(1, l.total - 1));
    const left = w / 2 - (gap * (l.total - 1)) / 2;
    const draw = easeOut(clamp01((lt - 0.8) / 0.4));
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(left + gap * (l.n - 1) * draw, y);
    stroke(ctx, 10, PAINT.gold);
    for (let i = 0; i < l.total; i++) {
      const lit = i < l.n - 1 || (i === l.n - 1 && draw >= 1);
      ctx.beginPath();
      ctx.arc(left + gap * i, y, i === l.n - 1 && lit ? 22 : 14, 0, Math.PI * 2);
      ctx.fillStyle = lit ? PAINT.gold : PAINT.white;
      ctx.fill();
      stroke(ctx, 5);
    }
  }
};

