import {C, clamp01, easeOut, PAIGE_OUTFIT} from './theme';
import type {Brows, Outfit, PaigeFace, PoseName} from './types';

// Paige as clean vector art for the history format: same identity as the approved host (brown ponytail with a red
// tie, round glasses, gold scarf, purple dress, stick limbs), drawn with the warm dark outline of the format.
// Origin is the point on the ground between her feet; she is about 545 px tall at scale 1 and faces right.

type V = [number, number];
// lean: the whole body tips (degrees, + towards the exhibit); shift: a step sideways; tilt: the head drops; fingers: counted fingers; cross: the back arm comes in front; shut: eyes closed; wave: the hand swings
type Arms = {re: V; rh: V; le: V; lh: V; finger?: boolean; idle?: number; lean?: number; shift?: number; tilt?: number; fingers?: number; cross?: boolean; shut?: boolean; wave?: boolean};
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
  point_right: {re: [76, -324], rh: [136, -342], ...REST_L, finger: true},
  point_up: {re: [74, -388], rh: [100, -446], ...REST_L, finger: true},
  both_arms_up: {re: [74, -386], rh: [122, -430], le: [-74, -386], lh: [-122, -430]},
  hand_to_chin: {re: [70, -312], rh: [46, -368], ...REST_L},
  hand_on_hip: {re: [82, -322], rh: [44, -270], ...REST_L},
  arms_crossed: {re: [62, -300], rh: [-4, -302], le: [-62, -300], lh: [10, -286], cross: true},
  count_1: {re: [72, -330], rh: [100, -386], ...REST_L, fingers: 1},
  count_2: {re: [72, -330], rh: [100, -386], ...REST_L, fingers: 2},
  count_3: {re: [72, -330], rh: [100, -386], ...REST_L, fingers: 3},
  count_4: {re: [72, -330], rh: [100, -386], ...REST_L, fingers: 4},
  count_5: {re: [72, -330], rh: [100, -386], ...REST_L, fingers: 5},
  facepalm: {re: [74, -384], rh: [40, -446], ...REST_L, tilt: 9, shut: true},
  lean_in: {re: [70, -300], rh: [118, -318], ...REST_L, lean: 8},
  step_back: {re: [66, -310], rh: [106, -352], le: [-66, -310], lh: [-106, -352], lean: -5, shift: -46},
  wave: {re: [72, -392], rh: [112, -446], ...REST_L, wave: true},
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
  const num = (x: number | undefined, y: number | undefined) => (x ?? 0) + ((y ?? 0) - (x ?? 0)) * k;
  const late = raw > 0.5 ? b : a;
  return {re: mix(a.re, b.re, k), rh: mix(a.rh, b.rh, k), le: mix(a.le, b.le, k), lh: mix(a.lh, b.lh, k), finger: late.finger, idle: cur === 'idle' ? k : prev === 'idle' ? 1 - k : 0,
    lean: num(a.lean, b.lean), shift: num(a.shift, b.shift), tilt: num(a.tilt, b.tilt), fingers: late.fingers, cross: late.cross, shut: late.shut, wave: late.wave};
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
  sad: ['M2 -495 Q14 -506 30 -507', 'M46 -507 Q62 -506 74 -495'],
  smug: ['M4 -500 L30 -500', 'M46 -511 Q59 -518 72 -509'],
  surprised: ['M4 -513 Q17 -526 30 -515', 'M46 -515 Q59 -526 72 -513'],
  soft: ['M4 -502 Q17 -508 30 -503', 'M46 -503 Q59 -508 72 -502'],
};

