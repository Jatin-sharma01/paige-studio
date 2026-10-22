import {useCallback} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {activeLayer, FULL} from '../layers/frame';
import {Cutouts, imageFiles, layerRect, LayerMedia} from '../layers/Media';
import {lookOf} from '../library';
import {asset, useImageSizes} from '../paint/media';
import {PaintCanvas} from '../paint/PaintCanvas';
import {rigAt} from '../rig/animate';
import {drawStickman} from '../rig/draw';
import type {CharacterInScene, FullScene} from '../schema';
import {paintLayer, paintOverlays, useEpisode} from './shared';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - (-2 * v + 2) ** 3 / 2);

// One layer fills the frame: B-roll, a document, a big map move, a chart.
// The host can pop up from the bottom corner for a line and drop away again.
export const FullLayout: React.FC<{scene: FullScene}> = ({scene}) => {
  const ep = useEpisode();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const dur = scene.end - scene.start;
  const sizes = useImageSizes(imageFiles(scene.layers));
  const act = activeLayer(scene.layers, t, dur);
  const file = act && 'file' in act.layer ? asset(act.layer.file) : null;
  const rect = act ? layerRect(act.layer, file ? sizes?.[file] : undefined, FULL, act.lt, act.ldur) : null;

  const h = scene.host;
  const hostOn = h && t >= (h.at ?? 0) && t < (h.until ?? dur);
  let rig = null;
  let host: CharacterInScene | null = null;
  if (h && hostOn) {
    const side = h.side ?? 'left';
    const pin = smooth(clamp01((t - (h.at ?? 0)) / 0.35));
    const pout = h.until !== undefined ? smooth(clamp01((h.until - t) / 0.35)) : 1;
    host = {look: 'mascot', pose: 'explain', talk: true, ...h, x: h.x ?? (side === 'left' ? 230 : 1690), facing: h.facing ?? (side === 'left' ? 1 : -1), scale: h.scale ?? 1.3};
    rig = rigAt(host, t, 1150 + (1 - Math.min(pin, pout)) * 560, 0, {dur, words: ep.words, voice: ep.voice});
  }

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      if (act) paintLayer(ctx, act.layer, FULL, rect, act.lt, act.ldur, ep);
      if (host && rig) drawStickman(ctx, lookOf(host.look), rig);
      paintOverlays(ctx, scene, t, dur, ep.theme);
    },
    [act, rect, ep, host, rig, scene, t, dur],
  );

  return (
    <>
      {act ? <LayerMedia layer={act.layer} frame={FULL} rect={rect} lt={act.lt} theme={ep.theme} /> : null}
      <Cutouts items={scene.cutouts ?? []} t={t} dur={dur} depth="back" />
      <PaintCanvas px={ep.px} frame={frame} draw={draw} outline={ep.theme.chalk ?? undefined} />
      <Cutouts items={scene.cutouts ?? []} t={t} dur={dur} depth="front" />
    </>
  );
};
