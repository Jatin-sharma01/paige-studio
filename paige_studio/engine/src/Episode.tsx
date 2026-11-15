import {useEffect, useMemo, useRef, useState} from 'react';
import {AbsoluteFill, Audio, Easing, Freeze, Sequence, cancelRender, continueRender, delayRender, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import type {CalculateMetadataFunction} from 'remotion';
import fontUrl from '../assets/fonts/PatrickHand-Regular.ttf';
import {FullLayout} from './layouts/FullLayout';
import {HostLayout} from './layouts/HostLayout';
import {KineticLayout} from './layouts/KineticLayout';
import {EpisodeContext, type EpisodeInfo} from './layouts/shared';
import {StageLayout} from './layouts/StageLayout';
import {themeOf, tone} from './library';
import {Backdrop} from './paint/backdrop';
import {asset} from './paint/media';
import type {Voice} from './rig/animate';
import type {EpisodeProps, Motion, Scene} from './schema';
import {HistoryPlayer} from './history/Player';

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
// transitions that keep showing the old scene while the new one comes in (the old one is held on its last frame)
const HOLDS = new Set(['fade', 'push', 'whip', 'zoom', 'wipe', 'flash', 'paint', 'bucket', 'tear', 'shutter', 'pixel', 'slam', 'doors', 'scribble', 'film', 'glitch']);
// the drawn transitions need a little longer to read; cli/chunkcache.ts holds the longest of these
const LEADS: Record<string, number> = {paint: 0.55, bucket: 0.5, tear: 0.45, shutter: 0.45, pixel: 0.45, slam: 0.4, doors: 0.6, scribble: 0.6, film: 0.45, glitch: 0.3};
const leadOf = (kind: string, fps: number) => Math.round((LEADS[kind] ?? TRANSITION) * fps);

// The drawn transitions: a clip path for the new scene at progress p (0 to 1), and one just ahead of it for the colour
// that leads it in. All pure functions of p, so every frame is the same on every render.
const easeFilm = (v: number) => 1 - (1 - v) ** 2;
const noise = (i: number) => {
  const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
  return v - Math.floor(v);
};
const clampP = (v: number) => Math.max(0, Math.min(1, v));
const EMPTY = "path('M0 0')";
const paintClip = (p: number) => {
  // five rough brush strokes, left to right, then right to left
  const bands = 5;
  const bh = 1080 / bands;
  const head = p * bands;
  let d = '';
  for (let b = 0; b < bands && head > b; b++) {
    const k = clampP(head - b);
    const ltr = b % 2 === 0;
    const a = ltr ? -20 : 1940 - 1960 * k;
    const c = ltr ? 1960 * k - 20 : 1940;
    const edge = (x: number, seed: number, sign: number) => (sign < 0 ? b * bh - 16 : (b + 1) * bh + 16) - sign * noise(seed + Math.round(x / 70)) * 26;
    const pts: string[] = [];
    for (let x = a; x < c; x += 70) pts.push(`${x.toFixed(0)} ${edge(x, b * 40, -1).toFixed(0)}`);
    pts.push(`${c.toFixed(0)} ${edge(c, b * 40, -1).toFixed(0)}`);
    if (ltr) pts.push(`${(c + 34).toFixed(0)} ${((b + 0.5) * bh).toFixed(0)}`);
    for (let x = c; x > a; x -= 70) pts.push(`${x.toFixed(0)} ${edge(x, b * 90, 1).toFixed(0)}`);
    pts.push(`${a.toFixed(0)} ${edge(a, b * 90, 1).toFixed(0)}`);
    if (!ltr) pts.push(`${(a - 34).toFixed(0)} ${((b + 0.5) * bh).toFixed(0)}`);
    d += `M${pts.join(' L')} Z `;
  }
  return d ? `path('${d}')` : EMPTY;
};
const tearClip = (p: number, shift = 0) => {
  const x = -160 + p * 2240 + shift;
  const pts = ['-10px -10px'];
  for (let i = 0; i <= 22; i++) pts.push(`${(x + (noise(i * 3.3) - 0.5) * 70 - i * 6).toFixed(0)}px ${((i * 1080) / 22).toFixed(0)}px`);
  pts.push('-10px 1090px');
  return `polygon(${pts.join(',')})`;
};
const shutterClip = (p: number) => {
  const n = 10;
  const sw = 1920 / n;
  let d = '';
  for (let i = 0; i < n; i++) {
    const k = clampP(p * 1.5 - (i / n) * 0.5);
    if (k <= 0) continue;
    const x = i * sw;
    d += `M${x.toFixed(0)} 0 L${(x + sw * k + 1).toFixed(0)} 0 L${(x + sw * k + 1).toFixed(0)} 1080 L${x.toFixed(0)} 1080 Z `;
  }
  return d ? `path('${d}')` : EMPTY;
};
const pixelClip = (p: number) => {
  const size = 80;
  let d = '';
  for (let y = 0; y < 14; y++) {
    for (let x = 0; x < 24; x++) {
      // a sweep from the left with noise, so it reads as blocks flipping over rather than a straight edge
      const at = (x / 24) * 0.6 + noise(x * 31 + y * 57) * 0.4;
      if (p >= at) d += `M${x * size} ${y * size} h${size} v${size} h-${size} Z `;
    }
  }
  return d ? `path('${d}')` : EMPTY;
};
const bounceOut = (v: number) => {
  if (v < 1 / 2.75) return 7.5625 * v * v;
  if (v < 2 / 2.75) return 7.5625 * (v - 1.5 / 2.75) ** 2 + 0.75;
  if (v < 2.5 / 2.75) return 7.5625 * (v - 2.25 / 2.75) ** 2 + 0.9375;
  return 7.5625 * (v - 2.625 / 2.75) ** 2 + 0.984375;
};

// Two doors that shut on the old scene and open on the new one: the swap happens behind them.
const Doors: React.FC<{r: number; color: string}> = ({r, color}) => {
  const shut = r < 0.5 ? (r / 0.5) ** 2 : 1 - ((r - 0.5) / 0.5) ** 2;
  const dw = Math.round(shut * 970);
  const door = (left: boolean): React.CSSProperties => ({position: 'absolute', top: 0, bottom: 0, width: dw, [left ? 'left' : 'right']: 0, background: color, borderStyle: 'solid', borderColor: '#000000', borderWidth: 0, [left ? 'borderRightWidth' : 'borderLeftWidth']: 10, boxSizing: 'border-box'});
  return (
    <AbsoluteFill>
      <div style={door(true)} />
      <div style={door(false)} />
      {shut > 0.9 ? <div style={{position: 'absolute', left: 930, top: 480, width: 60, height: 120, borderRadius: 12, background: '#e8c21c', border: '8px solid #000000', boxSizing: 'border-box'}} /> : null}
    </AbsoluteFill>
  );
};
// A fat marker scribbling back and forth until it covers the frame, then running on and clearing it from the start.
const SCRIBBLE = 'M-120 -40 L2040 150 L-120 330 L2040 500 L-120 680 L2040 860 L-120 1040 L2040 1190';
const Scribble: React.FC<{r: number; color: string}> = ({r, color}) => {
  const head = Math.min(1, r / 0.5);
  const tail = Math.max(0, (r - 0.5) / 0.5);
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
      <path d={SCRIBBLE} pathLength={1} fill="none" stroke={color} strokeWidth={260} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${Math.max(0, head - tail)} 2`} strokeDashoffset={-tail} />
    </svg>
  );
};
// The sprocket holes along a strip of film.
const FilmEdge: React.FC<{y: number}> = ({y}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y - 90, height: 90, background: '#0d0d0d', display: 'flex', alignItems: 'center', justifyContent: 'space-around'}}>
    {Array.from({length: 18}, (_, i) => (
      <div key={i} style={{width: 54, height: 40, borderRadius: 8, background: '#eeeeee'}} />
    ))}
  </div>
);
// A screen breaking up: bands of colour that jump about, for a beat.
const Glitch: React.FC<{r: number}> = ({r}) => {
  const step = Math.floor(r * 9);
  return (
    <AbsoluteFill style={{mixBlendMode: 'screen'}}>
      {Array.from({length: 9}, (_, i) => {
        const n = noise(step * 7 + i * 13);
        return <div key={i} style={{position: 'absolute', left: Math.round((n - 0.5) * 500), width: 1920, top: Math.round(noise(step * 3 + i) * 1040), height: Math.round(10 + noise(i + step) * 90), background: ['#ff004c', '#00e5ff', '#39ff14'][i % 3], opacity: 0.75}} />;
      })}
    </AbsoluteFill>
  );
};

const SceneFrame: React.FC<{frames: number; lead: number; exitLead: number; enter: string; exit: string; color: string; motion?: Motion; children: React.ReactNode}> = ({frames, lead, exitLead, enter, exit, color, motion, children}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const opt = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease} as const;
  const p = interpolate(f, [0, lead], [0, 1], opt); // 0 -> 1 while coming in
  const q = interpolate(f, [frames, frames + exitLead], [0, 1], opt); // 0 -> 1 while going out
  let style: React.CSSProperties = {};
  let flash = 0;
  let leadClip: string | undefined; // the colour that leads the new scene in
  let leadColor = color;
  if (f < lead) {
    if (enter === 'fade') style = {opacity: p};
    if (enter === 'push') style = {transform: `translateX(${(1 - p) * 1920}px)`};
    if (enter === 'whip') style = {transform: `translateX(${(1 - p) * 1920}px)`, filter: `blur(${Math.sin(p * Math.PI) * 26}px)`};
    if (enter === 'zoom') style = {transform: `scale(${0.55 + 0.45 * p})`, opacity: Math.min(1, p * 1.6)};
    if (enter === 'wipe') style = {clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`};
    if (enter === 'flash') flash = 1 - p;
    const r = f / lead; // the drawn ones run at an even speed
    if (enter === 'paint') {
      style = {clipPath: paintClip(clampP(r * 1.12 - 0.12))};
      leadClip = paintClip(clampP(r * 1.12));
    }
    if (enter === 'bucket') {
      const [cx, cy] = motion?.focus ?? [960, 540];
      style = {clipPath: `circle(${(clampP(r * 1.15 - 0.15) ** 1.4 * 2300).toFixed(0)}px at ${cx}px ${cy}px)`};
      leadClip = `circle(${(clampP(r * 1.15) ** 1.4 * 2300).toFixed(0)}px at ${cx}px ${cy}px)`;
    }
    if (enter === 'tear') {
      style = {clipPath: tearClip(r)};
      leadClip = tearClip(r, 30); // the white torn edge of the paper
      leadColor = '#ffffff';
    }
    if (enter === 'shutter') {
      style = {clipPath: shutterClip(clampP(r * 1.15 - 0.15))};
      leadClip = shutterClip(clampP(r * 1.15));
    }
    if (enter === 'pixel') {
      style = {clipPath: pixelClip(clampP(r * 1.2 - 0.2))};
      leadClip = pixelClip(clampP(r * 1.2));
    }
    if (enter === 'slam') style = {transform: `translateY(${Math.round((bounceOut(clampP(r)) - 1) * 1080)}px)`};
    // these two hide the swap behind a cover, so the new scene only shows from the middle on
    if ((enter === 'doors' || enter === 'scribble') && r < 0.5) style = {visibility: 'hidden'};
    if (enter === 'film') style = {transform: `translateY(${Math.round((1 - easeFilm(r)) * 1170)}px)`};
    if (enter === 'glitch') style = {transform: `translateX(${Math.round((noise(Math.floor(r * 9)) - 0.5) * 90 * (1 - r))}px)`};
  }
  if (f >= frames) {
    if (exit === 'push') style = {transform: `translateX(${-q * 1920}px)`};
    if (exit === 'whip') style = {transform: `translateX(${-q * 1920}px)`, filter: `blur(${Math.sin(q * Math.PI) * 26}px)`};
    if (exit === 'zoom') style = {transform: `scale(${1 + q * 1.4})`, opacity: 1 - q};
  }
  // the camera: only a quick bump with a little shake on each punch (opt-in). No slow creep over the whole scene: a
  // fractional zoom of the full frame moves every drawn edge by part of a pixel each frame, and Paige, the boards and
  // the text visibly shiver (owner, 29 Oct 2026, Video 05). Pictures still pan and zoom inside their own layer.
  const t = f / fps;
  let zoom = 1;
  let sx = 0;
  let sy = 0;
  for (const at of motion?.punch ?? []) {
    const k = t - at;
    if (k < 0 || k > 0.6) continue;
    const env = k < 0.08 ? k / 0.08 : Math.exp(-(k - 0.08) * 7);
    zoom += 0.06 * env;
    sx += Math.sin(k * 90) * 9 * env;
    sy += Math.cos(k * 77) * 6 * env;
  }
  const [fx, fy] = motion?.focus ?? [960, 540];
  const cam: React.CSSProperties | undefined =
    zoom !== 1 || sx || sy ? {transform: `translate(${sx}px, ${sy}px) scale(${zoom})`, transformOrigin: `${fx}px ${fy}px`} : undefined;
  return (
    <>
      {leadClip ? <AbsoluteFill style={{background: leadColor, clipPath: leadClip}} /> : null}
      <AbsoluteFill style={style}>
        <AbsoluteFill style={cam}>{f >= frames ? <Freeze frame={frames - 1}>{children}</Freeze> : children}</AbsoluteFill>
        {flash > 0 ? <AbsoluteFill style={{background: '#ffffff', opacity: flash}} /> : null}
        {enter === 'film' && f < lead ? <FilmEdge y={0} /> : null}
      </AbsoluteFill>
      {enter === 'doors' && f < lead ? <Doors r={f / lead} color={color} /> : null}
      {enter === 'scribble' && f < lead ? <Scribble r={f / lead} color={color} /> : null}
      {enter === 'glitch' && f < lead ? <Glitch r={f / lead} /> : null}
    </>
  );
};

