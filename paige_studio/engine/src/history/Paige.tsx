import {C, clamp01, easeOut} from './theme';
import type {Brows, PoseName} from './types';

// Paige as clean vector art for the history format: same identity as the approved host (brown ponytail with a red
// tie, round glasses, gold scarf, purple dress, stick limbs), drawn with the warm dark outline of the format.
// Origin is the point on the ground between her feet; she is about 545 px tall at scale 1 and faces right.

type V = [number, number];
type Arms = {re: V; rh: V; le: V; lh: V; finger?: boolean; idle?: number};
// Each arm hangs from its own shoulder at the edge of the dress, and both bones are about 62 px long in every pose,
// so the arm never stretches or folds across the body.
const SHOULDER_R: V = [22, -350];
const SHOULDER_L: V = [-22, -350];
const REST_R = {re: [42, -291] as V, rh: [50, -230] as V};
const REST_L = {le: [-42, -291] as V, lh: [-50, -230] as V};
const POSES: Record<PoseName, Arms> = {
  idle: {...REST_R, ...REST_L},
  point: {re: [76, -324], rh: [136, -342], ...REST_L, finger: true},
  present: {re: [66, -306], rh: [126, -290], ...REST_L},
  shrug: {re: [72, -312], rh: [124, -346], le: [-72, -312], lh: [-124, -346]},
  up: {re: [74, -386], rh: [122, -430], le: [-74, -386], lh: [-122, -430]},
  think: {re: [70, -312], rh: [46, -368], ...REST_L},
};
// the small open-hand move she makes while explaining, blended in and out of the resting arm
const TALK = {re: [62, -302] as V, rh: [112, -338] as V};
const mix = (a: V, b: V, k: number): V => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

const armsAt = (t: number, keys: {at: number; pose: PoseName}[]): Arms => {
  let prev: PoseName = 'idle';
  let cur: PoseName = 'idle';
  let since = -9;
  for (const k of [...keys].sort((a, b) => a.at - b.at)) {
    if (k.at <= t) {
      prev = cur;
      cur = k.pose;
      since = k.at;
    }
  }
  // a short eased move between poses with a small overshoot, instead of an instant swap
  const raw = clamp01((t - since) / 0.28);
  const k = easeOut(raw) + Math.sin(raw * Math.PI) * 0.05;
  const a = POSES[prev];
  const b = POSES[cur];
  return {re: mix(a.re, b.re, k), rh: mix(a.rh, b.rh, k), le: mix(a.le, b.le, k), lh: mix(a.lh, b.lh, k), finger: raw > 0.5 ? b.finger : a.finger, idle: cur === 'idle' ? k : prev === 'idle' ? 1 - k : 0};
};

// Mouth opening 0..1 while talking: a syllable-rate flap, steady across frames.
export const talkMouth = (t: number, talk: [number, number][]) => {
  if (!talk.some(([a, b]) => t >= a && t < b)) return 0;
  const s = Math.sin(t * 2 * Math.PI * 5.3) * 0.5 + 0.5;
  const w = Math.sin(t * 2 * Math.PI * 1.7 + 1.3) * 0.5 + 0.5;
  return clamp01(0.25 + s * 0.55 + w * 0.2);
};

const browPaths: Record<Brows, [string, string]> = {
  flat: ['M4 -500 L30 -502', 'M46 -502 L72 -500'],
  up: ['M4 -506 Q17 -514 30 -508', 'M46 -508 Q59 -514 72 -506'],
  worried: ['M4 -498 L30 -508', 'M46 -508 L72 -498'],
  angry: ['M4 -508 L30 -498', 'M46 -498 L72 -508'],
};

