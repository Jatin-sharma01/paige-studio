// Things slammed or drawn over any scene (scene.stamps, scene.marks): a rubber stamp that hits and settles, a red
// lawn sign that drops in on its post, a price tag that swings on its string, and pen marks (circle, arrow,
// underline) that draw themselves. Positions are 1920x1080 pixels.
import {tone} from '../library';
import type {SceneMark, Stamp, Theme} from '../schema';
import {PAINT} from './palette';
import {FONT, drawText} from './scenery';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (v: number) => 1 - (1 - v) ** 3;
const NONE = {fill: 'transparent', line: 'transparent', text: PAINT.black};

const textW = (ctx: CanvasRenderingContext2D, text: string, size: number) => {
  ctx.font = `${size}px ${FONT}`;
  return Math.max(...text.split('\n').map((l) => ctx.measureText(l).width));
};

// a comic explosion: a spiky star, used by stamps and by the balloon that bursts
export const drawBurst = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string, points = 12) => {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 ? r * (0.62 + 0.1 * Math.sin(i * 2.7)) : r * (1 + 0.1 * Math.sin(i * 1.9));
    ctx.lineTo(x + Math.cos(a) * rr * 1.25, y + Math.sin(a) * rr * 0.85);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = PAINT.black;
  ctx.lineWidth = 8;
  ctx.lineJoin = 'round';
  ctx.stroke();
};

