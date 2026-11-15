// Picture-the-number panels: they turn a figure into something a viewer can see instead of remember.
// A sum is written out on a receipt, money is a stack of cash, a percentage is people in a crowd, a share of
// income is a bite out of a paycheck, a ratio is a row of years, two counts sit on a balance, and a set of
// estimates are pins on one line. Like panels.ts they build up over time (`lt` = seconds since the layer
// appeared) and each part appears on its `times` entry, which scenekit takes from the voice.
import {PAINT} from '../paint/palette';
import {FONT, drawText, fitHeading, popIn} from '../paint/scenery';
import type {CashLayer, PaycheckLayer, PeopleLayer, ReceiptLayer, ScaleLayer, SpreadLayer, Theme, UnitsLayer, VisualIcon} from '../schema';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (v: number) => 1 - (1 - v) ** 3;
const easeInOut = (v: number) => (v < 0.5 ? 4 * v ** 3 : 1 - (-2 * v + 2) ** 3 / 2);
const CASH = '#3f9b3f';
const CASH_LIGHT = '#8fd18f';
const STAMP = '#d01818';

const bg = (ctx: CanvasRenderingContext2D, w: number, h: number, theme: Theme) => {
  ctx.fillStyle = theme.card.fill;
  ctx.fillRect(0, 0, w, h);
};

const heading = (ctx: CanvasRenderingContext2D, text: string | undefined, w: number, theme: Theme) => {
  if (!text) return 40;
  const f = fitHeading(ctx, text, w, 64);
  drawText(ctx, {text: f.text, x: w / 2, y: 96, size: f.size}, theme.card);
  return 130 + (f.lines - 1) * f.size * 1.1;
};

const source = (ctx: CanvasRenderingContext2D, text: string | undefined, w: number, h: number) => {
  if (!text) return;
  ctx.font = `28px ${FONT}`;
  ctx.fillStyle = PAINT.gray;
  ctx.textAlign = 'right';
  ctx.fillText(`Source: ${text}`, w - 26, h - 14);
  ctx.textAlign = 'left';
};

// the time part i appears: from `times` (the voice), else evenly
const when = (times: number[] | undefined, i: number, step = 0.9) => times?.[i] ?? 0.3 + step * i;

// Count a value up while it lands: "$393,300" shows 0 -> 393,300 over `dur` seconds after `since` = 0.
export const counting = (text: string, since: number, dur = 0.6) => {
  const p = easeOut(clamp01(since / dur));
  if (p >= 1) return text;
  return text.replace(/\d[\d,]*(\.\d+)?/, (m) => {
    const dec = m.includes('.') ? m.split('.')[1].length : 0;
    const v = parseFloat(m.replace(/,/g, '')) * p;
    return v.toLocaleString('en-US', {minimumFractionDigits: dec, maximumFractionDigits: dec});
  });
};

const width = (ctx: CanvasRenderingContext2D, text: string, size: number) => {
  ctx.font = `${size}px ${FONT}`;
  return ctx.measureText(text).width;
};
const fitSize = (ctx: CanvasRenderingContext2D, text: string, size: number, maxW: number, min = 24) => {
  let s = size;
  while (s > min && width(ctx, text, s) > maxW) s -= 2;
  return s;
};

const outline = (ctx: CanvasRenderingContext2D, lw = 6) => {
  ctx.strokeStyle = PAINT.black;
  ctx.lineWidth = lw;
  ctx.lineJoin = 'round';
  ctx.stroke();
};

