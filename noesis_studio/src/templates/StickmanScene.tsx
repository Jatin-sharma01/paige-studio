import {useCallback} from 'react';
import {Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {PaintCanvas} from '../paint/PaintCanvas';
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

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      drawBackground(ctx, scene.background, ground);
      scene.characters.forEach((c, i) => drawStickman(ctx, lookOf(c.look), rigAt(c, t, ground, i, words)));
      for (const item of scene.texts ?? []) {
        if (t >= (item.at ?? 0) && t < (item.until ?? dur)) drawText(ctx, item);
      }
      if (scene.year) drawYearBadge(ctx, scene.year);
    },
    [scene, t, ground, dur, words],
  );

  return (
    <>
      {scene.background?.image ? (
        <Img src={staticFile(scene.background.image)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'}} />
      ) : null}
      <PaintCanvas px={px} frame={frame} draw={draw} />
    </>
  );
};
