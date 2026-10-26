import {useEffect, useMemo, useRef, useState} from 'react';
import {AbsoluteFill, Audio, Easing, Freeze, Sequence, cancelRender, continueRender, delayRender, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import type {CalculateMetadataFunction} from 'remotion';
import fontUrl from '../assets/fonts/PatrickHand-Regular.ttf';
import {FullLayout} from './layouts/FullLayout';
import {HostLayout} from './layouts/HostLayout';
import {KineticLayout} from './layouts/KineticLayout';
import {EpisodeContext, type EpisodeInfo} from './layouts/shared';
import {StageLayout} from './layouts/StageLayout';
import {themeOf} from './library';
import {Backdrop} from './paint/backdrop';
import {asset} from './paint/media';
import type {Voice} from './rig/animate';
import type {EpisodeProps, Scene} from './schema';

export const calculateEpisodeMetadata: CalculateMetadataFunction<EpisodeProps> = ({props}) => {
  const fps = props.fps ?? 30;
  const end = Math.max(1, ...props.scenes.map((s) => s.end));
  return {fps, durationInFrames: Math.ceil(end * fps)};
};

const useFont = () => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender('Loading Patrick Hand'));
  useEffect(() => {
    const face = new FontFace('Patrick Hand', `url(${fontUrl})`);
    face
      .load()
      .then((f) => {
        (document.fonts as unknown as Set<FontFace>).add(f);
        setReady(true);
        continueRender(handle);
      })
      .catch((e) => cancelRender(e));
  }, [handle]);
  return ready;
};

// Loudness of the narration, made by agents/align next to the audio:
// {"rate": 100, "levels": [0 to 1, ...]}. Drives the talking mouths.
const useLevels = (audio?: string): {rate: number; levels: number[]} | null => {
  const path = audio ? audio.replace(/\.[^./]+$/, '') + '.levels.json' : null;
  const [data, setData] = useState<{rate: number; levels: number[]} | null>(null);
  // held from the first render (see useImageSizes), so no frame renders before the levels load
  const [handle0] = useState(() => (path ? delayRender(`Loading ${path}`) : null));
  const first = useRef(handle0);
  useEffect(() => {
    if (!path) return;
    const handle = first.current ?? delayRender(`Loading ${path}`);
    first.current = null; // the first handle is used once; later changes (live preview) take their own
    fetch(asset(path))
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setData(d))
      .catch(() => setData(null)) // no levels file yet: mouths use the word timings
      .finally(() => continueRender(handle));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);
  return data;
};

const SceneView: React.FC<{scene: Scene}> = ({scene}) => {
  switch (scene.layout) {
    case 'stage':
      return <StageLayout scene={scene} />;
    case 'host':
      return <HostLayout scene={scene} />;
    case 'full':
      return <FullLayout scene={scene} />;
    case 'kinetic':
      return <KineticLayout scene={scene} />;
    default:
      throw new Error(`Unknown layout "${(scene as Scene).layout}" in scene ${(scene as Scene).id}. Use stage, host, full or kinetic.`);
  }
};

// The owner's selection (rectangle, circle or pen outline), drawn on a still
// in magenta with a white edge so Claude can see exactly what was meant.
const ReviewBox: React.FC<{mark: NonNullable<EpisodeProps['review']>}> = ({mark}) => {
  const frame = useCurrentFrame();
  if (frame !== mark.frame) return null;
  const [x, y, w, h] = mark.box;
  const shape = (stroke: string, width: number) => {
    const style = {fill: 'none', stroke, strokeWidth: width, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
    if (mark.shape === 'ellipse') return <ellipse cx={x + w / 2} cy={y + h / 2} rx={w / 2} ry={h / 2} style={style} />;
    if (mark.shape === 'pen' && mark.points && mark.points.length > 1) return <polyline points={mark.points.map((p) => p.join(',')).join(' ')} style={style} />;
    return <rect x={x} y={y} width={w} height={h} style={style} />;
  };
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
      {shape('#ffffff', 16)}
      {shape('#ff00ff', 8)}
    </svg>
  );
};