const drawStamp = (ctx: CanvasRenderingContext2D, s: Stamp, since: number, theme: Theme) => {
  const color = tone(s.color, theme, '#d01818');
  const size = s.size ?? 84;
  const x = s.x ?? 1300;
  const y = s.y ?? 300;
  const lines = s.text.split('\n').length;
  ctx.save();
  if (s.style === 'name') {
    // a lower-third name tag: slides in from the left edge; first line the name, the rest the role and year
    const [name, ...rest] = s.text.split('\n');
    const role = rest.join(' · ');
    const ns = s.size ?? 64;
    const rs = Math.round(ns * 0.58);
    const nw = Math.max(textW(ctx, name, ns), role ? textW(ctx, role, rs) : 0) + 90;
    const bh = ns * 1.25 + (role ? rs * 1.3 : 0) + 20;
    const lx = s.x ?? 0;
    const ty = (s.y ?? 930) - bh;
    const k = easeOut(clamp01(since / 0.35));
    ctx.translate(Math.round(lx - (1 - k) * (nw + 40)), 0);
    ctx.fillStyle = PAINT.white;
    ctx.fillRect(0, ty, nw, bh);
    ctx.fillStyle = color;
    ctx.fillRect(0, ty, 18, bh);
    ctx.strokeStyle = PAINT.black;
    ctx.lineWidth = 6;
    ctx.strokeRect(-6, ty, nw + 6, bh);
    drawText(ctx, {text: name, x: 44, y: ty + 12 + ns * 0.95, size: ns, align: 'left'}, NONE);
    if (role) drawText(ctx, {text: role, x: 44, y: ty + 12 + ns * 1.25 + rs * 0.95, size: rs, align: 'left', color: PAINT.gray}, NONE);
    ctx.restore();
    return;
  }
  ctx.translate(x, y);
  if (s.style === 'burst') {
    // punches out from nothing with an overshoot
    const k = since < 0.2 ? 0.2 + 1.05 * easeOut(since / 0.2) : since < 0.32 ? 1.25 - 0.25 * ((since - 0.2) / 0.12) : 1;
    ctx.rotate(((s.rot ?? -6) * Math.PI) / 180);
    ctx.scale(k, k);
    const w = textW(ctx, s.text, size);
    drawBurst(ctx, 0, 0, Math.max(w * 0.72, size * 1.5), s.color ? color : PAINT.gold);
    drawText(ctx, {text: s.text, x: 0, y: size * 0.32 - ((lines - 1) * size * 1.1) / 2, size, color: '#d01818'}, NONE);
  } else if (s.style === 'speech') {
    const k = since < 0.2 ? 0.6 + 0.4 * easeOut(since / 0.2) : 1;
    ctx.scale(k, k);
    const w = textW(ctx, s.text, size) + 70;
    const h = size * 1.1 * lines + 46;
    const dir = s.side === 'right' ? 1 : -1;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, 34);
    ctx.fillStyle = PAINT.white;
    ctx.fill();
    ctx.strokeStyle = PAINT.black;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(dir * w * 0.18, h / 2 - 3);
    ctx.lineTo(dir * w * 0.42, h / 2 + 62);
    ctx.lineTo(dir * w * 0.34, h / 2 - 3);
    ctx.fillStyle = PAINT.white;
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(dir * w * 0.18 - dir * 2, h / 2 - 9, dir * w * 0.16 + dir * 4, 12);
    drawText(ctx, {text: s.text, x: 0, y: -h / 2 + 22 + size * 0.95, size, color: PAINT.black}, NONE);
  } else if (s.style === 'sticky') {
    // slapped on, a corner lifting a little
    const k = since < 0.16 ? 1.5 - 0.5 * easeOut(since / 0.16) : 1;
    ctx.rotate(((s.rot ?? 3) * Math.PI) / 180);
    ctx.scale(k, k);
    const w = Math.max(textW(ctx, s.text, size) + 70, size * 3.4);
    const h = Math.max(size * 1.1 * lines + 70, size * 2.6);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(-w / 2 + 10, -h / 2 + 12, w, h);
    ctx.fillStyle = '#ffe873';
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = '#f2d43c';
    ctx.fillRect(-w / 2, -h / 2, w, 22);
    drawText(ctx, {text: s.text, x: 0, y: size * 0.34 - ((lines - 1) * size * 1.1) / 2, size, color: PAINT.black}, NONE);
  } else if (s.style === 'sign') {
    // drops from above, bounces once on its post
    const k = clamp01(since / 0.45);
    const fall = k < 0.7 ? -700 * (1 - k / 0.7) ** 2 : Math.sin(((k - 0.7) / 0.3) * Math.PI) * -22;
    ctx.translate(0, fall);
    ctx.rotate(((s.rot ?? -3) * Math.PI) / 180);
    const w = textW(ctx, s.text, size) + 90;
    const h = size * 1.15 * lines + 60;
    ctx.fillStyle = PAINT.white;
    ctx.fillRect(-14, h / 2 - 4, 28, 330);
    ctx.strokeStyle = PAINT.black;
    ctx.lineWidth = 6;
    ctx.strokeRect(-14, h / 2 - 4, 28, 330);
    ctx.fillStyle = color;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.lineWidth = 9;
    ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.strokeStyle = PAINT.white;
    ctx.lineWidth = 5;
    ctx.strokeRect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28);
    drawText(ctx, {text: s.text, x: 0, y: -h / 2 + 30 + size * 0.95, size, color: PAINT.white}, NONE);
  } else if (s.style === 'tag') {
    // swings in from its string and settles
    const k = since;
    const swing = Math.exp(-k * 3.2) * Math.sin(k * 9) * 26;
    ctx.rotate((((s.rot ?? 8) + swing) * Math.PI) / 180);
    const w = textW(ctx, s.text, size) + 110;
    const h = size * 1.15 * lines + 40;
    ctx.beginPath();
    ctx.moveTo(0, -140);
    ctx.lineTo(-w / 2 + 50, -h / 2);
    ctx.strokeStyle = PAINT.black;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-w / 2, -h / 2 + h * 0.28);
    ctx.lineTo(-w / 2 + 50, -h / 2);
    ctx.lineTo(w / 2, -h / 2);
    ctx.lineTo(w / 2, h / 2);
    ctx.lineTo(-w / 2 + 50, h / 2);
    ctx.lineTo(-w / 2, h / 2 - h * 0.28);
    ctx.closePath();
    ctx.fillStyle = s.color ? color : PAINT.cream;
    ctx.fill();
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-w / 2 + 40, 0, 11, 0, Math.PI * 2);
    ctx.fillStyle = PAINT.white;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.stroke();
    drawText(ctx, {text: s.text, x: 22, y: -h / 2 + 20 + size * 0.95, size, color: PAINT.black}, NONE);
  } else {
    // a rubber stamp: comes down big, hits, settles slightly rotated
    const k = since < 0.22 ? 2.2 - 1.2 * easeOut(since / 0.22) : 1;
    ctx.rotate(((s.rot ?? -10) * Math.PI) / 180);
    ctx.scale(k, k);
    ctx.globalAlpha = clamp01(since / 0.08) * 0.93;
    const w = textW(ctx, s.text, size) + 70;
    const h = size * 1.15 * lines + 40;
    ctx.strokeStyle = color;
    ctx.lineWidth = 11;
    ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.lineWidth = 4;
    ctx.strokeRect(-w / 2 + 13, -h / 2 + 13, w - 26, h - 26);
    drawText(ctx, {text: s.text, x: 0, y: -h / 2 + 20 + size * 0.95, size, color}, NONE);
  }
  ctx.restore();
};

