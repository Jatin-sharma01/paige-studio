import {PAINT} from '../paint/palette';
import {FONT, drawText, fitHeading} from '../paint/scenery';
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
  const fh = l.title ? fitHeading(ctx, l.title, w, 72) : null;
  const top = fh ? 150 + (fh.lines - 1) * fh.size * 1.1 : 60;
  if (fh) drawText(ctx, {text: fh.text, x: w / 2, y: 110, size: fh.size}, card);
  if (l.source) {
    ctx.font = `30px ${FONT}`;
    ctx.fillStyle = PAINT.gray;
    ctx.textAlign = 'right';
    ctx.fillText(`Source: ${l.source}`, w - 30, h - 16);
    ctx.textAlign = 'left';
  }
  const bottom = h - (l.source ? 110 : 70);

  if (l.chart === 'counter') {
    if (l.roll) {
      paintRoll(ctx, l, w, (top + bottom) / 2, lt, ink, card);
      const pen = easeOut(clamp01((lt - (l.dur ?? 1.5) - 0.15) / 0.3));
      if (pen > 0) {
        const text = `${l.prefix ?? ''}${fmt(l.to ?? 0, l.decimals)}${l.suffix ?? ''}`;
        const size = Math.min(240, (w * 1.5) / Math.max(4, text.length));
        ctx.font = `${size}px ${FONT}`;
        const tw = ctx.measureText(text).width;
        const uy = (top + bottom) / 2 + size * 0.62;
        ctx.beginPath();
        ctx.moveTo(w / 2 - tw / 2, uy);
        ctx.quadraticCurveTo(w / 2 - tw / 2 + (tw * pen) / 2, uy + 16, w / 2 - tw / 2 + tw * pen, uy - 6);
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 9;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
      return;
    }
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
    // Show the numbers as given: as many decimals as the data has (up to 3), never rounded to whole numbers
    // (1.51 must not read "2"). A short suffix such as "%" or " yrs" goes on the label; a long one (" million") does not fit.
    const places = (v: number) => (Number.isInteger(v) ? 0 : Math.min(3, (String(v).split('.')[1] ?? '').length));
    const decimals = l.decimals ?? Math.max(...data.map((d) => places(d.value)));
    const suffix = l.suffix && l.suffix.trim().length <= 4 ? l.suffix : '';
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
      if (local > 0.95) drawText(ctx, {text: `${fmt(d.value, decimals)}${suffix}`, x: x + bw / 2, y: bottom - bh - 14, size: 44}, card);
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

// A counter whose digits spin like a slot machine and stop one by one, left to right, then the number bumps as it
// lands. Each digit column spins through more turns the further right it is, so the big digits settle first.
const paintRoll = (ctx: CanvasRenderingContext2D, l: ChartLayer, w: number, cy: number, lt: number, ink: string, card: {fill: string; line: string; text: string}) => {
  const dur = l.dur ?? 1.5;
  const text = `${l.prefix ?? ''}${fmt(l.to ?? 0, l.decimals)}${l.suffix ?? ''}`;
  const size = Math.min(240, (w * 1.5) / Math.max(4, text.length));
  ctx.font = `${size}px ${FONT}`;
  const widths = [...text].map((ch) => (/\d/.test(ch) ? ctx.measureText('0').width : ctx.measureText(ch).width));
  const total = widths.reduce((a, b) => a + b, 0);
  const landed = lt - dur;
  const bump = landed > 0 && landed < 0.3 ? 1 + 0.12 * Math.sin((landed / 0.3) * Math.PI) : 1;
  const digits = [...text].filter((ch) => /\d/.test(ch)).length;
  ctx.save();
  ctx.translate(w / 2, cy);
  ctx.scale(bump, bump);
  let x = -total / 2;
  let di = 0;
  const base = size * 0.35;
  [...text].forEach((ch, i) => {
    const cw = widths[i];
    if (!/\d/.test(ch)) {
      drawText(ctx, {text: ch, x: x + cw / 2, y: base, size, color: ink}, card);
    } else {
      // column i stops at stop(i) seconds; before that it spins
      const stop = dur * (0.45 + 0.55 * ((di + 1) / Math.max(1, digits)));
      const p = clamp01(lt / stop);
      const turns = 2 + di;
      const target = Number(ch);
      const pos = easeOut(p) * (turns * 10 + target);
      const d0 = Math.floor(pos) % 10;
      const frac = pos - Math.floor(pos);
      ctx.save();
      ctx.beginPath();
      ctx.rect(x - 4, base - size * 0.95, cw + 8, size * 1.2);
      ctx.clip();
      drawText(ctx, {text: String(d0), x: x + cw / 2, y: base - frac * size * 1.05, size, color: ink}, card);
      if (frac > 0.01) drawText(ctx, {text: String((d0 + 1) % 10), x: x + cw / 2, y: base + (1 - frac) * size * 1.05, size, color: ink}, card);
      ctx.restore();
      di++;
    }
    x += cw;
  });
  ctx.restore();
};

export const paintCard = (ctx: CanvasRenderingContext2D, l: CardLayer, w: number, h: number, theme: Theme, lt = 99) => {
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
  const words = main.text.split(/\s+/).length;
  const reveal = Math.ceil(clamp01((lt - 0.05) / Math.min(0.9, words * 0.07)) * words);
  // the full text keeps its place: each line is laid out whole, then cut to the words that have arrived
  let left = reveal;
  main.text.split('\n').forEach((line, i) => {
    const parts = line.split(' ');
    const take = Math.min(parts.length, Math.max(0, left));
    left -= parts.length;
    ctx.font = `${main.size}px ${FONT}`;
    const x0 = w / 2 - ctx.measureText(line).width / 2;
    if (take) drawText(ctx, {text: parts.slice(0, take).join(' '), x: x0, y: top + main.size * 0.95 + i * main.size * 1.1, size: main.size, align: 'left'}, theme.card);
  });
  const end = Math.min(0.9, words * 0.07);
  const pen = easeOut(clamp01((lt - end - 0.05) / 0.3));
  if (pen > 0 && main.lines === 1) {
    ctx.font = `${main.size}px ${FONT}`;
    const tw = ctx.measureText(main.text).width;
    const uy = top + main.size * 1.12;
    ctx.beginPath();
    ctx.moveTo(w / 2 - tw / 2, uy);
    ctx.quadraticCurveTo(w / 2 - tw / 2 + (tw * pen) / 2, uy + 12, w / 2 - tw / 2 + tw * pen, uy - 4);
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
  if (sub && lt >= end + 0.15) drawText(ctx, {text: sub.text, x: w / 2, y: top + main.size * 1.1 * main.lines + 24 + sub.size * 0.95, size: sub.size, color: PAINT.gray}, theme.card);
};
