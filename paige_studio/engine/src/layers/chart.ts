import {PAINT} from '../paint/palette';
import {FONT, drawText} from '../paint/scenery';
import type {CardLayer, ChartLayer, Theme} from '../schema';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (v: number) => 1 - (1 - v) ** 3;

const fmt = (n: number, decimals = 0) =>
  n.toLocaleString('en-US', {minimumFractionDigits: decimals, maximumFractionDigits: decimals});

// Hand-drawn charts on a paper card. Numbers grow over `dur` seconds.
// Every number must come from a source: put it in `source`.
export const paintChart = (ctx: CanvasRenderingContext2D, l: ChartLayer, w: number, h: number, lt: number, theme: Theme) => {
  const card = theme.card;
  ctx.fillStyle = card.fill;
  ctx.fillRect(0, 0, w, h);
  const p = easeOut(clamp01(lt / (l.dur ?? 1.5)));
  const ink = card.text;
  const top = l.title ? 150 : 60;
  if (l.title) drawText(ctx, {text: l.title, x: w / 2, y: 110, size: 72}, card);
  if (l.source) {
    ctx.font = `30px ${FONT}`;
    ctx.fillStyle = PAINT.gray;
    ctx.textAlign = 'right';
    ctx.fillText(`Source: ${l.source}`, w - 30, h - 16);
    ctx.textAlign = 'left';
  }
  const bottom = h - (l.source ? 110 : 70);

  if (l.chart === 'counter') {
    const v = (l.from ?? 0) + ((l.to ?? 0) - (l.from ?? 0)) * p;
    const text = `${l.prefix ?? ''}${fmt(v, l.decimals)}${l.suffix ?? ''}`;
    const size = Math.min(260, (w * 1.6) / Math.max(4, text.length));
    drawText(ctx, {text, x: w / 2, y: (top + bottom) / 2 + size * 0.35, size, color: ink}, card);
    return;
  }

  const data = l.data ?? [];
  if (!data.length) return;
  const max = Math.max(...data.map((d) => d.value), 0) || 1;
  const left = 80;
  const right = w - 60;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(left, top);
  ctx.lineTo(left, bottom);
  ctx.lineTo(right, bottom);
  ctx.stroke();
  const slot = (right - left) / data.length;

  if (l.chart === 'bars') {
    data.forEach((d, i) => {
      // bars grow one after another
      const stagger = Math.min(0.15, 0.5 / data.length);
      const raw = clamp01(lt / (l.dur ?? 1.5));
      const local = clamp01((raw - i * stagger) / (1 - (data.length - 1) * stagger));
      const bh = ((bottom - top - 70) * d.value) / max * easeOut(local);
      const x = left + slot * i + slot * 0.18;
      const bw = slot * 0.64;
      ctx.fillStyle = d.color ?? (i === data.length - 1 ? theme.accent : theme.map.border);
      ctx.fillRect(x, bottom - bh, bw, bh);
      ctx.strokeStyle = PAINT.black;
      ctx.lineWidth = 5;
      ctx.strokeRect(x, bottom - bh, bw, bh);
      drawText(ctx, {text: d.label, x: x + bw / 2, y: bottom + 48, size: 40}, card);
      if (local > 0.95) drawText(ctx, {text: fmt(d.value), x: x + bw / 2, y: bottom - bh - 14, size: 44}, card);
    });
    return;
  }

  // line: draws itself left to right
  const pts = data.map((d, i) => [left + slot * (i + 0.5), bottom - ((bottom - top - 60) * d.value) / max] as [number, number]);
  const upto = p * (pts.length - 1);
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 10;
  ctx.beginPath();
  pts.forEach(([x, y], i) => {
    if (i > Math.ceil(upto)) return;
    if (i === 0) ctx.moveTo(x, y);
    else if (i <= upto) ctx.lineTo(x, y);
    else {
      const k = upto - (i - 1);
      ctx.lineTo(pts[i - 1][0] + (x - pts[i - 1][0]) * k, pts[i - 1][1] + (y - pts[i - 1][1]) * k);
    }
  });
  ctx.stroke();
  pts.forEach(([x, y], i) => {
    if (i > upto + 0.001) return;
    ctx.beginPath();
    ctx.arc(x, y, 11, 0, Math.PI * 2);
    ctx.fillStyle = theme.accent;
    ctx.fill();
    ctx.strokeStyle = PAINT.black;
    ctx.lineWidth = 4;
    ctx.stroke();
    drawText(ctx, {text: data[i].label, x, y: bottom + 48, size: 38}, card);
  });
};

export const paintCard = (ctx: CanvasRenderingContext2D, l: CardLayer, w: number, h: number, theme: Theme) => {
  ctx.fillStyle = theme.card.fill;
  ctx.fillRect(0, 0, w, h);
  // long lines wrap onto up to three lines and shrink until they fit the card, so text never runs off its edges
  const fit = (text: string, size: number, min: number, maxLines: number) => {
    for (let s = size; ; s -= 4) {
      ctx.font = `${s}px ${FONT}`;
      const out: string[] = [];
      for (const word of text.split(/\s+/)) {
        const line = out.length ? `${out[out.length - 1]} ${word}` : word;
        if (out.length && ctx.measureText(line).width <= w * 0.86) out[out.length - 1] = line;
        else out.push(word);
      }
      if (s <= min || (out.length <= maxLines && out.every((x) => ctx.measureText(x).width <= w * 0.86))) return {text: out.join('\n'), size: s, lines: out.length};
    }
  };
  const main = fit(l.text, l.size ?? 96, 44, 3);
  const sub = l.sub ? fit(l.sub, 52, 30, 2) : null;
  const block = main.size * 1.1 * main.lines + (sub ? 24 + sub.size * 1.1 * sub.lines : 0);
  const top = (h - block) / 2;
  drawText(ctx, {text: main.text, x: w / 2, y: top + main.size * 0.95, size: main.size}, theme.card);
  if (sub) drawText(ctx, {text: sub.text, x: w / 2, y: top + main.size * 1.1 * main.lines + 24 + sub.size * 0.95, size: sub.size, color: PAINT.gray}, theme.card);
};
