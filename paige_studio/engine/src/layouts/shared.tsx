import {createContext, useContext} from 'react';
import {AbsoluteFill, Img} from 'remotion';
import {imageStyle, softness, viewAt} from '../paint/imagery';
import {asset} from '../paint/media';
import {PaperGrain} from '../paint/backdrop';
import {paintChart, paintCard} from '../layers/chart';
import {paintHeadline, paintList, paintQuote, paintStats, paintTimeline, paintVersus} from '../layers/panels';
import {tone} from '../library';
import {inFrame, type Frame} from '../layers/frame';
import {paintMap} from '../layers/map';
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
  inFrame(ctx, frame, () => {
    if (dx) ctx.translate(dx, 0);
    ctx.globalAlpha = alpha;
    if (layer.layer === 'map') paintMap(ctx, layer, frame.w, frame.h, lt, ldur, ep.theme, ep.places);
    if (layer.layer === 'chart') paintChart(ctx, layer, frame.w, frame.h, lt, ep.theme);
    if (layer.layer === 'card') paintCard(ctx, layer, frame.w, frame.h, ep.theme);
    if (layer.layer === 'quote') paintQuote(ctx, layer, frame.w, frame.h, lt, ep.theme);
    if (layer.layer === 'stats') paintStats(ctx, layer, frame.w, frame.h, lt, ep.theme);
    if (layer.layer === 'list') paintList(ctx, layer, frame.w, frame.h, lt, ep.theme);
    if (layer.layer === 'timeline') paintTimeline(ctx, layer, frame.w, frame.h, lt, ep.theme);
    if (layer.layer === 'versus') paintVersus(ctx, layer, frame.w, frame.h, lt, ep.theme);
    if (layer.layer === 'headline') paintHeadline(ctx, layer, frame.w, frame.h, lt, ep.theme);
    if (layer.layer === 'document' && rect) paintDocMarks(ctx, layer, rect, lt, ep.theme);
    const credit = creditOf(layer as {credit?: string | false; file?: string}, ep.assets);
    if (credit) drawCredit(ctx, credit, frame.w - 12, frame.h - 10);
  });
};

// Captions, free texts and the year badge, the same in every layout.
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
    <AbsoluteFill style={{transform: s.blur ? 'scale(1.04)' : undefined}}>
      <Img src={asset(bg.image)} style={{...imageStyle(bg, viewAt(bg, t, dur)), filter: s.blur ? `blur(${s.blur}px)` : undefined}} />
      {s.dim ? <AbsoluteFill style={{background: `rgba(0,0,0,${s.dim})`}} /> : null}
      {bg.paper !== false ? <PaperGrain image={typeof bg.paper === 'string' ? bg.paper : undefined} opacity={bg.paperOpacity} /> : null}
    </AbsoluteFill>
  );
};
