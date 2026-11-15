import {AbsoluteFill} from 'remotion';
import {actorAt, lookOf, Person, type ActorPose, type Face} from './Cast';
import {ChartArt, type ChartSpec} from './Charts';
import {DateSpotlight, DateTag, dateScale, spotlightDate, Label, Pop, StampMark, toneOf} from './devices';
import {Prop} from './props';
import {C, clamp01, easeInOut, easeOut, FONT, H, W} from './theme';
import type {Stamp, Tone} from './types';
import {PIECE_KINDS, Showpiece, type PieceBody} from './Showpieces';

// Explainer shots: an idea shown as a drawn diagram instead of a sentence on a card. Five kinds:
//   scale    a balance; things drop into the two pans on their words and the beam tips to the heavier side
//   flow     sources on the left feed one pot on the right through pipes; a wider pipe carries more
//   stack    piles of coins side by side, each as tall as its value
//   versus   the frame split in two, one person or object each side, with a few words under each title
//   lineup   people in a row against a height chart; one is picked out and the rest fade
// Every word and number on screen comes from the script; the diagram only arranges them.

type Thing = {prop?: string; look?: string; face?: Face; pose?: ActorPose};
type Side = {label: string; tone?: Tone; at?: number; items: (Thing & {at?: number; weight?: number})[]};
type Versus = Thing & {title: string; colour?: string; at?: number; lines?: {text: string; at?: number; tone?: Tone}[]};
export type ExplainShotBody = {
  template: 'explain';
  heading?: string;
  spotlight?: {at: number; to: string; from?: string}; // date change: dim around the date tag while it changes
  settled?: boolean; // this board continues the previous shot: heading and every item without a positive `at` is drawn complete from frame 0
  labels?: {at: number; x: number; y: number; text: string; caps?: boolean; tone?: Tone; size?: number}[];
  stamps?: Stamp[];
} & (
  | {kind: 'scale'; left: Side; right: Side}
  | {kind: 'flow'; sources: (Thing & {label: string; at?: number; width?: number; note?: string})[]; into: {label: string; at?: number}}
  | {kind: 'stack'; items: {label: string; value: number; show?: string; at?: number; colour?: string}[]}
  | {kind: 'versus'; sides: [Versus, Versus]}
  | {kind: 'lineup'; people: {look: string; label?: string; face?: Face}[]; pick?: {index: number; at: number; label?: string}}
  | {kind: 'chart'; chart: ChartSpec} // charts, money to scale, process and relationship diagrams (Charts.tsx)
  | PieceBody // rollcall, route, gears, race, beam (Showpieces.tsx)
);

