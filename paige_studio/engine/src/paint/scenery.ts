import type {Background, TextItem} from '../schema';
import {H, W} from './PaintCanvas';
import {PAINT} from './palette';

export const FONT = '"Patrick Hand"';

const rect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string) => {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
};

const disc = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string) => {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
};

const cloud = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number) => {
  for (const [dx, dy, r] of [[0, 0, 42], [50, -18, 52], [104, 0, 40], [52, 14, 44]]) {
    disc(ctx, x + dx * s, y + dy * s, r * s, PAINT.white);
  }
};

const groundLine = (ctx: CanvasRenderingContext2D, y: number) => {
  ctx.strokeStyle = PAINT.black;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(0, y);
  ctx.lineTo(W, y);
  ctx.stroke();
};

// Simple MS Paint sets. For a specific place (a palace, a bank, a port), pass
// an image instead: background.image, drawn full size under the canvas.
export const drawBackground = (ctx: CanvasRenderingContext2D, bg: Background | undefined, ground: number) => {
  if (!bg || bg.preset === 'none' || (bg.image && !bg.preset)) return; // the theme backdrop or the image shows through
  const preset = bg.preset ?? 'white';
  const main = bg?.color;
  if (preset === 'white') rect(ctx, 0, 0, W, H, main ?? PAINT.white);
  if (preset === 'outdoor' || preset === 'desert') {
    rect(ctx, 0, 0, W, ground, main ?? PAINT.ice);
    rect(ctx, 0, ground, W, H - ground, preset === 'desert' ? PAINT.cream : PAINT.grass);
    disc(ctx, 1690, 170, 80, PAINT.yellow);
    ctx.strokeStyle = PAINT.yellow;
    ctx.lineWidth = 10;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(1690 + Math.cos(a) * 105, 170 + Math.sin(a) * 105);
      ctx.lineTo(1690 + Math.cos(a) * 150, 170 + Math.sin(a) * 150);
      ctx.stroke();
    }
    if (preset === 'outdoor') {
      cloud(ctx, 260, 170, 1);
      cloud(ctx, 880, 120, 0.8);
    }
    groundLine(ctx, ground);
  }
  if (preset === 'sea') {
    rect(ctx, 0, 0, W, ground - 140, main ?? PAINT.ice);
    rect(ctx, 0, ground - 140, W, H, PAINT.sky);
    ctx.strokeStyle = PAINT.white;
    ctx.lineWidth = 6;
    for (let row = 0; row < 4; row++) {
      for (let x = (row % 2) * 90; x < W; x += 180) {
        ctx.beginPath();
        ctx.arc(x, ground - 80 + row * 70, 30, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      }
    }
    cloud(ctx, 300, 160, 1);
  }
  if (preset === 'dunes') {
    const sky = ctx.createLinearGradient(0, 0, 0, ground);
    sky.addColorStop(0, main ?? '#566e7e');
    sky.addColorStop(1, '#eee3cb');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);
    const ridge = (color: string, start: number, end: number, crest: number) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, start);
      ctx.bezierCurveTo(W*.3, crest, W*.65, start+85, W, end);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.fill();
    };
    ridge('#8c9694', ground-310, ground-245, ground-490);
    ridge('#aa9c83', ground-194, ground-218, ground-355);
    ridge('#bca481', ground-130, ground-175, ground-92);
    ridge('#d8be93', ground-66, ground-97, ground-165);
    ctx.strokeStyle = '#84795062';
    ctx.lineWidth = 3;
    for (let i = 0; i < 34; i++) {
      const x = (i*131+25)%W;
      const y = ground+28+(i*53)%230;
      ctx.beginPath();
      ctx.moveTo(x-6, y-14);
      ctx.quadraticCurveTo(x, y-12, x+5, y);
      ctx.lineTo(x+9, y-19);
      ctx.stroke();
    }
  }
  if (preset === 'room') {
    rect(ctx, 0, 0, W, ground, main ?? PAINT.cream);
    rect(ctx, 0, ground, W, H - ground, PAINT.brown);
    groundLine(ctx, ground);
  }
  if (preset === 'stage') {
    // one theatre set for the cast: white back wall, wooden boards, red curtains and a valance
    rect(ctx, 0, 0, W, H, main ?? PAINT.white);
    rect(ctx, 0, ground, W, H - ground, '#c98a4b');
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let y = ground + 34; y < H; y += 38) {
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
    }
    for (let i = 0; i < 14; i++) {
      const x = (i * 263) % W;
      const y = ground + 34 + (i % 4) * 38;
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 38);
    }
    ctx.stroke();
    groundLine(ctx, ground);
    for (const side of [0, 1]) {
      ctx.fillStyle = '#b3261e';
      ctx.strokeStyle = PAINT.black;
      ctx.lineWidth = 8;
      ctx.beginPath();
      const x0 = side ? W : 0;
      const dir = side ? -1 : 1;
      ctx.moveTo(x0, 0);
      ctx.lineTo(x0 + dir * 190, 0);
      ctx.quadraticCurveTo(x0 + dir * 120, ground * 0.55, x0 + dir * 200, ground + 10);
      ctx.lineTo(x0, ground + 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (const k of [0.3, 0.6]) {
        ctx.moveTo(x0 + dir * 190 * k, 0);
        ctx.quadraticCurveTo(x0 + dir * 140 * k, ground * 0.55, x0 + dir * 190 * k, ground + 10);
      }
      ctx.stroke();
    }
    ctx.fillStyle = '#b3261e';
    ctx.strokeStyle = PAINT.black;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, 70);
    for (let x = W; x >= 0; x -= 160) ctx.quadraticCurveTo(x - 80, 120, x - 160, 70);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  if (preset === 'night') {
    rect(ctx, 0, 0, W, ground, main ?? PAINT.dusk);
    rect(ctx, 0, ground, W, H - ground, PAINT.green);
    disc(ctx, 1640, 180, 70, PAINT.cream);
    disc(ctx, 1670, 160, 62, main ?? PAINT.dusk);
    // fixed star positions so every frame matches
    for (let i = 0; i < 40; i++) {
      const x = (i * 977) % W;
      const y = (i * 331) % Math.max(1, ground - 120);
      disc(ctx, x, y, 4, PAINT.white);
    }
    groundLine(ctx, ground);
  }
};