// The chapter's number and name in the top corner, from the end of each chapter's opener. Fixed and on whole pixels, so it
// stays still over everything; it sits above the scenes and takes no part in their transitions.
const ChapterTag: React.FC<{scenes: Scene[]}> = ({scenes}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  let cur: {n: number; title: string; from: number} | null = null;
  for (const s of scenes) {
    if (s.start > t) break;
    const first = 'layers' in s ? s.layers?.[0] : undefined;
    if (first?.layer === 'chapter') cur = {n: first.n, title: first.title, from: s.end};
  }
  if (!cur || t < cur.from) return null;
  const opacity = Math.min(1, (t - cur.from) / 0.3);
  return (
    <div style={{position: 'absolute', left: 18, top: 16, padding: '2px 16px 4px', background: '#ffffff', border: '4px solid #000000', fontFamily: '"Patrick Hand"', fontSize: 30, color: '#000000', opacity, whiteSpace: 'nowrap', maxWidth: 320, overflow: 'hidden', textOverflow: 'ellipsis', boxSizing: 'border-box'}}>
      <b style={{color: '#d01818', fontWeight: 'normal'}}>{cur.n}</b> · {cur.title}
    </div>
  );
};

// a scene's camera: only what the scene asks for (punch); there is no default motion
const motionOf = (s: Scene): Motion | undefined => s.motion;

