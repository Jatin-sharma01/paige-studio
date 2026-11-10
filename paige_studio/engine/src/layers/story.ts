// More story panels, each one the picture of an idea the narration keeps coming back to.
// jenga: a tower of labelled blocks landing one by one; it trembles, a block can be pulled, and it comes down
// nest: a small amount inside a huge one; the camera starts on the small one and pulls back
// donut: a share as a ring that sweeps round
// funnel: a crowd pouring in at the top and almost nobody out of the bottom
// loop: a flywheel; each step feeds the next and the coin runs faster
// burn: stacks of cash on fire
// flip: a card that turns over: the claim, then the record
// alerts: a phone with notifications stacking up
// press: a newspaper spinning up to the camera, the old film trick
// tug: a tug of war, the flag moving with each figure
// All text goes through drawText (whole pixels: no shimmer). Each part lands on its `times` entry (from the voice).
import {PAINT} from '../paint/palette';
import {FONT, drawText, popIn} from '../paint/scenery';
import type {AlertsLayer, BurnLayer, DonutLayer, EndCardLayer, FlipLayer, FunnelLayer, JengaLayer, LoopLayer, NestLayer, PressLayer, ScorecardLayer, Theme, TugLayer} from '../schema';
import {NONE, RED, bg, clamp01, easeInOut, easeOut, fitSize, heading, source, stroke, when, wrap} from './explain';
import {outlined} from './intro';
import {drawIcon} from './visuals';

const spring = (since: number) => (since <= 0 ? 0 : 1 - Math.exp(-since * 7) * Math.cos(since * 14));
const noise = (i: number) => {
  const v = Math.sin(i * 12.9898 + 7.3) * 43758.5453;
  return v - Math.floor(v);
};
// wrapped text that fits a box: the largest size at which it takes at most maxLines
const fitLines = (ctx: CanvasRenderingContext2D, text: string, size: number, maxW: number, maxLines: number, min = 24) => {
  let s = size;
  let lines = wrap(ctx, text, s, maxW);
  while ((lines.length > maxLines || Math.max(...lines.map((x) => ctx.measureText(x).width)) > maxW) && s > min) lines = wrap(ctx, text, (s -= 2), maxW);
  return {size: s, lines, text: lines.join('\n')};
};
// the baseline for `lines` of text centred on y
const centred = (y: number, size: number, count: number) => y + size * 0.34 - ((count - 1) * size * 1.1) / 2;

// ---------------------------------------------------------------- jenga
const BLOCKS = ['#c98a4b', '#d9a066', '#b97a3d', '#e0ad78', '#c48545', '#d29a5e', '#bd7f42', '#dba873'];
export const paintJenga = (ctx: CanvasRenderingContext2D, l: JengaLayer, w: number, h: number, lt: number, theme: Theme) => {
  bg(ctx, w, h, theme);
  const top = heading(ctx, l.title, w, theme);
  const n = l.blocks.length;
  const ground = h - (l.source ? 60 : 34);
  const bh = Math.min(118, (ground - top - 16) / n);
  const bw = Math.min(w * 0.64, 900);
  const cx = w / 2;
  ctx.fillStyle = PAINT.gray;
  ctx.fillRect(0, ground, w, h - ground);
  ctx.beginPath();
  ctx.moveTo(0, ground);
  ctx.lineTo(w, ground);
  stroke(ctx, 5);
  const fallAt = l.fallAt ?? Infinity;
  const pullAt = l.pullAt ?? fallAt;
  const trembleFrom = l.trembleAt ?? fallAt - 1.4;
  const shake = lt >= trembleFrom && lt < fallAt ? clamp01((lt - trembleFrom) / Math.max(0.2, fallAt - trembleFrom)) : 0;
  for (let i = 0; i < n; i++) {
    const since = lt - when(l.times, i, 0.9);
    if (since < 0) continue;
    const y0 = ground - (i + 1) * bh;
    // lands from above with a little bounce
    const k = clamp01(since / 0.28);
    const drop = k < 0.72 ? -((1 - k / 0.72) ** 2) * (h * 0.8) : -Math.sin(((k - 0.72) / 0.28) * Math.PI) * 10;
    let x = Math.round(cx - bw / 2 + (i % 2 ? 7 : -7));
    let y = Math.round(y0 + drop);
    let rot = 0;
    let pulled = false;
    // the tower sways more the higher it is
    if (shake) x += Math.round(Math.sin(lt * 21 + i * 0.7) * shake * (4 + i * 3));
    if (l.pull === i && lt >= pullAt) {
      x += Math.round(easeInOut(clamp01((lt - pullAt) / 0.4)) * w * 0.85);
      pulled = true;
    }
    if (lt >= fallAt && !pulled) {
      // from the top down: each block slides off and tumbles to one side
      const t = lt - fallAt - (n - 1 - i) * 0.05;
      if (t > 0) {
        const dir = noise(i * 3.1) > 0.5 ? 1 : -1;
        x += Math.round(dir * (70 + 330 * noise(i * 7.7)) * t * (1 + i * 0.25));
        y += Math.round(Math.min(ground - y0 - bh * (0.6 + 0.2 * (i % 3)), 1100 * t * t));
        rot = dir * Math.min(0.5 + noise(i) * 0.7, t * (2 + noise(i * 2) * 3));
      }
    }
    ctx.save();
    ctx.translate(x + bw / 2, y + bh / 2);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.rect(-bw / 2, -bh / 2, bw, bh - 3);
    ctx.fillStyle = l.pull === i ? theme.accent : BLOCKS[i % BLOCKS.length];
    ctx.fill();
    stroke(ctx, 5);
    const fit = fitLines(ctx, l.blocks[i], Math.min(62, bh * 0.56), bw - 50, 1, 26);
    drawText(ctx, {text: fit.text, x: 0, y: fit.size * 0.33, size: fit.size, color: l.pull === i ? PAINT.white : PAINT.black}, NONE);
    ctx.restore();
  }
  if (l.after && lt >= fallAt + 0.7) {
    const fit = fitLines(ctx, l.after, 58, w - 160, 2, 34);
    popIn(ctx, cx, h * 0.45, lt - fallAt - 0.7, () => drawText(ctx, {text: fit.text, x: cx, y: h * 0.42, size: fit.size, box: true}, theme.card));
  }
  source(ctx, l.source, w, h);
};