export const Paige: React.FC<{
  x: number;
  ground: number;
  scale?: number;
  t: number;
  poses?: {at: number; pose: PoseName}[];
  brows?: Brows;
  mouth?: number | {open: number; shape: number}; // 0 closed .. 1 wide; with a shape: 0 closed, 1 neutral, 2 open, 3 wide, 4 round
  flip?: boolean;
  dim?: number;
}> = ({x, ground, scale = 1, t, poses = [], brows = 'flat', mouth: mouthIn = 0, flip = false}) => {
  const mouth = typeof mouthIn === 'number' ? mouthIn : mouthIn.open;
  const shape = typeof mouthIn === 'number' ? 2 : mouthIn.shape;
  // width and height of the open mouth for each shape: neutral is small, open is tall, wide is flat with teeth, round is a small o
  const [mw, mh] = ([[11, 4], [10, 9], [14, 17], [18, 9], [8, 12]] as const)[shape] ?? [14, 17];
  const a0 = armsAt(t, poses);
  // while resting, the front hand rises into a small explaining gesture and settles again, and both arms sway a little
  const wave = Math.sin(t * 1.9 + x * 0.01);
  const g = (a0.idle ?? 0) * clamp01((wave - 0.15) / 0.5) ** 2 * (3 - 2 * clamp01((wave - 0.15) / 0.5));
  const sway = Math.sin(t * 2.3) * 2.5;
  const a: Arms = {...a0, re: mix(a0.re, TALK.re, g), rh: mix(mix(a0.rh, TALK.rh, g), [a0.rh[0] + sway, a0.rh[1]], 0.5 * (1 - g) + 0.0), lh: [a0.lh[0] - sway * 0.6, a0.lh[1]]};
  const blink = (t + 0.9) % 3.7 < 0.11;
  const bob = mouth > 0 ? Math.sin(t * 2 * Math.PI * 1.4) * 1.5 : 0;
  const line = {stroke: C.ink, strokeWidth: 7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none'};
  // a smooth curve from the shoulder through the elbow to the hand, ending in a small round hand
  const arm = (sh: V, e: V, h: V, finger?: boolean) => {
    const cx = 2 * e[0] - (sh[0] + h[0]) / 2;
    const cy = 2 * e[1] - (sh[1] + h[1]) / 2;
    const dx = h[0] - e[0];
    const dy = h[1] - e[1];
    const n = Math.hypot(dx, dy) || 1;
    const ux = dx / n;
    const uy = dy / n;
    return (
      <>
        <path d={`M${sh[0]} ${sh[1]} Q${cx} ${cy} ${h[0]} ${h[1]}`} {...line} />
        {finger ? <path d={`M${h[0]} ${h[1]} l${ux * 24} ${uy * 24}`} {...line} strokeWidth={6} /> : null}
        <circle cx={h[0] + ux * 4} cy={h[1] + uy * 4} r={10} fill={C.skin} stroke={C.ink} strokeWidth={5} />
        {finger ? <path d={`M${h[0] + ux * 4 + uy * 9} ${h[1] + uy * 4 - ux * 9} l${ux * 9 + uy * 4} ${uy * 9 - ux * 4}`} {...line} strokeWidth={5} /> : null}
      </>
    );
  };
  const [bl, br] = browPaths[brows];
  return (
    <g transform={`translate(${x} ${ground}) scale(${flip ? -scale : scale} ${scale})`}>
      {/* contact shadow */}
      <ellipse cx={0} cy={2} rx={78} ry={11} fill="rgba(40,32,28,0.16)" />
      {/* legs and feet */}
      <path d="M-16 -206 L-36 -4 L-62 0" {...line} />
      <path d="M16 -206 L36 -4 L62 0" {...line} />
      {/* back arm behind the dress */}
      {arm(SHOULDER_L, a.le, a.lh)}
      {/* dress */}
      <path d="M-30 -362 L30 -362 L52 -200 L-52 -200 Z" fill={C.dress} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <g transform={`translate(0 ${bob})`}>
        {/* ponytail behind the head */}
        <path d="M-58 -486 C-104 -482 -112 -430 -96 -396 C-88 -414 -72 -430 -58 -440 Z" fill={C.hair} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        {/* head */}
        <circle cx={0} cy={-452} r={76} fill={C.skin} stroke={C.ink} strokeWidth={6} />
        {/* hair cap */}
        <path d="M-75 -462 C-78 -540 -20 -548 14 -526 C44 -540 80 -508 74 -468 C52 -498 20 -508 -6 -500 C-30 -494 -52 -480 -75 -462 Z" fill={C.hair} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        <circle cx={-66} cy={-482} r={10} fill={C.red} stroke={C.ink} strokeWidth={4} />
        {/* cheeks */}
        <circle cx={-6} cy={-430} r={13} fill={C.cheek} opacity={0.75} />
        <circle cx={66} cy={-432} r={9} fill={C.cheek} opacity={0.75} />
        {/* glasses */}
        <path d="M-2 -468 L-60 -474" {...line} strokeWidth={4} />
        <circle cx={17} cy={-466} r={18} fill={C.white} stroke={C.ink} strokeWidth={5} />
        <circle cx={58} cy={-466} r={18} fill={C.white} stroke={C.ink} strokeWidth={5} />
        <path d="M35 -468 L40 -468" {...line} strokeWidth={4} />
        {blink ? (
          <path d="M9 -466 L27 -466 M50 -466 L68 -466" {...line} strokeWidth={4} />
        ) : (
          <>
            <circle cx={21} cy={-465} r={6.5} fill={C.ink} />
            <circle cx={62} cy={-465} r={6.5} fill={C.ink} />
          </>
        )}
        <path d={bl} {...line} strokeWidth={5} />
        <path d={br} {...line} strokeWidth={5} />
        {/* mouth */}
        {mouth > 0.12 ? (
          <>
            <ellipse cx={40} cy={-414} rx={mw * (0.8 + mouth * 0.2)} ry={4 + (mh - 4) * mouth} fill={C.mouth} stroke={C.ink} strokeWidth={4} />
            {shape === 3 ? <rect x={40 - mw * 0.6} y={-414 - (4 + (mh - 4) * mouth) + 3} width={mw * 1.2} height={4} rx={2} fill={C.white} /> : null}
            {shape === 2 && mouth > 0.5 ? <ellipse cx={40} cy={-414 + (mh - 4) * mouth * 0.55} rx={mw * 0.5} ry={3.5} fill="#e58a8a" /> : null}
          </>
        ) : (
          <path d="M28 -414 Q40 -408 52 -414" {...line} strokeWidth={5} />
        )}
      </g>
      {/* scarf: band and a hanging tail */}
      <path d="M-34 -372 Q0 -356 34 -372" stroke={C.ink} strokeWidth={30} strokeLinecap="round" fill="none" />
      <path d="M-34 -372 Q0 -356 34 -372" stroke={C.scarf} strokeWidth={20} strokeLinecap="round" fill="none" />
      <path d="M-20 -362 L-38 -296" stroke={C.ink} strokeWidth={28} strokeLinecap="round" />
      <path d="M-20 -362 L-38 -296" stroke={C.scarf} strokeWidth={18} strokeLinecap="round" />
      {/* front arm over everything */}
      {arm(SHOULDER_R, a.re, a.rh, a.finger)}
    </g>
  );
};
