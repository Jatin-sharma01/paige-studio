import {useCallback} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {FULL} from '../layers/frame';
import {Cutouts, imageFiles, LayerMedia, showing, terrainFiles} from '../layers/Media';
import {lookOf} from '../library';
import {useImageSizes} from '../paint/media';
import {PaintCanvas} from '../paint/PaintCanvas';
import {rigAt} from '../rig/animate';
import {drawStickman} from '../rig/draw';
import {OriginalPaigeHost} from '../original/characters/OriginalPaigeHost';
import type {CharacterInScene, FullScene} from '../schema';
import {hasSceneOverlays,paintLayer, paintOverlays, RealBackground, useEpisode} from './shared';

// Boards on the full frame are laid out a little smaller and drawn 1.3 times larger, so the text reads on a phone.
const BOARDS = new Set(['receipt', 'cash', 'people', 'paycheck', 'units', 'scale', 'spread', 'flow', 'trend', 'flap', 'myth', 'build', 'calendar', 'stats', 'list', 'versus', 'timeline', 'bubble', 'ticker', 'domino', 'gauge', 'race', 'stairs', 'jenga', 'nest', 'donut', 'funnel', 'loop', 'burn', 'flip', 'tug', 'scorecard']);
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - (-2 * v + 2) ** 3 / 2);

// One layer fills the frame: B-roll, a document, a big map move, a chart.
// The host can pop up from the bottom corner for a line and drop away again.
export const FullLayout: React.FC<{scene: FullScene}> = ({scene}) => {
  const ep = useEpisode();
  const lane = ep.lane;
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const dur = scene.end - scene.start;
  const terrain = terrainFiles(scene.layers);
  const sizes = useImageSizes([...imageFiles(scene.layers), ...terrain], terrain);
  const shown = showing(scene.layers, t, dur, FULL, sizes);

  const h = scene.host;
  const hostOn = h && t >= (h.at ?? 0) && t < (h.until ?? dur);
  let rig = null;
  let host: CharacterInScene | null = null;
  let originalGround:number|null=null;
  if (h && hostOn) {
    const side = h.side ?? 'left';
    const pin = smooth(clamp01((t - (h.at ?? 0)) / 0.35));
    const pout = h.until !== undefined ? smooth(clamp01((h.until - t) / 0.35)) : 1;
    host = {look: 'paige', pose: 'explain', talk: true, ...h, x: h.x ?? (side === 'left' ? 230 : 1690), facing: h.facing ?? (side === 'left' ? 1 : -1), scale: h.scale ?? 1.5};
    const ground=1150 + (1 - Math.min(pin, pout)) * 560;
    if(ep.hostArt==='original')originalGround=ground;
    else rig = rigAt(host, t, ground, 0, {dur, words: ep.words, voice: ep.voice});
  }

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      for (const l of shown) paintLayer(ctx, l.layer, BOARDS.has(l.layer.layer) ? {...FULL, zoom: 1.3} : FULL, l.rect, l.lt, l.ldur, ep, l.dx, l.alpha);
      if (host && rig) drawStickman(ctx, lookOf(host.look), rig);
      if(originalGround===null)paintOverlays(ctx, scene, t, dur, ep.theme);
    },
    [shown, ep, host, rig, originalGround,scene, t, dur],
  );
  const overlays=useCallback((ctx:CanvasRenderingContext2D)=>paintOverlays(ctx,scene,t,dur,ep.theme),[scene,t,dur,ep.theme]);
  const showOriginal=host && originalGround!==null && (!lane || lane==='overlay');

  return (
    <>
      {scene.background && (!lane || lane === 'plate') ? <RealBackground bg={scene.background} t={t} dur={dur} soft /> : null}
      {lane === 'overlay'
        ? null
        : shown.map((l) => <LayerMedia key={l.index} shown={l} frame={FULL} theme={ep.theme} lane={lane === 'plate' || lane === 'fg' ? lane : undefined} />)}
      {lane ? null : <Cutouts items={scene.cutouts ?? []} t={t} dur={dur} depth="back" />}
      {lane === 'plate' || lane === 'fg' ? null : <PaintCanvas px={ep.px} frame={frame} draw={draw} outline={ep.theme.chalk ?? undefined} />}
      {showOriginal && host && originalGround!==null?<OriginalPaigeHost host={host} t={t} ground={originalGround} duration={dur} words={ep.words} voice={ep.voice}/>:null}
      {showOriginal && hasSceneOverlays(scene)?<PaintCanvas px={ep.px} frame={frame} draw={overlays} outline={ep.theme.chalk ?? undefined}/>:null}
      {lane ? null : <Cutouts items={scene.cutouts ?? []} t={t} dur={dur} depth="front" />}
    </>
  );
};