// ---------------------------------------------------------------- nest
export const paintNest = (ctx: CanvasRenderingContext2D, l: NestLayer, w: number, h: number, lt: number, theme: Theme) => {
  bg(ctx, w, h, theme);
  const top = heading(ctx, l.title, w, theme);
  const t0 = when(l.times, 0, 0.3);
  const t1 = when(l.times, 1, 2.2);
  const big = Math.max(l.big.value, 1e-9);
  const S = Math.min(h - top - 240, w * 0.62); // the big square at the end
  const s = S * Math.sqrt(l.small.value / big); // the small one, true to scale by area
  const k = easeInOut(clamp01((lt - t1) / 1.1)); // 0 close on the small one, 1 pulled right back
  const startZoom = Math.min(S * 0.62, (h - top) * 0.55) / s;
  const zoom = Math.exp(Math.log(startZoom) * (1 - k));
  const bx = (w - S) / 2;
  const by = top + (h - top - S) / 2 + 26;
  const sx = bx + 34;
  const sy = by + S - s - 34;
  // the view moves from the small square's centre to the big square's centre
  const fx = sx + s / 2 + (bx + S / 2 - sx - s / 2) * k;
  const fy = sy + s / 2 + (by + S / 2 - sy - s / 2) * k;
  const X = (x: number) => w / 2 + (x - fx) * zoom;
  const Y = (y: number) => top + (h - top) / 2 - 34 + (y - fy) * zoom;
  if (lt >= t1) {
    ctx.beginPath();
    ctx.rect(X(bx), Y(by), S * zoom, S * zoom);
    ctx.fillStyle = theme.accent;
    ctx.fill();
    stroke(ctx, 7);
  }
  if (lt >= t0) {
    const q = spring(lt - t0);
    const ss = s * zoom * Math.max(0, q);
    ctx.beginPath();
    ctx.rect(X(sx + s / 2) - ss / 2, Y(sy + s / 2) - ss / 2, ss, ss);
    ctx.fillStyle = PAINT.gold;
    ctx.fill();
    stroke(ctx, 6);
    // the small square's label: inside it while close, then on a leader line when it is tiny
    const lab = `${l.small.label}: ${l.small.text ?? l.small.value}`;
    if (k < 0.3) {
      const fit = fitLines(ctx, lab, 58, s * zoom - 40, 3, 30);
      drawText(ctx, {text: fit.text, x: X(sx + s / 2), y: centred(Y(sy + s / 2), fit.size, fit.lines.length), size: fit.size}, NONE);
    } else {
      const room = Math.max(120, X(bx) - 60);
      const fit = fitLines(ctx, lab, 48, room, 3, 26);
      const ly = Y(sy + s / 2);
      ctx.beginPath();
      ctx.moveTo(X(sx), ly);
      ctx.lineTo(Math.max(40 + room, X(bx) - 24), ly);
      stroke(ctx, 4);
      drawText(ctx, {text: fit.text, x: 28, y: centred(ly, fit.size, fit.lines.length), size: fit.size, align: 'left', box: true}, theme.card);
    }
  }
  if (k >= 0.92) {
    const lab = `${l.big.label}: ${l.big.text ?? l.big.value}`;
    popIn(ctx, X(bx + S / 2), Y(by + S * 0.32), lt - t1 - 1, () => {
      const fit = fitLines(ctx, lab, 72, S - 60, 2, 34);
      ctx.font = `${fit.size}px ${FONT}`;
      for (const [i, line] of fit.lines.entries()) {
        const lw = ctx.measureText(line).width;
        outlined(ctx, line, Math.round(X(bx + S / 2) - lw / 2), Math.round(Y(by + S * 0.3) + i * fit.size * 1.1), fit.size, PAINT.white);
      }
    });
  }
  if (l.verdict && lt >= t1 + 1.4) {
    const fit = fitLines(ctx, l.verdict, 54, w - 100, 1, 30);
    popIn(ctx, w / 2, h - 90, lt - t1 - 1.4, () => drawText(ctx, {text: fit.text, x: w / 2, y: h - (l.source ? 60 : 30), size: fit.size, box: true}, theme.card));
  }
  source(ctx, l.source, w, h);
};