// ---- small MS Paint icons, drawn centred on (x, y) inside a box of size s ----
export const drawIcon = (ctx: CanvasRenderingContext2D, kind: VisualIcon, x: number, y: number, s: number, fill: string, lw = Math.max(2, s * 0.07)) => {
  ctx.save();
  ctx.lineWidth = lw;
  ctx.strokeStyle = PAINT.black;
  ctx.fillStyle = fill;
  ctx.lineJoin = 'round';
  if (kind === 'person') {
    ctx.beginPath();
    ctx.arc(x, y - s * 0.26, s * 0.17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - s * 0.3, y + s * 0.42);
    ctx.lineTo(x - s * 0.24, y + s * 0.02);
    ctx.quadraticCurveTo(x, y - s * 0.12, x + s * 0.24, y + s * 0.02);
    ctx.lineTo(x + s * 0.3, y + s * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (kind === 'house') {
    ctx.beginPath();
    ctx.rect(x - s * 0.3, y - s * 0.05, s * 0.6, s * 0.45);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - s * 0.42, y - s * 0.02);
    ctx.lineTo(x, y - s * 0.4);
    ctx.lineTo(x + s * 0.42, y - s * 0.02);
    ctx.closePath();
    ctx.fillStyle = fill === PAINT.silver ? PAINT.silver : PAINT.maroon;
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PAINT.white;
    ctx.fillRect(x - s * 0.07, y + s * 0.15, s * 0.14, s * 0.25);
    ctx.strokeRect(x - s * 0.07, y + s * 0.15, s * 0.14, s * 0.25);
  } else if (kind === 'calendar') {
    // one year: a wall calendar page
    ctx.beginPath();
    ctx.rect(x - s * 0.36, y - s * 0.34, s * 0.72, s * 0.76);
    ctx.fillStyle = PAINT.white;
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = fill;
    ctx.fillRect(x - s * 0.36, y - s * 0.34, s * 0.72, s * 0.2);
    ctx.strokeRect(x - s * 0.36, y - s * 0.34, s * 0.72, s * 0.2);
    ctx.fillStyle = PAINT.black;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) ctx.fillRect(x - s * 0.26 + c * s * 0.15, y - s * 0.03 + r * s * 0.13, s * 0.07, s * 0.06);
  } else if (kind === 'bag') {
    ctx.beginPath();
    ctx.moveTo(x - s * 0.12, y - s * 0.3);
    ctx.lineTo(x + s * 0.12, y - s * 0.3);
    ctx.quadraticCurveTo(x + s * 0.42, y + s * 0.05, x + s * 0.3, y + s * 0.4);
    ctx.lineTo(x - s * 0.3, y + s * 0.4);
    ctx.quadraticCurveTo(x - s * 0.42, y + s * 0.05, x - s * 0.12, y - s * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawText(ctx, {text: '$', x, y: y + s * 0.3, size: s * 0.42, color: PAINT.black}, {fill: 'transparent', line: 'transparent', text: PAINT.black});
  } else {
    // coin
    ctx.beginPath();
    ctx.arc(x, y, s * 0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawText(ctx, {text: '$', x, y: y + s * 0.15, size: s * 0.42, color: PAINT.black}, {fill: 'transparent', line: 'transparent', text: PAINT.black});
  }
  ctx.restore();
};

// ---------------------------------------------------------------- receipt
// The sum written out line by line on a till receipt, each line on its word, with a red stamp at the end.
// For "take a 393,300 house, put 20% down, borrow the rest, the payment is ...": one scene instead of six counters.
export const paintReceipt = (ctx: CanvasRenderingContext2D, l: ReceiptLayer, w: number, h: number, lt: number, theme: Theme) => {
  bg(ctx, w, h, theme);
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  for (let i = 0; i < w; i += 48) ctx.fillRect(i, 0, 2, h);
  const n = l.lines.length;
  const pw = Math.min(w * 0.7, 820);
  const px = (w - pw) / 2;
  const top = 34;
  const rowH = Math.min(96, (h - 150 - (l.title ? 80 : 0)) / Math.max(1, n));
  const paperH = Math.min(h - 50, (l.title ? 110 : 40) + rowH * n + 60);
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate((-1.2 * Math.PI) / 180);
  ctx.translate(-w / 2, -h / 2);
  // the paper, with a torn bottom edge
  ctx.beginPath();
  ctx.moveTo(px, top);
  ctx.lineTo(px + pw, top);
  ctx.lineTo(px + pw, top + paperH);
  const teeth = 18;
  for (let i = teeth; i >= 0; i--) ctx.lineTo(px + (pw * i) / teeth, top + paperH + (i % 2 ? 14 : 0));
  ctx.closePath();
  ctx.fillStyle = PAINT.white;
  ctx.fill();
  outline(ctx, 6);
  let y = top + 20;
  if (l.title) {
    const s = fitSize(ctx, l.title, 50, pw - 60);
    drawText(ctx, {text: l.title, x: w / 2, y: y + 52, size: s}, theme.card);
    y += 76;
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(px + 30, y);
    ctx.lineTo(px + pw - 30, y);
    outline(ctx, 4);
    ctx.setLineDash([]);
    y += 10;
  }
  l.lines.forEach((ln, i) => {
    const since = lt - when(l.times, i);
    if (since < 0) return;
    const cy = y + rowH * i + rowH * 0.66;
    if (ln.op === '=') {
      ctx.beginPath();
      ctx.moveTo(px + pw * 0.45, cy - rowH * 0.62);
      ctx.lineTo(px + pw - 30, cy - rowH * 0.62);
      outline(ctx, 5);
    }
    const color = ln.hi ? theme.accent : PAINT.black;
    const size = ln.hi ? Math.min(64, rowH * 0.66) : Math.min(54, rowH * 0.56);
    const value = counting(ln.value, since, ln.op === '=' || ln.hi ? 0.7 : 0.45);
    const vs = fitSize(ctx, value, size, pw * 0.42);
    const ls = fitSize(ctx, ln.label, size * 0.86, pw * 0.5 - 30);
    // a line slides up a little as it prints
    const lift = (1 - easeOut(clamp01(since / 0.25))) * 18;
    ctx.globalAlpha = clamp01(since / 0.15);
    const op = ln.op && ln.op !== '=' ? `${ln.op} ` : '';
    drawText(ctx, {text: `${op}${ln.label}`, x: px + 34, y: cy + lift, size: ls, align: 'left', color: ln.hi ? color : PAINT.gray}, theme.card);
    drawText(ctx, {text: value, x: px + pw - 34, y: cy + lift, size: vs, align: 'right', color}, theme.card);
    ctx.globalAlpha = 1;
  });
  ctx.restore();
  if (l.stamp) {
    const since = lt - (l.stampAt ?? when(l.times, n));
    if (since >= 0) {
      const k = since < 0.25 ? 1.8 - 0.8 * easeOut(since / 0.25) : 1;
      const s = fitSize(ctx, l.stamp, 76, w * 0.42);
      const tw = width(ctx, l.stamp, s) + 60;
      ctx.save();
      ctx.translate(w * 0.72, h * 0.72);
      ctx.rotate((-11 * Math.PI) / 180);
      ctx.scale(k, k);
      ctx.globalAlpha = clamp01(since / 0.1) * 0.92;
      ctx.strokeStyle = STAMP;
      ctx.lineWidth = 9;
      ctx.strokeRect(-tw / 2, -s * 0.85, tw, s * 1.3);
      ctx.lineWidth = 3;
      ctx.strokeRect(-tw / 2 + 10, -s * 0.85 + 10, tw - 20, s * 1.3 - 20);
      drawText(ctx, {text: l.stamp, x: 0, y: s * 0.22, size: s, color: STAMP}, theme.card);
      ctx.restore();
    }
  }
  source(ctx, l.source, w, h);
};

// ---------------------------------------------------------------- cash
// Each amount as a stack of banknote bundles, growing bundle by bundle, so "1,268 against 2,161" is a short stack
// beside a tall one. The gap between the two tallest can be marked with a bracket and its own text.
export const paintCash = (ctx: CanvasRenderingContext2D, l: CashLayer, w: number, h: number, lt: number, theme: Theme) => {
  bg(ctx, w, h, theme);
  const top = heading(ctx, l.title, w, theme);
  const items = l.items.slice(0, 4);
  const max = Math.max(...items.map((x) => x.value)) || 1;
  const floor = h - (l.source ? 120 : 96);
  const room = floor - top - 90;
  const unit = l.unit ?? max / 14; // dollars per bundle
  const bh = Math.max(10, Math.min(46, room / (max / unit)));
  const slot = w / items.length;
  const bw = Math.min(260, slot * 0.56);
  ctx.fillStyle = PAINT.silver;
  ctx.fillRect(0, floor, w, 8);
  const tops: number[] = [];
  items.forEach((it, i) => {
    const since = lt - when(l.times, i, 1.2);
    const cx = slot * (i + 0.5);
    const bundles = it.value / unit;
    const grow = clamp01(since / Math.max(0.6, Math.min(1.4, bundles * 0.06)));
    const shown = since < 0 ? 0 : bundles * easeOut(grow);
    const full = Math.floor(shown);
    for (let b = 0; b < Math.ceil(shown); b++) {
      const frac = b < full ? 1 : shown - full;
      const yb = floor - (b + 1) * bh;
      const jitter = ((b * 37) % 7) - 3;
      ctx.beginPath();
      ctx.rect(cx - bw / 2 + jitter, yb + bh * (1 - frac), bw, bh * frac);
      ctx.fillStyle = b % 2 ? CASH : '#4caa4c';
      ctx.fill();
      outline(ctx, 4);
      if (frac > 0.6) {
        ctx.fillStyle = CASH_LIGHT;
        ctx.fillRect(cx - bw * 0.1 + jitter, yb + 3, bw * 0.2, bh - 6);
      }
    }
    const yTop = floor - shown * bh;
    tops[i] = yTop;
    drawText(ctx, {text: it.label, x: cx, y: floor + 54, size: fitSize(ctx, it.label, 44, slot - 30)}, theme.card);
    if (since >= 0) {
      const txt = counting(it.text ?? it.value.toLocaleString('en-US'), since, 0.9);
      drawText(ctx, {text: txt, x: cx, y: yTop - 22, size: fitSize(ctx, txt, 62, slot - 20), color: i === items.length - 1 ? theme.accent : PAINT.black}, theme.card);
    }
  });
  if (l.diff && items.length >= 2) {
    const since = lt - (l.diff.at ?? when(l.times, items.length, 1.2));
    if (since >= 0) {
      const iA = items.length - 2;
      const iB = items.length - 1;
      const [a, b] = [items[iA], items[iB]];
      const yA = floor - (a.value / unit) * bh;
      const yB = floor - (b.value / unit) * bh;
      const x = slot * (iB + 0.5) + bw / 2 + 34;
      const p = easeOut(clamp01(since / 0.4));
      ctx.setLineDash([12, 10]);
      ctx.beginPath();
      ctx.moveTo(slot * (iA + 0.5) - bw / 2, yA);
      ctx.lineTo(x, yA);
      outline(ctx, 4);
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(x - 14, yA);
      ctx.lineTo(x, yA);
      ctx.lineTo(x, yA + (yB - yA) * p);
      ctx.lineTo(x - 14, yA + (yB - yA) * p);
      ctx.strokeStyle = STAMP;
      ctx.lineWidth = 8;
      ctx.stroke();
      if (p >= 1) {
        const [head, ...rest] = l.diff.text.split(' ');
        const mx = slot * (iA + 1);
        const room = slot - bw - 20;
        const hs = fitSize(ctx, head, 76, room);
        const rs = fitSize(ctx, rest.join(' '), 40, room);
        const my = yA - 30;
        popIn(ctx, mx, my - hs / 2, since - 0.4, () => {
          drawText(ctx, {text: head, x: mx, y: my - rs * 1.1, size: hs, color: STAMP}, theme.card);
          if (rest.length) drawText(ctx, {text: rest.join(' '), x: mx, y: my, size: rs, color: STAMP}, theme.card);
        });
      }
    }
  }
  source(ctx, l.source, w, h);
};

// ---------------------------------------------------------------- people
// A percentage as a crowd: a grid of 100 people (or houses), the share coloured in. One group fills the board;
// two or three sit side by side so "35 of every 100 young households against 79 of every 100 older ones" is seen.
export const paintPeople = (ctx: CanvasRenderingContext2D, l: PeopleLayer, w: number, h: number, lt: number, theme: Theme) => {
  bg(ctx, w, h, theme);
  const top = heading(ctx, l.title, w, theme);
  const groups = l.groups.slice(0, 3);
  const icon = l.icon ?? 'person';
  const count = l.of ?? 100;
  const cols = count === 100 ? 10 : Math.ceil(Math.sqrt(count));
  const rows = Math.ceil(count / cols);
  const labelH = 120;
  const slot = w / groups.length;
  const bottom = h - (l.source ? 56 : 30);
  const cell = Math.min((slot - 60) / cols, (bottom - top - labelH) / rows);
  groups.forEach((g, gi) => {
    const since = lt - when(l.times, gi, 1.6);
    const gx = slot * gi + (slot - cell * cols) / 2;
    const gy = top + 10;
    const on = Math.round((g.value / 100) * count);
    const fillP = since < 0 ? 0 : easeInOut(clamp01(since / 1.1));
    const lit = Math.floor(on * fillP);
    for (let k = 0; k < count; k++) {
      const r = Math.floor(k / cols);
      const c = k % cols;
      // fill from the bottom-left, like a crowd standing up
      const order = (rows - 1 - r) * cols + c;
      const x = gx + cell * (c + 0.5);
      const y = gy + cell * (r + 0.5);
      const isOn = order < lit;
      drawIcon(ctx, icon, x, y, cell * 0.9, isOn ? (gi === groups.length - 1 && groups.length > 1 ? theme.accent : g.color ?? PAINT.sky) : PAINT.silver, Math.max(2, cell * 0.06));
    }
    const ly = gy + cell * rows + 62;
    if (since >= 0) {
      const big = counting(g.text ?? `${g.value}%`, since, 1.1);
      popIn(ctx, slot * (gi + 0.5), ly, since, () => {
        drawText(ctx, {text: big, x: slot * (gi + 0.5), y: ly, size: 64, color: PAINT.black}, theme.card);
        drawText(ctx, {text: g.label, x: slot * (gi + 0.5), y: ly + 46, size: fitSize(ctx, g.label, 40, slot - 40), color: PAINT.gray}, theme.card);
      });
    } else drawText(ctx, {text: g.label, x: slot * (gi + 0.5), y: ly + 46, size: fitSize(ctx, g.label, 40, slot - 40), color: PAINT.gray}, theme.card);
  });
  source(ctx, l.source, w, h);
};

// ---------------------------------------------------------------- paycheck
// A month's pay as a long banknote; the housing payment bites its share out of it in red, row by row.
// For "the payment takes 17% of income, now 30%, in 1981 it was 45%".
export const paintPaycheck = (ctx: CanvasRenderingContext2D, l: PaycheckLayer, w: number, h: number, lt: number, theme: Theme) => {
  bg(ctx, w, h, theme);
  const top = heading(ctx, l.title, w, theme);
  const n = l.rows.length;
  const bottom = h - (l.source ? 60 : 30);
  const rowH = Math.min(170, (bottom - top - 50) / n);
  const y0 = top + (bottom - top - 50 - rowH * n) / 2;
  const left = 60;
  const right = w - 60;
  const barW = right - left;
  l.rows.forEach((r, i) => {
    const since = lt - when(l.times, i, 1.4);
    if (since < 0) return;
    const y = y0 + rowH * i + 52;
    const bh = rowH * 0.46;
    popIn(ctx, w / 2, y + bh / 2, since, () => {
      drawText(ctx, {text: r.label, x: left, y: y - 12, size: fitSize(ctx, r.label, 42, barW * 0.7), align: 'left'}, theme.card);
      // the note
      ctx.beginPath();
      ctx.rect(left, y, barW, bh);
      ctx.fillStyle = CASH_LIGHT;
      ctx.fill();
      outline(ctx, 6);
      ctx.beginPath();
      ctx.ellipse(left + barW * 0.86, y + bh / 2, bh * 0.36, bh * 0.36, 0, 0, Math.PI * 2);
      ctx.fillStyle = CASH;
      ctx.fill();
      outline(ctx, 3);
      drawText(ctx, {text: '$', x: left + barW * 0.86, y: y + bh * 0.68, size: bh * 0.5, color: PAINT.white}, theme.card);
    });
    const bite = lt - (l.bites?.[i] ?? when(l.times, i, 1.4) + 0.3);
    const p = easeOut(clamp01(bite / 0.9));
    if (p > 0) {
      const share = (barW * r.share) / 100;
      ctx.beginPath();
      ctx.rect(left, y, share * p, bh);
      ctx.fillStyle = r.color ?? STAMP;
      ctx.fill();
      outline(ctx, 6);
      const txt = counting(r.text ?? `${r.share}%`, bite, 0.9);
      const inside = share > 190;
      drawText(ctx, {text: txt, x: inside ? left + share * p - 18 : left + share * p + 18, y: y + bh * 0.72, size: Math.min(58, bh * 0.7), align: inside ? 'right' : 'left', color: inside ? PAINT.white : STAMP}, theme.card);
    }
  });
  if (l.part) {
    ctx.fillStyle = STAMP;
    ctx.fillRect(left, bottom - 52, 34, 34);
    ctx.strokeStyle = PAINT.black;
    ctx.lineWidth = 4;
    ctx.strokeRect(left, bottom - 52, 34, 34);
    drawText(ctx, {text: `= ${l.part}`, x: left + 48, y: bottom - 24, size: 38, align: 'left', color: PAINT.gray}, theme.card);
  }
  source(ctx, l.source, w, h);
};

// ---------------------------------------------------------------- units
// "How many of these fit in that": a row of years (or houses, people, bags of money) per line, the last one cut to
// its fraction. 2.85 years of income is two whole calendars and most of a third.
export const paintUnits = (ctx: CanvasRenderingContext2D, l: UnitsLayer, w: number, h: number, lt: number, theme: Theme) => {
  bg(ctx, w, h, theme);
  const top = heading(ctx, l.title, w, theme);
  const n = l.rows.length;
  const bottom = h - (l.source ? 70 : 40) - (l.unitLabel ? 40 : 0);
  const rowH = Math.min(190, (bottom - top) / n);
  const labelW = Math.min(240, w * 0.2);
  const max = Math.max(...l.rows.map((r) => r.value), l.max ?? 0);
  const textW = 220;
  const room = w - labelW - textW - 60;
  let cell = Math.min(rowH * 0.86, room / Math.ceil(max));
  let perRow = Math.ceil(max);
  // a big count becomes a block of icons rather than one line of specks (120 projects: six rows of twenty)
  if (max > 12) {
    for (let r = 2; r <= 16; r++) {
      const c = Math.min((rowH * 0.92) / r, room / Math.ceil(max / r));
      if (c > cell) {
        cell = c;
        perRow = Math.ceil(max / r);
      }
    }
  }
  const lines = Math.ceil(Math.ceil(max) / perRow);
  const icon = l.icon ?? 'calendar';
  l.rows.forEach((r, i) => {
    const since = lt - when(l.times, i, 1.4);
    const cy = top + rowH * (i + 0.5);
    // a long label wraps onto up to three lines before it shrinks
    let ls = 56;
    let rows: string[] = [r.label];
    for (; ls >= 30; ls -= 2) {
      rows = [];
      for (const word of r.label.split(' ')) {
        const cur = rows.length ? `${rows[rows.length - 1]} ${word}` : word;
        if (rows.length && width(ctx, cur, ls) <= labelW - 10) rows[rows.length - 1] = cur;
        else rows.push(word);
      }
      if (rows.length <= 3 && rows.every((x) => width(ctx, x, ls) <= labelW - 10)) break;
    }
    drawText(ctx, {text: rows.join('\n'), x: 40 + labelW / 2, y: cy + 18 - ((rows.length - 1) * ls * 1.1) / 2, size: Math.max(ls, 30), color: since >= 0 ? PAINT.black : PAINT.silver}, theme.card);
    if (since < 0) return;
    // never longer than 2.2 s: a big count must land on its real figure before the scene ends
    const grow = Math.min(2.2, Math.max(0.5, r.value * 0.28));
    const shown = r.value * easeOut(clamp01(since / grow));
    const x0 = 40 + labelW + 10;
    // a sliver under a tenth of an icon is not drawn (3.03 years is three calendars, not a fourth empty box)
    const icons = shown - Math.floor(shown) < 0.1 ? Math.floor(shown) : Math.ceil(shown);
    for (let k = 0; k < icons; k++) {
      const frac = Math.min(1, shown - k);
      const x = x0 + cell * ((k % perRow) + 0.5);
      const iy = cy + cell * (Math.floor(k / perRow) - (lines - 1) / 2);
      ctx.save();
      ctx.beginPath();
      ctx.rect(x - cell / 2, iy - cell / 2 - 4, cell * frac, cell + 8);
      ctx.clip();
      drawIcon(ctx, icon, x, iy, cell * 0.92, i === n - 1 && l.accentLast !== false ? theme.accent : r.color ?? PAINT.sky);
      ctx.restore();
      if (frac < 1 && frac > 0.02) {
        ctx.setLineDash([8, 8]);
        ctx.strokeStyle = PAINT.gray;
        ctx.lineWidth = 3;
        ctx.strokeRect(x - cell * 0.4, iy - cell * 0.4, cell * 0.8, cell * 0.8);
        ctx.setLineDash([]);
      }
    }
    const tx = x0 + cell * Math.min(perRow, Math.max(1, icons)) + 18;
    const txt = r.text ?? `${r.value}`;
    drawText(ctx, {text: counting(txt, since, grow), x: tx, y: cy + 20, size: fitSize(ctx, txt, 60, Math.max(120, w - tx - 20)), align: 'left', color: i === n - 1 ? theme.accent : PAINT.black}, theme.card);
  });
  if (l.unitLabel) {
    drawIcon(ctx, icon, 70, h - (l.source ? 92 : 50), 44, PAINT.sky);
    drawText(ctx, {text: `= ${l.unitLabel}`, x: 104, y: h - (l.source ? 80 : 38), size: 36, align: 'left', color: PAINT.gray}, theme.card);
  }
  source(ctx, l.source, w, h);
};

// ---------------------------------------------------------------- scale
// Two counts on a balance: the heavier side sinks once both are on. 1.51 million sellers against 929,000 buyers.
export const paintScale = (ctx: CanvasRenderingContext2D, l: ScaleLayer, w: number, h: number, lt: number, theme: Theme) => {
  bg(ctx, w, h, theme);
  const top = heading(ctx, l.title, w, theme);
  const sides = [l.left, l.right];
  const tA = when(l.times, 0, 1.2);
  const tB = when(l.times, 1, 1.2);
  const tilt = l.left.value === l.right.value ? 0 : Math.max(-14, Math.min(14, ((l.right.value - l.left.value) / (l.left.value + l.right.value)) * 40));
  const p = easeInOut(clamp01((lt - tB - 0.3) / 1.2));
  const ang = (tilt * p * Math.PI) / 180;
  const cx = w / 2;
  const pivotY = top + (h - top) * 0.22;
  const arm = Math.min(w * 0.36, 420);
  const baseY = h - (l.source ? 70 : 40);
  // stand
  ctx.beginPath();
  ctx.moveTo(cx - 90, baseY);
  ctx.lineTo(cx + 90, baseY);
  ctx.lineTo(cx + 18, pivotY + 10);
  ctx.lineTo(cx - 18, pivotY + 10);
  ctx.closePath();
  ctx.fillStyle = PAINT.brown;
  ctx.fill();
  outline(ctx, 6);
  // beam
  ctx.save();
  ctx.translate(cx, pivotY);
  ctx.rotate(ang);
  ctx.beginPath();
  ctx.rect(-arm, -10, arm * 2, 20);
  ctx.fillStyle = PAINT.gold;
  ctx.fill();
  outline(ctx, 6);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx, pivotY, 18, 0, Math.PI * 2);
  ctx.fillStyle = PAINT.gold;
  ctx.fill();
  outline(ctx, 6);
  const max = Math.max(l.left.value, l.right.value);
  sides.forEach((s, i) => {
    const dir = i === 0 ? -1 : 1;
    const ex = cx + Math.cos(ang) * arm * dir;
    const ey = pivotY + Math.sin(ang) * arm * dir;
    const panY = ey + 120;
    const panW = Math.min(300, w * 0.26);
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(ex - panW / 2, panY);
    ctx.moveTo(ex, ey);
    ctx.lineTo(ex + panW / 2, panY);
    outline(ctx, 4);
    ctx.beginPath();
    ctx.moveTo(ex - panW / 2 - 10, panY);
    ctx.lineTo(ex + panW / 2 + 10, panY);
    ctx.quadraticCurveTo(ex, panY + 60, ex - panW / 2 - 10, panY);
    ctx.fillStyle = PAINT.silver;
    ctx.fill();
    outline(ctx, 5);
    const since = lt - (i === 0 ? tA : tB);
    if (since < 0) return;
    // a pile of icons on the pan, as many as the count allows (12 for the bigger side)
    const k = Math.max(1, Math.round((12 * s.value) / max));
    const shown = Math.ceil(k * easeOut(clamp01(since / 0.7)));
    const is = Math.min(58, panW / 5.2);
    let placed = 0;
    for (let row = 0; placed < shown; row++) {
      const inRow = Math.max(1, 5 - row);
      for (let c = 0; c < inRow && placed < shown; c++, placed++) {
        const x = ex + (c - (inRow - 1) / 2) * is * 1.05;
        const y = panY - is * 0.45 - row * is * 0.86;
        drawIcon(ctx, s.icon ?? (i === 0 ? 'house' : 'person'), x, y, is, i === 0 ? PAINT.cream : PAINT.sky, 3);
      }
    }
    popIn(ctx, ex, panY + 80, since, () => {
      const txt = counting(s.text ?? s.value.toLocaleString('en-US'), since, 0.8);
      drawText(ctx, {text: txt, x: ex, y: panY + 86, size: fitSize(ctx, txt, 58, panW + 80), color: i === 0 ? PAINT.black : theme.accent}, theme.card);
      drawText(ctx, {text: s.label, x: ex, y: panY + 128, size: fitSize(ctx, s.label, 40, panW + 80), color: PAINT.gray}, theme.card);
    });
  });
  if (l.verdict) {
    const since = lt - tB - 1.6;
    if (since >= 0) popIn(ctx, cx, top + 40, since, () => drawText(ctx, {text: l.verdict!, x: cx, y: top + 50, size: fitSize(ctx, l.verdict!, 54, w - 120), color: STAMP, box: true}, theme.card));
  }
  source(ctx, l.source, w, h);
};

// ---------------------------------------------------------------- spread
// Estimates of one thing on one number line: each lands as a pin on its word, then a bracket shows how far apart
// they are. For "estimates range from 3.7 to 5.5 million".
export const paintSpread = (ctx: CanvasRenderingContext2D, l: SpreadLayer, w: number, h: number, lt: number, theme: Theme) => {
  bg(ctx, w, h, theme);
  const top = heading(ctx, l.title, w, theme);
  const vals = l.points.map((p) => p.value);
  const lo0 = l.min ?? Math.floor(Math.min(...vals));
  const hi0 = l.max ?? Math.ceil(Math.max(...vals));
  // a min/max that cuts off a pin is widened, so no pin is ever drawn outside the line
  const room = ((hi0 - lo0) || 1) * 0.04;
  const lo = Math.min(lo0, Math.min(...vals) - (lo0 > Math.min(...vals) ? room : 0));
  const hi = Math.max(hi0, Math.max(...vals) + (hi0 < Math.max(...vals) ? room : 0));
  const left = 90;
  const right = w - 90;
  const y = top + (h - top) * 0.52;
  const X = (v: number) => left + ((v - lo) / (hi - lo || 1)) * (right - left);
  ctx.beginPath();
  ctx.moveTo(left - 30, y);
  ctx.lineTo(right + 30, y);
  outline(ctx, 8);
  const step = l.tick ?? (hi - lo <= 5 ? 0.5 : Math.ceil((hi - lo) / 8));
  for (let v = lo; v <= hi + 1e-9; v += step) {
    const x = X(v);
    ctx.beginPath();
    ctx.moveTo(x, y - 14);
    ctx.lineTo(x, y + 14);
    outline(ctx, 4);
    const lab = `${Number.isInteger(v) ? v : v.toFixed(1)}${l.unit ?? ''}`;
    if (Number.isInteger(v) || step >= 1) drawText(ctx, {text: lab, x, y: y + 56, size: 34, color: PAINT.gray}, theme.card);
  }
  l.points.forEach((pt, i) => {
    const since = lt - when(l.times, i, 1.0);
    if (since < 0) return;
    const x = X(pt.value);
    const up = true;
    const len = 70 + (i % 3) * 62;
    const drop = easeOut(clamp01(since / 0.3));
    const ty = up ? y - len * drop : y + len * drop + 40;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, up ? ty + 10 : ty - 50);
    outline(ctx, 4);
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.fillStyle = i === l.points.length - 1 ? theme.accent : PAINT.sky;
    ctx.fill();
    outline(ctx, 5);
    if (drop >= 1) {
      const txt = `${pt.label}: ${pt.text ?? `${pt.value}${l.unit ?? ''}`}`;
      const s = fitSize(ctx, txt, 40, 360);
      const half = width(ctx, txt, s) / 2 + 20;
      const lx = Math.max(half, Math.min(w - half, x));
      popIn(ctx, lx, ty, since - 0.3, () => drawText(ctx, {text: txt, x: lx, y: ty, size: s, box: true}, theme.card));
    }
  });
  if (l.bracket) {
    const since = lt - (l.bracket.at ?? when(l.times, l.points.length, 1.0));
    if (since >= 0) {
      const p = easeOut(clamp01(since / 0.6));
      const a = X(Math.min(...vals));
      const b = X(Math.max(...vals));
      const by = y + 92;
      ctx.beginPath();
      ctx.moveTo(a, by - 22);
      ctx.lineTo(a, by);
      ctx.lineTo(a + (b - a) * p, by);
      if (p >= 1) ctx.lineTo(b, by - 22);
      ctx.strokeStyle = STAMP;
      ctx.lineWidth = 7;
      ctx.stroke();
      if (p >= 1) drawText(ctx, {text: l.bracket.text, x: (a + b) / 2, y: by + 52, size: fitSize(ctx, l.bracket.text, 46, Math.max(260, b - a)), color: STAMP}, theme.card);
    }
  }
  source(ctx, l.source, w, h);
};
