import {useCallback, useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {PaintCanvas, W, H} from '../paint/PaintCanvas';
import {PAINT} from '../paint/palette';
import {FONT, drawText} from '../paint/scenery';
import {rigAt} from '../rig/animate';
import {drawStickman} from '../rig/draw';
import {OriginalPaigeHost} from '../original/characters/OriginalPaigeHost';
import type {CharacterInScene, KineticScene} from '../schema';
import {outlined} from '../layers/intro';
import {hasSceneOverlays,paintOverlays, RealBackground, useEpisode} from './shared';
import {lookOf, tone} from '../library';

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (v: number) => 1 - (1 - v) ** 3;
const smooth = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - (-2 * v + 2) ** 3 / 2);
const NONE = {fill: 'transparent', line: 'transparent', text: PAINT.black};
const INK = '#2b2118';
const HIGHLIGHT = '#ffe100';
const CHALK = '#f4f1e6';
const PEN = '#1b3f8f';
const RED = '#d01818';

type Tok = {i: number; w: number};
const rowsOf = (ctx: CanvasRenderingContext2D, tokens: string[], size: number, maxW: number) => {
  ctx.font = `${size}px ${FONT}`;
  const space = ctx.measureText(' ').width;
  const rows: Tok[][] = [[]];
  let rowW = 0;
  tokens.forEach((tok, i) => {
    const w = ctx.measureText(tok).width;
    if (rowW > 0 && rowW + space + w > maxW) {
      rows.push([]);
      rowW = 0;
    }
    rows[rows.length - 1].push({i, w});
    rowW += (rowW > 0 ? space : 0) + w;
  });
  return {rows, space, total: (r: Tok[]) => r.reduce((s, x) => s + x.w, 0) + space * (r.length - 1)};
};
// the biggest size at which the words fit in the given lines and width
const fitRows = (ctx: CanvasRenderingContext2D, tokens: string[], size: number, maxW: number, maxRows: number, min = 60) => {
  let s = size;
  while (s > min && rowsOf(ctx, tokens, s, maxW).rows.length > maxRows) s -= 4;
  return s;
};

