import {BackFig, flag} from './Rally';
import {C, H, W} from './theme';

// Modern places for the history format: each one a whole drawn location with its own silhouette and colour,
// so a story set in offices and studios is not told in one bare room. A beat sheet writes
//   "set": {"kind": "place", "name": "office"}
// and puts actors in it like any scene. Where actors should stand is in PLACE_NOTES below.
//   office     campaign office: wall map with pins, posters, whiteboard, desks, boxes
//   tvstudio   news studio: screen wall, light rig, anchor desk in front of the actors, a camera
//   pressroom  blue curtain, plaque, flags, a lectern, reporters' heads in front
//   church     stained glass, stone wall, pulpit, pews with a congregation
//   bank       trading floor: a big price board ("mood": "down" or "up"), booths, paper on the floor
//   street     a row of houses with lawns and a road ("sign": true puts a blank notice on the middle lawn)
//   factory    brick works with chimneys behind a fence ("shut": true: no smoke, dark windows, chained gate)
//   debate     two lecterns on a stage, a moderators' desk in front
// Signs and boards are left blank on purpose: any wording comes from the script, as a label.

export type PlaceName = 'office' | 'tvstudio' | 'pressroom' | 'church' | 'bank' | 'street' | 'factory' | 'debate';
export type PlaceSpec = {kind: 'place'; name: PlaceName; sky?: 'day' | 'dusk'; mood?: 'up' | 'down'; sign?: boolean; shut?: boolean};
export const PLACE_NOTES: Record<PlaceName, string> = {
  office: 'actors anywhere from x 500 to 1500',
  tvstudio: 'one or two anchors behind the desk, x 700 to 1250',
  pressroom: 'the speaker at x 960, behind the lectern; aides at x 520 or 1400',
  church: 'the preacher at x 960, behind the pulpit',
  bank: 'traders anywhere from x 350 to 1600',
  street: 'actors on the pavement, x 300 to 1650',
  factory: 'workers in front of the fence, x 300 to 1650',
  debate: 'two speakers at x 560 and x 1360, behind the lecterns',
};
export const placeStage = (n: PlaceName): {ground: number; scale: number} => (n === 'street' || n === 'factory' ? {ground: 905, scale: 0.95} : {ground: 930, scale: 1.12});

