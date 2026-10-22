import {useCallback} from 'react';
import {Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {PaintCanvas} from '../paint/PaintCanvas';
import {drawMarkers, imageStyle, viewAt} from '../paint/imagery';
import {drawBackground, drawText, drawYearBadge} from '../paint/scenery';
import {rigAt} from '../rig/animate';
import {drawStickman} from '../rig/draw';
import {lookOf} from '../rig/looks';
import type {StickmanScene as Props, Word} from '../schema';

// Characters on a set. Ziro's main shot type, drawn in MS Paint style.
export const StickmanScene: React.FC<{scene: Props; px: number; words?: Word[]}> = ({scene, px, words}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const ground = scene.ground ?? 900;
  const dur = scene.end - scene.start;

  const bg = scene.background;
  const view = bg?.image ? viewAt(bg, t, dur) : null;

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      drawBackground(ctx, bg, ground);
      if (bg && view) drawMarkers(ctx, bg, view, t);
      scene.characters.forEach((c, i) => drawStickman(ctx, lookOf(c.look), rigAt(c, t, ground, i, words)));
      for (const item of scene.texts ?? []) {
        if (t >= (item.at ?? 0) && t < (item.until ?? dur)) drawText(ctx, item);
      }
      if (scene.year) drawYearBadge(ctx, scene.year);
    },
    [scene, bg, view, t, ground, dur, words],
  );

  return (
    <>
      {bg?.image && view ? <Img src={staticFile(bg.image)} style={imageStyle(bg, view)} /> : null}
      <PaintCanvas px={px} frame={frame} draw={draw} outline={scene.outline === false ? undefined : scene.outline ?? (bg?.image ? '#ffffff' : undefined)} />
    </>
  );
};
