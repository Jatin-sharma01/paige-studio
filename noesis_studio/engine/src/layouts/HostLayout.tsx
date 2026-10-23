import {useCallback} from 'react';
import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig} from 'remotion';
import {type Frame} from '../layers/frame';
import {Cutouts, imageFiles, LayerMedia, showing} from '../layers/Media';
import {lookOf} from '../library';
import {imageStyle, softness, viewAt} from '../paint/imagery';
import {asset, useImageSizes} from '../paint/media';
import {PaintCanvas} from '../paint/PaintCanvas';
import {rigAt} from '../rig/animate';
import {drawStickman} from '../rig/draw';
import type {CharacterInScene, HostScene} from '../schema';
import {paintLayer, paintOverlays, paintScreenBorder, useEpisode} from './shared';

// Where the host and the box sit. Mirrored when the host stands on the right.
export const hostGeometry = (side: 'left' | 'right', close: boolean, tilt: number) => {
  const box: Frame = close ? {x: 760, y: 140, w: 1080, h: 608, tilt} : {x: 660, y: 150, w: 1160, h: 652, tilt};
  const hostX = close ? 340 : 330;
  const g = {box, hostX, scale: close ? 2.1 : 1.45, ground: close ? 1250 : 1010};
  if (side === 'right') return {...g, box: {...box, x: 1920 - box.x - box.w, tilt: -tilt}, hostX: 1920 - hostX};
  return g;
};

// The host on one side talking to the viewer, a screen box on the other side
// showing maps, documents, clips, charts or cards one after another.
export const HostLayout: React.FC<{scene: HostScene}> = ({scene}) => {
  const ep = useEpisode();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const dur = scene.end - scene.start;
  const side = scene.side ?? 'left';
  const g = hostGeometry(side, !!scene.close, ep.theme.screen.tilt);
  const sizes = useImageSizes(imageFiles(scene.screen));
  const shown = showing(scene.screen, t, dur, g.box, sizes);

  const host: CharacterInScene = {
    look: 'mascot',
    pose: 'explain',
    talk: true,
    ...scene.host,
    x: scene.host?.x ?? g.hostX,
    facing: scene.host?.facing ?? (side === 'left' ? 1 : -1),
    scale: scene.host?.scale ?? g.scale,
  };
  const rig = rigAt(host, t, g.ground, 0, {dur, words: ep.words, voice: ep.voice});

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      for (const l of shown) paintLayer(ctx, l.layer, g.box, l.rect, l.lt, l.ldur, ep, l.dx);
      paintScreenBorder(ctx, g.box, ep.theme);
      drawStickman(ctx, lookOf(host.look), rig);
      paintOverlays(ctx, scene, t, dur, ep.theme, [g.box.x + g.box.w / 2, g.box.y + g.box.h + 100]);
    },
    [shown, g, ep, host.look, rig, scene, t, dur],
  );

  const {box} = g;
  const shadow: React.CSSProperties = {
    position: 'absolute',
    left: box.x + 22,
    top: box.y + 26,
    width: box.w,
    height: box.h,
    background: ep.theme.screen.shadow,
    transform: `rotate(${box.tilt}deg)`,
  };
  const bg = scene.background;
  const soft = bg ? softness(bg, true) : null;
  return (
    <>
      {bg?.image && soft ? (
        // a little overscan so the blur doesn't show soft edges
        <AbsoluteFill style={{transform: soft.blur ? 'scale(1.04)' : undefined}}>
          <Img src={asset(bg.image)} style={{...imageStyle(bg, viewAt(bg, t, dur)), filter: soft.blur ? `blur(${soft.blur}px)` : undefined}} />
          {soft.dim ? <AbsoluteFill style={{background: `rgba(0,0,0,${soft.dim})`}} /> : null}
        </AbsoluteFill>
      ) : null}
      <div style={shadow} />
      {shown.map((l) => (
        <LayerMedia key={l.index} shown={l} frame={box} theme={ep.theme} background={ep.theme.screen.shadow} />
      ))}
      <Cutouts items={scene.cutouts ?? []} t={t} dur={dur} depth="back" />
      <PaintCanvas px={ep.px} frame={frame} draw={draw} outline={ep.theme.chalk ?? undefined} />
      <Cutouts items={scene.cutouts ?? []} t={t} dur={dur} depth="front" />
    </>
  );
};