// How one scene meets the next. The incoming scene fades or pushes in over the
// first TRANSITION seconds, on top of the outgoing scene held on its last frame,
// so the narration timing of both stays exact. "cut" keeps the hard cut.
const TRANSITION = 0.35;
const ease = Easing.inOut(Easing.cubic);
const SceneFrame: React.FC<{frames: number; lead: number; enter: string; exit: string; children: React.ReactNode}> = ({frames, lead, enter, exit, children}) => {
  const f = useCurrentFrame();
  const opt = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease} as const;
  let style: React.CSSProperties = {};
  if (enter === 'fade' && f < lead) style = {opacity: interpolate(f, [0, lead], [0, 1], opt)};
  if (enter === 'push' && f < lead) style = {transform: `translateX(${interpolate(f, [0, lead], [1920, 0], opt)}px)`};
  if (exit === 'push' && f >= frames) style = {transform: `translateX(${interpolate(f, [frames, frames + lead], [0, -1920], opt)}px)`};
  return <AbsoluteFill style={style}>{f >= frames ? <Freeze frame={frames - 1}>{children}</Freeze> : children}</AbsoluteFill>;
};

// The whole video: one Sequence per scene; each runs on past its end while the next one comes in.
export const Episode: React.FC<EpisodeProps> = (props) => {
  const {scenes, audio, px = 2, lane} = props;
  // the picture and caption layers of the fast lane are drawn on transparent, with no backdrop
  const bare = lane === 'fg' || lane === 'overlay';
  // the tools replace a words file path with its contents before rendering
  const words = Array.isArray(props.words) ? props.words : undefined;
  const {fps} = useVideoConfig();
  const fontReady = useFont();
  const levels = useLevels(audio);
  const base = useMemo(() => themeOf(props.theme), [props.theme]);
  if (!fontReady) return null;

  const loudness = (t: number) => {
    if (!levels) return 0;
    // average over about 60 ms so the mouth moves smoothly, not on every sample
    const i = t * levels.rate;
    let sum = 0;
    for (const d of [-3, -1.5, 0, 1.5, 3]) sum += levels.levels[Math.round(i + d)] ?? 0;
    const v = sum / 5;
    return v < 0.08 ? 0 : Math.min(1, (v - 0.08) / 0.55);
  };

  return (
    <AbsoluteFill style={{backgroundColor: bare ? undefined : base.backdrop.color, overflow: 'hidden'}}>
      {scenes.map((s, i) => {
        const from = Math.round(s.start * fps);
        const frames = Math.max(1, Math.round(s.end * fps) - from);
        const lead = Math.round(TRANSITION * fps);
        const enter = i === 0 ? 'cut' : s.transition ?? 'fade';
        const next = scenes[i + 1];
        const exit = next ? next.transition ?? 'fade' : 'cut';
        const hold = exit === 'cut' ? 0 : lead;
        const theme = s.theme ? themeOf(s.theme, base) : base;
        const voice: Voice | undefined = levels ? (t) => loudness(s.start + t) : undefined;
        const info: EpisodeInfo = {
          theme,
          px,
          // words shifted so 0 is the scene start
          words: words?.filter((w) => w.end > s.start && w.start < s.end).map((w) => ({...w, start: w.start - s.start, end: w.end - s.start})),
          voice,
          places: props.places,
          assets: props.assets,
          lane,
        };
        return (
          <Sequence key={s.id} from={from} durationInFrames={frames + hold} name={`${s.id} ${s.layout}`}>
            <SceneFrame frames={frames} lead={lead} enter={enter} exit={exit}>
              <EpisodeContext.Provider value={info}>
                {bare ? null : <Backdrop theme={theme} />}
                <SceneView scene={s} />
              </EpisodeContext.Provider>
            </SceneFrame>
            {(s.sfx ?? []).map((x, i) => (
              <Sequence key={i} from={Math.round((x.at ?? 0) * fps)}>
                <Audio src={asset(x.file)} volume={x.volume ?? 0.6} />
              </Sequence>
            ))}
          </Sequence>
        );
      })}
      {audio && !lane ? <Audio src={asset(audio)} /> : null}
      {props.review ? <ReviewBox mark={props.review} /> : null}
    </AbsoluteFill>
  );
};
