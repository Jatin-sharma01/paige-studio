import {useCallback} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {applyCam, camCss, cameraAt, parallax} from '../paint/camera';
import {PaintCanvas} from '../paint/PaintCanvas';
import {drawMarkers, imageStyle, viewAt} from '../paint/imagery';
import {drawBackground, drawText, drawYearBadge} from '../paint/scenery';
import {rigAt} from '../rig/animate';
import {drawStickman, skeleton} from '../rig/draw';
import {lookOf} from '../rig/looks';
import type {StickmanScene as Props, Word} from '../schema';

// Characters on a set. Ziro's main shot type, drawn in MS Paint style.
// The camera is applied inside the drawing, so a close-up stays crisp.
export const StickmanScene: React.FC<{scene: Props; px: number; words?: Word[]}> = ({scene, px, words}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const ground = scene.ground ?? 900;
  const dur = scene.end - scene.start;

  const bg = scene.background;
  const view = bg?.image ? viewAt(bg, t, dur) : null;
  const rigs = scene.characters.map((c, i) => rigAt(c, t, ground, i, words));
  const cam = cameraAt(scene.camera, t, dur, (i) => (rigs[i] ? skeleton(rigs[i]).headC : undefined));
  const bgCam = parallax(cam, scene.camera?.parallax ?? 0.5);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      ctx.save();
      applyCam(ctx, bgCam);
      drawBackground(ctx, bg, ground);
      if (bg && view) drawMarkers(ctx, bg, view, t);
      ctx.restore();
      ctx.save();
      applyCam(ctx, cam);
      scene.characters.forEach((c, i) => drawStickman(ctx, lookOf(c.look), rigs[i]));
      ctx.restore();
      // captions and the year badge stay put on screen
      for (const item of scene.texts ?? []) {
        if (t >= (item.at ?? 0) && t < (item.until ?? dur)) drawText(ctx, item);
      }
      if (scene.year) drawYearBadge(ctx, scene.year);
    },
    [scene, bg, view, t, ground, dur, rigs, cam, bgCam],
  );

  return (
    <>
      {bg?.image && view ? (
        <AbsoluteFill style={camCss(bgCam)}>
          <Img src={staticFile(bg.image)} style={imageStyle(bg, view)} />
        </AbsoluteFill>
      ) : null}
      <PaintCanvas px={px} frame={frame} draw={draw} outline={scene.outline === false ? undefined : scene.outline ?? (bg?.image ? '#ffffff' : undefined)} />
    </>
  );
};