// Words type on one at a time in sync with the voice. With Whisper words
// (relative to the scene start) each word lands on its own timestamp;
// without them the words are spread evenly over the scene.
// A style changes the page they land on and how the emphasis words are treated (see `style` in schema.ts).
export const KineticLayout: React.FC<{scene: KineticScene}> = ({scene}) => {
  const ep = useEpisode();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const dur = scene.end - scene.start;
  const tokens = useMemo(() => scene.text.split(/\s+/).filter(Boolean), [scene.text]);
  // the red slam style was deleted (owner, 1 Nov 2026); plans written before that show the same words on the new page
  const style = (scene.style as string) === 'slam' ? 'hit' : scene.style ?? 'paper';

  const appear = useMemo(() => {
    const spoken = (ep.words ?? []).filter((w) => w.start >= -0.05 && w.start < dur);
    if (spoken.length >= tokens.length * 0.8) {
      return tokens.map((_, i) => spoken[Math.min(i, spoken.length - 1)].start);
    }
    const span = dur * 0.85;
    return tokens.map((_, i) => (i / tokens.length) * span);
  }, [tokens, ep.words, dur]);

  const emphasis = useMemo(() => new Set((scene.emphasis ?? []).flatMap((e) => e.split(/\s+/).map(norm))), [scene.emphasis]);
  const isEm = useCallback((i: number) => emphasis.has(norm(tokens[i])), [emphasis, tokens]);

  // Paige beside the words, popping up to react (as in FullLayout)
  const h = scene.host;
  const hostOn = h && t >= (h.at ?? 0) && t < (h.until ?? dur);
  const hostSide = h?.side ?? 'left';
  let rig = null;
  let host: CharacterInScene | null = null;
  let originalGround:number|null=null;
  if (h && hostOn) {
    const pin = smooth(clamp01((t - (h.at ?? 0)) / 0.35));
    const pout = h.until !== undefined ? smooth(clamp01((h.until - t) / 0.35)) : 1;
    host = {look: 'paige', pose: 'explain', talk: true, ...h, x: h.x ?? (hostSide === 'left' ? 230 : 1690), facing: h.facing ?? (hostSide === 'left' ? 1 : -1), scale: h.scale ?? 1.5};
    const ground=1150 + (1 - Math.min(pin, pout)) * 560;
    if(ep.hostArt==='original')originalGround=ground;
    else rig = rigAt(host, t, ground, 0, {dur, words: ep.words, voice: ep.voice});
  }
  // the words keep clear of her
  const left = h ? (hostSide === 'left' ? 420 : 100) : 140;
  const right = h ? (hostSide === 'left' ? W - 100 : W - 420) : W - 140;
  const midX = (left + right) / 2;
  const maxW = right - left;

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      const seen = (i: number) => t >= appear[i];
      if (style === 'paper') {
        const size = scene.size ?? 110;
        const {rows, space, total} = rowsOf(ctx, tokens, size, maxW);
        ctx.font = `${size}px ${FONT}`;
        ctx.textAlign = 'left';
        const lh = size * 1.2;
        let y = H / 2 - ((rows.length - 1) * lh) / 2 + size * 0.35;
        for (const row of rows) {
          let x = midX - total(row) / 2;
          for (const {i, w} of row) {
            if (seen(i)) {
              // each word pops up a few pixels as it lands
              const since = t - appear[i];
              const lift = since < 0.12 ? (1 - since / 0.12) * 14 : 0;
              ctx.fillStyle = isEm(i) ? ep.theme.accent : tone(scene.color, ep.theme, ep.theme.text);
              ctx.fillText(tokens[i], x, y - lift);
            }
            x += w + space;
          }
          y += lh;
        }
      }
      if (style === 'marker') {
        // a yellow highlighter sweeps along each emphasis word as it is said
        const size = fitRows(ctx, tokens, scene.size ?? 124, maxW, 4);
        const {rows, space, total} = rowsOf(ctx, tokens, size, maxW);
        const lh = size * 1.26;
        let y = H / 2 - ((rows.length - 1) * lh) / 2 + size * 0.35;
        for (const row of rows) {
          let x = midX - total(row) / 2;
          for (const {i, w} of row) {
            if (seen(i) && isEm(i)) {
              const p = easeOut(clamp01((t - appear[i]) / 0.28));
              ctx.fillStyle = HIGHLIGHT;
              ctx.beginPath();
              ctx.moveTo(x - 10, y - size * 0.72);
              ctx.lineTo(x - 10 + (w + 20) * p, y - size * 0.76);
              ctx.lineTo(x - 10 + (w + 20) * p, y + size * 0.16);
              ctx.lineTo(x - 10, y + size * 0.2);
              ctx.closePath();
              ctx.fill();
            }
            x += w + space;
          }
          x = midX - total(row) / 2;
          for (const {i, w} of row) {
            if (seen(i)) drawText(ctx, {text: tokens[i], x, y, size, align: 'left', color: INK}, NONE);
            x += w + space;
          }
          y += lh;
        }
      }
      if (style === 'hit') {
        // the sentence in its own order over a dark picture: ordinary words small, the emphasis words huge, landing as they are said
        const smallSize = 84;
        let bigSize = scene.size ?? 210;
        const sizeOf = (i: number) => (isEm(i) ? bigSize : smallSize);
        const widthOf = (i: number) => {
          ctx.font = `${sizeOf(i)}px ${FONT}`;
          return ctx.measureText(tokens[i]).width;
        };
        const gap = 30;
        const wrap = () => {
          const rows: number[][] = [[]];
          let used = 0;
          tokens.forEach((_, i) => {
            const w = widthOf(i);
            if (used > 0 && used + gap + w > maxW) {
              rows.push([]);
              used = 0;
            }
            rows[rows.length - 1].push(i);
            used += (used > 0 ? gap : 0) + w;
          });
          return rows;
        };
        let rows = wrap();
        while (bigSize > 110 && (rows.length > 3 || tokens.some((_, i) => widthOf(i) > maxW))) {
          bigSize -= 10;
          rows = wrap();
        }
        const heightOf = (row: number[]) => Math.max(...row.map(sizeOf)) * 1.14;
        let top = H / 2 - rows.reduce((s, r) => s + heightOf(r), 0) / 2;
        for (const row of rows) {
          const rh = heightOf(row);
          const base = Math.round(top + rh * 0.76);
          const rw = row.reduce((s, i) => s + widthOf(i), 0) + gap * (row.length - 1);
          let x = midX - rw / 2;
          for (const i of row) {
            const w = widthOf(i);
            if (seen(i)) {
              const size = sizeOf(i);
              if (isEm(i)) {
                const since = t - appear[i];
                const k = since < 0.14 ? 1.5 - 0.5 * easeOut(since / 0.14) : since < 0.24 ? 1 + 0.04 * Math.sin(((since - 0.14) / 0.1) * Math.PI) : 1;
                ctx.save();
                ctx.translate(Math.round(x + w / 2), Math.round(base - size * 0.3));
                ctx.scale(k, k);
                outlined(ctx, tokens[i], Math.round(-w / 2), Math.round(size * 0.3), size, PAINT.gold);
                ctx.restore();
              } else {
                outlined(ctx, tokens[i], Math.round(x), base, size, PAINT.white);
              }
            }
            x += w + gap;
          }
          top += rh;
        }
      }
      if (style === 'strips') {
        // each line on its own torn paper strip that slides in on its first word
        const size = fitRows(ctx, tokens, scene.size ?? 100, maxW - 60, 4);
        const {rows, space, total} = rowsOf(ctx, tokens, size, maxW - 60);
        const lh = size * 1.5;
        rows.forEach((row, r) => {
          const first = row[0].i;
          if (!seen(first)) return;
          const since = t - appear[first];
          const k = easeOut(clamp01(since / 0.26));
          const dir = r % 2 ? 1 : -1;
          const y = H / 2 - ((rows.length - 1) * lh) / 2 + r * lh;
          const tw = total(row);
          const sw = tw + 76;
          ctx.save();
          ctx.translate(Math.round(midX + dir * (1 - k) * 1500), Math.round(y));
          ctx.rotate(((r % 2 ? 1 : -1) * (0.9 + (r % 3) * 0.3) * Math.PI) / 180);
          ctx.fillStyle = 'rgba(0,0,0,0.45)';
          ctx.fillRect(-sw / 2 + 9, -size * 0.66 + 10, sw, size * 1.3);
          // torn ends
          ctx.beginPath();
          ctx.moveTo(-sw / 2, -size * 0.66);
          ctx.lineTo(sw / 2, -size * 0.66);
          for (let j = 0; j <= 8; j++) ctx.lineTo(sw / 2 + (j % 2 ? -9 : 7), -size * 0.66 + (size * 1.3 * j) / 8);
          ctx.lineTo(-sw / 2, size * 0.64);
          for (let j = 8; j >= 0; j--) ctx.lineTo(-sw / 2 + (j % 2 ? 9 : -7), -size * 0.66 + (size * 1.3 * j) / 8);
          ctx.closePath();
          ctx.fillStyle = PAINT.white;
          ctx.fill();
          let x = -tw / 2;
          for (const {i, w} of row) {
            if (seen(i)) drawText(ctx, {text: tokens[i], x, y: size * 0.32, size, align: 'left', color: isEm(i) ? RED : INK}, NONE);
            x += w + space;
          }
          ctx.restore();
        });
      }
      if (style === 'chalk') {
        ctx.fillStyle = '#23372d';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = 'rgba(255,255,255,0.025)';
        for (const [x, y, rx, ry] of [[500, 200, 360, 60], [1320, 790, 420, 70], [620, 860, 260, 44], [1460, 180, 280, 50], [300, 560, 180, 90], [1640, 480, 150, 110]]) {
          ctx.beginPath();
          ctx.ellipse(x, y, rx, ry, -0.08, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = '#8a5a2b';
        ctx.lineWidth = 34;
        ctx.strokeRect(17, 17, W - 34, H - 34);
        const size = fitRows(ctx, tokens, scene.size ?? 112, maxW - 40, 4);
        const {rows, space, total} = rowsOf(ctx, tokens, size, maxW - 40);
        const lh = size * 1.28;
        let y = H / 2 - ((rows.length - 1) * lh) / 2 + size * 0.35;
        for (const row of rows) {
          let x = midX - total(row) / 2;
          for (const {i, w} of row) {
            if (seen(i)) {
              drawText(ctx, {text: tokens[i], x, y, size, align: 'left', color: isEm(i) ? '#ffd94a' : CHALK}, NONE);
              if (isEm(i)) {
                // a chalk underline dragged under the word
                const p = easeOut(clamp01((t - appear[i] - 0.1) / 0.25));
                ctx.beginPath();
                ctx.moveTo(x, y + size * 0.16);
                ctx.quadraticCurveTo(x + (w * p) / 2, y + size * 0.26, x + w * p, y + size * 0.14);
                ctx.strokeStyle = '#ffd94a';
                ctx.lineWidth = 7;
                ctx.stroke();
              }
            }
            x += w + space;
          }
          y += lh;
        }
      }
      if (style === 'over') {
        const grad = ctx.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0, 'rgba(0,0,0,0.18)');
        grad.addColorStop(1, 'rgba(0,0,0,0.62)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);
        const size = fitRows(ctx, tokens, scene.size ?? 118, maxW, 4);
        const {rows, space, total} = rowsOf(ctx, tokens, size, maxW);
        const lh = size * 1.2;
        let y = H * 0.56 - ((rows.length - 1) * lh) / 2 + size * 0.35;
        for (const row of rows) {
          let x = midX - total(row) / 2;
          for (const {i, w} of row) {
            if (seen(i)) {
              const since = t - appear[i];
              outlined(ctx, tokens[i], Math.round(x), Math.round(y - (since < 0.12 ? (1 - since / 0.12) * 16 : 0)), size, isEm(i) ? PAINT.gold : PAINT.white);
            }
            x += w + space;
          }
          y += lh;
        }
      }
      if (style === 'notebook') {
        ctx.fillStyle = '#fbfaf3';
        ctx.fillRect(0, 0, W, H);
        const size = fitRows(ctx, tokens, scene.size ?? 92, W - 420, 5);
        const rule = Math.round(size * 1.34);
        const firstLine = Math.round(H / 2 - rule * 2 + size * 0.2);
        ctx.strokeStyle = '#a9c8e6';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let y = firstLine % rule; y < H; y += rule) {
          ctx.moveTo(0, y);
          ctx.lineTo(W, y);
        }
        ctx.stroke();
        ctx.strokeStyle = '#e29a9a';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(210, 0);
        ctx.lineTo(210, H);
        ctx.stroke();
        for (const y of [190, 540, 890]) {
          ctx.beginPath();
          ctx.arc(95, y, 34, 0, Math.PI * 2);
          ctx.fillStyle = ep.theme.backdrop.color;
          ctx.fill();
          ctx.strokeStyle = '#c9c6ba';
          ctx.lineWidth = 3;
          ctx.stroke();
        }
        const {rows, space} = rowsOf(ctx, tokens, size, W - 420);
        rows.forEach((row, r) => {
          const y = firstLine + r * rule - Math.round(size * 0.14);
          let x = 260;
          for (const {i, w} of row) {
            if (seen(i)) {
              drawText(ctx, {text: tokens[i], x, y, size, align: 'left', color: PEN}, NONE);
              if (isEm(i)) {
                // circled in red pen
                const p = easeOut(clamp01((t - appear[i] - 0.1) / 0.32));
                ctx.beginPath();
                const n = 40;
                for (let j = 0; j <= n * p; j++) {
                  const a = -Math.PI * 0.6 + (j / n) * Math.PI * 2.15;
                  const px = x + w / 2 + Math.cos(a) * (w / 2 + 18);
                  const py = y - size * 0.28 + Math.sin(a) * (size * 0.62);
                  if (j === 0) ctx.moveTo(px, py);
                  else ctx.lineTo(px, py);
                }
                ctx.strokeStyle = RED;
                ctx.lineWidth = 6;
                ctx.stroke();
              }
            }
            x += w + space;
          }
        });
      }
      if (host && rig) drawStickman(ctx, lookOf(host.look), rig);
      if(originalGround===null)paintOverlays(ctx, scene, t, dur, ep.theme);
    },
    [scene, tokens, appear, t, dur, ep.theme, style, isEm, maxW, midX, host, rig,originalGround],
  );
  const overlays=useCallback((ctx:CanvasRenderingContext2D)=>paintOverlays(ctx,scene,t,dur,ep.theme),[scene,t,dur,ep.theme]);

  return (
    <>
      {scene.background ? <RealBackground bg={scene.background} t={t} dur={dur} soft /> : style === 'over' || style === 'strips' || style === 'hit' ? <AbsoluteFill style={{background: '#1c1f24'}} /> : null}
      <PaintCanvas px={ep.px} frame={frame} draw={draw} outline={host ? ep.theme.chalk ?? undefined : undefined} />
      {host && originalGround!==null?<OriginalPaigeHost host={host} t={t} ground={originalGround} duration={dur} words={ep.words} voice={ep.voice}/>:null}
      {originalGround!==null && hasSceneOverlays(scene)?<PaintCanvas px={ep.px} frame={frame} draw={overlays} outline={ep.theme.chalk ?? undefined}/>:null}
    </>
  );
};
