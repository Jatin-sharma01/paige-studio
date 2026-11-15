import {createContext, useContext} from 'react';
import {AbsoluteFill, Img} from 'remotion';
import {imageStyle, softness, viewAt} from '../paint/imagery';
import {asset, knownImage} from '../paint/media';
import {PaperGrain} from '../paint/backdrop';
import {paintChart, paintCard} from '../layers/chart';
import {paintHeadline, paintList, paintQuote, paintStats, paintTimeline, paintVersus} from '../layers/panels';
import {paintCash, paintPaycheck, paintPeople, paintReceipt, paintScale, paintSpread, paintUnits} from '../layers/visuals';
import {paintBuild, paintCalendar, paintFlap, paintFlow, paintMyth, paintTrend} from '../layers/explain';
import {paintRoad, paintTitle} from '../layers/intro';
import {paintBubble, paintChapter, paintDomino, paintGauge, paintIceberg, paintRace, paintStairs, paintTicker} from '../layers/drama';
import {paintBoard, paintPile} from '../layers/Photos';
import {paintAlerts, paintBurn, paintDonut, paintEndCard, paintFlip, paintFunnel, paintJenga, paintLoop, paintNest, paintPress, paintScorecard, paintTug} from '../layers/story';
import {tone} from '../library';
import {paintStamps} from '../paint/stamps';
import {inFrame, type Frame} from '../layers/frame';
import {paintMap} from '../layers/map';
import {paintCalled, paintFlipMap, paintPost, paintSeats} from '../layers/Election';
import {paintDocMarks} from '../layers/Media';
import type {LonLat} from '../layers/places';
import {drawCaption, drawCredit, drawText, drawYearBadge, popIn} from '../paint/scenery';
import type {Rect} from '../paint/media';
import type {AssetInfo, Background, EpisodeProps, Layer, Scene, Theme, Word} from '../schema';
import type {Voice} from '../rig/animate';

// What every scene needs from the episode: theme, words, voice, places, credits.
export type EpisodeInfo = {
  theme: Theme;
  px: number;
  words?: Word[]; // relative to the scene start
  voice?: Voice; // relative to the scene start
  places?: Record<string, LonLat>;
  assets?: Record<string, AssetInfo>;
  hostArt?: EpisodeProps['hostArt'];
  lane?: EpisodeProps['lane']; // fast-lane stills only, see EpisodeProps
};
export const EpisodeContext = createContext<EpisodeInfo | null>(null);
export const useEpisode = () => {
  const e = useContext(EpisodeContext);
  if (!e) throw new Error('Scenes must be rendered inside an Episode');
  return e;
};

export const cardOf = (theme: Theme) => theme.card;
export const looseText = (theme: Theme) => ({...theme.card, text: theme.text});

// The credit for a layer: its own, or the one logged in assets/index.json.
export const creditOf = (l: {credit?: string | false; file?: string}, assets?: Record<string, AssetInfo>) => {
  if (l.credit === false) return null;
  if (l.credit) return l.credit;
  if (l.file && assets?.[l.file]?.credit) return assets[l.file].credit!;
  return null;
};

// The canvas part of a layer: maps, charts and cards fill the frame; documents
// get their marks; pictures get their credit line. dx slides it sideways
// inside the frame's clip (see showing() in layers/Media.tsx).
export const paintLayer = (
  ctx: CanvasRenderingContext2D,
  layer: Layer,
  frame: Frame,
  rect: Rect | null,
  lt: number,
  ldur: number,
  ep: EpisodeInfo,
  dx = 0,
  alpha = 1,
) => {
  const zoom = frame.zoom ?? 1;
  const fw = frame.w / zoom;
  const fh = frame.h / zoom;
  inFrame(ctx, frame, () => {
    if (dx) ctx.translate(dx, 0);
    if (zoom !== 1) ctx.scale(zoom, zoom);
    ctx.globalAlpha = alpha;
    if (layer.layer === 'map') {
      const terrain = layer.terrain;
      paintMap(ctx, layer, fw, fh, lt, ldur, ep.theme, ep.places, terrain && knownImage(asset(terrain.file)));
      const credit = terrain && creditOf({file: terrain.file, credit: layer.credit}, ep.assets);
      if (credit) drawCredit(ctx, credit, fw - 12, fh - 10);
    }
    if (layer.layer === 'chart') paintChart(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'card') paintCard(ctx, layer, fw, fh, ep.theme, lt);
    if (layer.layer === 'quote') paintQuote(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'stats') paintStats(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'list') paintList(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'timeline') paintTimeline(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'versus') paintVersus(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'headline') paintHeadline(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'receipt') paintReceipt(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'cash') paintCash(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'people') paintPeople(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'paycheck') paintPaycheck(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'units') paintUnits(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'scale') paintScale(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'spread') paintSpread(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'title') paintTitle(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'road') paintRoad(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'flow') paintFlow(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'trend') paintTrend(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'flap') paintFlap(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'myth') paintMyth(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'build') paintBuild(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'calendar') paintCalendar(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'bubble') paintBubble(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'ticker') paintTicker(ctx, layer, fw, fh, lt);
    if (layer.layer === 'domino') paintDomino(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'gauge') paintGauge(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'iceberg') paintIceberg(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'race') paintRace(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'stairs') paintStairs(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'chapter') paintChapter(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'scorecard') paintScorecard(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'endcard') paintEndCard(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'jenga') paintJenga(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'nest') paintNest(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'donut') paintDonut(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'funnel') paintFunnel(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'loop') paintLoop(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'burn') paintBurn(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'flip') paintFlip(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'alerts') paintAlerts(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'press') paintPress(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'tug') paintTug(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'flipmap') paintFlipMap(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'seats') paintSeats(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'called') paintCalled(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'post') paintPost(ctx, layer, fw, fh, lt, ep.theme);
    if (layer.layer === 'pile') paintPile(ctx, layer, fw, fh, lt, ep.theme, ep.assets);
    if (layer.layer === 'board') paintBoard(ctx, layer, fw, fh, lt, ep.theme, ep.assets);
    if (layer.layer === 'document' && rect) paintDocMarks(ctx, layer, rect, lt, ep.theme);
    const credit = creditOf(layer as {credit?: string | false; file?: string}, ep.assets);
    if (credit) drawCredit(ctx, credit, fw - 12, fh - 10);
  });
};