// ---------------------------------------------------------------- donut
export const paintDonut = (ctx: CanvasRenderingContext2D, l: DonutLayer, w: number, h: number, lt: number, theme: Theme) => {
  bg(ctx, w, h, theme);
  const top = heading(ctx, l.title, w, theme);
  const n = l.items.length;
  const slot = w / n;
  const R = Math.min((h - top - 130) / 2, slot * 0.4);
  const cy = top + 20 + R;
  l.items.forEach((it, i) => {
    const cx = slot * (i + 0.5);
    const since = lt - when(l.times, i, 1.6);
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.arc(cx, cy, R * 0.6, Math.PI * 2, 0, true);
    ctx.closePath();
    ctx.fillStyle = PAINT.silver;
    ctx.fill();
    stroke(ctx, 6);
    if (since < 0) return;
    const p = easeOut(clamp01(since / 0.9));
    const a0 = -Math.PI / 2;
    const a1 = a0 + (Math.PI * 2 * it.value * p) / 100;
    ctx.beginPath();
    ctx.arc(cx, cy, R, a0, a1);
    ctx.arc(cx, cy, R * 0.6, a1, a0, true);
    ctx.closePath();
    ctx.fillStyle = it.color ?? theme.accent;
    ctx.fill();
    stroke(ctx, 6);
    const landed = p >= 1;
    const txt = landed ? it.text ?? `${it.value}%` : `${Math.round(it.value * p)}%`;
    drawText(ctx, {text: txt, x: cx, y: cy + R * 0.14, size: fitSize(ctx, it.text ?? `${it.value}%`, R * 0.5, R * 1.1, 28)}, NONE);
    const fit = fitLines(ctx, it.label, 50, slot - 40, 2, 28);
    popIn(ctx, cx, cy + R + 50, since - 0.2, () => since >= 0.2 && drawText(ctx, {text: fit.text, x: cx, y: cy + R + 62, size: fit.size}, NONE));
  });
  source(ctx, l.source, w, h);
};

// ---------------------------------------------------------------- funnel
export const paintFunnel = (ctx: CanvasRenderingContext2D, l: FunnelLayer, w: number, h: number, lt: number, theme: Theme) => {
  bg(ctx, w, h, theme);
  const top = heading(ctx, l.title, w, theme) + 8;
  const n = l.stages.length;
  const bottom = h - (l.source ? 56 : 24);
  const cx = w * 0.3;
  const wide = w * 0.5;
  const narrow = wide * 0.08;
  const H = bottom - top;
  const halfW = (y: number) => {
    const u = clamp01((y - top) / (H * 0.86));
    return ((wide - narrow) * (1 - u) ** 1.4 + narrow) / 2;
  };
  ctx.beginPath();
  for (let y = top; y <= bottom; y += 12) ctx.lineTo(cx - halfW(y), y);
  for (let y = bottom; y >= top; y -= 12) ctx.lineTo(cx + halfW(y), y);
  ctx.closePath();
  ctx.fillStyle = PAINT.ice;
  ctx.fill();
  stroke(ctx, 6);
  // people pour in at the top; most stop at each stage, and very few come out of the bottom
  const start = when(l.times, 0, 1);
  const N = 70;
  for (let i = 0; i < N; i++) {
    const speed = 0.16 + noise(i) * 0.1;
    const u = (((lt - start) * speed + noise(i * 2.3)) % 1 + 1) % 1;
    const reach = i % 17 === 0 ? 1 : i % 5 === 0 ? 0.72 : 0.36 + noise(i * 5) * 0.2;
    if (lt < start) continue;
    const uu = Math.min(u * 1.3, reach);
    const y = top + uu * H;
    const x = cx + (noise(i * 9.1) - 0.5) * 1.7 * halfW(y);
    drawIcon(ctx, 'person', Math.round(x), Math.round(y), 30, i % 17 === 0 ? PAINT.gold : PAINT.white, 2);
  }
  l.stages.forEach((text, i) => {
    const since = lt - when(l.times, i, 1.3);
    const y = top + ((i + 0.55) * H) / n;
    const lx = w * 0.58;
    ctx.save();
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.moveTo(cx + halfW(y) + 8, y);
    ctx.lineTo(lx - 14, y);
    stroke(ctx, 3, since >= 0 ? PAINT.black : PAINT.silver);
    ctx.restore();
    if (since < 0) return;
    const fit = fitLines(ctx, text, 54, w - lx - 24, 2, 28);
    popIn(ctx, lx, y, since, () => drawText(ctx, {text: fit.text, x: lx, y: centred(y, fit.size, fit.lines.length), size: fit.size, align: 'left', color: i === n - 1 ? RED : PAINT.black}, NONE));
  });
  source(ctx, l.source, w, h);
};