const ink = {stroke: C.ink, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const rnd = (i: number, k = 1) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const LINE = 720; // where the back wall meets the floor
const star = 'M0 -9 L2.6 -3 L9 -3 L4 1.4 L5.8 8 L0 4 L-5.8 8 L-4 1.4 L-9 -3 L-2.6 -3 Z';

const Defs: React.FC = () => (
  <defs>
    <linearGradient id="plLight" x1="0" y1="0" x2="1" y2="0.25">
      <stop offset="0" stopColor="#fff6d8" stopOpacity={0.16} />
      <stop offset="0.55" stopColor="#fff6d8" stopOpacity={0} />
      <stop offset="1" stopColor="#1d1a22" stopOpacity={0.2} />
    </linearGradient>
    <radialGradient id="plVig" cx="0.5" cy="0.5" r="0.75">
      <stop offset="0.62" stopColor="#1d1a22" stopOpacity={0} />
      <stop offset="1" stopColor="#1d1a22" stopOpacity={0.3} />
    </radialGradient>
    <radialGradient id="plGlow">
      <stop offset="0" stopColor="#ffe9b0" stopOpacity={0.55} />
      <stop offset="1" stopColor="#ffe9b0" stopOpacity={0} />
    </radialGradient>
    <linearGradient id="plDay" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#8fbfe6" />
      <stop offset="0.6" stopColor="#e4f1f7" />
    </linearGradient>
    <linearGradient id="plGrey" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#8d99a6" />
      <stop offset="0.6" stopColor="#d3d9de" />
    </linearGradient>
    <pattern id="plBrick" width={56} height={32} patternUnits="userSpaceOnUse">
      <path d="M0 0 H56 M0 16 H56 M14 0 V16 M42 16 V32" stroke="#6e3323" strokeWidth={2.5} opacity={0.55} />
    </pattern>
    <pattern id="plLink" width={26} height={26} patternUnits="userSpaceOnUse">
      <path d="M0 13 L13 0 L26 13 L13 26 Z" fill="none" stroke="#5c646e" strokeWidth={2.5} />
    </pattern>
    <pattern id="plStone" width={150} height={70} patternUnits="userSpaceOnUse">
      <path d="M0 0 H150 M0 35 H150 M40 0 V35 M115 35 V70" stroke="#b8a886" strokeWidth={3} opacity={0.6} />
    </pattern>
  </defs>
);

const Shell: React.FC<{wall: string; floor: string; boards?: boolean; children?: React.ReactNode}> = ({wall, floor, boards = true, children}) => (
  <g>
    <rect width={W} height={LINE} fill={wall} />
    <rect y={LINE} width={W} height={H - LINE} fill={floor} />
    {boards ? [...Array(15)].map((_, i) => <line key={i} x1={960 + (i - 7) * 150} y1={LINE} x2={960 + (i - 7) * 330} y2={H} stroke={C.ink} strokeWidth={3} opacity={0.16} />) : null}
    <rect y={LINE - 24} width={W} height={24} fill="#000" opacity={0.18} />
    <line x1={0} y1={LINE} x2={W} y2={LINE} stroke={C.ink} strokeWidth={5} />
    {children}
  </g>
);
const After: React.FC = () => (
  <>
    <rect width={W} height={H} fill="url(#plLight)" />
    <rect width={W} height={H} fill="url(#plVig)" />
  </>
);

const Monitor: React.FC<{x: number; y: number; s?: number; colour?: string; t: number; i?: number}> = ({x, y, s = 1, colour = '#2f6fb5', t, i = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-10} y={-34} width={20} height={34} fill="#3b4252" strokeWidth={4} {...ink} />
    <rect x={-44} y={-6} width={88} height={10} rx={4} fill="#3b4252" strokeWidth={4} {...ink} />
    <rect x={-74} y={-132} width={148} height={100} rx={6} fill="#1d2230" strokeWidth={5} {...ink} />
    <rect x={-64} y={-122} width={128} height={80} fill={colour} />
    <path d={`M-52 -62 l22 -${18 + ((i * 7) % 16)} l20 12 l24 -${24 + ((i * 5) % 14)} l30 10`} fill="none" stroke="#dff1ff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    <rect x={-64} y={-122} width={128} height={80} fill="#fff" opacity={0.06 + 0.04 * Math.sin(t * 5 + i)} />
  </g>
);
const Desk: React.FC<{x: number; y: number; w: number; colour?: string}> = ({x, y, w, colour = '#b98a55'}) => (
  <g>
    <rect x={x + 16} y={y + 18} width={w - 32} height={LINE - y - 4} fill="#8a6238" strokeWidth={5} {...ink} />
    <rect x={x + 16} y={y + 18} width={w - 32} height={26} fill="#000" opacity={0.15} />
    <rect x={x} y={y} width={w} height={22} rx={5} fill={colour} strokeWidth={5} {...ink} />
  </g>
);
const Box: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill="#c49a62" strokeWidth={5} {...ink} />
    <rect x={x} y={y} width={w} height={h * 0.2} fill="#b0844c" strokeWidth={5} {...ink} />
    <rect x={x + w * 0.38} y={y} width={w * 0.24} height={h} fill="#e9d8b0" opacity={0.6} />
  </g>
);
const Cloud: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-90 20 C-120 20 -120 -22 -84 -24 C-80 -62 -22 -66 -8 -34 C12 -58 66 -48 62 -12 C100 -14 104 20 76 20 Z" fill="#ffffff" stroke={C.ink} strokeWidth={3} strokeOpacity={0.25} />
  </g>
);
const Lectern: React.FC<{x: number; y: number; s?: number; emblem?: 'star' | 'cross' | 'none'}> = ({x, y, s = 1, emblem = 'star'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={130} ry={14} fill="#0b0d1c" opacity={0.28} />
    <path d="M-100 0 L-84 -230 H84 L100 0 Z" fill="#6b4a2c" strokeWidth={6} {...ink} />
    <path d="M36 -230 H84 L100 0 H60 Z" fill="#0b0d1c" opacity={0.18} />
    <rect x={-108} y={-252} width={216} height={26} rx={6} fill="#7d5836" strokeWidth={6} {...ink} />
    {emblem === 'star' ? (
      <>
        <circle cx={0} cy={-120} r={46} fill="#e6bb4a" strokeWidth={5} {...ink} />
        <circle cx={0} cy={-120} r={32} fill="#2a4a8f" strokeWidth={4} {...ink} />
        <path d={star} transform="translate(0 -120) scale(2.2)" fill="#f4f1ea" />
      </>
    ) : emblem === 'cross' ? (
      <path d="M-10 -190 H10 V-150 H40 V-130 H10 V-50 H-10 V-130 H-40 V-150 H-10 Z" fill="#e6bb4a" strokeWidth={5} {...ink} />
    ) : null}
    <path d="M40 -252 Q52 -300 26 -320" fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
    <ellipse cx={22} cy={-326} rx={12} ry={16} fill="#2b2f3a" strokeWidth={4} {...ink} />
  </g>
);
const House: React.FC<{x: number; y: number; wall: string; roof: string; door: string; garage?: boolean; lit?: boolean}> = ({x, y, wall, roof, door, garage, lit}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={4} rx={250} ry={14} fill="#1d1a22" opacity={0.18} />
    {garage ? (
      <>
        <rect x={190} y={-150} width={170} height={150} fill={wall} strokeWidth={5} {...ink} />
        <path d="M176 -150 L275 -206 L374 -150 Z" fill={roof} strokeWidth={5} {...ink} />
        <rect x={212} y={-112} width={126} height={112} fill="#eef0f2" strokeWidth={5} {...ink} />
        <path d="M212 -84 H338 M212 -56 H338 M212 -28 H338" stroke={C.ink} strokeWidth={3} opacity={0.4} />
      </>
    ) : null}
    <rect x={64} y={-330} width={40} height={90} fill="#a8553a" strokeWidth={5} {...ink} />
    <rect x={-190} y={-220} width={380} height={220} fill={wall} strokeWidth={5} {...ink} />
    {[-176, -132, -88, -44].map((yy) => <line key={yy} x1={-190} y1={yy} x2={190} y2={yy} stroke={C.ink} strokeWidth={2} opacity={0.18} />)}
    <path d="M-218 -216 L0 -344 L218 -216 Z" fill={roof} strokeWidth={5} {...ink} />
    <path d="M-150 -240 H150 M-100 -270 H100 M-50 -300 H50" stroke={C.ink} strokeWidth={2.5} opacity={0.3} />
    <rect x={-32} y={-128} width={64} height={128} fill={door} strokeWidth={5} {...ink} />
    <circle cx={18} cy={-62} r={5} fill="#f0c35a" stroke={C.ink} strokeWidth={2} />
    <rect x={-48} y={-8} width={96} height={12} fill="#cfc9be" strokeWidth={4} {...ink} />
    {[-150, 70].map((wx) => (
      <g key={wx}>
        <rect x={wx} y={-166} width={80} height={76} fill={lit ? '#f7d774' : '#a9d3ea'} strokeWidth={5} {...ink} />
        <path d={`M${wx + 40} -166 v76 M${wx} -128 h80`} stroke="#fbf7ea" strokeWidth={4} />
        <rect x={wx - 6} y={-90} width={92} height={9} fill="#fbf7ea" strokeWidth={3} {...ink} />
      </g>
    ))}
    <circle cx={0} cy={-262} r={20} fill={lit ? '#f7d774' : '#a9d3ea'} strokeWidth={5} {...ink} />
  </g>
);

export const PlaceBack: React.FC<{set: PlaceSpec; t: number}> = ({set, t}) => {
  switch (set.name) {
    case 'office':
      return (
        <g>
          <Defs />
          <Shell wall="#dde5ea" floor="#b08a5e">
            {[300, 960, 1620].map((x) => <rect key={x} x={x - 170} y={0} width={340} height={24} rx={6} fill="#fbfbf4" strokeWidth={4} {...ink} />)}
            {/* bunting */}
            <path d="M0 52 Q960 96 1920 52" fill="none" stroke={C.ink} strokeWidth={3} />
            {[...Array(32)].map((_, i) => {
              const x = 20 + i * 60;
              const y = 52 + 44 * (1 - ((x - 960) / 960) ** 2);
              return <path key={i} d={`M${x} ${y} l44 0 l-22 40 Z`} fill={['#c8372b', '#f4f1ea', '#2a4a8f'][i % 3]} strokeWidth={3} {...ink} />;
            })}
            {/* wall map with pins */}
            <rect x={150} y={140} width={640} height={350} fill="#eef3f6" strokeWidth={6} {...ink} />
            <path d="M210 250 C290 204 420 214 520 224 C610 218 700 236 736 268 C748 322 712 360 680 378 C660 428 610 446 566 420 C500 432 440 442 396 420 C330 432 268 398 236 356 C206 312 198 280 210 250 Z" fill="#9db85f" strokeWidth={5} {...ink} />
            <path d="M330 232 L346 420 M450 222 L440 432 M560 226 L580 416 M222 320 L720 306" stroke={C.ink} strokeWidth={2.5} opacity={0.28} />
            {[[280, 300], [352, 360], [420, 280], [486, 378], [540, 300], [610, 340], [668, 290], [600, 400], [384, 322]].map(([x, y], i) => (
              <g key={i}>
                <line x1={x} y1={y} x2={x} y2={y - 22} stroke={C.ink} strokeWidth={3} />
                <circle cx={x} cy={y - 26} r={9} fill={i % 3 ? '#2f7bb9' : '#c8372b'} strokeWidth={3} {...ink} />
              </g>
            ))}
            {/* posters: colour and shape only */}
            {[860, 1030, 1200].map((x, i) => (
              <g key={x} transform={`rotate(${[-2, 1.5, -1][i]} ${x + 70} 300)`}>
                <rect x={x} y={170} width={146} height={206} fill={['#2a4a8f', '#f4f1ea', '#c8372b'][i]} strokeWidth={5} {...ink} />
                <path d={star} transform={`translate(${x + 73} 240) scale(4.4)`} fill={i === 1 ? '#2a4a8f' : '#f4f1ea'} />
                <path d={`M${x + 16} 316 h114 M${x + 16} 340 h114`} stroke={i === 1 ? '#c8372b' : '#f4f1ea'} strokeWidth={10} />
              </g>
            ))}
            {/* whiteboard */}
            <rect x={1400} y={130} width={410} height={300} fill="#fbfbf7" strokeWidth={6} {...ink} />
            {[0, 1, 2, 3].map((r) => <path key={r} d={`M1432 ${178 + r * 44} ${[...Array(4 + ((r * 3) % 4))].map((_, c) => `m18 0 v26 m0 -26`).join(' ')}`} stroke="#2f7bb9" strokeWidth={5} strokeLinecap="round" fill="none" />)}
            <path d="M1610 390 L1660 340 L1700 356 L1770 250" fill="none" stroke="#c8372b" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
            <rect x={1400} y={430} width={410} height={14} fill="#aab3bb" strokeWidth={4} {...ink} />
            {/* desks, screens, phones, boxes */}
            <Desk x={90} y={610} w={560} />
            <Monitor x={230} y={610} t={t} i={1} />
            <Monitor x={420} y={610} t={t} i={2} colour="#3f8a80" />
            <rect x={540} y={560} width={70} height={50} fill="#f4f1ea" strokeWidth={4} {...ink} />
            <Desk x={1260} y={610} w={560} />
            <Monitor x={1420} y={610} t={t} i={3} />
            <path d="M1580 610 v-30 q0 -22 26 -22 h60 q26 0 26 22 v30 Z" fill="#2b2f3a" strokeWidth={5} {...ink} />
            <path d="M1572 566 q44 -30 128 0" fill="none" stroke={C.ink} strokeWidth={12} strokeLinecap="round" />
            <rect x={1740} y={566} width={36} height={44} rx={4} fill="#c8372b" strokeWidth={4} {...ink} />
            <Box x={850} y={590} w={130} h={130} />
            <Box x={990} y={620} w={120} h={100} />
            <Box x={900} y={500} w={120} h={92} />
          </Shell>
          <After />
        </g>
      );
    case 'tvstudio':
      return (
        <g>
          <Defs />
          <Shell wall="#141a33" floor="#2a2f45" boards={false}>
            {[...Array(5)].map((_, i) => {
              const x = 110 + i * 345;
              return (
                <g key={i}>
                  <rect x={x} y={120} width={320} height={380} rx={8} fill="#0d1124" strokeWidth={6} {...ink} />
                  <rect x={x + 14} y={134} width={292} height={352} fill={i === 2 ? '#2f58b0' : '#213f86'} />
                  {i === 2 ? (
                    <>
                      <circle cx={x + 160} cy={290} r={104} fill="#3f77d6" strokeWidth={5} {...ink} />
                      <path d={`M${x + 56} 290 h208 M${x + 160} 186 v208 M${x + 78} 232 q82 40 164 0 M${x + 78} 348 q82 -40 164 0 M${x + 160} 186 q-70 104 0 208 M${x + 160} 186 q70 104 0 208`} fill="none" stroke="#cfe3ff" strokeWidth={4} />
                    </>
                  ) : (
                    [...Array(40)].map((__, k) => <circle key={k} cx={x + 40 + (k % 8) * 34} cy={180 + Math.floor(k / 8) * 44} r={rnd(k + i * 50, 1) > 0.45 ? 8 : 3} fill="#7fb0ff" opacity={0.5} />)
                  )}
                  <rect x={x + 14} y={430} width={292} height={30} fill="#c8372b" />
                  <rect x={x + 14} y={460} width={292} height={26} fill="#f4f1ea" opacity={0.9} />
                  <rect x={x + 14} y={134} width={292} height={352} fill="#fff" opacity={0.04 + 0.03 * Math.sin(t * 4 + i)} />
                </g>
              );
            })}
            <rect x={0} y={36} width={W} height={26} fill="#262a36" strokeWidth={5} {...ink} />
            {[200, 520, 840, 1080, 1400, 1720].map((x, i) => (
              <g key={x}>
                <path d={`M${x - 14} 96 L${x - 150} ${LINE + 120} L${x + 150} ${LINE + 120} L${x + 14} 96 Z`} fill="#fff3b8" opacity={0.07} />
                <rect x={x - 24} y={58} width={48} height={40} rx={7} fill="#15171d" strokeWidth={4} {...ink} />
                <ellipse cx={x} cy={99} rx={17} ry={5} fill="#fff3b8" opacity={0.9 + 0.1 * Math.sin(t * 8 + i)} />
              </g>
            ))}
            {[300, 700, 1220, 1620].map((x) => <rect key={x} x={x} y={LINE + 20} width={26} height={H} fill="#9fb4ff" opacity={0.08} />)}
          </Shell>
          <rect width={W} height={H} fill="url(#plVig)" />
        </g>
      );
    case 'pressroom':
      return (
        <g>
          <Defs />
          <Shell wall="#2a4a8f" floor="#56658a" boards={false}>
            {[...Array(17)].map((_, i) => <path key={i} d={`M${60 + i * 116} 70 q14 320 0 ${LINE - 96}`} stroke="#1b2f6c" strokeWidth={10} opacity={0.5} fill="none" />)}
            <path d={`M0 0 H${W} V70 ${[...Array(16)].map((_, i) => `Q${W - i * 120 - 60} 112 ${W - (i + 1) * 120} 70`).join(' ')} Z`} fill="#1f3a78" strokeWidth={5} {...ink} />
            <ellipse cx={960} cy={270} rx={176} ry={112} fill="#f4f1ea" strokeWidth={6} {...ink} />
            <ellipse cx={960} cy={270} rx={150} ry={90} fill="#2a4a8f" strokeWidth={5} {...ink} />
            <path d="M880 310 H1040 V296 H880 Z M892 296 V244 M924 296 V244 M960 296 V244 M996 296 V244 M1028 296 V244 M876 244 H1044 L960 204 Z" fill="#f4f1ea" stroke="#f4f1ea" strokeWidth={8} strokeLinejoin="round" />
            {[440, 580, 1340, 1480].map((fx, i) => (
              <g key={fx}>
                <line x1={fx} y1={LINE + 30} x2={fx} y2={210} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
                <line x1={fx} y1={LINE + 30} x2={fx} y2={210} stroke="#c9a23a" strokeWidth={5} strokeLinecap="round" />
                <circle cx={fx} cy={202} r={11} fill="#f0c35a" strokeWidth={3.5} {...ink} />
                <g transform={`translate(${fx + 4} 220) rotate(${i < 2 ? 64 : 116}) scale(1 ${i < 2 ? 1 : -1})`}>{flag(240, 126, t * 0.4, i * 2, 4)}</g>
                <ellipse cx={fx} cy={LINE + 32} rx={34} ry={9} fill="#c9a23a" strokeWidth={4} {...ink} />
              </g>
            ))}
          </Shell>
          <After />
        </g>
      );
    case 'church':
      return (
        <g>
          <Defs />
          <Shell wall="#e6d9bd" floor="#8a5a3c">
            <rect width={W} height={LINE} fill="url(#plStone)" />
            {[360, 960, 1560].map((x, i) => (
              <g key={x}>
                <clipPath id={`plArch${i}`}>
                  <path d={`M${x - 120} 540 V230 A120 130 0 0 1 ${x + 120} 230 V540 Z`} />
                </clipPath>
                <path d={`M${x - 140} 556 V230 A140 150 0 0 1 ${x + 140} 230 V556 Z`} fill="#b8a886" strokeWidth={6} {...ink} />
                <g clipPath={`url(#plArch${i})`}>
                  {[...Array(48)].map((_, k) => {
                    const cx = x - 120 + (k % 6) * 48 + (Math.floor(k / 6) % 2) * 24 - 12;
                    const cy = 100 + Math.floor(k / 6) * 62;
                    return <path key={k} d={`M${cx} ${cy} l30 34 l-30 34 l-30 -34 Z`} fill={['#2f7bb9', '#c8372b', '#f0b429', '#3f8a80', '#7b4a78', '#e9e2d0'][(k * 5 + i * 2 + Math.floor(k / 6)) % 6]} stroke={C.ink} strokeWidth={3} />;
                  })}
                  <path d={`M${x} 90 V540 M${x - 120} 330 H${x + 120}`} stroke={C.ink} strokeWidth={8} />
                </g>
                <path d={`M${x - 120} 540 V230 A120 130 0 0 1 ${x + 120} 230 V540 Z`} fill="none" strokeWidth={6} {...ink} />
                <path d={`M${x - 100} 556 L${x - 330} ${H} H${x + 190} L${x + 100} 556 Z`} fill="#fff1c0" opacity={0.09} />
              </g>
            ))}
            {[660, 1260].map((x) => (
              <g key={x}>
                <line x1={x} y1={0} x2={x} y2={150} stroke={C.ink} strokeWidth={4} />
                <circle cx={x} cy={196} r={130} fill="url(#plGlow)" />
                <path d={`M${x - 30} 150 H${x + 30} L${x + 40} 214 H${x - 40} Z`} fill="#f7d774" strokeWidth={5} {...ink} />
              </g>
            ))}
            <rect x={0} y={LINE - 60} width={W} height={60} fill="#7a5133" strokeWidth={5} {...ink} />
            {[...Array(25)].map((_, i) => <line key={i} x1={i * 80} y1={LINE - 60} x2={i * 80} y2={LINE} stroke={C.ink} strokeWidth={3} opacity={0.3} />)}
            <path d={`M800 ${LINE} H1120 L1340 ${H} H580 Z`} fill="#a8332c" strokeWidth={5} {...ink} />
            <path d={`M824 ${LINE} L628 ${H} M1096 ${LINE} L1292 ${H}`} stroke="#ecb348" strokeWidth={6} />
          </Shell>
          <After />
        </g>
      );
    case 'bank': {
      const down = set.mood !== 'up';
      const pts = [...Array(15)].map((_, i) => [210 + i * 50, 280 + (down ? 1 : -1) * (i - 7) * 13 + (rnd(i, 3) - 0.5) * 60]);
      return (
        <g>
          <Defs />
          <Shell wall="#1c2433" floor="#3a4254" boards={false}>
            <rect x={130} y={70} width={1660} height={420} rx={8} fill="#0d111c" strokeWidth={6} {...ink} />
            <rect x={160} y={100} width={780} height={360} fill="#141b2c" />
            {[0, 1, 2, 3].map((i) => <line key={i} x1={160} y1={150 + i * 90} x2={940} y2={150 + i * 90} stroke="#3a4a68" strokeWidth={2} />)}
            <path d={`M${pts.map((p) => p.join(' ')).join(' L')}`} fill="none" stroke={down ? '#e2493a' : '#3fbf6f'} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
            <path d={`M${pts[14][0]} ${pts[14][1]} l-26 ${down ? -26 : 26} m26 ${down ? 26 : -26} l${down ? -30 : -30} ${down ? 6 : -6}`} stroke={down ? '#e2493a' : '#3fbf6f'} strokeWidth={9} strokeLinecap="round" fill="none" />
            {[...Array(40)].map((_, i) => {
              const x = 980 + (i % 8) * 98;
              const y = 104 + Math.floor(i / 8) * 72;
              const red = down ? rnd(i, 5) < 0.8 : rnd(i, 5) < 0.2;
              return (
                <g key={i}>
                  <rect x={x} y={y} width={88} height={60} fill="#141b2c" />
                  <rect x={x + 10} y={y + 14} width={36} height={8} fill="#8fa0bf" />
                  <rect x={x + 10} y={y + 34} width={24} height={8} fill="#5d6c8a" />
                  <path d={red ? `M${x + 60} ${y + 20} h20 l-10 20 Z` : `M${x + 60} ${y + 40} h20 l-10 -20 Z`} fill={red ? '#e2493a' : '#3fbf6f'} />
                </g>
              );
            })}
            <rect x={0} y={510} width={W} height={46} fill="#0d111c" strokeWidth={5} {...ink} />
            {[...Array(22)].map((_, i) => {
              const x = (((i * 110 - t * 90) % 2200) + 2200) % 2200 - 140;
              const red = down ? i % 5 !== 0 : i % 5 === 0;
              return (
                <g key={i}>
                  <rect x={x} y={526} width={40} height={14} fill="#8fa0bf" />
                  <path d={red ? `M${x + 52} 526 h18 l-9 14 Z` : `M${x + 52} 540 h18 l-9 -14 Z`} fill={red ? '#e2493a' : '#3fbf6f'} />
                </g>
              );
            })}
            {/* trading booths */}
            {[250, 960, 1670].map((x, i) => (
              <g key={x}>
                <path d={`M${x - 190} ${LINE + 10} L${x - 160} 610 H${x + 160} L${x + 190} ${LINE + 10} Z`} fill="#56617a" strokeWidth={5} {...ink} />
                <rect x={x - 172} y={596} width={344} height={20} rx={5} fill="#7b879f" strokeWidth={5} {...ink} />
                <Monitor x={x - 90} y={596} s={0.9} t={t} i={i * 3} colour={down ? '#5a1f1f' : '#1f5a34'} />
                <Monitor x={x + 70} y={596} s={0.9} t={t} i={i * 3 + 1} colour="#22345e" />
              </g>
            ))}
            {[...Array(34)].map((_, i) => <rect key={i} x={rnd(i, 7) * W} y={LINE + 40 + rnd(i, 8) * 300} width={34} height={20} fill="#f4f1ea" stroke={C.ink} strokeWidth={2} transform={`rotate(${rnd(i, 9) * 180} ${rnd(i, 7) * W} ${LINE + 40 + rnd(i, 8) * 300})`} opacity={0.85} />)}
          </Shell>
          <rect width={W} height={H} fill="url(#plVig)" />
        </g>
      );
    }
    case 'street': {
      const dusk = set.sky === 'dusk';
      return (
        <g>
          <Defs />
          <rect width={W} height={H} fill={dusk ? '#f3a35e' : 'url(#plDay)'} />
          {dusk ? <rect width={W} height={420} fill="#3d3768" opacity={0.7} /> : null}
          <Cloud x={300} y={120} s={1.1} />
          <Cloud x={1300} y={90} s={0.9} />
          <path d={`M0 470 ${[...Array(25)].map((_, i) => `q40 -${36 + ((i * 13) % 30)} 80 0`).join(' ')} V700 H0 Z`} fill="#7fa56a" opacity={0.7} />
          <rect x={0} y={560} width={W} height={260} fill="#9db85f" />
          <rect x={0} y={560} width={W} height={260} fill="#000" opacity={0.04} />
          {[330, 960, 1590].map((x) => <path key={x} d={`M${x - 60} 650 L${x - 110} 812 H${x + 30} L${x - 4} 650 Z`} fill="#cfc9be" strokeWidth={4} {...ink} />)}
          <House x={330} y={650} wall="#e9d8b0" roof="#7d4a3a" door="#2f6d8f" lit={dusk} />
          <House x={960} y={650} wall="#d6e2ea" roof="#4a5568" door="#a8332c" garage lit={dusk} />
          <House x={1590} y={650} wall="#e6c9b0" roof="#5a6b4a" door="#5d4a7a" lit={dusk} />
          {[620, 1270, 1880].map((x, i) => (
            <g key={x} transform={`translate(${x} 668)`}>
              <rect x={-11} y={-90} width={22} height={94} fill="#6b4a2c" strokeWidth={4} {...ink} />
              <path d="M-96 -96 C-126 -166 -74 -226 -26 -214 C-10 -270 74 -266 82 -208 C134 -200 132 -118 88 -98 C62 -62 -62 -62 -96 -96 Z" fill={['#5f8f4a', '#4f7a44', '#6a9a52'][i]} strokeWidth={5} {...ink} />
            </g>
          ))}
          {[160, 800, 1420].map((x) => (
            <g key={x}>
              <rect x={x - 5} y={748} width={10} height={64} fill="#6b4a2c" strokeWidth={3} {...ink} />
              <path d={`M${x - 26} 752 v-22 a26 20 0 0 1 52 0 v22 Z`} fill="#3d4a5c" strokeWidth={4} {...ink} />
              <rect x={x + 22} y={724} width={6} height={18} fill="#c8372b" />
            </g>
          ))}
          {set.sign ? (
            <g>
              <rect x={1166} y={690} width={12} height={130} fill="#f4f1ea" strokeWidth={4} {...ink} />
              <rect x={1176} y={694} width={132} height={10} fill="#f4f1ea" strokeWidth={4} {...ink} />
              <rect x={1192} y={706} width={110} height={78} fill="#fbfbf7" strokeWidth={5} {...ink} />
              <rect x={1192} y={706} width={110} height={22} fill="#c8372b" strokeWidth={5} {...ink} />
            </g>
          ) : null}
          <rect x={0} y={812} width={W} height={54} fill="#d9d5cc" strokeWidth={5} {...ink} />
          {[...Array(13)].map((_, i) => <line key={i} x1={i * 160} y1={812} x2={i * 160 - 16} y2={866} stroke={C.ink} strokeWidth={3} opacity={0.35} />)}
          <rect x={0} y={866} width={W} height={H - 866} fill="#6f6e70" />
          <rect x={0} y={866} width={W} height={12} fill="#a8a5a0" strokeWidth={4} {...ink} />
          {[...Array(9)].map((_, i) => <rect key={i} x={40 + i * 230} y={996} width={130} height={14} fill="#f1e6b0" opacity={0.9} />)}
          {dusk ? <rect width={W} height={H} fill="#5a2f4a" opacity={0.16} /> : null}
          <rect width={W} height={H} fill="url(#plVig)" />
        </g>
      );
    }
    case 'factory': {
      const shut = !!set.shut;
      return (
        <g>
          <Defs />
          <rect width={W} height={H} fill={shut || set.sky === 'dusk' ? 'url(#plGrey)' : 'url(#plDay)'} />
          <Cloud x={420} y={110} s={1.2} />
          <Cloud x={1650} y={150} s={0.9} />
          {/* smoke */}
          {shut ? null : [1310, 1420].map((x, c) => [...Array(7)].map((_, j) => {
            const p = (t * 0.22 + j / 7 + c * 0.1) % 1;
            return <circle key={`${c}_${j}`} cx={x + p * 220 + Math.sin(p * 8 + j) * 14} cy={96 - p * 170} r={22 + p * 62} fill="#8f959e" opacity={0.75 * (1 - p)} />;
          }))}
          {/* water tower */}
          <path d="M150 700 L176 380 M330 700 L304 380 M150 700 L304 380 M330 700 L176 380" stroke={C.ink} strokeWidth={8} />
          <rect x={140} y={250} width={200} height={140} rx={10} fill="#8fa0ad" strokeWidth={6} {...ink} />
          <path d="M132 250 L240 190 L348 250 Z" fill="#6f7f8c" strokeWidth={6} {...ink} />
          <path d="M140 300 H340 M140 344 H340" stroke={C.ink} strokeWidth={3} opacity={0.35} />
          {/* chimneys */}
          {[1310, 1420].map((x) => (
            <g key={x}>
              <path d={`M${x - 34} 420 L${x - 24} 100 H${x + 24} L${x + 34} 420 Z`} fill="#a8553a" strokeWidth={6} {...ink} />
              <path d={`M${x - 34} 420 L${x - 24} 100 H${x + 24} L${x + 34} 420 Z`} fill="url(#plBrick)" />
              <rect x={x - 30} y={96} width={60} height={22} fill="#7d3d2a" strokeWidth={5} {...ink} />
              <rect x={x - 27} y={170} width={54} height={20} fill="#f4f1ea" opacity={0.85} />
            </g>
          ))}
          {/* works with a saw-tooth roof */}
          <path d={`M420 400 ${[...Array(6)].map((_, i) => `L${420 + i * 200 + 150} 300 L${420 + (i + 1) * 200} 400`).join(' ')} V700 H420 Z`} fill="#a8553a" strokeWidth={6} {...ink} />
          <path d={`M420 400 ${[...Array(6)].map((_, i) => `L${420 + i * 200 + 150} 300 L${420 + (i + 1) * 200} 400`).join(' ')} V700 H420 Z`} fill="url(#plBrick)" />
          {[...Array(6)].map((_, i) => <path key={i} d={`M${420 + i * 200 + 150} 300 L${420 + (i + 1) * 200} 400 H${420 + i * 200 + 150} Z`} fill={shut ? '#39424f' : '#bfe0f0'} strokeWidth={5} {...ink} />)}
          <rect x={420} y={400} width={1200} height={22} fill="#7d3d2a" strokeWidth={5} {...ink} />
          {[...Array(7)].map((_, i) => {
            const x = 470 + i * 160;
            if (i === 3) return null;
            return (
              <g key={i}>
                <rect x={x} y={460} width={110} height={130} fill={shut ? '#2f3743' : '#f7d774'} strokeWidth={5} {...ink} />
                <path d={`M${x + 37} 460 v130 M${x + 74} 460 v130 M${x} 503 h110 M${x} 546 h110`} stroke={C.ink} strokeWidth={3} />
                {shut && i % 2 === 0 ? <path d={`M${x + 8} 470 L${x + 102} 580 M${x + 102} 470 L${x + 8} 580`} stroke="#b0844c" strokeWidth={14} strokeLinecap="round" /> : null}
              </g>
            );
          })}
          <rect x={940} y={470} width={170} height={230} fill="#4a5568" strokeWidth={6} {...ink} />
          <path d="M940 510 H1110 M940 550 H1110 M940 590 H1110 M940 630 H1110 M940 670 H1110" stroke={C.ink} strokeWidth={3} opacity={0.4} />
          {/* yard, fence and gate */}
          <rect x={0} y={700} width={W} height={H - 700} fill="#8f8a83" />
          <rect x={0} y={700} width={W} height={H - 700} fill="#000" opacity={0.05} />
          <line x1={0} y1={700} x2={W} y2={700} stroke={C.ink} strokeWidth={5} />
          <rect x={0} y={650} width={W} height={150} fill="url(#plLink)" />
          <rect x={0} y={644} width={W} height={10} fill="#5c646e" strokeWidth={3} {...ink} />
          {[...Array(13)].map((_, i) => <rect key={i} x={i * 160 - 6} y={636} width={12} height={170} fill="#5c646e" strokeWidth={3} {...ink} />)}
          {shut ? (
            <g>
              <path d="M940 720 Q1024 760 1110 720" fill="none" stroke={C.ink} strokeWidth={9} strokeDasharray="14 9" />
              <rect x={1004} y={736} width={42} height={36} rx={5} fill="#c9a23a" strokeWidth={5} {...ink} />
              <path d="M1012 736 v-14 a13 13 0 0 1 26 0 v14" fill="none" stroke={C.ink} strokeWidth={6} />
              <rect x={1180} y={672} width={150} height={96} fill="#fbfbf7" strokeWidth={5} {...ink} />
              <rect x={1180} y={672} width={150} height={24} fill="#c8372b" strokeWidth={5} {...ink} />
            </g>
          ) : null}
          {[...Array(8)].map((_, i) => <path key={i} d={`M${rnd(i, 4) * W} ${860 + rnd(i, 5) * 180} q30 -8 70 0`} stroke={C.ink} strokeWidth={3} opacity={0.25} fill="none" />)}
          <rect width={W} height={H} fill="url(#plVig)" />
        </g>
      );
    }
    case 'debate':
      return (
        <g>
          <Defs />
          <Shell wall="#1b2f6c" floor="#3b4359" boards={false}>
            {[...Array(9)].map((_, i) => <rect key={i} x={40 + i * 210} y={0} width={150} height={LINE - 24} fill={['#27408b', '#22387c'][i % 2]} />)}
            {[250, 670, 1090, 1510].map((x, i) => <rect key={x} x={x} y={0} width={60} height={LINE - 24} fill={i % 2 ? '#c8372b' : '#f4f1ea'} opacity={0.85} />)}
            <rect x={0} y={96} width={W} height={84} fill="#16255a" strokeWidth={5} {...ink} />
            {[...Array(15)].map((_, i) => <path key={i} d={star} transform={`translate(${96 + i * 124} 138) scale(3.2)`} fill="#f4f1ea" />)}
            <rect x={0} y={0} width={W} height={30} fill="#262a36" strokeWidth={5} {...ink} />
            {[560, 1360].map((x, i) => (
              <g key={x}>
                <path d={`M${x - 16} 60 L${x - 240} ${LINE + 220} L${x + 240} ${LINE + 220} L${x + 16} 60 Z`} fill="#fff3b8" opacity={0.13} />
                <rect x={x - 26} y={26} width={52} height={40} rx={7} fill="#15171d" strokeWidth={4} {...ink} />
                <ellipse cx={x} cy={67} rx={18} ry={6} fill="#fff3b8" opacity={0.9 + 0.1 * Math.sin(t * 8 + i)} />
              </g>
            ))}
            <rect x={0} y={LINE} width={W} height={26} fill="#687390" />
          </Shell>
          <rect width={W} height={H} fill="url(#plVig)" />
        </g>
      );
  }
};

export const PlaceFront: React.FC<{set: PlaceSpec; t: number}> = ({set, t}) => {
  switch (set.name) {
    case 'office':
      return (
        <g>
          <path d={`M-10 1000 L520 960 L600 ${H + 10} H-10 Z`} fill="#8a6238" strokeWidth={6} {...ink} />
          <path d="M-10 1000 L520 960 L530 984 L-10 1026 Z" fill="#b98a55" strokeWidth={6} {...ink} />
          <path d="M150 968 v-34 q0 -26 30 -26 h80 q30 0 30 26 v26 Z" fill="#2b2f3a" strokeWidth={6} {...ink} />
          <path d="M140 916 q60 -40 160 -8" fill="none" stroke={C.ink} strokeWidth={15} strokeLinecap="round" />
          <rect x={350} y={900} width={52} height={64} rx={5} fill="#f4f1ea" strokeWidth={5} {...ink} />
          <Box x={1700} y={900} w={260} h={220} />
        </g>
      );
    case 'tvstudio':
      return (
        <g>
          <path d={`M380 800 Q960 740 1540 800 L1600 ${H + 10} H320 Z`} fill="#22387c" strokeWidth={6} {...ink} />
          <path d="M360 800 Q960 736 1560 800 L1566 836 Q960 772 354 836 Z" fill="#cfe8ff" strokeWidth={6} {...ink} />
          <path d={`M350 880 Q960 816 1570 880 L1574 916 Q960 852 346 916 Z`} fill="#c8372b" />
          <circle cx={960} cy={960} r={64} fill="#3f77d6" strokeWidth={6} {...ink} />
          <path d="M896 960 h128 M960 896 v128 M960 896 q-44 64 0 128 M960 896 q44 64 0 128" fill="none" stroke="#cfe3ff" strokeWidth={4} />
          {/* a studio camera in the corner */}
          <g transform="translate(1740 1090)">
            <path d="M-20 0 L0 -330 L20 0 Z" fill="#15171d" strokeWidth={6} {...ink} />
            <rect x={-150} y={-470} width={250} height={150} rx={12} fill="#262a36" strokeWidth={6} {...ink} />
            <rect x={-230} y={-440} width={90} height={90} rx={10} fill="#15171d" strokeWidth={6} {...ink} />
            <circle cx={-232} cy={-395} r={34} fill="#3b6ea8" strokeWidth={6} {...ink} />
            <circle cx={70} cy={-446} r={9} fill={Math.sin(t * 6) > 0 ? '#ff4a3a' : '#7a1f18'} />
            <rect x={100} y={-430} width={70} height={54} rx={6} fill="#15171d" strokeWidth={6} {...ink} />
          </g>
        </g>
      );
    case 'pressroom':
      return (
        <g>
          <Lectern x={960} y={960} />
          {[...Array(7)].map((_, i) => <BackFig key={i} i={700 + i} x={140 + i * 275} y={1050 + (i % 2) * 26} s={1.3} t={t} up={i % 3 === 1 ? 0.9 : 0} dark={0.15} item={i % 3 === 1 ? 'none' : 'phone'} />)}
        </g>
      );
    case 'church':
      return (
        <g>
          <path d="M790 980 L810 800 H1110 L1130 980 Z" fill="#7a5133" strokeWidth={6} {...ink} />
          <rect x={792} y={776} width={336} height={30} rx={6} fill="#8f6240" strokeWidth={6} {...ink} />
          <path d="M950 830 H970 V866 H1000 V886 H970 V950 H950 V886 H920 V866 H950 Z" fill="#e6bb4a" strokeWidth={5} {...ink} />
          {[0, 1].map((side) => (
            <g key={side}>
              {[0, 1, 2].map((i) => <BackFig key={i} i={800 + side * 10 + i} x={(side ? 1330 : 110) + i * 240} y={1010} s={1.15} t={t} up={0} dark={0.12} item="none" />)}
              <rect x={side ? 1220 : -10} y={1016} width={710} height={80} fill="#6b4226" strokeWidth={6} {...ink} />
              <rect x={side ? 1220 : -10} y={1000} width={710} height={22} rx={6} fill="#8f6240" strokeWidth={6} {...ink} />
            </g>
          ))}
        </g>
      );
    case 'bank':
      return (
        <g>
          {[130, 1790].map((x, i) => (
            <g key={x} transform={`translate(${x} 1090)`}>
              <rect x={-30} y={-110} width={60} height={110} fill="#15171d" strokeWidth={6} {...ink} />
              <rect x={-190} y={-330} width={380} height={230} rx={12} fill="#262a36" strokeWidth={6} {...ink} />
              <circle cx={i ? -150 : 150} cy={-300} r={7} fill="#3fbf6f" />
            </g>
          ))}
        </g>
      );
    case 'debate':
      return (
        <g>
          <Lectern x={560} y={960} />
          <Lectern x={1360} y={960} />
          {[850, 1070].map((x, i) => <BackFig key={x} i={900 + i} x={x} y={1040} s={1.25} t={t} up={0} dark={0.35} item="none" />)}
          <rect x={690} y={1040} width={540} height={60} fill="#2c3344" strokeWidth={6} {...ink} />
          <rect x={670} y={1022} width={580} height={24} rx={6} fill="#687390" strokeWidth={6} {...ink} />
        </g>
      );
    default:
      return null;
  }
};