const lines = (t: string) => t.split('\n');

export type CardStyle = {fill: string; line: string; text: string};
const DEFAULT_CARD: CardStyle = {fill: PAINT.white, line: PAINT.black, text: PAINT.black};

// A board heading that always fits: one line at full size, then one line shrunk to 52, then two lines (down to 40),
// then two lines cut with an ellipsis. Never wider than the board minus a margin, so a long title cannot spill out.
export const fitHeading = (ctx: CanvasRenderingContext2D, text: string, boardW: number, size = 68, minSize = 40) => {
  const maxW = boardW - 100;
  const width = (t: string, s: number) => {
    ctx.font = `${s}px ${FONT}`;
    return ctx.measureText(t).width;
  };
  const clean = text.replace(/\s+/g, ' ').trim();
  for (let s = size; s >= 52; s -= 4) if (width(clean, s) <= maxW) return {text: clean, size: s, lines: 1};
  const wrap = (s: number) => {
    const out: string[] = [];
    for (const word of clean.split(' ')) {
      const cur = out.length ? `${out[out.length - 1]} ${word}` : word;
      if (out.length && width(cur, s) <= maxW) out[out.length - 1] = cur;
      else out.push(word);
    }
    return out;
  };
  for (let s = 60; s >= minSize; s -= 4) {
    const out = wrap(s);
    if (out.length <= 2 && out.every((l) => width(l, s) <= maxW)) return {text: out.join('\n'), size: s, lines: out.length};
  }
  const out = wrap(minSize).slice(0, 2);
  while (out.length && width(`${out[out.length - 1]}…`, minSize) > maxW) out[out.length - 1] = out[out.length - 1].slice(0, -1);
  if (out.length) out[out.length - 1] += '…';
  return {text: out.join('\n'), size: minSize, lines: out.length || 1};
};