// Captions, free texts and the year badge, the same in every layout.
export const hasSceneOverlays=(scene:Scene)=>!!(scene.caption || scene.year || scene.stamps?.length || scene.marks?.length || ('texts' in scene && scene.texts?.length));
export const paintOverlays = (ctx: CanvasRenderingContext2D, scene: Scene, t: number, dur: number, theme: Theme, captionAt: [number, number] = [960, 1010]) => {
  const texts = 'texts' in scene ? scene.texts ?? [] : [];
  for (const item of texts) {
    if (t < (item.at ?? 0) || t >= (item.until ?? dur)) continue;
    // colours can be palette names, "accent"/"accent2" or hex
    const it = item.color ? {...item, color: tone(item.color, theme, item.color)} : item;
    const since = item.at ? t - item.at : 1;
    popIn(ctx, item.x, item.y - (item.size ?? 64) / 3, since, () => drawText(ctx, it, item.box ? theme.card : looseText(theme)));
  }
  const cap = typeof scene.caption === 'string' ? {text: scene.caption} : scene.caption;
  if (cap && t >= (cap.at ?? 0) && t < (cap.until ?? dur)) {
    popIn(ctx, captionAt[0], captionAt[1] - 20, cap.at ? t - cap.at : 1, () => drawCaption(ctx, cap.text, captionAt[0], captionAt[1], theme.card));
  }
  if (scene.year) drawYearBadge(ctx, scene.year, theme.card);
  paintStamps(ctx, scene, t, dur, theme);
};

// The thick border round the host's screen box.
export const paintScreenBorder = (ctx: CanvasRenderingContext2D, f: Frame, theme: Theme) => {
  ctx.save();
  ctx.translate(f.x + f.w / 2, f.y + f.h / 2);
  ctx.rotate((f.tilt * Math.PI) / 180);
  const b = 18;
  ctx.strokeStyle = theme.screen.border;
  ctx.lineWidth = b;
  ctx.strokeRect(-f.w / 2 - b / 2, -f.h / 2 - b / 2, f.w + b, f.h + b);
  ctx.strokeStyle = theme.screen.line;
  ctx.lineWidth = 6;
  ctx.strokeRect(-f.w / 2 - b, -f.h / 2 - b, f.w + 2 * b, f.h + 2 * b);
  ctx.strokeRect(-f.w / 2, -f.h / 2, f.w, f.h);
  ctx.restore();
};

// A real picture behind a host or full scene: pans/zooms with bg.view, softened by blur and dim.
export const RealBackground: React.FC<{bg: Background; t: number; dur: number; soft?: boolean}> = ({bg, t, dur, soft = false}) => {
  if (!bg.image) return null;
  const s = softness(bg, soft);
  return (
    // a little overscan so the blur doesn't show soft edges
    <AbsoluteFill style={{transform: s.blur ? `scale(${(1.04 + (bg.drift ? (bg.drift > 0 ? bg.drift * (t / dur) : -bg.drift * (1 - t / dur)) : 0)).toFixed(5)})` : undefined}}>
      <Img src={asset(bg.image)} style={{...imageStyle(bg, viewAt(bg, t, dur)), filter: s.blur ? `blur(${s.blur}px)` : undefined}} />
      {s.dim ? <AbsoluteFill style={{background: `rgba(0,0,0,${s.dim})`}} /> : null}
      {bg.paper !== false ? <PaperGrain image={typeof bg.paper === 'string' ? bg.paper : undefined} opacity={bg.paperOpacity} /> : null}
    </AbsoluteFill>
  );
};