const drawMark = (ctx: CanvasRenderingContext2D, m: SceneMark, since: number, theme: Theme) => {
  const p = easeOut(clamp01(since / (m.dur ?? 0.5)));
  const [x, y, w, h] = m.box;
  ctx.save();
  if (m.type === 'spot') {
    // the room goes dark except for a pool of light that closes in on the box
    const grow = 1 + (1 - p) * 0.9;
    ctx.fillStyle = `rgba(0,0,0,${(0.68 * clamp01(since / 0.25)).toFixed(3)})`;
    ctx.beginPath();
    ctx.rect(0, 0, 1920, 1080);
    ctx.ellipse(x + w / 2, y + h / 2, (w / 2) * grow + 12, (h / 2) * grow + 12, 0, 0, Math.PI * 2);
    ctx.fill('evenodd');
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, (w / 2) * grow + 12, (h / 2) * grow + 12, 0, 0, Math.PI * 2);
    ctx.strokeStyle = PAINT.white;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();
    return;
  }
  ctx.strokeStyle = tone(m.color, theme, '#d01818');
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  if (m.type === 'circle') {
    const n = 54;
    for (let i = 0; i <= n * p; i++) {
      const a = -Math.PI * 0.6 + (i / n) * Math.PI * 2.15;
      const wob = 1 + 0.05 * Math.sin(i * 0.8);
      const px = x + w / 2 + Math.cos(a) * (w / 2 + 16) * wob;
      const py = y + h / 2 + Math.sin(a) * (h / 2 + 12) * wob;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  } else if (m.type === 'underline') {
    ctx.moveTo(x, y + h);
    ctx.quadraticCurveTo(x + (w * p) / 2, y + h + 10, x + w * p, y + h - 6 * p);
    ctx.stroke();
  } else {
    // arrow from the box's top-left corner to its bottom-right, head drawn when the shaft lands
    const ex = x + w * p;
    const ey = y + h * p;
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w * 0.6 * p, y + h * 0.05 * p, ex, ey);
    ctx.stroke();
    if (p >= 1) {
      const a = Math.atan2(h * 0.95, w * 0.4);
      ctx.beginPath();
      ctx.moveTo(ex - Math.cos(a - 0.5) * 50, ey - Math.sin(a - 0.5) * 50);
      ctx.lineTo(ex, ey);
      ctx.lineTo(ex - Math.cos(a + 0.5) * 50, ey - Math.sin(a + 0.5) * 50);
      ctx.stroke();
    }
  }
  ctx.restore();
};

export const paintStamps = (ctx: CanvasRenderingContext2D, scene: {stamps?: Stamp[]; marks?: SceneMark[]}, t: number, dur: number, theme: Theme) => {
  for (const m of scene.marks ?? []) if (t >= (m.at ?? 0) && t < (m.until ?? dur + 1)) drawMark(ctx, m, t - (m.at ?? 0), theme);
  for (const s of scene.stamps ?? []) if (t >= (s.at ?? 0) && t < (s.until ?? dur + 1)) drawStamp(ctx, s, t - (s.at ?? 0), theme);
};
