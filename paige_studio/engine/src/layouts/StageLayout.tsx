import {useCallback} from 'react';
import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig} from 'remotion';
import {Cutouts} from '../layers/Media';
import {lookOf} from '../library';
import {applyCam, camCss, cameraAt, parallax} from '../paint/camera';
import {drawMarkers, imageStyle, softness, viewAt} from '../paint/imagery';
import {asset} from '../paint/media';
import {PaperGrain} from '../paint/backdrop';
import {drawObject} from '../paint/objects';
import {PaintCanvas} from '../paint/PaintCanvas';
import {drawBackground} from '../paint/scenery';
import {rigAt} from '../rig/animate';
import {drawStickman, skeleton} from '../rig/draw';
import type {StageScene} from '../schema';
import {paintOverlays, useEpisode} from './shared';
import {OriginalStage} from '../original/scenes/documentary/OriginalStage';

// Characters acting across the whole frame, on a drawn set, a real image or
// the theme's backdrop. The camera is applied inside the drawing, so a
// close-up stays crisp.
export const StageLayout: React.FC<{scene: StageScene}> = ({scene}) => scene.originalStage ? <OriginalStage scene={scene} /> : <ClassicStage scene={scene} />;
const ClassicStage: React.FC<{scene: StageScene}> = ({scene}) => {
  const ep = useEpisode();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const ground = scene.ground ?? 900;
  const dur = scene.end - scene.start;
  const px = ep.px;

  const bg = scene.background;
  const view = bg?.image ? viewAt(bg, t, dur) : null;
  const opts = {dur, words: ep.words, voice: ep.voice};
  const rigs = scene.characters.map((c, i) => rigAt(c, t, ground, i, opts));
  // The camera frames where a character stands and leans, not every nod, so
  // a close-up doesn't shake along with the gestures.
  const anchor = (i: number): [number, number] | undefined => {
    const c = scene.characters[i];
    if (!c) return undefined;
    const calm = {...c, idle: false, talk: undefined, keys: c.keys?.filter((k) => !k.gesture && !k.jump)};
    return skeleton(rigAt(calm, t, ground, i)).headC;
  };
  const cam = cameraAt(scene.camera, t, dur, anchor);
  const bgCam = parallax(cam, scene.camera?.parallax ?? 0.5);
  const outline = scene.outline === false ? undefined : scene.outline ?? ep.theme.chalk ?? (bg?.image ? '#ffffff' : undefined);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      ctx.save();
      applyCam(ctx, bgCam, px);
      drawBackground(ctx, bg, ground);
      if (bg && view) drawMarkers(ctx, bg, view, t);
      ctx.restore();
      ctx.save();
      applyCam(ctx, cam, px);
      for (const o of scene.objects ?? []) drawObject(ctx, o, ground, t);
      scene.characters.forEach((c, i) => drawStickman(ctx, lookOf(c.look), rigs[i]));
      ctx.restore();
      paintOverlays(ctx, scene, t, dur, ep.theme);
    },
    [scene, bg, view, t, ground, dur, rigs, cam, bgCam, px, ep.theme],
  );

  return (
    <>
      {bg?.image && view ? (
        <AbsoluteFill style={camCss(bgCam, px)}>
          <Img src={asset(bg.image)} style={{...imageStyle(bg, view), filter: softness(bg, false).blur ? `blur(${softness(bg, false).blur}px)` : undefined}} />
          {softness(bg, false).dim ? <AbsoluteFill style={{background: `rgba(0,0,0,${softness(bg, false).dim})`}} /> : null}
          {bg.paper !== false ? <PaperGrain image={typeof bg.paper === 'string' ? bg.paper : undefined} opacity={bg.paperOpacity} /> : null}
        </AbsoluteFill>
      ) : null}
      {/* cutouts move with the camera: the back ones like the background, the front ones like the characters */}
      <AbsoluteFill style={camCss(bgCam, px)}>
        <Cutouts items={scene.cutouts ?? []} t={t} dur={dur} depth="back" />
      </AbsoluteFill>
      <PaintCanvas px={px} frame={frame} draw={draw} outline={outline} />
      <AbsoluteFill style={camCss(cam, px)}>
        <Cutouts items={scene.cutouts ?? []} t={t} dur={dur} depth="front" />
      </AbsoluteFill>
    </>
  );
};