// Outfits go over the approved Paige: the purple dress, scarf, glasses, ponytail and stick limbs always show, so she
// stays recognisable. The body piece sits over the dress; the hat sits on the hair.
export const OUTFITS: Outfit[] = ['default', 'suit_jacket', 'judge_robe', 'trench_coat', 'lab_coat', 'hard_hat', 'crown', 'winter_coat'];
const edge = {stroke: C.ink, strokeWidth: 6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const OutfitBody: React.FC<{outfit: Outfit}> = ({outfit}) => {
  const O = PAIGE_OUTFIT;
  switch (outfit) {
    case 'suit_jacket': return <g><path d="M-34 -362 L34 -362 L52 -236 L-52 -236 Z" fill={O.suit} {...edge} /><path d="M-14 -362 L0 -300 L14 -362 Z" fill={C.white} {...edge} strokeWidth={4} /><path d="M-30 -360 L-4 -296 M30 -360 L4 -296" {...edge} strokeWidth={4} fill="none" /><circle cx={0} cy={-268} r={5} fill={O.gold} stroke={C.ink} strokeWidth={2.5} /><path d="M40 -268h-18" stroke={O.suitDark} strokeWidth={5} /></g>;
    case 'judge_robe': return <g><path d="M-36 -362 L36 -362 L72 -112 L-72 -112 Z" fill={O.robe} {...edge} /><path d="M-20 -300 L-34 -116 M20 -300 L34 -116 M0 -300 V-114" stroke={O.robeFold} strokeWidth={5} strokeLinecap="round" /><path d="M-14 -354 h28 l-6 44 h-16 Z" fill={C.white} {...edge} strokeWidth={4} /><path d="M0 -352 v40" stroke={C.ink} strokeWidth={3} /></g>;
    case 'trench_coat': return <g><path d="M-36 -362 L36 -362 L64 -146 L-64 -146 Z" fill={O.trench} {...edge} /><path d="M40 -362 L64 -146 L26 -146 L20 -362 Z" fill={C.ink} opacity={0.12} /><path d="M-12 -362 L2 -300 L18 -362 M2 -300 V-148" {...edge} strokeWidth={4} fill="none" /><path d="M-48 -272 H50" stroke={C.ink} strokeWidth={15} /><path d="M-48 -272 H50" stroke={O.trenchDark} strokeWidth={9} /><rect x={-8} y={-282} width={20} height={20} rx={3} fill={O.gold} stroke={C.ink} strokeWidth={3} />{[-14, 18].map((bx) => [-240, -206].map((by) => <circle key={`${bx}${by}`} cx={bx} cy={by} r={4.5} fill={O.trenchDark} stroke={C.ink} strokeWidth={2} />))}</g>;
    case 'lab_coat': return <g><path d="M-36 -362 L-8 -362 L-12 -156 L-62 -156 Z M36 -362 L8 -362 L12 -156 L62 -156 Z" fill={C.white} {...edge} /><path d="M36 -362 L62 -156 L40 -156 L24 -362 Z" fill={C.ink} opacity={0.1} /><rect x={22} y={-258} width={26} height={30} fill={C.white} stroke={C.ink} strokeWidth={3.5} /><path d="M30 -272 v20 M38 -270 v18" stroke={O.pen} strokeWidth={4} strokeLinecap="round" /></g>;
    case 'hard_hat': return <g><path d="M-33 -362 L33 -362 L46 -246 L-46 -246 Z" fill={O.vest} {...edge} /><path d="M-39 -310 H39 M-43 -272 H43" stroke={O.vestStripe} strokeWidth={11} /><path d="M0 -362 V-246" stroke={C.ink} strokeWidth={3} /></g>;
    case 'crown': return <g><path d="M-38 -362 L38 -362 L70 -214 L-70 -214 Z" fill={O.cape} {...edge} /><path d="M-64 -230 H64" stroke={C.ink} strokeWidth={30} /><path d="M-64 -230 H64" stroke={C.white} strokeWidth={22} />{[-48, -16, 16, 48].map((bx) => <circle key={bx} cx={bx} cy={-230} r={4} fill={C.ink} />)}</g>;
    case 'winter_coat': return <g><path d="M-42 -362 L42 -362 L62 -186 L-62 -186 Z" fill={O.puffer} {...edge} /><path d="M-46 -322 H46 M-50 -280 H50 M-56 -236 H56" stroke={O.pufferDark} strokeWidth={5} strokeLinecap="round" /><path d="M0 -362 V-188" stroke={C.ink} strokeWidth={4} /></g>;
    default: return null;
  }
};
const OutfitHat: React.FC<{outfit: Outfit}> = ({outfit}) => {
  const O = PAIGE_OUTFIT;
  switch (outfit) {
    case 'hard_hat': return <g><path d="M-70 -498 C-70 -566 68 -572 78 -498 Z" fill={O.helmet} {...edge} /><path d="M-84 -498 H100" stroke={C.ink} strokeWidth={18} strokeLinecap="round" /><path d="M-84 -498 H100" stroke={O.helmet} strokeWidth={10} strokeLinecap="round" /><path d="M2 -552 V-504" stroke={O.helmetDark} strokeWidth={8} strokeLinecap="round" /></g>;
    case 'crown': return <g><path d="M-50 -518 L-58 -574 L-30 -548 L-2 -590 L26 -548 L56 -574 L48 -518 Z" fill={O.gold} {...edge} /><path d="M-50 -526 H48" stroke={C.ink} strokeWidth={3} />{[[-2, -572, O.jewelRed], [-34, -540, O.jewelBlue], [30, -540, O.jewelBlue]].map(([cx, cy, fill], i) => <circle key={i} cx={cx as number} cy={cy as number} r={7} fill={fill as string} stroke={C.ink} strokeWidth={3} />)}</g>;
    case 'winter_coat': return <g><path d="M-74 -492 C-74 -566 70 -574 78 -492 Z" fill={O.hat} {...edge} /><path d="M-78 -492 H82" stroke={C.ink} strokeWidth={26} strokeLinecap="round" /><path d="M-78 -492 H82" stroke={C.white} strokeWidth={17} strokeLinecap="round" /><circle cx={2} cy={-572} r={17} fill={C.white} stroke={C.ink} strokeWidth={5} /></g>;
    case 'judge_robe': return <g><path d="M-78 -470 C-96 -440 -92 -404 -76 -388 M76 -470 C92 -440 88 -410 78 -396" fill="none" stroke={C.ink} strokeWidth={22} strokeLinecap="round" /><path d="M-78 -470 C-96 -440 -92 -404 -76 -388 M76 -470 C92 -440 88 -410 78 -396" fill="none" stroke={O.wig} strokeWidth={13} strokeLinecap="round" /></g>;
    default: return null;
  }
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
  outfit?: Outfit;
  glance?: number; // -1 .. 1: the pupils move back or towards the exhibit
  face?: PaigeFace; // cheek puff, laugh, sigh
  nod?: number; // degrees the head dips (map host)
  held?: React.ReactNode; // a prop drawn in the front hand, about 300 px art
}> = ({x, ground, scale = 1, t, poses = [], brows = 'flat', mouth: mouthIn = 0, flip = false, outfit = 'default', glance = 0, face = 'plain', nod = 0, held}) => {
  const mouth = typeof mouthIn === 'number' ? mouthIn : mouthIn.open;
  const shape = typeof mouthIn === 'number' ? 2 : mouthIn.shape;
  // width and height of the open mouth for each shape: neutral is small, open is tall, wide is flat with teeth, round is a small o
  const [mw, mh] = ([[11, 4], [10, 9], [14, 17], [18, 9], [8, 12]] as const)[shape] ?? [14, 17];
  const a0 = armsAt(t, poses);
  // while resting, the front hand rises into a small explaining gesture and settles again, and both arms sway a little
  const wave = Math.sin(t * 1.9 + x * 0.01);
  const g = (a0.idle ?? 0) * clamp01((wave - 0.15) / 0.5) ** 2 * (3 - 2 * clamp01((wave - 0.15) / 0.5));
  const sway = Math.sin(t * 2.3) * 2.5;
  const swing = a0.wave ? Math.sin(t * 9) * 16 : 0;
  const a: Arms = {...a0, re: mix(a0.re, TALK.re, g), rh: mix(mix(a0.rh, TALK.rh, g), [a0.rh[0] + sway, a0.rh[1]], 0.5 * (1 - g) + 0.0), lh: [a0.lh[0] - sway * 0.6, a0.lh[1]]};
  const blink = (t + 0.9) % 3.7 < 0.11 || !!a0.shut || face === 'laugh';
  const gx = glance * 4.5;
  const headTurn = (a0.tilt ?? 0) + nod + (face === 'laugh' ? Math.sin(t * 14) * 2.5 : 0);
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
  // counted fingers fan out from the raised hand
  const fingers = (h: V, n: number) => [...Array(n)].map((_, i) => { const ang = -Math.PI / 2 + (i - (n - 1) / 2) * 0.34; return <path key={i} d={`M${h[0] + Math.cos(ang) * 8} ${h[1] + Math.sin(ang) * 8} l${Math.cos(ang) * 22} ${Math.sin(ang) * 22}`} {...line} strokeWidth={6} />; });
  const rh: V = [a.rh[0] + swing, a.rh[1]];
  const [bl, br] = browPaths[brows];
  return (
    <g transform={`translate(${x} ${ground}) scale(${flip ? -scale : scale} ${scale}) translate(${a0.shift ?? 0} 0) rotate(${a0.lean ?? 0})`}>
      {/* contact shadow */}
      <ellipse cx={0} cy={2} rx={78} ry={11} fill="rgba(40,32,28,0.16)" />
      {/* legs and feet */}
      <path d="M-16 -206 L-36 -4 L-62 0" {...line} />
      <path d="M16 -206 L36 -4 L62 0" {...line} />
      {/* back arm behind the dress */}
      {a0.cross ? null : arm(SHOULDER_L, a.le, a.lh)}
      {/* dress */}
      <path d="M-30 -362 L30 -362 L52 -200 L-52 -200 Z" fill={C.dress} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <OutfitBody outfit={outfit} />
      <g transform={`translate(0 ${bob}) rotate(${headTurn} 0 -380)`}>
        {/* ponytail behind the head */}
        <path d="M-58 -486 C-104 -482 -112 -430 -96 -396 C-88 -414 -72 -430 -58 -440 Z" fill={C.hair} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        {/* head */}
        <circle cx={0} cy={-452} r={76} fill={C.skin} stroke={C.ink} strokeWidth={6} />
        {/* hair cap */}
        <path d="M-75 -462 C-78 -540 -20 -548 14 -526 C44 -540 80 -508 74 -468 C52 -498 20 -508 -6 -500 C-30 -494 -52 -480 -75 -462 Z" fill={C.hair} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        <circle cx={-66} cy={-482} r={10} fill={C.red} stroke={C.ink} strokeWidth={4} />
        <OutfitHat outfit={outfit} />
        {/* cheeks */}
        <circle cx={-6} cy={-430} r={face === 'puff' ? 24 : 13} fill={C.cheek} opacity={face === 'puff' ? 0.95 : 0.75} stroke={face === 'puff' ? C.ink : 'none'} strokeWidth={3} />
        <circle cx={66} cy={-432} r={face === 'puff' ? 15 : 9} fill={C.cheek} opacity={face === 'puff' ? 0.95 : 0.75} />
        {/* glasses */}
        <path d="M-2 -468 L-60 -474" {...line} strokeWidth={4} />
        <circle cx={17} cy={-466} r={18} fill={C.white} stroke={C.ink} strokeWidth={5} />
        <circle cx={58} cy={-466} r={18} fill={C.white} stroke={C.ink} strokeWidth={5} />
        <path d="M35 -468 L40 -468" {...line} strokeWidth={4} />
        {blink ? (
          <path d={face === 'laugh' ? 'M9 -462 Q18 -474 27 -462 M50 -462 Q59 -474 68 -462' : 'M9 -466 L27 -466 M50 -466 L68 -466'} {...line} strokeWidth={4} />
        ) : (
          <>
            <circle cx={21 + gx} cy={-465 + (face === 'sigh' ? 4 : 0)} r={6.5} fill={C.ink} />
            <circle cx={62 + gx} cy={-465 + (face === 'sigh' ? 4 : 0)} r={6.5} fill={C.ink} />
            {face === 'sigh' ? <path d="M-1 -476 H35 M40 -476 H76" stroke={C.skin} strokeWidth={14} /> : null}
            {face === 'sigh' ? <path d="M1 -470 H33 M42 -470 H74" {...line} strokeWidth={4} /> : null}
          </>
        )}
        <path d={bl} {...line} strokeWidth={5} />
        <path d={br} {...line} strokeWidth={5} />
        {/* mouth */}
        {face === 'laugh' ? (
          <path d="M22 -420 Q40 -384 60 -420 Z" fill={C.mouth} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
        ) : face === 'puff' ? (
          <path d="M32 -414 H48" {...line} strokeWidth={5} />
        ) : face === 'sigh' && mouth <= 0.12 ? (
          <>
            <ellipse cx={40} cy={-412} rx={6} ry={8} fill={C.mouth} stroke={C.ink} strokeWidth={4} />
            {[0, 1, 2].map((i) => { const k = ((t * 0.7 + i / 3) % 1); return <circle key={i} cx={66 + k * 60} cy={-408 - k * 14} r={5 + k * 10} fill={C.white} opacity={0.7 * (1 - k)} />; })}
          </>
        ) : mouth > 0.12 ? (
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
      {a0.cross ? arm(SHOULDER_L, a.le, a.lh) : null}
      {/* front arm over everything */}
      {held ? <g transform={`translate(${rh[0] + 6} ${rh[1] - 30}) scale(0.34)`}>{held}</g> : null}
      {arm(SHOULDER_R, a.re, rh, a.finger)}
      {a0.fingers ? fingers(rh, a0.fingers) : null}
    </g>
  );
};