// ---------------------------------------------------------------- loop
export const paintLoop = (ctx: CanvasRenderingContext2D, l: LoopLayer, w: number, h: number, lt: number, theme: Theme) => {
  bg(ctx, w, h, theme);
  const top = heading(ctx, l.title, w, theme);
  const n = l.steps.length;
  const cx = w / 2;
  const cy = top + (h - top - (l.source ? 30 : 0)) / 2;
  const R = Math.min((h - top) * 0.33, w * 0.2);
  const angle = (i: number) => -Math.PI / 2 + (i / n) * Math.PI * 2;
  const last = when(l.times, n - 1, 1.5);
  const first = when(l.times, 0, 1.5);
  // the ring, drawn a bit further round with each step
  let reached = 0;
  l.steps.forEach((_, i) => {
    if (lt >= when(l.times, i, 1.5)) reached = i + 1;
  });
  const sweep = reached >= n ? Math.PI * 2 * easeOut(clamp01((lt - last) / 0.5)) * (1 / n) + (Math.PI * 2 * (n - 1)) / n : (Math.PI * 2 * Math.max(0, reached - 1)) / n;
  ctx.beginPath();
  ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + sweep);
  stroke(ctx, 12, theme.accent);
  // arrowheads where the ring has passed, then coins running round it, faster and faster once the loop is closed
  for (let i = 1; i <= n; i++) {
    if (sweep < ((i - 0.02) * Math.PI * 2) / n) continue;
    const a = angle(i) - 0.26;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
    ctx.rotate(a + Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(-22, -16);
    ctx.lineTo(0, 0);
    ctx.lineTo(-22, 16);
    stroke(ctx, 9, theme.accent);
    ctx.restore();
  }
  if (lt >= last + 0.4) {
    const u = lt - last - 0.4;
    const run = 1.6 * u + 0.5 * u * u; // radians, speeding up
    for (let c = 0; c < 3; c++) {
      const a = -Math.PI / 2 + run + (c / 3) * Math.PI * 2;
      drawIcon(ctx, 'coin', cx + Math.cos(a) * R, cy + Math.sin(a) * R, 52, PAINT.gold, 3);
    }
  }
  l.steps.forEach((text, i) => {
    const since = lt - when(l.times, i, 1.5);
    if (since < 0) return;
    const a = angle(i);
    const bw = Math.min(w * 0.34, 420);
    const x = cx + Math.cos(a) * (R * 1.02 + bw * 0.58);
    const y = cy + Math.sin(a) * R * 1.02;
    const fit = fitLines(ctx, text, 46, bw - 30, 3, 26);
    const bh = fit.lines.length * fit.size * 1.1 + 28;
    const tx = Math.max(bw / 2 + 12, Math.min(w - bw / 2 - 12, x));
    popIn(ctx, tx, y, since, () => {
      ctx.beginPath();
      ctx.rect(tx - bw / 2, y - bh / 2, bw, bh);
      ctx.fillStyle = PAINT.white;
      ctx.fill();
      stroke(ctx, 6);
      drawText(ctx, {text: fit.text, x: tx, y: centred(y, fit.size, fit.lines.length), size: fit.size}, NONE);
    });
  });
  if (l.center && lt >= first) {
    const fit = fitLines(ctx, l.center, 58, R * 1.3, 3, 28);
    drawText(ctx, {text: fit.text, x: cx, y: centred(cy, fit.size, fit.lines.length), size: fit.size, color: theme.accent}, NONE);
  }
  source(ctx, l.source, w, h);
};

