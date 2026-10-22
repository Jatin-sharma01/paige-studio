import {useCallback, useMemo} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {PaintCanvas, W, H} from '../paint/PaintCanvas';
import {FONT} from '../paint/scenery';
import type {KineticScene} from '../schema';
import {paintOverlays, useEpisode} from './shared';
import {tone} from '../library';

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

// Words type on one at a time in sync with the voice. With Whisper words
// (relative to the scene start) each word lands on its own timestamp;
// without them the words are spread evenly over the scene.
export const KineticLayout: React.FC<{scene: KineticScene}> = ({scene}) => {
  const ep = useEpisode();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const dur = scene.end - scene.start;
  const tokens = useMemo(() => scene.text.split(/\s+/).filter(Boolean), [scene.text]);

  const appear = useMemo(() => {
    const spoken = (ep.words ?? []).filter((w) => w.start >= -0.05 && w.start < dur);
    if (spoken.length >= tokens.length * 0.8) {
      return tokens.map((_, i) => spoken[Math.min(i, spoken.length - 1)].start);
    }
    const span = dur * 0.85;
    return tokens.map((_, i) => (i / tokens.length) * span);
  }, [tokens, ep.words, dur]);

  const emphasis = useMemo(() => new Set((scene.emphasis ?? []).flatMap((e) => e.split(/\s+/).map(norm))), [scene.emphasis]);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      const size = scene.size ?? 110;
      ctx.font = `${size}px ${FONT}`;
      ctx.textAlign = 'left';
      const space = ctx.measureText(' ').width;
      const maxW = W - 280;
      const rows: {i: number; w: number}[][] = [[]];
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
      const lh = size * 1.2;
      let y = H / 2 - ((rows.length - 1) * lh) / 2 + size * 0.35;
      for (const row of rows) {
        const total = row.reduce((s, r) => s + r.w, 0) + space * (row.length - 1);
        let x = (W - total) / 2;
        for (const {i, w} of row) {
          if (t >= appear[i]) {
            // each word pops up a few pixels as it lands
            const since = t - appear[i];
            const lift = since < 0.12 ? (1 - since / 0.12) * 14 : 0;
            ctx.fillStyle = emphasis.has(norm(tokens[i])) ? ep.theme.accent : tone(scene.color, ep.theme, ep.theme.text);
            ctx.fillText(tokens[i], x, y - lift);
          }
          x += w + space;
        }
        y += lh;
      }
      paintOverlays(ctx, scene, t, dur, ep.theme);
    },
    [scene, tokens, appear, emphasis, t, dur, ep.theme],
  );

  return <PaintCanvas px={ep.px} frame={frame} draw={draw} />;
};
