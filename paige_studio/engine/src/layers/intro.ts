// Motion-graphic pieces for openings and chapter turns.
// title: the video's question built letter by letter, each letter dropping in and bouncing, with a row of icons
//   landing under it. Drawn on transparent, over the scene's background picture.
// road: the video's route as a road trip. A painted road winds across the frame with a signpost per stop; the camera
//   drives from stop `from` to stop `focus` when the scene starts, and the car rides along. Cut one scene per stop
//   (each with the next focus) and the trip plays as one long move. Put the stop's picture on as a cutout.
import {PAINT} from '../paint/palette';
import {FONT, drawText} from '../paint/scenery';
import type {RoadLayer, Theme, TitleLayer} from '../schema';
import {drawIcon} from './visuals';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (v: number) => 1 - (1 - v) ** 3;
const easeInOut = (v: number) => (v < 0.5 ? 4 * v ** 3 : 1 - (-2 * v + 2) ** 3 / 2);
const NONE = {fill: 'transparent', line: 'transparent', text: PAINT.black};

// ---------------------------------------------------------------- title
export const outlined = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, fill: string) => {
  ctx.font = `${size}px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = PAINT.black;
  ctx.lineWidth = size * 0.16;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
};

export const paintTitle = (ctx: CanvasRenderingContext2D, l: TitleLayer, w: number, h: number, lt: number, theme: Theme) => {
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(0, 0, w, h);
  const lines = l.text.split('\n');
  const size = l.size ?? Math.min(150, (w * 1.55) / Math.max(...lines.map((x) => x.length)));
  const lh = size * 1.05;
  const top = h * 0.42 - (lh * lines.length) / 2 + size * 0.8;
  const step = l.step ?? 0.045;
  let n = 0;
  const accentFrom = l.accent ?? lines[lines.length - 1].split(' ').length - 1; // index of the first accent word on the last line
  lines.forEach((line, li) => {
    ctx.font = `${size}px ${FONT}`;
    const total = ctx.measureText(line).width;
    let x = (w - total) / 2;
    let word = 0;
    for (const ch of line) {
      if (ch === ' ') word++;
      const cw = ctx.measureText(ch).width;
      const since = lt - 0.15 - n * step;
      n++;
      if (since >= 0 && ch !== ' ') {
        // falls from above, lands with a squash and one small bounce
        const k = clamp01(since / 0.32);
        const fall = k < 0.65 ? -((1 - k / 0.65) ** 2) * 420 : -Math.sin(((k - 0.65) / 0.35) * Math.PI) * 26;
        const squash = k > 0.6 && k < 0.8 ? 1 - 0.12 * Math.sin(((k - 0.6) / 0.2) * Math.PI) : 1;
        const fill = li === lines.length - 1 && word >= accentFrom ? PAINT.gold : PAINT.white;
        ctx.save();
        // whole pixels, so a landed letter never re-smooths from frame to frame (the shimmer fixed on 24 Oct)
        ctx.translate(Math.round(x + cw / 2), Math.round(top + li * lh + fall));
        ctx.scale(1 / squash, squash);
        outlined(ctx, ch, -cw / 2, 0, size, fill);
        ctx.restore();
      }
      x += cw;
    }
  });
  const lettersEnd = 0.15 + n * step + 0.3;
  // a row of icons drops in under the title, the last one a question mark
  const icons = l.icons ?? 0;
  if (icons) {
    const s = Math.min(110, (w * 0.7) / icons);
    const y = top + lh * (lines.length - 1) + size * 0.55 + s * 0.7;
    for (let i = 0; i < icons; i++) {
      const since = lt - lettersEnd - i * 0.06;
      if (since < 0) continue;
      const k = easeOut(clamp01(since / 0.3));
      const x = w / 2 + (i - (icons - 1) / 2) * s * 1.1;
      ctx.save();
      ctx.translate(0, -(1 - k) * 160);
      ctx.globalAlpha = k;
      if (i === icons - 1 && l.question !== false) {
        drawIcon(ctx, l.icon ?? 'house', x, y, s, PAINT.silver);
        drawText(ctx, {text: '?', x, y: y + s * 0.36, size: s * 0.6, color: '#d01818'}, NONE);
      } else drawIcon(ctx, l.icon ?? 'house', x, y, s, i % 3 === 0 ? PAINT.cream : i % 3 === 1 ? PAINT.ice : PAINT.white);
      ctx.restore();
    }
  }
  if (l.sub) {
    const since = lt - lettersEnd - (icons ? icons * 0.06 + 0.3 : 0);
    if (since >= 0) {
      ctx.globalAlpha = clamp01(since / 0.3);
      drawText(ctx, {text: l.sub, x: w / 2, y: h - 120, size: 58, box: true}, theme.card);
      ctx.globalAlpha = 1;
    }
  }
};

// ---------------------------------------------------------------- road
const GAP = 620; // world pixels between stops
const roadY = (x: number) => 700 + Math.sin(x / 330) * 60;

const drawCar = (ctx: CanvasRenderingContext2D, x: number, y: number, bob: number) => {
  ctx.save();
  ctx.translate(x, y - 34 + bob);
  ctx.lineWidth = 6;
  ctx.strokeStyle = PAINT.black;
  ctx.fillStyle = '#d01818';
  ctx.beginPath();
  ctx.moveTo(-80, 20);
  ctx.lineTo(-80, -10);
  ctx.lineTo(-45, -12);
  ctx.lineTo(-25, -42);
  ctx.lineTo(35, -42);
  ctx.lineTo(55, -12);
  ctx.lineTo(82, -6);
  ctx.lineTo(82, 20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PAINT.ice;
  ctx.fillRect(-18, -36, 22, 22);
  ctx.strokeRect(-18, -36, 22, 22);
  ctx.fillRect(10, -36, 22, 22);
  ctx.strokeRect(10, -36, 22, 22);
  for (const wx of [-48, 50]) {
    ctx.beginPath();
    ctx.arc(wx, 22, 18, 0, Math.PI * 2);
    ctx.fillStyle = PAINT.black;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(wx, 22, 7, 0, Math.PI * 2);
    ctx.fillStyle = PAINT.silver;
    ctx.fill();
  }
  ctx.restore();
};

export const paintRoad = (ctx: CanvasRenderingContext2D, l: RoadLayer, w: number, h: number, lt: number, theme: Theme) => {
  const from = l.from ?? Math.max(0, l.focus - 1);
  const panAt = l.panAt ?? 0;
  const k = easeInOut(clamp01((lt - panAt) / (l.panDur ?? 0.7)));
  const pos = from + (l.focus - from) * k; // in stops
  const camX = 380 + pos * GAP - w * 0.36; // the stop sits left of centre, its picture goes on the right
  // sky, sun, far hills move slower than the road (parallax)
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#7cc4ff');
  sky.addColorStop(0.6, '#d8f0ff');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  ctx.beginPath();
  ctx.arc(w - 220, 150, 70, 0, Math.PI * 2);
  ctx.fillStyle = PAINT.gold;
  ctx.fill();
  ctx.strokeStyle = PAINT.black;
  ctx.lineWidth = 5;
  ctx.stroke();
  for (const [speed, base, amp, color] of [[0.25, 560, 90, '#9bd39b'], [0.5, 610, 60, '#6fbf6f']] as [number, number, number, string][]) {
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 20) ctx.lineTo(x, base - Math.abs(Math.sin((x + camX * speed) / 260)) * amp);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  ctx.fillStyle = PAINT.grass;
  ctx.fillRect(0, 640, w, h - 640);
  // the road
  ctx.save();
  ctx.translate(-camX, 0);
  const x0 = camX - 50;
  const x1 = camX + w + 50;
  ctx.beginPath();
  for (let x = x0; x <= x1; x += 10) ctx.lineTo(x, roadY(x) - 55);
  for (let x = x1; x >= x0; x -= 10) ctx.lineTo(x, roadY(x) + 55);
  ctx.closePath();
  ctx.fillStyle = '#6b6b6b';
  ctx.fill();
  ctx.strokeStyle = PAINT.black;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.setLineDash([40, 34]);
  ctx.beginPath();
  for (let x = x0; x <= x1; x += 10) ctx.lineTo(x, roadY(x));
  ctx.strokeStyle = PAINT.white;
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.setLineDash([]);
  // signposts: passed stops and the one we are driving to
  l.stops.forEach((s, i) => {
    if (i > l.focus) return;
    const sx = 380 + i * GAP;
    const sy = roadY(sx) - 70;
    const arrive = i === l.focus ? lt - panAt - (l.panDur ?? 0.7) * 0.75 : 1;
    if (arrive < 0) return;
    const grow = i === l.focus ? easeOut(clamp01(arrive / 0.3)) : 1;
    ctx.save();
    ctx.translate(sx, sy + 70);
    ctx.scale(1.5, 1.5 * grow);
    ctx.translate(0, -70 / 1.5);
    ctx.fillStyle = PAINT.brown;
    ctx.fillRect(-9, -230, 18, 230);
    ctx.strokeStyle = PAINT.black;
    ctx.lineWidth = 5;
    ctx.strokeRect(-9, -230, 18, 230);
    ctx.font = `46px ${FONT}`;
    const bw = Math.max(260, Math.min(540, ctx.measureText(s.label).width + 60));
    const hi = i === l.focus;
    ctx.fillStyle = hi ? PAINT.gold : PAINT.cream;
    ctx.fillRect(-bw / 2, -340, bw, 130);
    ctx.lineWidth = 7;
    ctx.strokeRect(-bw / 2, -340, bw, 130);
    if (s.year) drawText(ctx, {text: s.year, x: 0, y: -280, size: 52, color: hi ? '#d01818' : PAINT.black}, NONE);
    drawText(ctx, {text: s.label, x: 0, y: s.year ? -228 : -258, size: s.year ? 38 : 48, color: PAINT.black}, NONE);
    ctx.restore();
  });
  // the car drives along the road under the camera
  const carX = camX + w * 0.36 - 190;
  const moving = k > 0 && k < 1;
  drawCar(ctx, carX, roadY(carX), moving ? Math.sin(lt * 40) * 3 : 0);
  ctx.restore();
  if (l.caption) drawText(ctx, {text: l.caption, x: w / 2, y: h - 50, size: 52, box: true}, theme.card);
};