// ---------------------------------------------------------------- burn
const flame = (ctx: CanvasRenderingContext2D, x: number, y: number, fw: number, fh: number, lt: number, seed: number) => {
  // three tongues of fire, flickering smoothly
  for (const [scale, color] of [[1, '#e8481c'], [0.68, '#f59b1a'], [0.38, '#ffe35a']] as [number, string][]) {
    const fwS = fw * scale;
    const fhS = fh * scale;
    ctx.beginPath();
    ctx.moveTo(x - fwS / 2, y);
    const parts = 5;
    for (let i = 0; i <= parts; i++) {
      const u = i / parts;
      const px = x - fwS / 2 + fwS * u;
      const tip = Math.sin(u * Math.PI) * fhS * (0.7 + 0.3 * Math.sin(lt * 7 + seed + i * 1.9));
      ctx.lineTo(px + Math.sin(lt * 5 + i + seed) * 6, y - tip);
      ctx.lineTo(px + fwS / (2 * parts), y - tip * 0.55);
    }
    ctx.lineTo(x + fwS / 2, y);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
};
export const paintBurn = (ctx: CanvasRenderingContext2D, l: BurnLayer, w: number, h: number, lt: number, theme: Theme) => {
  bg(ctx, w, h, theme);
  const top = heading(ctx, l.title, w, theme);
  const n = l.items.length;
  const slot = w / n;
  const ground = h - (l.source ? 150 : 120);
  const biggest = Math.max(...l.items.map((it) => it.value));
  ctx.beginPath();
  ctx.moveTo(30, ground);
  ctx.lineTo(w - 30, ground);
  stroke(ctx, 5);
  l.items.forEach((it, i) => {
    const since = lt - when(l.times, i, 2);
    if (since < 0) return;
    const cx = slot * (i + 0.5);
    const maxH = (ground - top - 150) * (0.35 + 0.65 * (it.value / biggest));
    const bw = Math.min(slot * 0.56, 330);
    // the stack appears, catches, and burns down to about 60% of its height
    const grow = easeOut(clamp01(since / 0.3));
    const burnt = 1 - 0.4 * clamp01((since - 0.5) / 5);
    const sh = maxH * grow * burnt;
    const notes = Math.max(1, Math.round(sh / 22));
    for (let k = 0; k < notes; k++) {
      const y = ground - (k + 1) * (sh / notes);
      ctx.beginPath();
      ctx.rect(cx - bw / 2 + (noise(k + i * 11) - 0.5) * 12, y, bw, sh / notes);
      ctx.fillStyle = k % 2 ? '#3f9b3f' : '#8fd18f';
      ctx.fill();
      stroke(ctx, 3);
    }
    if (since > 0.25) {
      const fk = easeOut(clamp01((since - 0.25) / 0.5));
      flame(ctx, cx, ground - sh + 8, bw * 1.1, Math.min(150, 80 + maxH * 0.4) * fk, lt, i * 3.7);
      // embers
      for (let e = 0; e < 8; e++) {
        const u = ((lt * (0.35 + noise(e) * 0.25) + noise(e * 3)) % 1 + 1) % 1;
        ctx.fillStyle = e % 2 ? '#f59b1a' : '#e8481c';
        ctx.fillRect(Math.round(cx + (noise(e * 7 + i) - 0.5) * bw + Math.sin(lt * 3 + e) * 14), Math.round(ground - sh - 40 - u * 200), 6, 6);
      }
    }
    const lab = fitLines(ctx, it.label, 46, slot - 30, 1, 26);
    drawText(ctx, {text: lab.text, x: cx, y: ground + 48, size: lab.size}, NONE);
    if (it.text) popIn(ctx, cx, ground + 100, since - 0.3, () => since >= 0.3 && drawText(ctx, {text: it.text!, x: cx, y: ground + 102, size: fitSize(ctx, it.text!, 52, slot - 30), color: RED}, NONE));
  });
  source(ctx, l.source, w, h);
};

// ---------------------------------------------------------------- flip
export const paintFlip = (ctx: CanvasRenderingContext2D, l: FlipLayer, w: number, h: number, lt: number, theme: Theme) => {
  bg(ctx, w, h, theme);
  const top = heading(ctx, l.title, w, theme);
  const at = l.flipAt ?? 2.5;
  const p = easeInOut(clamp01((lt - at) / 0.5));
  const front = p < 0.5;
  const sx = Math.max(0.01, Math.abs(Math.cos(p * Math.PI)));
  const cw = Math.min(w * 0.72, 980);
  const chh = Math.min(h - top - 70, cw * 0.56);
  const cx = w / 2;
  const cy = top + (h - top) / 2 - 6;
  const side = front ? l.front : l.back;
  // pops up at the start
  const enter = lt < 0.25 ? 0.8 + 0.2 * easeOut(lt / 0.25) : 1;
  ctx.save();
  ctx.translate(Math.round(cx), Math.round(cy));
  ctx.scale(sx * enter, enter);
  ctx.beginPath();
  ctx.rect(-cw / 2, -chh / 2, cw, chh);
  ctx.fillStyle = front ? PAINT.cream : '#e6f6e6';
  ctx.fill();
  stroke(ctx, 8, front ? PAINT.black : '#2a9d3a');
  if (side.kicker) drawText(ctx, {text: side.kicker, x: 0, y: -chh / 2 + 62, size: 40, color: front ? PAINT.gray : '#2a9d3a'}, NONE);
  const fit = fitLines(ctx, side.text, 78, cw - 90, 4, 34);
  drawText(ctx, {text: fit.text, x: 0, y: centred(side.kicker ? 22 : 0, fit.size, fit.lines.length), size: fit.size}, NONE);
  ctx.restore();
  source(ctx, l.source, w, h);
};

// ---------------------------------------------------------------- alerts
export const paintAlerts = (ctx: CanvasRenderingContext2D, l: AlertsLayer, w: number, h: number, lt: number, theme: Theme) => {
  bg(ctx, w, h, theme);
  const ph = h - 40;
  const pw = Math.min(ph * 0.72, w - 80);
  const px = Math.round((w - pw) / 2);
  const py = 20;
  // the phone
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 54);
  ctx.fillStyle = '#16191e';
  ctx.fill();
  stroke(ctx, 7);
  ctx.beginPath();
  ctx.roundRect(px + 16, py + 16, pw - 32, ph - 32, 40);
  const sky = ctx.createLinearGradient(0, py, 0, py + ph);
  sky.addColorStop(0, '#29405f');
  sky.addColorStop(1, '#101a2b');
  ctx.fillStyle = sky;
  ctx.fill();
  ctx.fillStyle = '#16191e';
  ctx.beginPath();
  ctx.roundRect(px + pw / 2 - 80, py + 26, 160, 26, 13);
  ctx.fill();
  if (l.title) drawText(ctx, {text: l.title, x: px + pw / 2, y: py + 106, size: fitSize(ctx, l.title, 44, pw - 80), color: PAINT.white}, NONE);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(px + 16, py + 16, pw - 32, ph - 32, 40);
  ctx.clip();
  // the newest notification slides in at the top and pushes the rest down
  const cards = l.items.map((it) => fitLines(ctx, it.text, 40, pw - 100, 3, 26));
  const heights = cards.map((c) => 74 + c.lines.length * c.size * 1.1);
  const shown: number[] = [];
  l.items.forEach((_, i) => {
    if (lt >= when(l.times, i, 1.2)) shown.push(i);
  });
  let y = py + 140;
  for (const i of [...shown].reverse()) {
    const since = lt - when(l.times, i, 1.2);
    const k = easeOut(clamp01(since / 0.28));
    const isNew = i === shown[shown.length - 1];
    const yy = Math.round(isNew ? y - (1 - k) * (heights[i] + 60) : y - (1 - easeOut(clamp01((lt - when(l.times, shown[shown.length - 1], 1.2)) / 0.28))) * (heights[shown[shown.length - 1]] + 14));
    ctx.save();
    ctx.globalAlpha = isNew ? k : 1;
    ctx.beginPath();
    ctx.roundRect(px + 34, yy, pw - 68, heights[i], 22);
    ctx.fillStyle = '#f4f5f7';
    ctx.fill();
    ctx.fillStyle = theme.accent;
    ctx.beginPath();
    ctx.roundRect(px + 50, yy + 14, 30, 30, 7);
    ctx.fill();
    drawText(ctx, {text: l.items[i].from.toUpperCase(), x: px + 92, y: yy + 40, size: 28, align: 'left', color: PAINT.gray}, NONE);
    drawText(ctx, {text: cards[i].text, x: px + 52, y: yy + 62 + cards[i].size * 0.9, size: cards[i].size, align: 'left', color: PAINT.black}, NONE);
    ctx.restore();
    y += heights[i] + 14;
  }
  ctx.restore();
  source(ctx, l.source, w, h);
};

