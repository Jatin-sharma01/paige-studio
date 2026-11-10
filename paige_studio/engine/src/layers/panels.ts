// Text panels drawn on the canvas inside the screen box (or full frame): quote, stats, list, timeline, versus,
// headline. Like charts, they build up over time (`lt` = seconds since the layer appeared), pop their parts in
// one after another, and draw all text through drawText, which snaps to whole pixels so nothing shimmers.
import {PAINT} from '../paint/palette';
import {FONT, drawText, fitHeading, popIn} from '../paint/scenery';
import type {HeadlineLayer, ListLayer, QuoteLayer, StatsLayer, Theme, TimelineLayer, VersusLayer} from '../schema';
import {counting} from './visuals';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (v: number) => 1 - (1 - v) ** 3;

// Wrap to maxW; shrink the font until it fits in maxLines.
const fit = (ctx: CanvasRenderingContext2D, text: string, size: number, min: number, maxW: number, maxLines: number) => {
  for (let s = size; ; s -= 4) {
    ctx.font = `${s}px ${FONT}`;
    const out: string[] = [];
    for (const word of text.split(/\s+/)) {
      const line = out.length ? `${out[out.length - 1]} ${word}` : word;
      if (out.length && ctx.measureText(line).width <= maxW) out[out.length - 1] = line;
      else out.push(word);
    }
    if (s <= min || (out.length <= maxLines && out.every((x) => ctx.measureText(x).width <= maxW))) return {lines: out, size: s};
  }
};

const background = (ctx: CanvasRenderingContext2D, w: number, h: number, theme: Theme) => {
  ctx.fillStyle = theme.card.fill;
  ctx.fillRect(0, 0, w, h);
};

const heading = (ctx: CanvasRenderingContext2D, text: string | undefined, w: number, theme: Theme) => {
  if (!text) return 50;
  const f = fitHeading(ctx, text, w, 68);
  drawText(ctx, {text: f.text, x: w / 2, y: 110, size: f.size}, theme.card);
  return 150 + (f.lines - 1) * f.size * 1.1;
};

const source = (ctx: CanvasRenderingContext2D, text: string | undefined, w: number, h: number) => {
  if (!text) return;
  ctx.font = `30px ${FONT}`;
  ctx.fillStyle = PAINT.gray;
  ctx.textAlign = 'right';
  ctx.fillText(`Source: ${text}`, w - 30, h - 16);
  ctx.textAlign = 'left';
};

// A quote in big hand lettering, the words appearing as they would be spoken, then who said it.
// Only documented quotes (rules: no invented quotes); put the source in `by`.
export const paintQuote = (ctx: CanvasRenderingContext2D, l: QuoteLayer, w: number, h: number, lt: number, theme: Theme) => {
  background(ctx, w, h, theme);
  const body = fit(ctx, l.text, l.size ?? 84, 40, w * 0.76, 5);
  const lh = body.size * 1.15;
  const byH = l.by ? 80 : 0;
  const top = (h - lh * body.lines.length - byH) / 2;
  drawText(ctx, {text: '“', x: w * 0.06, y: top + 150, size: 360, color: theme.accent, align: 'left'}, theme.card);
  const words = l.text.split(/\s+/).length;
  // with `times` (from the voice) each word is typed as it is spoken; without, evenly over `dur`
  const dur = l.times?.length ? l.times[l.times.length - 1] + 0.45 : l.dur ?? Math.max(1.2, words * 0.22);
  const shown = l.times?.length ? l.times.filter((x) => x <= lt).length : Math.ceil(words * clamp01(lt / dur));
  let seen = 0;
  body.lines.forEach((line, i) => {
    const ws = line.split(' ');
    const take = Math.max(0, Math.min(ws.length, shown - seen));
    seen += ws.length;
    if (take) drawText(ctx, {text: ws.slice(0, take).join(' '), x: w * 0.12, y: top + body.size * 0.95 + i * lh, size: body.size, align: 'left'}, theme.card);
  });
  if (l.by && lt >= dur) {
    const y = top + lh * body.lines.length + 54;
    popIn(ctx, w * 0.88, y, lt - dur, () =>
      drawText(ctx, {text: `— ${l.by}${l.year ? `, ${l.year}` : ''}`, x: w * 0.88, y, size: 52, align: 'right', color: PAINT.gray}, theme.card));
  }
};