const ink = {stroke: C.ink, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const PAPER = '#efe7d6';
const GOLD = '#f0b429';

// A prop or a cast member, drawn about `size` pixels tall with its feet (or centre bottom) at the origin.
const ThingArt: React.FC<{th: Thing; size: number; t: number; seed?: number}> = ({th, size, t, seed = 0}) =>
  th.look ? (
    <Person look={lookOf(th.look)} state={actorAt(t, {x: 0, face: th.face, pose: th.pose})} ground={0} scale={size / 440} t={t} seed={seed} />
  ) : (
    <g transform={`translate(0 ${-size / 2}) scale(${size / 300})`}>
      <Prop name={th.prop ?? 'coin'} />
    </g>
  );

const Coin: React.FC<{x: number; y: number; r: number; colour?: string}> = ({x, y, r, colour = GOLD}) => (
  <g>
    <ellipse cx={x} cy={y} rx={r} ry={r * 0.36} fill={colour} strokeWidth={Math.max(2, r * 0.07)} {...ink} />
    <ellipse cx={x} cy={y - r * 0.08} rx={r * 0.7} ry={r * 0.2} fill="none" stroke="#ffffff" strokeWidth={Math.max(1.5, r * 0.05)} opacity={0.45} />
  </g>
);

const Board: React.FC<{heading?: string; t: number; settled?: boolean; children: React.ReactNode}> = ({heading, t, settled, children}) => (
  <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
    <defs>
      <pattern id="exGrid" width={48} height={48} patternUnits="userSpaceOnUse">
        <circle cx={24} cy={24} r={2.2} fill="#b9ab8c" opacity={0.55} />
      </pattern>
      <radialGradient id="exVig" cx="0.5" cy="0.5" r="0.75">
        <stop offset="0.6" stopColor="#5a4630" stopOpacity={0} />
        <stop offset="1" stopColor="#5a4630" stopOpacity={0.22} />
      </radialGradient>
    </defs>
    <rect width={W} height={H} fill={PAPER} />
    <rect width={W} height={H} fill="url(#exGrid)" />
    {children}
    {heading ? <Label x={W / 2} y={120} text={heading} t={t} at={settled ? -10 : 0} size={78} cps={34} /> : null}
    <rect width={W} height={H} fill="url(#exVig)" />
  </svg>
);

const Scale: React.FC<{shot: Extract<ExplainShotBody, {kind: 'scale'}>; t: number; dur: number}> = ({shot: raw, t, dur}) => {
  const early = (v: number | undefined) => Math.min(v ?? 0, dur * 0.6);
  const side = (x: Side): Side => ({...x, at: early(x.at), items: x.items.map((it) => ({...it, at: early(it.at)}))});
  const shot = {...raw, left: side(raw.left), right: side(raw.right)};
  const weigh = (s: Side) => s.items.reduce((sum, it) => sum + (it.weight ?? 1) * easeInOut((t - (it.at ?? 0) - 0.22) / 0.45), 0);
  const wl = weigh(shot.left);
  const wr = weigh(shot.right);
  const tilt = (Math.max(-1, Math.min(1, (wr - wl) / Math.max(1, Math.max(wl, wr)))) * 15 * Math.PI) / 180;
  const px = 960;
  const py = 330;
  const arm = 520;
  const end = (d: number): [number, number] => [px + d * arm * Math.cos(tilt), py + d * arm * Math.sin(tilt)];
  const pan = (s: Side, d: number) => {
    const [ex, ey] = end(d);
    const dish = ey + 300;
    return (
      <g key={d}>
        {[-200, 0, 200].map((o) => <line key={o} x1={ex} y1={ey} x2={ex + o} y2={dish} stroke={C.ink} strokeWidth={5} />)}
        <path d={`M${ex - 240} ${dish} Q${ex} ${dish + 96} ${ex + 240} ${dish} Z`} fill="#c9a23a" strokeWidth={6} {...ink} />
        <ellipse cx={ex} cy={dish} rx={240} ry={30} fill="#e3c463" strokeWidth={6} {...ink} />
        {s.items.map((it, i) => {
          const at = it.at ?? 0;
          if (t < at) return null;
          const fall = 1 - easeOut((t - at) / 0.26);
          const size = it.look ? 240 : 130;
          const col = i % 3;
          const row = Math.floor(i / 3);
          return (
            <g key={i} transform={`translate(${ex + (col - 1) * 130 + (row % 2) * 40} ${dish - 6 - row * (it.look ? 0 : 92) - fall * 520})`}>
              <ThingArt th={it} size={size} t={t} seed={i} />
            </g>
          );
        })}
        <Label x={ex} y={dish + 176} text={s.label} t={t} at={s.at ?? 0} size={62} colour={toneOf(s.tone)} />
      </g>
    );
  };
  return (
    <g>
      <path d={`M${px - 150} 930 H${px + 150} L${px + 110} 890 H${px - 110} Z`} fill="#8a5f2c" strokeWidth={6} {...ink} />
      <rect x={px - 18} y={py} width={36} height={562} fill="#a8713a" strokeWidth={6} {...ink} />
      <g transform={`rotate(${(tilt * 180) / Math.PI} ${px} ${py})`}>
        <rect x={px - arm - 20} y={py - 14} width={arm * 2 + 40} height={28} rx={12} fill="#a8713a" strokeWidth={6} {...ink} />
      </g>
      <circle cx={px} cy={py} r={30} fill="#e3c463" strokeWidth={6} {...ink} />
      <path d={`M${px} ${py - 30} L${px + Math.sin(tilt) * 90} ${py - 30 - Math.cos(tilt) * 90}`} stroke={C.red} strokeWidth={8} strokeLinecap="round" />
      {pan(shot.left, -1)}
      {pan(shot.right, 1)}
    </g>
  );
};

const bez = (p: number[][], k: number): [number, number] => {
  const u = 1 - k;
  return [0, 1].map((i) => u * u * u * p[0][i] + 3 * u * u * k * p[1][i] + 3 * u * k * k * p[2][i] + k * k * k * p[3][i]) as [number, number];
};

const Flow: React.FC<{shot: Extract<ExplainShotBody, {kind: 'flow'}>; t: number}> = ({shot, t}) => {
  const n = shot.sources.length;
  const potX = 1500;
  const potY = 600;
  const total = shot.sources.reduce((s, x) => s + (x.width ?? 1), 0);
  const got = shot.sources.reduce((s, x) => s + (x.width ?? 1) * clamp01((t - (x.at ?? 0) - 0.6) / 3.5), 0);
  const level = clamp01(got / Math.max(1, total));
  return (
    <g>
      {shot.sources.map((src, i) => {
        const at = src.at ?? 0;
        if (t < at) return null;
        const y = n === 1 ? 560 : 290 + (i * 560) / (n - 1);
        const w = 12 + (src.width ?? 1) * 15;
        const p = [[520, y], [900, y], [980, potY - 120 + (i * 70) / Math.max(1, n - 1)], [potX - 150, potY - 120 + (i * 70) / Math.max(1, n - 1)]];
        const d = `M${p[0][0]} ${p[0][1]} C${p[1][0]} ${p[1][1]} ${p[2][0]} ${p[2][1]} ${p[3][0]} ${p[3][1]}`;
        const draw = easeOut((t - at) / 0.5);
        const coins = 2 + Math.round((src.width ?? 1) * 1.5);
        return (
          <g key={i}>
            <path d={d} fill="none" stroke={C.ink} strokeWidth={w + 12} strokeLinecap="round" pathLength={1} strokeDasharray={`${draw} 1`} />
            <path d={d} fill="none" stroke="#b9cbdb" strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={`${draw} 1`} />
            {draw >= 1
              ? [...Array(coins)].map((_, c) => {
                  const k = (((t - at) * 0.42 + c / coins) % 1 + 1) % 1;
                  const [cx, cy] = bez(p, k);
                  return <circle key={c} cx={cx} cy={cy} r={w * 0.36} fill={GOLD} stroke={C.ink} strokeWidth={3} />;
                })
              : null}
            <Pop x={360} y={y + 76} t={t} at={at}>
              <ThingArt th={src} size={src.look ? 190 : 140} t={t} seed={i} />
            </Pop>
            <Label x={360} y={y + 128} text={src.label} t={t} at={at} size={50} />
            {src.note ? <Label x={760} y={y - w / 2 - 22} text={src.note} t={t} at={at + 0.3} size={46} colour={C.green} /> : null}
          </g>
        );
      })}
      {/* the pot the money ends up in: a glass jar that fills */}
      <g>
        <clipPath id="exJar">
          <path d={`M${potX - 150} ${potY - 190} H${potX + 150} V${potY + 200} Q${potX + 150} ${potY + 240} ${potX + 110} ${potY + 240} H${potX - 110} Q${potX - 150} ${potY + 240} ${potX - 150} ${potY + 200} Z`} />
        </clipPath>
        <path d={`M${potX - 150} ${potY - 190} H${potX + 150} V${potY + 200} Q${potX + 150} ${potY + 240} ${potX + 110} ${potY + 240} H${potX - 110} Q${potX - 150} ${potY + 240} ${potX - 150} ${potY + 200} Z`} fill="#dfeef7" strokeWidth={7} {...ink} />
        <g clipPath="url(#exJar)">
          <rect x={potX - 150} y={potY + 240 - level * 400} width={300} height={level * 400 + 4} fill="#d99a1c" />
          {[...Array(Math.round(level * 16))].map((_, r) => [-96, -32, 32, 96].map((o) => <Coin key={`${r}_${o}`} x={potX + o + (r % 2) * 22 - 11} y={potY + 232 - r * 25} r={42} />))}
        </g>
        <path d={`M${potX - 112} ${potY - 150} V${potY + 150}`} stroke="#ffffff" strokeWidth={12} strokeLinecap="round" opacity={0.6} />
        <rect x={potX - 170} y={potY - 222} width={340} height={40} rx={12} fill="#a8713a" strokeWidth={7} {...ink} />
        <Label x={potX} y={potY + 320} text={shot.into.label} t={t} at={shot.into.at ?? 0} size={62} />
      </g>
    </g>
  );
};

const Stack: React.FC<{shot: Extract<ExplainShotBody, {kind: 'stack'}>; t: number}> = ({shot, t}) => {
  const n = shot.items.length;
  const max = Math.max(...shot.items.map((i) => i.value), 1);
  const gap = Math.min(520, 1500 / n);
  const base = 850;
  return (
    <g>
      <rect x={140} y={base + 14} width={W - 280} height={20} rx={10} fill="#a8713a" strokeWidth={6} {...ink} />
      {shot.items.map((it, i) => {
        const at = it.at ?? 0;
        if (t < at) return null;
        const x = W / 2 + (i - (n - 1) / 2) * gap;
        const coins = Math.max(1, Math.round((it.value / max) * 22));
        const shown = Math.ceil(coins * easeOut((t - at) / (0.25 + coins * 0.03)));
        const top = base - shown * 25;
        return (
          <g key={i}>
            <ellipse cx={x} cy={base + 10} rx={130} ry={18} fill="#5a4630" opacity={0.2} />
            {[...Array(shown)].map((_, c) => <Coin key={c} x={x + ((c * 7) % 5) * 3 - 6} y={base - c * 25} r={104} colour={it.colour ?? GOLD} />)}
            {shown >= coins ? <Label x={x} y={top - 56} text={it.show ?? String(it.value)} t={t} at={at + 0.25 + coins * 0.03} size={88} colour={C.green} cps={40} /> : null}
            <Label x={x} y={base + 112} text={it.label} t={t} at={at} size={56} />
          </g>
        );
      })}
    </g>
  );
};

const VersusArt: React.FC<{shot: Extract<ExplainShotBody, {kind: 'versus'}>; t: number; dur: number}> = ({shot, t, dur}) => (
  <g>
    {shot.sides.map((s, i) => {
      const at = Math.min(s.at ?? 0, dur * 0.45);
      const k = easeOut((t - at) / 0.3);
      const cx = i ? 1440 : 480;
      const ts = Math.min(86, 860 / (s.title.length * 0.66));
      return (
        <g key={i}>
          <rect x={i ? 960 : 0} y={0} width={960} height={H} fill={s.colour ?? (i ? '#f1dccf' : '#d6e4f1')} opacity={k} />
          <rect x={i ? 960 : 0} y={0} width={960} height={H} fill="url(#exGrid)" opacity={k} />
          {t >= at ? (
            <>
              <ellipse cx={cx} cy={948} rx={250} ry={26} fill="#5a4630" opacity={0.18} />
              <g transform={`translate(${cx + (1 - k) * (i ? 300 : -300)} 940)`}>
                <ThingArt th={i && s.look ? {...s} : s} size={s.look ? 560 : 430} t={t} seed={i * 3} />
              </g>
              <Label x={cx} y={150} text={s.title} t={t} at={at} size={ts} caps cps={26} />
              {(s.lines ?? []).map((l, j) => <Label key={j} x={cx} y={236 + j * 66} text={l.text} t={t} at={Math.min(l.at ?? at + 0.4, dur * 0.7)} size={Math.min(54, 900 / (l.text.length * 0.44))} colour={toneOf(l.tone)} />)}
            </>
          ) : null}
        </g>
      );
    })}
    <rect x={952} y={0} width={16} height={H} fill={C.ink} />
  </g>
);

const Lineup: React.FC<{shot: Extract<ExplainShotBody, {kind: 'lineup'}>; t: number}> = ({shot, t}) => {
  const n = shot.people.length;
  const gap = Math.min(330, 1560 / n);
  const sc = n > 5 ? 1.0 : 1.22;
  const pick = shot.pick;
  const picked = pick ? easeOut((t - pick.at) / 0.3) : 0;
  return (
    <g>
      <rect x={0} y={0} width={W} height={900} fill="#dfe3e8" />
      {[...Array(7)].map((_, i) => (
        <g key={i}>
          <line x1={0} y1={220 + i * 96} x2={W} y2={220 + i * 96} stroke={C.ink} strokeWidth={i % 2 ? 3 : 6} opacity={0.5} />
          <text x={40} y={212 + i * 96} fontFamily={FONT} fontSize={34} fill={C.ink} opacity={0.6}>{`${6 - i * 0.5}'`.replace('.5', "'6").replace("''", "'")}</text>
        </g>
      ))}
      <rect x={0} y={900} width={W} height={180} fill="#8f8a83" />
      <line x1={0} y1={900} x2={W} y2={900} stroke={C.ink} strokeWidth={6} />
      {shot.people.map((p, i) => {
        const x = W / 2 + (i - (n - 1) / 2) * gap;
        const me = pick && i === pick.index;
        return (
          <g key={i}>
            <g opacity={me ? 1 : 1 - picked * 0.7}>
              <Person look={lookOf(p.look)} state={actorAt(t, {x, face: p.face ?? 'neutral'}, me && pick ? [{at: pick.at, face: 'shocked', pose: 'shrug'}] : [])} ground={940} scale={sc} t={t} seed={i} />
              {p.label ? <Label x={x} y={1030} text={p.label} t={t} at={0.15 * i} size={46} outline /> : null}
            </g>
            {me && pick && t >= pick.at ? (
              <>
                <path d={`M${x} ${940 - 500 * sc - 30 + Math.sin(t * 6) * 8} l-34 -62 h68 Z`} fill={C.red} strokeWidth={6} {...ink} />
                {pick.label ? <Label x={x} y={940 - 500 * sc - 120} text={pick.label} t={t} at={pick.at + 0.15} size={70} colour={C.red} /> : null}
              </>
            ) : null}
          </g>
        );
      })}
    </g>
  );
};

// A settled board: anything without a positive `at` is given an `at` long before the shot, so it is drawn complete (no type-on, no pop).
const settle = <T extends {at?: number; state?: string}>(xs: T[] | undefined): T[] | undefined =>
  xs?.map((x) => (x.at === undefined || x.at <= 0 ? {...x, at: -10, ...(x.state === 'ahead' && x.at === undefined ? {dim: true} : {})} : x));
const settledPiece = (p: PieceBody): PieceBody => {
  const q = {...p} as Record<string, any>;
  for (const k of ['stops', 'gears', 'blocs', 'runners', 'items']) if (q[k]) q[k] = settle(q[k]);
  if (q.branch?.stops) q.branch = {...q.branch, stops: settle(q.branch.stops)};
  return q as PieceBody;
};

// owner 15 Nov 2026: a board shot under 4 s opens with everything already drawn (its text had no time to type on)
export const Explain: React.FC<{shot: ExplainShotBody & {dur: number; date?: string}; t: number; id: string}> = ({shot, t: raw, id}) => {
  const t = shot.dur < 4 ? raw + 3 : raw;
  return (
  <AbsoluteFill style={{background: PAPER}}>
    <Board heading={shot.heading} t={t} settled={shot.settled}>
      {(PIECE_KINDS as readonly string[]).includes(shot.kind) ? <Showpiece p={shot.settled ? settledPiece(shot as PieceBody) : (shot as PieceBody)} t={t} id={id} /> : shot.kind === 'scale' ? <Scale shot={shot} t={t} dur={shot.dur} /> : shot.kind === 'flow' ? <Flow shot={shot} t={t} /> : shot.kind === 'stack' ? <Stack shot={shot} t={t} /> : shot.kind === 'versus' ? <VersusArt shot={shot} t={t} dur={shot.dur} /> : shot.kind === 'chart' ? <ChartArt chart={shot.chart} t={t} id={`ch-${id}`} /> : shot.kind === 'lineup' ? <Lineup shot={shot} t={t} /> : null}
      {(shot.labels ?? []).map((l, i) => <Label key={i} x={l.x} y={l.y} text={l.text} t={t} at={l.at} size={l.size ?? (l.caps ? 92 : 58)} colour={toneOf(l.tone)} caps={l.caps} />)}
      {(shot.stamps ?? []).map((s, i) => <StampMark key={i} s={s} t={t} />)}
      {shot.spotlight ? <DateSpotlight t={t} at={shot.spotlight.at} id={`xspot-${id}`} /> : null}
      {(shot.spotlight ? spotlightDate(t, shot.spotlight) : shot.date) ? <DateTag text={(shot.spotlight ? spotlightDate(t, shot.spotlight) : shot.date) as string} scale={dateScale(t, shot.spotlight)} /> : null}
    </Board>
  </AbsoluteFill>
);
};