// ---------------------------------------------------------------- press
export const paintPress = (ctx: CanvasRenderingContext2D, l: PressLayer, w: number, h: number, lt: number, theme: Theme) => {
  ctx.fillStyle = '#20242a';
  ctx.fillRect(0, 0, w, h);
  l.pages.forEach((pg, i) => {
    const since = lt - when(l.times, i, 2);
    if (since < 0) return;
    const k = easeOut(clamp01(since / 0.6));
    const spin = (1 - k) * Math.PI * 5;
    const scale = 0.04 + 0.96 * k;
    const pw = Math.min(w * 0.72, h * 1.05);
    const phh = h * 0.92;
    ctx.save();
    ctx.translate(Math.round(w / 2 + (i % 2 ? 14 : -14) * i), Math.round(h / 2));
    ctx.rotate(spin + (i % 2 ? 0.02 : -0.02) * (i + 1));
    ctx.scale(scale, scale);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(-pw / 2 + 14, -phh / 2 + 18, pw, phh);
    ctx.beginPath();
    ctx.rect(-pw / 2, -phh / 2, pw, phh);
    ctx.fillStyle = '#f5f1e6';
    ctx.fill();
    stroke(ctx, 5);
    const mast = pg.paper.toUpperCase();
    drawText(ctx, {text: mast, x: 0, y: -phh / 2 + 92, size: fitSize(ctx, mast, 92, pw - 60), color: PAINT.black}, NONE);
    ctx.fillStyle = PAINT.black;
    ctx.fillRect(-pw / 2 + 28, -phh / 2 + 112, pw - 56, 6);
    if (pg.date) drawText(ctx, {text: pg.date, x: 0, y: -phh / 2 + 152, size: 30, color: PAINT.gray}, NONE);
    ctx.fillRect(-pw / 2 + 28, -phh / 2 + 166, pw - 56, 3);
    const fit = fitLines(ctx, pg.text, 96, pw - 70, 4, 40);
    const headTop = -phh / 2 + 186 + fit.size;
    drawText(ctx, {text: fit.text, x: 0, y: headTop, size: fit.size, color: PAINT.black}, NONE);
    // columns of grey lines stand for the body text: nothing readable is invented
    const colTop = headTop + fit.lines.length * fit.size * 1.1 + 6;
    ctx.fillStyle = '#b9b5a8';
    for (let c = 0; c < 3; c++) {
      const cw = (pw - 100) / 3;
      const x0 = -pw / 2 + 30 + c * (cw + 20);
      for (let y = colTop; y < phh / 2 - 26; y += 18) ctx.fillRect(x0, y, cw * (0.8 + 0.2 * noise(c * 31 + y)), 7);
    }
    ctx.restore();
  });
  source(ctx, l.source, w, h);
};