// The whole video: one Sequence per scene; each runs on past its end while the next one comes in.
export const Episode: React.FC<EpisodeProps> = (props) => props.history
  ? <><HistoryPlayer {...props.history}/>{props.review ? <ReviewBox mark={props.review}/> : null}</>
  : <LegacyEpisode {...props}/>;

const LegacyEpisode: React.FC<EpisodeProps> = (props) => {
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
        const enter = i === 0 ? 'cut' : s.transition ?? 'fade';
        const next = scenes[i + 1];
        const exit = next ? next.transition ?? 'fade' : 'cut';
        const lead = leadOf(enter, fps);
        const exitLead = leadOf(exit, fps);
        const hold = HOLDS.has(exit) ? exitLead : 0;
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
          hostArt: props.hostArt,
          lane,
        };
        return (
          <Sequence key={s.id} from={from} durationInFrames={frames + hold} name={`${s.id} ${s.layout}`}>
            <SceneFrame frames={frames} lead={lead} exitLead={exitLead} enter={enter} exit={exit} color={tone(s.transitionColor, theme, theme.accent)} motion={motionOf(s)}>
              <EpisodeContext.Provider value={info}>
                {bare ? null : <Backdrop theme={theme} />}
                <SceneView scene={s} />
              </EpisodeContext.Provider>
            </SceneFrame>
            {(s.sfx ?? []).map((x, i) => (
              <Sequence key={i} from={Math.round((x.at ?? 0) * fps)} durationInFrames={Math.round(1.5 * fps)} layout="none">
                <Audio src={asset(x.file)} volume={x.volume ?? 0.6} />
              </Sequence>
            ))}
          </Sequence>
        );
      })}
      {audio && !lane ? <Audio src={asset(audio)} /> : null}
      {props.music && !lane ? <Audio src={asset(props.music)} /> : null}
      {props.chapterTag && !lane ? <ChapterTag scenes={scenes} /> : null}
      {props.review ? <ReviewBox mark={props.review} /> : null}
    </AbsoluteFill>
  );
};