// A figure that should count up: starts with a number (or a sign before one), and is not a year or a date.
const countable = (text: string) => /^[~<>+\-−$]*\d/.test(text) && !/^(1[5-9]|20)\d\d$/.test(text) && !/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/.test(text);

// Two to four big numbers side by side, each with a label: the box lands from above, the figure counts up to its exact text.
export const paintStats = (ctx: CanvasRenderingContext2D, l: StatsLayer, w: number, h: number, lt: number, theme: Theme) => {
  background(ctx, w, h, theme);
  const top = heading(ctx, l.title, w, theme);
  const items = l.items.slice(0, 4);
  const bottom = h - (l.source ? 70 : 40);
  const gap = 28;
  const cw = (w - 100 - gap * (items.length - 1)) / items.length;
  const ch = Math.min(bottom - top - 20, cw * 1.25);
  const y0 = top + (bottom - top - ch) / 2;
  items.forEach((it, i) => {
    const since = lt - (l.times?.[i] ?? (l.step ?? 0.45) * i);
    if (since < 0) return;
    const x0 = Math.round(50 + i * (cw + gap));
    const cx = x0 + cw / 2;
    const k = clamp01(since / 0.3);
    const drop = k < 0.7 ? -((1 - k / 0.7) ** 2) * 260 : -Math.sin(((k - 0.7) / 0.3) * Math.PI) * 12;
    ctx.save();
    ctx.translate(0, Math.round(drop));
    ctx.fillStyle = i === items.length - 1 && l.accentLast ? theme.accent : theme.card.fill;
    ctx.fillRect(x0, y0, cw, ch);
    ctx.strokeStyle = theme.card.line;
    ctx.lineWidth = 7;
    ctx.strokeRect(x0, y0, cw, ch);
    // Keep complete amounts and units. Drawing only lines[0] silently lost
    // scale words such as "trillion" when a value wrapped in a narrow card.
    const big = fit(ctx, it.value, Math.min(150, ch * 0.42), 28, cw - 70, 2);
    const lab = fit(ctx, it.label, 44, 26, cw - 40, 3);
    const valueHeight=big.size*1.1*big.lines.length,labelHeight=lab.size*1.1*lab.lines.length;
    const contentTop=y0+Math.max(20,(ch-valueHeight-labelHeight-54)/2);
    const value=countable(it.value)?counting(it.value,since-.1,.7):it.value;
    const display=fit(ctx,value,big.size,big.size,cw-70,2);
    const valueY=contentTop+big.size*.9+(big.lines.length-display.lines.length)*big.size*.55;
    drawText(ctx, {text: display.lines.join('\n'), x: cx, y: valueY, size: big.size, color: theme.card.text}, theme.card);
    const ruleY=contentTop+valueHeight+18;
    // a pen stroke under the figure once it has landed
    const pen = easeOut(clamp01((since - 0.8) / 0.25));
    if (pen > 0) {
      ctx.font = `${big.size}px ${FONT}`;
      const tw = Math.min(cw - 60, Math.max(...big.lines.map(line=>ctx.measureText(line).width)));
      ctx.beginPath();
      ctx.moveTo(cx - tw / 2, ruleY);
      ctx.quadraticCurveTo(cx - tw / 2 + (tw * pen) / 2, ruleY+10, cx - tw / 2 + tw * pen, ruleY-4);
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    drawText(ctx, {text: lab.lines.join('\n'), x: cx, y: ruleY+30+lab.size*.9, size: lab.size, color: PAINT.gray}, theme.card);
    ctx.restore();
  });
  source(ctx, l.source, w, h);
};

// A list that reveals line by line with a tick, cross or number: reforms, terms of a treaty, causes, steps.
export const paintList = (ctx: CanvasRenderingContext2D, l: ListLayer, w: number, h: number, lt: number, theme: Theme) => {
  background(ctx, w, h, theme);
  const top = heading(ctx, l.title, w, theme);
  const bottom = h - (l.source ? 70 : 30);
  const n = l.items.length;
  const rowH = Math.min(120, (bottom - top) / n);
  const size = Math.min(64, rowH * 0.62);
  const y0 = top + (bottom - top - rowH * n) / 2;
  let current = -1;
  l.items.forEach((_, i) => {
    if (lt >= (l.times?.[i] ?? (l.step ?? 0.8) * i)) current = i;
  });
  l.items.forEach((text, i) => {
    const since = lt - (l.times?.[i] ?? (l.step ?? 0.8) * i);
    if (since < 0) return;
    const cy = Math.round(y0 + rowH * i + rowH / 2);
    if (i === current && n > 1) {
      const sweep = easeOut(clamp01(since / 0.25));
      ctx.fillStyle = '#fff1a8';
      ctx.fillRect(170, cy - rowH * 0.42, (w - 210) * sweep, rowH * 0.84);
    }
    popIn(ctx, w / 2, cy, since, () => {
      const x = 90;
      const mark = l.mark ?? 'tick';
      if (mark === 'number') drawText(ctx, {text: `${i + 1}.`, x, y: cy + size * 0.35, size, align: 'left', color: theme.accent}, theme.card);
      else {
        ctx.lineWidth = 12;
        ctx.lineCap = 'round';
        ctx.beginPath();
        if (mark === 'tick') {
          const pen = clamp01(since / 0.22);
          ctx.strokeStyle = '#2a9d3a';
          ctx.moveTo(x, cy);
          ctx.lineTo(x + 22 * Math.min(1, pen * 2), cy + 24 * Math.min(1, pen * 2));
          if (pen > 0.5) ctx.lineTo(x + 22 + 44 * (pen * 2 - 1), cy + 24 - 50 * (pen * 2 - 1));
        } else if (mark === 'cross') {
          ctx.strokeStyle = theme.accent;
          ctx.moveTo(x, cy - 26);
          ctx.lineTo(x + 52, cy + 26);
          ctx.moveTo(x + 52, cy - 26);
          ctx.lineTo(x, cy + 26);
        } else {
          ctx.fillStyle = theme.accent;
          ctx.arc(x + 24, cy, 16, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.stroke();
      }
      const line = fit(ctx, text, size, 30, w - 280, 2);
      drawText(ctx, {text: line.lines.join('\n'), x: x + 100, y: cy + line.size * 0.35 - (line.lines.length - 1) * line.size * 0.55, size: line.size, align: 'left'}, theme.card);
    });
  });
  source(ctx, l.source, w, h);
};

// A life or a period on one line: a dot per event, year and label alternating above and below; the line draws itself.
export const paintTimeline = (ctx: CanvasRenderingContext2D, l: TimelineLayer, w: number, h: number, lt: number, theme: Theme) => {
  background(ctx, w, h, theme);
  const top = heading(ctx, l.title, w, theme);
  const n = l.events.length;
  const left = 110;
  const right = w - 110;
  const y = Math.round(top + (h - top - (l.source ? 70 : 20)) / 2 + 20);
  const dur = l.times?.length ? l.times[n - 1] + 0.6 : l.dur ?? Math.max(1.5, n * 0.8);
  const p = easeOut(clamp01(lt / dur));
  ctx.lineCap = 'round';
  ctx.strokeStyle = PAINT.black;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(left, y);
  ctx.lineTo(left + (right - left) * p, y);
  ctx.stroke();
  const slot = (right - left) / Math.max(1, n - 1);
  const hiIdx = l.highlight ?? n - 1;
  l.events.forEach((e, i) => {
    const x = Math.round(n === 1 ? w / 2 : left + slot * i);
    const at = l.times?.[i] ?? (i / Math.max(1, n - 1)) * dur * 0.8;
    if (lt < at) return;
    const hi = i === hiIdx;
    popIn(ctx, x, y, lt - at, () => {
      ctx.beginPath();
      ctx.arc(x, y, hi ? 26 : 19, 0, Math.PI * 2);
      ctx.fillStyle = hi ? theme.accent : theme.card.fill;
      ctx.fill();
      ctx.strokeStyle = PAINT.black;
      ctx.lineWidth = 7;
      ctx.stroke();
      const up = i % 2 === 0;
      drawText(ctx, {text: String(e.year), x, y: up ? y - 56 : y + 112, size: 56, color: hi ? theme.accent : theme.card.text}, theme.card);
      const lab = fit(ctx, e.label, 42, 26, Math.min(slot * 1.7, 360), 3);
      const half = Math.max(...lab.lines.map((t) => ctx.measureText(t).width)) / 2 + 24;
      const lx = Math.round(Math.max(half, Math.min(w - half, x)));
      const ly = up ? y - 56 - 56 - (lab.lines.length - 1) * lab.size * 1.1 : y + 112 + 52;
      drawText(ctx, {text: lab.lines.join('\n'), x: lx, y: ly, size: lab.size, color: PAINT.gray}, theme.card);
    });
  });
  source(ctx, l.source, w, h);
};

// Tale of the tape: two names at the top, rows of facts underneath, each row appearing in turn.
export const paintVersus = (ctx: CanvasRenderingContext2D, l: VersusLayer, w: number, h: number, lt: number, theme: Theme) => {
  background(ctx, w, h, theme);
  const top = heading(ctx, l.title, w, theme);
  const colL = w * 0.25;
  const colR = w * 0.75;
  const headY = top + 70;
  const hl = fit(ctx, l.left, 72, 36, w * 0.38, 1);
  const hr = fit(ctx, l.right, 72, 36, w * 0.38, 1);
  drawText(ctx, {text: l.left, x: colL, y: headY, size: hl.size, color: theme.map.border}, theme.card);
  if (lt > 0.3) popIn(ctx, colR, headY, lt - 0.3, () => drawText(ctx, {text: l.right, x: colR, y: headY, size: hr.size, color: theme.accent}, theme.card));
  drawText(ctx, {text: 'vs', x: w / 2, y: headY, size: 40, color: PAINT.gray}, theme.card);
  const rows = l.rows;
  const y1 = headY + 40;
  const bottom = h - (l.source ? 70 : 30);
  const rowH = Math.min(110, (bottom - y1) / rows.length);
  ctx.strokeStyle = PAINT.black;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(w / 2, y1);
  ctx.lineTo(w / 2, y1 + rowH * rows.length);
  ctx.stroke();
  rows.forEach((r, i) => {
    const since = lt - 0.8 - (l.step ?? 0.7) * i;
    if (since < 0) return;
    const cy = Math.round(y1 + rowH * i + rowH / 2);
    popIn(ctx, w / 2, cy, since, () => {
      for (const [text, cx] of [[r.left, colL], [r.right, colR]] as [string, number][]) {
        const f = fit(ctx, text, Math.min(56, rowH * 0.55), 28, w * 0.42, 2);
        drawText(ctx, {text: f.lines.join('\n'), x: cx, y: cy + f.size * 0.3 - (f.lines.length - 1) * f.size * 0.5, size: f.size}, theme.card);
      }
    });
  });
  source(ctx, l.source, w, h);
};

// A newspaper front: masthead, rule, big headline typed on, date line. For "the papers said" beats. Use real
// headlines (paper and date in the fields); an invented one must be said to be invented in the narration.
export const paintHeadline = (ctx: CanvasRenderingContext2D, l: HeadlineLayer, w: number, h: number, lt: number, theme: Theme) => {
  ctx.fillStyle = '#efe6cf';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#2b2b2b';
  ctx.fillStyle = '#2b2b2b';
  ctx.lineWidth = 8;
  ctx.strokeRect(24, 24, w - 48, h - 48);
  drawText(ctx, {text: l.paper, x: w / 2, y: 150, size: 110, color: '#2b2b2b'}, theme.card);
  ctx.fillRect(60, 180, w - 120, 6);
  ctx.fillRect(60, 196, w - 120, 3);
  if (l.date) drawText(ctx, {text: l.date, x: w / 2, y: 250, size: 42, color: '#555555'}, theme.card);
  const head = fit(ctx, l.text, l.size ?? 110, 48, w * 0.82, 3);
  const words = l.text.split(/\s+/);
  const dur = l.dur ?? Math.max(0.8, words.length * 0.16);
  const shown = Math.ceil(words.length * clamp01((lt - 0.2) / dur));
  const lh = head.size * 1.12;
  const y0 = 300 + (h - 300 - 60 - lh * head.lines.length - (l.sub ? 90 : 0)) / 2 + head.size * 0.8;
  let seen = 0;
  head.lines.forEach((line, i) => {
    const ws = line.split(' ');
    const take = Math.max(0, Math.min(ws.length, shown - seen));
    seen += ws.length;
    if (take) drawText(ctx, {text: ws.slice(0, take).join(' '), x: w / 2, y: y0 + i * lh, size: head.size, color: '#1a1a1a'}, theme.card);
  });
  if (l.sub && lt - 0.2 >= dur) drawText(ctx, {text: l.sub, x: w / 2, y: y0 + lh * head.lines.length + 40, size: 48, color: '#555555'}, theme.card);
};
