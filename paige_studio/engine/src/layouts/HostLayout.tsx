import {useCallback} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {type Frame} from '../layers/frame';
import {Cutouts, imageFiles, LayerMedia, showing, terrainFiles} from '../layers/Media';
import {lookOf} from '../library';
import {useImageSizes} from '../paint/media';
import {PaintCanvas} from '../paint/PaintCanvas';
import {rigAt} from '../rig/animate';
import {drawStickman} from '../rig/draw';
import {OriginalPaigeHost} from '../original/characters/OriginalPaigeHost';
import type {CharacterInScene, HostScene} from '../schema';
import {paintLayer, paintOverlays, paintScreenBorder, RealBackground, useEpisode} from './shared';

// Where the host and the box sit. Mirrored when the host stands on the right.
export const hostGeometry = (side: 'left' | 'right', close: boolean, tilt: number, big = false) => {
  // big: the same board drawn about 30% larger (zoom), with Paige small at its corner, for boards with a lot to read
  const box: Frame = big ? {x: 350, y: 44, w: 1500, h: 843, tilt, zoom: 1500 / 1160} : close ? {x: 760, y: 140, w: 1080, h: 608, tilt} : {x: 660, y: 150, w: 1160, h: 652, tilt};
  const hostX = big ? 175 : close ? 340 : 330;
  const g = {box, hostX, scale: big ? 1.3 : close ? 2.4 : 1.7, ground: big ? 1075 : close ? 1250 : 1075};
  if (side === 'right') return {...g, box: {...box, x: 1920 - box.x - box.w, tilt: -tilt}, hostX: 1920 - hostX};
  return g;
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
// The board arriving while Paige stays where she is. Whole pixels only, and nothing moves once it has landed.
const boxArrive = (box: Frame, kind: HostScene['boxIn'], side: 'left' | 'right', t: number): Frame => {
  if (!kind || t >= 0.9) return box;
  if (kind === 'swing') {
    // hangs from a nail above it and swings to rest
    return {...box, tilt: box.tilt + Math.exp(-t * 4) * Math.sin(t * 13) * 9 * clamp01((0.9 - t) / 0.2)};
  }
  const k = clamp01(t / 0.42);
  if (kind === 'drop') {
    const b = k < 0.62 ? (k / 0.62) ** 2 : 1 - Math.sin(((k - 0.62) / 0.38) * Math.PI) * 0.045;
    return {...box, y: Math.round(box.y - (1 - b) * 1000)};
  }
  const e = 1 - (1 - k) ** 3;
  if (kind === 'rise') return {...box, y: Math.round(box.y + (1 - e) * 1000)};
  return {...box, x: Math.round(box.x + (1 - e) * (side === 'left' ? 1400 : -1400))};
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
  const g0 = hostGeometry(side, !!scene.close, ep.theme.screen.tilt, !!scene.big);
  const g = {...g0, box: boxArrive(g0.box, scene.boxIn, side, t)};
  const terrain = terrainFiles(scene.screen);
  const sizes = useImageSizes([...imageFiles(scene.screen), ...terrain], terrain);
  const shown = showing(scene.screen, t, dur, g.box, sizes);

  const host: CharacterInScene = {
    look: 'paige',
    pose: 'explain',
    talk: true,
    ...scene.host,
    x: scene.host?.x ?? g.hostX,
    facing: scene.host?.facing ?? (side === 'left' ? 1 : -1),
    scale: scene.host?.scale ?? g.scale,
  };
  const original=ep.hostArt==='original';
  const rig = original?null:rigAt(host, t, g.ground, 0, {dur, words: ep.words, voice: ep.voice});

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      for (const l of shown) paintLayer(ctx, l.layer, g.box, l.rect, l.lt, l.ldur, ep, l.dx, l.alpha);
      paintScreenBorder(ctx, g.box, ep.theme);
      if(rig)drawStickman(ctx, lookOf(host.look), rig);
      paintOverlays(ctx, scene, t, dur, ep.theme, [g.box.x + g.box.w / 2, g.box.y + g.box.h + 100]);
    },
    [shown, g.box, ep, host.look, rig, scene, t, dur],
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
  return (
    <>
      {scene.background ? <RealBackground bg={scene.background} t={t} dur={dur} soft /> : null}
      <div style={shadow} />
      {shown.map((l) => (
        <LayerMedia key={l.index} shown={l} frame={box} theme={ep.theme} background={ep.theme.screen.shadow} />
      ))}
      <Cutouts items={scene.cutouts ?? []} t={t} dur={dur} depth="back" />
      {original?<OriginalPaigeHost host={host} t={t} ground={g.ground} duration={dur} words={ep.words} voice={ep.voice}/>:null}
      <PaintCanvas px={ep.px} frame={frame} draw={draw} outline={ep.theme.chalk ?? undefined} />
      <Cutouts items={scene.cutouts ?? []} t={t} dur={dur} depth="front" />
    </>
  );
};