// ---------------------------------------------------------------- scorecard
// A table the viewer comes back to: earlier rows stay filled, the row being read lights up and its cells stamp on.
export const paintScorecard = (ctx: CanvasRenderingContext2D, l: ScorecardLayer, w: number, h: number, lt: number, theme: Theme) => {
  bg(ctx, w, h, theme);
  const top = heading(ctx, l.title, w, theme);
  const n = l.rows.length;
  const bottom = h - (l.source ? 50 : 22);
  const headH = 76;
  const rowH = Math.min(120, (bottom - top - headH) / n);
  const labelW = w * 0.3;
  const colW = (w - labelW - 50) / 2;
  const x0 = 25;
  const X = [x0 + labelW, x0 + labelW + colW];
  const from = l.from ?? 0;
  l.columns.forEach((c, i) => {
    ctx.beginPath();
    ctx.rect(X[i], top, colW, headH);
    ctx.fillStyle = i ? '#1f4e8c' : theme.accent;
    ctx.fill();
    stroke(ctx, 5);
    drawText(ctx, {text: c, x: X[i] + colW / 2, y: top + 54, size: fitSize(ctx, c, 48, colW - 20), color: PAINT.white}, NONE);
  });
  const timeOf = (i: number, side: number) => when(l.times, (i - from) * 2 + side, 1.2);
  let current = -1;
  l.rows.forEach((_, i) => {
    if (i >= from && lt >= timeOf(i, 0)) current = i;
  });
  l.rows.forEach((r, i) => {
    const y = top + headH + i * rowH;
    if (i === current) {
      ctx.fillStyle = '#fff1a8';
      ctx.fillRect(x0, y, w - 50, rowH);
    }
    ctx.beginPath();
    ctx.rect(x0, y, labelW, rowH);
    ctx.rect(X[0], y, colW, rowH);
    ctx.rect(X[1], y, colW, rowH);
    stroke(ctx, 4);
    const lab = fitLines(ctx, r.label, 44, labelW - 24, 2, 24);
    drawText(ctx, {text: lab.text, x: x0 + labelW / 2, y: centred(y + rowH / 2, lab.size, lab.lines.length), size: lab.size, color: i === current ? PAINT.black : PAINT.gray}, NONE);
    [r.left, r.right].forEach((cell, side) => {
      if (!cell) return;
      const since = i < from ? 9 : lt - timeOf(i, side);
      if (since < 0) return;
      const cx = X[side] + colW / 2;
      const cy = y + rowH / 2;
      const fit = fitLines(ctx, cell, 46, colW - 26, 2, 24);
      const k = since < 0.16 ? 1.8 - 0.8 * easeOut(since / 0.16) : 1;
      ctx.save();
      ctx.translate(Math.round(cx), Math.round(cy));
      ctx.scale(k, k);
      drawText(ctx, {text: fit.text, x: 0, y: centred(0, fit.size, fit.lines.length), size: fit.size, color: PAINT.black}, NONE);
      ctx.restore();
    });
  });
  source(ctx, l.source, w, h);
};