export const drawText = (ctx: CanvasRenderingContext2D, item: TextItem, card: CardStyle = DEFAULT_CARD) => {
  const size = item.size ?? 64;
  ctx.font = `${size}px ${FONT}`;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  const ls = lines(item.text);
  const lh = size * 1.1;
  const widths = ls.map((l) => ctx.measureText(l).width);
  const w = Math.ceil(Math.max(...widths) / 2) * 2;
  const align = item.align ?? 'center';
  // Snap the text and its box to whole screen pixels, so they don't shimmer when a camera move or a pop-in
  // would otherwise put them at a fractional position (the box edges and letters re-antialias every frame).
  const m = ctx.getTransform();
  const snap = (v: number, axis: 'x' | 'y') => {
    if (m.b || m.c) return v;
    const a = axis === 'x' ? m.a : m.d;
    const e = axis === 'x' ? m.e : m.f;
    return a ? (Math.round(a * v + e) - e) / a : v;
  };
  const left = snap(align === 'center' ? item.x - w / 2 : align === 'right' ? item.x - w : item.x, 'x');
  const baseY = snap(item.y, 'y');
  item = {...item, y: baseY};
  if (item.box) {
    const pad = size * 0.35;
    rect(ctx, left - pad, item.y - size - pad * 0.4, w + pad * 2, lh * ls.length + pad, card.fill);
    ctx.strokeStyle = card.line;
    ctx.lineWidth = Math.max(4, size / 10);
    ctx.strokeRect(left - pad, item.y - size - pad * 0.4, w + pad * 2, lh * ls.length + pad);
  }
  ctx.fillStyle = item.color ?? card.text;
  ls.forEach((l, i) => {
    const lx = align === 'center' ? left + (w - widths[i]) / 2 : align === 'right' ? left + w - widths[i] : left;
    ctx.fillText(l, snap(lx, 'x'), snap(baseY + i * lh - size * 0.18, 'y'));
  });
};

// Ziro-style year badge, top-left.
// Text that appears partway through a scene pops in over 0.2 s with a small
// overshoot, instead of blinking on in one frame. `since` = seconds since it appeared.
export const popIn = (ctx: CanvasRenderingContext2D, x: number, y: number, since: number, draw: () => void) => {
  if (since >= 0.2) return draw();
  const p = Math.max(0, since / 0.2);
  const k = 0.7 + 0.3 * p + Math.sin(Math.PI * p) * 0.08;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.translate(-x, -y);
  draw();
  ctx.restore();
};

export const drawYearBadge = (ctx: CanvasRenderingContext2D, year: string, card?: CardStyle) => {
  drawText(ctx, {text: year, x: 70, y: 130, size: 72, align: 'left', box: true}, card);
};

// A lower caption card, e.g. "1694: THE BANK OF ENGLAND".
export const drawCaption = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, card?: CardStyle) => {
  drawText(ctx, {text, x, y, size: 58, box: true}, card);
};

// Small source credit, e.g. "Library of Congress", bottom-right of a picture.
export const drawCredit = (ctx: CanvasRenderingContext2D, text: string, right: number, bottom: number) => {
  ctx.font = `30px ${FONT}`;
  const w = ctx.measureText(text).width;
  rect(ctx, right - w - 22, bottom - 44, w + 16, 36, PAINT.black);
  ctx.fillStyle = PAINT.white;
  ctx.textAlign = 'left';
  ctx.fillText(text, right - w - 14, bottom - 16);
};