// ---------------------------------------------------------------- end card
// The frames sit where YouTube's end-screen elements go: a video on the right, the subscribe circle under Paige's words.
export const paintEndCard = (ctx: CanvasRenderingContext2D, l: EndCardLayer, w: number, h: number, lt: number, theme: Theme) => {
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, 0, w, h);
  const k = easeOut(clamp01(lt / 0.4));
  const vw = 880;
  const vh = Math.round((vw * 9) / 16);
  const vx = Math.round(w - vw - 90 + (1 - k) * 900);
  const vy = 170;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(vx + 12, vy + 14, vw, vh);
  ctx.beginPath();
  ctx.rect(vx, vy, vw, vh);
  ctx.fillStyle = '#20242a';
  ctx.fill();
  stroke(ctx, 8, PAINT.white);
  drawText(ctx, {text: l.next ?? 'Watch next', x: vx + vw / 2, y: vy + vh / 2 + 18, size: 64, color: PAINT.white}, NONE);
  drawText(ctx, {text: l.title ?? 'Next video', x: vx + vw / 2, y: vy - 34, size: 66, box: true}, theme.card);
  const since = lt - 0.5;
  if (since >= 0) {
    const cx = vx + vw / 2;
    const cy = vy + vh + 130;
    const q = since < 0.22 ? 0.6 + 0.4 * easeOut(since / 0.22) : 1;
    ctx.save();
    ctx.translate(Math.round(cx), Math.round(cy));
    ctx.scale(q, q);
    ctx.beginPath();
    ctx.arc(0, 0, 92, 0, Math.PI * 2);
    ctx.fillStyle = '#20242a';
    ctx.fill();
    stroke(ctx, 8, PAINT.white);
    drawText(ctx, {text: 'Subscribe', x: 0, y: 12, size: 42, color: PAINT.white}, NONE);
    ctx.restore();
  }
};

// ---------------------------------------------------------------- tug
export const paintTug = (ctx: CanvasRenderingContext2D, l: TugLayer, w: number, h: number, lt: number, theme: Theme) => {
  bg(ctx, w, h, theme);
  const top = heading(ctx, l.title, w, theme);
  const ground = h - (l.source ? 130 : 100);
  ctx.fillStyle = PAINT.grass;
  ctx.fillRect(0, ground, w, 30);
  ctx.beginPath();
  ctx.moveTo(0, ground);
  ctx.lineTo(w, ground);
  stroke(ctx, 5);
  // where the flag is, -1 (all the way to the left team) to 1
  let pos = 0;
  let cur = -1;
  l.steps.forEach((s, i) => {
    const since = lt - when(l.times, i, 1.6);
    if (since < 0) return;
    pos += (s.pos - pos) * spring(since);
    cur = i;
  });
  const dx = pos * w * 0.14;
  const ry = ground - 120;
  const lean = pos * 0.1;
  ctx.beginPath();
  ctx.moveTo(30, ry);
  for (let x = 30; x <= w - 30; x += 24) ctx.lineTo(x, ry + Math.sin(x / 40 + lt * 6) * 1.5);
  stroke(ctx, 9, '#8a5a2b');
  // the flag on the rope, and the line it must not cross
  ctx.save();
  ctx.setLineDash([16, 14]);
  ctx.beginPath();
  ctx.moveTo(w / 2, ground);
  ctx.lineTo(w / 2, top + 10);
  stroke(ctx, 3, PAINT.gray);
  ctx.restore();
  const fx = w / 2 + dx;
  ctx.beginPath();
  ctx.moveTo(fx, ry);
  ctx.lineTo(fx, ry + 80);
  stroke(ctx, 6);
  ctx.beginPath();
  ctx.moveTo(fx, ry + 20);
  ctx.lineTo(fx + 66, ry + 44);
  ctx.lineTo(fx, ry + 70);
  ctx.closePath();
  ctx.fillStyle = theme.accent;
  ctx.fill();
  stroke(ctx, 5);
  // the teams
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const x = w / 2 + dx + side * (w * 0.2 + i * w * 0.075);
      ctx.save();
      ctx.translate(Math.round(x), Math.round(ground - 70));
      ctx.rotate(side * 0.2 + lean * (side > 0 ? -1 : -1));
      drawIcon(ctx, 'person', 0, 0, 150, side < 0 ? PAINT.ice : PAINT.cream, 5);
      ctx.restore();
    }
    const team = side < 0 ? l.left : l.right;
    drawText(ctx, {text: team, x: w / 2 + side * w * 0.26, y: top + 50, size: fitSize(ctx, team, 60, w * 0.4), color: side < 0 ? '#1f4e8c' : RED}, NONE);
  }
  if (cur >= 0 && l.steps[cur].label) {
    const text = l.steps[cur].label!;
    popIn(ctx, w / 2, ground + 60, lt - when(l.times, cur, 1.6), () => drawText(ctx, {text, x: w / 2, y: ground + 72, size: fitSize(ctx, text, 56, w - 80)}, NONE));
  }
  source(ctx, l.source, w, h);
};
