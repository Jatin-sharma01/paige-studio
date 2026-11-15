import {actorAt, Person, variant} from './Cast';
import {C, clamp01, easeOut, H, W} from './theme';

// Rally family for the history format: a mass crowd and a stage, drawn as whole compositions rather than a
// set with a row of six people. Five views of the same kind of event, each with its own silhouette:
//   park     wide, from behind the crowd, at night: stage, screens and a city skyline (an election night)
//   faces    close, chest height: two or three scene actors large in the frame, the crowd out of focus
//   speaker  from the side of the stage: lectern, teleprompters, flags, the crowd beyond
//   unity    from the stage, looking back at the crowd's faces, with a big flag held up
//   stadium  daylight bowl with stands all round and a stage on the field
// A beat sheet writes "set": {"kind": "rally", "view": "park"}; "cheer": {"at": "@word"} on the shot is when the
// crowd's arms go up (leave it out and they cheer from the start). Actors, labels and speech work as in any scene.

export type RallyView = 'park' | 'faces' | 'speaker' | 'unity' | 'stadium';
export type RallySpec = {kind: 'rally'; view: RallyView};
// where scene actors stand in each view, and how big they are
export const rallyStage = (v: RallyView): {ground: number; scale: number} => (v === 'faces' ? {ground: 1240, scale: 2.3} : v === 'speaker' ? {ground: 822, scale: 1.4} : {ground: 900, scale: 0.95});

const ink = {stroke: C.ink, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const NIGHT = '#141b40';
const HAIR = ['#2b2320', '#3a2c24', '#6b4a2a', '#8a4b22', '#b98246', '#1f1a18', '#9a9a9a', '#d8b25a'];
const COAT = ['#a8483a', '#55708c', '#7f8c52', '#b98246', '#7b4a78', '#3f8a80', '#a2506a', '#c4a24a', '#4a5568', '#d9d2c4', '#c96f3a', '#3d6aa3'];
const SKIN = ['#f1cfa8', '#d9a777', '#b98356', '#8a5a3c'];
const rnd = (i: number, k = 1) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const pick = <T,>(a: T[], i: number, k: number) => a[Math.floor(rnd(i, k) * a.length) % a.length];
const mix = (a: string, b: string, k: number) => {
  const p = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const A = p(a);
  const B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('');
};
type Shade = (c: string, depth: number) => string; // depth 0 = far, 1 = near the camera

export const flag = (w: number, h: number, t: number, ph = 0, sw = 3) => {
  const a = Math.sin(t * 3 + ph) * h * 0.1;
  const line = (y: number) => `M0 ${y} Q${w * 0.3} ${y - a} ${w * 0.55} ${y} T${w} ${y}`;
  const edge = `${line(0)} L${w} ${h} Q${w * 0.75} ${h + a} ${w * 0.5} ${h} T0 ${h} Z`;
  return (
    <g>
      <path d={edge} fill="#f4f1ea" />
      {[0.12, 0.35, 0.58, 0.81].map((f) => <path key={f} d={line(h * f)} fill="none" stroke="#c8372b" strokeWidth={h * 0.11} />)}
      <rect x={1} y={1} width={w * 0.42} height={h * 0.5} fill="#2a4a8f" />
      <path d={edge} fill="none" strokeWidth={sw} {...ink} />
    </g>
  );
};

const Defs: React.FC = () => (
  <defs>
    <linearGradient id="rlNight" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#090e2a" />
      <stop offset="0.45" stopColor="#1b2554" />
      <stop offset="0.7" stopColor="#3b4380" />
    </linearGradient>
    <linearGradient id="rlDay" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#7fb6e4" />
      <stop offset="0.5" stopColor="#dcecf6" />
    </linearGradient>
    <radialGradient id="rlGlow">
      <stop offset="0" stopColor="#ffe9b0" stopOpacity={0.62} />
      <stop offset="0.45" stopColor="#ffd590" stopOpacity={0.2} />
      <stop offset="1" stopColor="#ffd590" stopOpacity={0} />
    </radialGradient>
    <radialGradient id="rlVig" cx="0.5" cy="0.5" r="0.75">
      <stop offset="0.6" stopColor="#0b0d1c" stopOpacity={0} />
      <stop offset="1" stopColor="#0b0d1c" stopOpacity={0.42} />
    </radialGradient>
    {/* lit and dark windows; two layouts so neighbouring towers differ */}
    {[['rlWinA', [1, 1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1]], ['rlWinB', [0, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 1]]].map(([id, cells]) => (
      <pattern key={id as string} id={id as string} width={44} height={56} patternUnits="userSpaceOnUse">
        {(cells as number[]).map((on, i) => <rect key={i} x={(i % 4) * 11} y={Math.floor(i / 4) * 14} width={7} height={9} fill={on ? '#f6d873' : '#10152c'} opacity={on ? 0.95 : 0.7} />)}
      </pattern>
    ))}
    {/* a stand full of people seen from far away */}
    <pattern id="rlDots" width={36} height={26} patternUnits="userSpaceOnUse">
      {[[5, 6, '#a8483a'], [17, 5, '#f1cfa8'], [29, 7, '#55708c'], [11, 18, '#e9e2d0'], [23, 19, '#7b4a78'], [34, 18, '#c4a24a'], [0, 18, '#3f8a80']].map(([x, y, c], i) => <circle key={i} cx={x as number} cy={y as number} r={4.4} fill={c as string} />)}
    </pattern>
    <filter id="rlBlur" x="-5%" y="-5%" width="110%" height="110%">
      <feGaussianBlur stdDeviation="9" />
    </filter>
  </defs>
);

const NightSky: React.FC<{t: number; glow: [number, number, number]; moon?: [number, number]}> = ({t, glow, moon = [230, 150]}) => (
  <g>
    <rect width={W} height={H} fill="url(#rlNight)" />
    {[...Array(80)].map((_, i) => <circle key={i} cx={rnd(i, 1) * W} cy={rnd(i, 2) * 430} r={1.4 + rnd(i, 3) * 2.2} fill="#fff" opacity={0.35 + 0.5 * Math.abs(Math.sin(t * (0.6 + rnd(i, 4)) + i))} />)}
    <circle cx={moon[0]} cy={moon[1]} r={96} fill="#dfe6ff" opacity={0.08} />
    <circle cx={moon[0]} cy={moon[1]} r={44} fill="#eef1fb" />
    <circle cx={moon[0] + 20} cy={moon[1] - 10} r={40} fill="#111a44" />
    <circle cx={glow[0]} cy={glow[1]} r={glow[2]} fill="url(#rlGlow)" />
  </g>
);

// A city at night along a base line. Two hero towers give it a shape that is not just boxes.
const Skyline: React.FC<{base: number; k?: number; x0?: number; x1?: number; seed?: number}> = ({base, k = 1, x0 = 0, x1 = W, seed = 0}) => {
  const out: React.ReactNode[] = [];
  for (let x = x0 - 40, i = 0; x < x1; i++) {
    const w = (56 + rnd(i, seed + 1) * 70) * k;
    const hh = (150 + rnd(i, seed + 2) * 200) * k;
    out.push(<rect key={`f${i}`} x={x} y={base - hh} width={w + 2} height={hh} fill="#2c376a" />);
    x += w;
  }
  const win = (x: number, y: number, w: number, hgt: number, i: number) => {
    const xa = Math.ceil((x + 9) / 11) * 11;
    const xb = Math.floor((x + w - 5) / 11) * 11 - 4;
    const ya = Math.ceil((y + 12) / 14) * 14;
    const yb = Math.floor((y + hgt - 8) / 14) * 14 - 5;
    return xb > xa && yb > ya ? <rect x={xa} y={ya} width={xb - xa} height={yb - ya} fill={`url(#${i % 2 ? 'rlWinA' : 'rlWinB'})`} /> : null;
  };
  for (let x = x0 - 20, i = 0; x < x1; i++) {
    const hero = i === 4 ? 'sears' : i === 12 ? 'hancock' : '';
    const w = (hero ? 118 : 66 + rnd(i, seed + 3) * 62) * k;
    const hh = (hero === 'sears' ? 420 : hero === 'hancock' ? 370 : 130 + rnd(i, seed + 4) * 190) * k;
    const col = ['#1a2140', '#222a4c', '#283258', '#1e2646'][i % 4];
    const y = base - hh;
    out.push(
      <g key={`n${i}`}>
        {hero === 'hancock' ? (
          <>
            <path d={`M${x + w * 0.36} ${y} v${-90 * k} M${x + w * 0.64} ${y} v${-90 * k}`} stroke="#dfe4f2" strokeWidth={3} />
            <path d={`M${x - 8} ${base} L${x + 10} ${y} H${x + w - 10} L${x + w + 8} ${base} Z`} fill={col} strokeWidth={3} {...ink} />
            {win(x + 10, y, w - 20, hh, i)}
            <path d={`M${x + 6} ${y + hh * 0.36} L${x + w - 6} ${y + hh * 0.04} M${x + w - 6} ${y + hh * 0.36} L${x + 6} ${y + hh * 0.04} M${x + 2} ${y + hh * 0.7} L${x + w - 2} ${y + hh * 0.38} M${x + w - 2} ${y + hh * 0.7} L${x + 2} ${y + hh * 0.38}`} stroke={C.ink} strokeWidth={3} opacity={0.6} />
          </>
        ) : (
          <>
            {hero === 'sears' ? (
              <>
                <path d={`M${x + w * 0.4} ${y - 60 * k} v${-110 * k} M${x + w * 0.6} ${y - 60 * k} v${-110 * k}`} stroke="#dfe4f2" strokeWidth={3} />
                <rect x={x + w * 0.24} y={y - 64 * k} width={w * 0.52} height={68 * k} fill={col} strokeWidth={3} {...ink} />
              </>
            ) : rnd(i, seed + 6) > 0.62 ? (
              <rect x={x + w * 0.25} y={y - 30 * k} width={w * 0.5} height={34 * k} fill={col} strokeWidth={3} {...ink} />
            ) : rnd(i, seed + 6) < 0.16 ? (
              <path d={`M${x + w / 2} ${y} v${-56 * k}`} stroke="#dfe4f2" strokeWidth={3} />
            ) : null}
            <rect x={x} y={y} width={w} height={hh} fill={col} strokeWidth={3} {...ink} />
            {win(x, y, w, hh, i)}
            <rect x={x + w * 0.78} y={y} width={w * 0.22} height={hh} fill="#0b0d1c" opacity={0.25} />
          </>
        )}
      </g>,
    );
    x += w + (rnd(i, seed + 5) < 0.3 ? 22 * k : 0);
  }
  return <g>{out}</g>;
};

const Tree: React.FC<{x: number; y: number; s?: number; col?: string}> = ({x, y, s = 1, col = '#1c3344'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-9} y={-70} width={18} height={74} fill="#2a2330" strokeWidth={3} {...ink} />
    <path d="M-92 -84 C-120 -150 -70 -206 -24 -196 C-10 -250 70 -246 78 -190 C128 -182 126 -104 84 -86 C60 -52 -60 -52 -92 -84 Z" fill={col} strokeWidth={4} {...ink} />
    <path d="M-50 -150 q24 -22 50 -6 M10 -180 q26 -14 44 8 M-30 -106 q30 -18 62 0" fill="none" stroke="#ffffff" strokeWidth={3} strokeLinecap="round" opacity={0.12} />
  </g>
);

// The stage, drawn about 700 wide with its floor at y = 0.
const StageArt: React.FC<{x: number; y: number; s: number; t: number; lit?: boolean; speaker?: boolean}> = ({x, y, s, t, lit = true, speaker = false}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {lit ? [-250, -90, 90, 250].map((bx, i) => <path key={`up${bx}`} d={`M${bx - 10} -372 L${bx + (i - 1.5) * 240 - 90} -1200 L${bx + (i - 1.5) * 240 + 90} -1200 L${bx + 10} -372 Z`} fill="#cfe0ff" opacity={0.07 + 0.02 * Math.sin(t * 1.3 + i)} />) : null}
    <rect x={-352} y={-380} width={24} height={380} fill="#262a36" strokeWidth={4} {...ink} />
    <rect x={328} y={-380} width={24} height={380} fill="#262a36" strokeWidth={4} {...ink} />
    <path d="M-372 -372 L0 -420 L372 -372 L372 -346 L-372 -346 Z" fill="#262a36" strokeWidth={4} {...ink} />
    <path d={`M-340 -350 ${[...Array(17)].map((_, i) => `L${-320 + i * 40} ${i % 2 ? -350 : -368}`).join(' ')}`} fill="none" stroke="#7a8296" strokeWidth={3} />
    <rect x={-322} y={-340} width={644} height={270} fill="#27408b" strokeWidth={4} {...ink} />
    {[-240, -160, -80, 0, 80, 160, 240].map((dx) => <path key={`fold${dx}`} d={`M${dx + 40} -338 v264`} stroke="#1b2f6c" strokeWidth={5} opacity={0.5} />)}
    {[...Array(9)].map((_, i) => <path key={`st${i}`} d="M0 -9 L2.6 -3 L9 -3 L4 1.4 L5.8 8 L0 4 L-5.8 8 L-4 1.4 L-9 -3 L-2.6 -3 Z" transform={`translate(${-256 + i * 64} -300) scale(1.3)`} fill="#f4f1ea" />)}
    <rect x={-322} y={-118} width={644} height={16} fill="#f4f1ea" />
    <rect x={-322} y={-102} width={644} height={32} fill="#c8372b" />
    {[-250, -90, 90, 250].map((lx) => (
      <g key={`lt${lx}`}>
        {lit ? <path d={`M${lx - 12} -338 L${lx - 100} -70 L${lx + 100} -70 L${lx + 12} -338 Z`} fill="#fff3b8" opacity={0.14} /> : null}
        <rect x={lx - 16} y={-352} width={32} height={26} rx={5} fill="#15171d" strokeWidth={3} {...ink} />
        <ellipse cx={lx} cy={-326} rx={12} ry={4} fill="#fff3b8" />
      </g>
    ))}
    {[-270, -180, 180, 270].map((fx, i) => (
      <g key={`fl${fx}`}>
        <line x1={fx} y1={-70} x2={fx} y2={-262} stroke={C.ink} strokeWidth={5} />
        <circle cx={fx} cy={-266} r={6} fill="#f0c35a" stroke={C.ink} strokeWidth={2} />
        <g transform={`translate(${fx + 2} -258)`}>{flag(72, 44, t, i * 1.7, 2.5)}</g>
      </g>
    ))}
    <rect x={-384} y={-72} width={768} height={22} fill="#687390" strokeWidth={4} {...ink} />
    <rect x={-372} y={-50} width={744} height={50} fill="#2c3344" strokeWidth={4} {...ink} />
    {[-310, -186, -62, 62, 186, 310].map((bx) => (
      <g key={`bn${bx}`}>
        <path d={`M${bx - 54} -50 A54 44 0 0 0 ${bx + 54} -50 Z`} fill="#f4f1ea" strokeWidth={3} {...ink} />
        <path d={`M${bx - 36} -50 A36 30 0 0 0 ${bx + 36} -50 Z`} fill="#c8372b" />
        <path d={`M${bx - 18} -50 A18 15 0 0 0 ${bx + 18} -50 Z`} fill="#2a4a8f" />
      </g>
    ))}
    <path d="M-36 -72 L-28 -160 H28 L36 -72 Z" fill="#6b4a2c" strokeWidth={4} {...ink} />
    <rect x={-40} y={-170} width={80} height={12} rx={3} fill="#7d5836" strokeWidth={4} {...ink} />
    <circle cx={0} cy={-116} r={15} fill="#e6bb4a" strokeWidth={3} {...ink} />
    {speaker ? (
      <g>
        <path d="M-22 -170 L-26 -236 Q0 -246 26 -236 L22 -170 Z" fill="#27344f" strokeWidth={4} {...ink} />
        <path d="M-6 -240 L0 -210 L6 -240 Z" fill="#f4f1ea" />
        <circle cx={0} cy={-268} r={28} fill="#b98356" strokeWidth={4} {...ink} />
        <path d="M-28 -272 C-28 -304 28 -304 28 -272 C14 -286 -14 -286 -28 -272 Z" fill="#2b2623" strokeWidth={3} {...ink} />
        <path d={`M24 -228 L52 -262 L${60 + Math.sin(t * 5) * 6} -300`} fill="none" stroke={C.ink} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M24 -228 L52 -262 L${60 + Math.sin(t * 5) * 6} -300`} fill="none" stroke="#27344f" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    ) : null}
  </g>
);

const Screen: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-80 0 V-90 M80 0 V-90 M-80 -30 L80 -80 M80 -30 L-80 -80" stroke="#262a36" strokeWidth={8} />
    <rect x={-130} y={-250} width={260} height={166} rx={6} fill="#15171d" strokeWidth={4} {...ink} />
    <rect x={-118} y={-238} width={236} height={142} fill="#2f58b0" />
    <g transform="translate(-62 -212)">{flag(124, 78, t, 1, 2.5)}</g>
    <rect x={-118} y={-238} width={236} height={142} fill="#bfe0ff" opacity={0.12 + 0.05 * Math.sin(t * 7)} />
    <circle cx={0} cy={-166} r={230} fill="url(#rlGlow)" opacity={0.35} />
  </g>
);

// Rows of heads from far to near. back: seen from behind (hair); otherwise faces towards the camera.
const Sea: React.FC<{y0: number; y1: number; r0: number; r1: number; rows: number; x0?: number; x1?: number; front?: boolean; t: number; cheer: number; shade: Shade; seed?: number; skip?: (x: number, y: number) => boolean}> = ({y0, y1, r0, r1, rows, x0 = -30, x1 = W + 30, front = false, t, cheer, shade, seed = 0, skip}) => {
  const out: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    const f = rows > 1 ? r / (rows - 1) : 1;
    const e = f ** 1.4;
    const y = y0 + (y1 - y0) * e;
    const rad = r0 + (r1 - r0) * e;
    const step = rad * 2.3;
    for (let x = x0 + (r % 2) * step * 0.5, n = 0; x < x1; x += step, n++) {
      const id = seed * 7919 + r * 613 + n;
      const px = x + (rnd(id, 1) - 0.5) * step * 0.4;
      const py = y + (rnd(id, 2) - 0.5) * rad * 0.5;
      if (skip?.(px, py)) continue;
      const hair = shade(pick(HAIR, id, 3), f);
      const skin = shade(pick(SKIN, id, 4), f);
      const coat = shade(pick(COAT, id, 5), f);
      const sw = Math.max(1.2, rad * 0.11);
      const line = rad > 6.5;
      const k = clamp01(cheer * 1.6 - rnd(id, 6) * 0.6);
      const armed = rad > 5 && rnd(id, 7) < 0.5 && k > 0.02;
      const sd = rnd(id, 8) < 0.5 ? -1 : 1;
      const hy = py - rad * (0.6 + 1.5 * k) + Math.sin(t * 6 + id) * rad * 0.22 * k;
      const hx = px + sd * rad * 1.45;
      out.push(
        <g key={id}>
          <ellipse cx={px} cy={py + rad * 1.55} rx={rad * 1.4} ry={rad * 1.15} fill={coat} stroke={line ? C.ink : 'none'} strokeWidth={sw} />
          {armed ? (
            <>
              <path d={`M${px + sd * rad * 1.05} ${py + rad * 0.95} L${hx} ${hy}`} stroke={line ? C.ink : coat} strokeWidth={rad * 0.62} strokeLinecap="round" />
              {line ? <path d={`M${px + sd * rad * 1.05} ${py + rad * 0.95} L${hx} ${hy}`} stroke={coat} strokeWidth={rad * 0.42} strokeLinecap="round" /> : null}
              <circle cx={hx} cy={hy} r={rad * 0.34} fill={skin} stroke={line ? C.ink : 'none'} strokeWidth={sw * 0.8} />
              {rad > 8 && rnd(id, 9) < 0.3 ? (
                <g transform={`translate(${hx} ${hy - rad * 1.5}) rotate(${sd * 8 + Math.sin(t * 5 + id) * 10})`}>
                  <line x1={0} y1={rad * 1.5} x2={0} y2={0} stroke={C.ink} strokeWidth={sw} />
                  <rect x={0} y={0} width={rad * 1.7} height={rad * 1.05} fill={shade('#f4f1ea', f * 0.5)} stroke={C.ink} strokeWidth={sw * 0.7} />
                  <path d={`M0 ${rad * 0.35} h${rad * 1.7} M0 ${rad * 0.75} h${rad * 1.7}`} stroke={shade('#c8372b', f * 0.5)} strokeWidth={rad * 0.16} />
                  <rect x={0} y={0} width={rad * 0.7} height={rad * 0.5} fill={shade('#2a4a8f', f * 0.5)} />
                </g>
              ) : null}
            </>
          ) : null}
          <circle cx={px} cy={py} r={rad} fill={front ? skin : hair} stroke={line ? C.ink : 'none'} strokeWidth={sw} />
          {front && rad > 6.5 ? <path d={`M${px - rad} ${py - rad * 0.05} A${rad} ${rad} 0 0 1 ${px + rad} ${py - rad * 0.05} Q${px} ${py - rad * 0.62} ${px - rad} ${py - rad * 0.05} Z`} fill={hair} stroke={C.ink} strokeWidth={sw} /> : null}
          {front && rad >= 15 ? (
            <>
              <circle cx={px - rad * 0.34} cy={py + rad * 0.18} r={rad * 0.1} fill={C.ink} />
              <circle cx={px + rad * 0.34} cy={py + rad * 0.18} r={rad * 0.1} fill={C.ink} />
              <path d={`M${px - rad * 0.3} ${py + rad * 0.5} Q${px} ${py + rad * 0.82} ${px + rad * 0.3} ${py + rad * 0.5}`} fill="none" stroke={C.ink} strokeWidth={sw} strokeLinecap="round" />
            </>
          ) : null}
          {!front && rad >= 14 && rnd(id, 10) < 0.22 ? <path d={`M${px - rad} ${py - rad * 0.1} A${rad} ${rad} 0 0 1 ${px + rad} ${py - rad * 0.1} Z`} fill={shade(pick(['#b3402f', '#3d6aa3', '#4f7a44', '#e9e2d0'], id, 11), f)} stroke={C.ink} strokeWidth={sw} /> : null}
        </g>,
      );
    }
  }
  return <g>{out}</g>;
};

// One person seen from behind, large, at the bottom of the frame. Origin is the base of the neck.
export const BackFig: React.FC<{x: number; y: number; s: number; i: number; t: number; up: number; dark: number; item?: 'flag' | 'phone' | 'none'}> = ({x, y, s, i, t, up, dark, item}) => {
  const sh = (c: string) => mix(c, NIGHT, dark);
  const hair = sh(pick(HAIR, i, 21));
  const skin = sh(pick(SKIN, i, 22));
  const coat = sh(pick(COAT, i, 23));
  const style = Math.floor(rnd(i, 24) * 5); // 0 short, 1 cap, 2 long, 3 bun, 4 bald
  const sd = rnd(i, 25) < 0.5 ? -1 : 1;
  const k = clamp01(up * 1.5 - rnd(i, 26) * 0.5);
  const raised = k > 0.02 && rnd(i, 27) < 0.8;
  const both = raised && rnd(i, 28) < 0.35;
  const what = item ?? (rnd(i, 29) < 0.3 ? 'flag' : rnd(i, 29) < 0.5 ? 'phone' : 'none');
  const bounce = Math.sin(t * 6 + i * 2.1) * 10 * k;
  const arm = (d: number, withItem: boolean) => {
    const el: [number, number] = [d * 108, 20 - 70 * k];
    const hd: [number, number] = [d * 98, 40 - 190 * k + bounce];
    const p = `M${d * 72} 44 L${el[0]} ${el[1]} L${hd[0]} ${hd[1]}`;
    return (
      <g>
        <path d={p} fill="none" stroke={C.ink} strokeWidth={36} strokeLinecap="round" strokeLinejoin="round" />
        <path d={p} fill="none" stroke={coat} strokeWidth={27} strokeLinecap="round" strokeLinejoin="round" />
        {withItem && what === 'flag' ? (
          <g transform={`translate(${hd[0]} ${hd[1]}) rotate(${d * 10 + Math.sin(t * 4 + i) * 8})`}>
            <line x1={0} y1={10} x2={0} y2={-104} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
            <g transform="translate(2 -104)" opacity={1 - dark * 0.35}>{flag(86, 52, t, i, 3)}</g>
          </g>
        ) : null}
        {withItem && what === 'phone' ? (
          <g transform={`translate(${hd[0]} ${hd[1] - 30}) rotate(${d * 6})`}>
            <circle cx={0} cy={0} r={64} fill="#cfe6ff" opacity={0.16} />
            <rect x={-19} y={-32} width={38} height={64} rx={7} fill="#15171d" strokeWidth={3.5} {...ink} />
            <rect x={-14} y={-26} width={28} height={50} rx={3} fill="#d6ecff" />
          </g>
        ) : null}
        <circle cx={hd[0]} cy={hd[1]} r={16} fill={skin} strokeWidth={4.5} {...ink} />
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {style === 2 ? <path d="M-54 -66 C-70 0 -62 36 -44 52 L44 52 C62 36 70 0 54 -66 Z" fill={hair} strokeWidth={5} {...ink} /> : null}
      <path d="M-100 190 C-104 60 -70 22 -22 12 L22 12 C70 22 104 60 100 190 Z" fill={coat} strokeWidth={5} {...ink} />
      <path d="M-22 14 Q0 30 22 14" fill="none" stroke={C.ink} strokeWidth={4} opacity={0.5} />
      {style !== 2 ? <rect x={-17} y={-22} width={34} height={40} fill={skin} strokeWidth={4.5} {...ink} /> : null}
      <ellipse cx={-52} cy={-56} rx={9} ry={13} fill={skin} strokeWidth={4} {...ink} />
      <ellipse cx={52} cy={-56} rx={9} ry={13} fill={skin} strokeWidth={4} {...ink} />
      <circle cx={0} cy={-62} r={52} fill={style === 4 ? skin : hair} strokeWidth={5} {...ink} />
      {style === 4 ? <path d="M-50 -48 C-40 -14 40 -14 50 -48 C30 -30 -30 -30 -50 -48 Z" fill={hair} strokeWidth={4} {...ink} /> : null}
      {style === 3 ? <circle cx={0} cy={-118} r={22} fill={hair} strokeWidth={5} {...ink} /> : null}
      {style === 1 ? (
        <>
          <path d="M-53 -64 A53 53 0 0 1 53 -64 Q0 -50 -53 -64 Z" fill={sh(pick(['#b3402f', '#3d6aa3', '#4f7a44', '#e9e2d0'], i, 30))} strokeWidth={5} {...ink} />
          <circle cx={0} cy={-114} r={6} fill={C.ink} />
        </>
      ) : null}
      {style === 0 || style === 2 ? <path d="M-30 -92 q14 -12 30 -4 M4 -100 q16 -6 28 8" fill="none" stroke="#ffffff" strokeWidth={4} strokeLinecap="round" opacity={0.14} /> : null}
      {raised ? arm(sd, true) : null}
      {both ? arm(-sd, false) : null}
    </g>
  );
};

const BackRow: React.FC<{y: number; s: number; n: number; t: number; up: number; dark: number; seed: number; x0?: number; x1?: number}> = ({y, s, n, t, up, dark, seed, x0 = 40, x1 = W - 40}) => (
  <g>
    {[...Array(n)].map((_, i) => (
      <BackFig key={i} i={seed + i} x={x0 + ((x1 - x0) * (i + 0.5)) / n + (rnd(seed + i, 31) - 0.5) * 50} y={y + (rnd(seed + i, 32) - 0.5) * 24} s={s * (0.94 + rnd(seed + i, 33) * 0.12)} t={t} up={up} dark={dark} />
    ))}
  </g>
);

const Flashes: React.FC<{t: number; n: number; y0: number; y1: number; x0?: number; x1?: number}> = ({t, n, y0, y1, x0 = 0, x1 = W}) => (
  <g>
    {[...Array(n)].map((_, i) => {
      const cycle = Math.floor(t * 1.3 + rnd(i, 41) * 9);
      const ph = (t * 1.3 + rnd(i, 41) * 9) % 1;
      if (ph > 0.09) return null;
      const x = x0 + rnd(i + cycle * 17, 42) * (x1 - x0);
      const y = y0 + rnd(i + cycle * 17, 43) * (y1 - y0);
      return (
        <g key={i}>
          <circle cx={x} cy={y} r={34} fill="#fff" opacity={0.25} />
          <path d={`M${x - 20} ${y} h40 M${x} ${y - 20} v40`} stroke="#fff" strokeWidth={4} strokeLinecap="round" />
          <circle cx={x} cy={y} r={7} fill="#fff" />
        </g>
      );
    })}
  </g>
);

const nightShade: Shade = (c, f) => mix(mix(c, '#ffd9a0', (1 - f) * 0.12), NIGHT, 0.2 + 0.36 * f);
const dayShade: Shade = (c, f) => mix(c, '#d6e4ee', (1 - f) * 0.3);

const Cloud: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-90 20 C-120 20 -120 -22 -84 -24 C-80 -62 -22 -66 -8 -34 C12 -58 66 -48 62 -12 C100 -14 104 20 76 20 Z" fill="#ffffff" stroke={C.ink} strokeWidth={3} strokeOpacity={0.25} />
    <path d="M-84 20 C-60 6 40 6 76 20 Z" fill="#c9dbe8" opacity={0.6} />
  </g>
);

// How far the crowd's arms are up at time t (0 to 1); a shot without a cheer time cheers throughout.
const cheerAt = (t: number, at?: number) => (at === undefined ? 1 : easeOut((t - at) / 0.45));

export const RallyBack: React.FC<{set: RallySpec; t: number; cheer?: number}> = ({set, t, cheer}) => {
  const up = cheerAt(t, cheer);
  switch (set.view) {
    case 'park':
      return (
        <g>
          <Defs />
          <NightSky t={t} glow={[960, 560, 760]} />
          <Skyline base={520} />
          <rect x={0} y={505} width={W} height={H - 505} fill="#16233a" />
          {[[70, 560, 1.5], [270, 548, 1.15], [1650, 548, 1.2], [1850, 562, 1.55]].map(([x, y, s], i) => <Tree key={i} x={x} y={y} s={s} />)}
          <Screen x={430} y={600} s={0.92} t={t} />
          <Screen x={1490} y={600} s={0.92} t={t} />
          <StageArt x={960} y={610} s={0.8} t={t} />
          <circle cx={960} cy={560} r={520} fill="url(#rlGlow)" opacity={0.5} />
          <Sea y0={618} y1={935} r0={5} r1={31} rows={9} t={t} cheer={up} shade={nightShade} seed={1} />
          <Flashes t={t} n={14} y0={640} y1={900} />
        </g>
      );
    case 'faces':
      return (
        <g>
          <Defs />
          <rect width={W} height={H} fill="url(#rlNight)" />
          <g filter="url(#rlBlur)">
            <circle cx={300} cy={330} r={520} fill="url(#rlGlow)" />
            {[...Array(26)].map((_, i) => <circle key={i} cx={rnd(i, 51) * W} cy={60 + rnd(i, 52) * 470} r={22 + rnd(i, 53) * 40} fill={['#ffe2a0', '#ffffff', '#9fc4ff', '#ffb9a0'][i % 4]} opacity={0.22 + 0.2 * Math.abs(Math.sin(t * 1.2 + i))} />)}
            <Sea y0={560} y1={820} r0={46} r1={74} rows={3} front t={t} cheer={0.6} shade={(c) => mix(c, NIGHT, 0.5)} seed={5} />
          </g>
          <rect width={W} height={H} fill="#0b0d1c" opacity={0.18} />
        </g>
      );
    case 'speaker':
      return (
        <g>
          <Defs />
          <NightSky t={t} glow={[640, 380, 820]} moon={[1700, 130]} />
          <Skyline base={640} k={0.86} x0={1000} seed={3} />
          <rect x={1000} y={630} width={W - 1000} height={H - 630} fill="#16233a" />
          <Sea y0={650} y1={1010} r0={7} r1={36} rows={7} x0={1090} t={t} cheer={up} shade={nightShade} seed={2} />
          <Flashes t={t} n={8} y0={660} y1={940} x0={1120} />
          {/* backdrop, truss and lights */}
          <rect x={-10} y={40} width={1070} height={48} fill="#262a36" strokeWidth={5} {...ink} />
          <path d={`M0 78 ${[...Array(27)].map((_, i) => `L${i * 40} ${i % 2 ? 78 : 50}`).join(' ')}`} fill="none" stroke="#7a8296" strokeWidth={4} />
          <rect x={-10} y={88} width={1050} height={690} fill="#27408b" strokeWidth={5} {...ink} />
          {[...Array(9)].map((_, i) => <path key={`fd${i}`} d={`M${70 + i * 116} 92 v682`} stroke="#1b2f6c" strokeWidth={8} opacity={0.5} />)}
          {[...Array(8)].map((_, i) => <path key={`st${i}`} d="M0 -9 L2.6 -3 L9 -3 L4 1.4 L5.8 8 L0 4 L-5.8 8 L-4 1.4 L-9 -3 L-2.6 -3 Z" transform={`translate(${90 + i * 126} 640) scale(2.6)`} fill="#f4f1ea" />)}
          <rect x={-10} y={690} width={1050} height={28} fill="#f4f1ea" />
          <rect x={-10} y={718} width={1050} height={60} fill="#c8372b" />
          <rect x={1040} y={40} width={30} height={740} fill="#262a36" strokeWidth={5} {...ink} />
          {[150, 400, 640, 880].map((lx, i) => (
            <g key={`lamp${lx}`}>
              <path d={`M${lx - 16} 108 L${lx - 190} 800 L${lx + 190} 800 L${lx + 16} 108 Z`} fill="#fff3b8" opacity={lx === 640 ? 0.2 : 0.08} />
              <rect x={lx - 26} y={70} width={52} height={40} rx={7} fill="#15171d" strokeWidth={4} {...ink} />
              <ellipse cx={lx} cy={111} rx={19} ry={6} fill="#fff3b8" opacity={0.9 + 0.1 * Math.sin(t * 9 + i)} />
            </g>
          ))}
          {/* flags behind the speaker */}
          {[150, 330, 960].map((fx, i) => (
            <g key={`pf${fx}`}>
              <line x1={fx} y1={778} x2={fx} y2={266} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
              <line x1={fx} y1={778} x2={fx} y2={266} stroke="#c9a23a" strokeWidth={5} strokeLinecap="round" />
              <circle cx={fx} cy={258} r={11} fill="#f0c35a" strokeWidth={3.5} {...ink} />
              <g transform={`translate(${fx + 4} 276) rotate(${62 - i * 4})`}>{flag(250, 132, t * 0.4, i * 2, 4)}</g>
              <ellipse cx={fx} cy={780} rx={34} ry={9} fill="#c9a23a" strokeWidth={4} {...ink} />
            </g>
          ))}
          {/* stage floor */}
          <path d={`M-10 778 H1124 L1250 ${H + 10} H-10 Z`} fill="#3b4359" strokeWidth={5} {...ink} />
          <path d="M-10 778 H1124 L1134 802 H-10 Z" fill="#687390" />
          {[0, 1, 2, 3, 4].map((i) => <path key={`bd${i}`} d={`M${120 + i * 230} 802 L${60 + i * 270} ${H}`} stroke={C.ink} strokeWidth={3} opacity={0.25} />)}
          <ellipse cx={640} cy={840} rx={300} ry={36} fill="#fff3b8" opacity={0.12} />
          {/* teleprompters: a glass pane on a thin stand each side of the lectern */}
          {[360, 930].map((tx, i) => (
            <g key={`tp${tx}`}>
              <ellipse cx={tx} cy={850} rx={46} ry={10} fill="#15171d" strokeWidth={4} {...ink} />
              <line x1={tx} y1={848} x2={tx} y2={560} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
              <path d={`M${tx - 62} ${492 + i * 6} L${tx + 62} ${468 - i * 6} L${tx + 62} ${566 - i * 6} L${tx - 62} ${590 + i * 6} Z`} fill="#cfe8ff" fillOpacity={0.3} strokeWidth={4.5} {...ink} />
              <path d={`M${tx - 44} ${512 + i * 6} L${tx - 14} ${506 + i * 4}`} stroke="#ffffff" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
            </g>
          ))}
        </g>
      );
    case 'unity': {
      const mid = [...Array(11)].map((_, i) => 60 + i * 180 + (rnd(i, 61) - 0.5) * 40);
      const frontRow = [...Array(7)].map((_, i) => 150 + i * 270 + (rnd(i, 62) - 0.5) * 36);
      const person = (x: number, i: number, ground: number, scale: number, dim: number, seed: number) => {
        const st = actorAt(t - (i % 4) * 0.08, {x, pose: cheer === undefined ? 'cheer' : 'idle', face: 'happy', facing: i % 2 ? -1 : 1}, cheer === undefined ? [] : [{at: cheer, pose: 'cheer'}]);
        const jump = Math.abs(Math.sin(t * 5.5 + i * 1.3)) * 16 * up * scale;
        return <Person key={`${seed}_${i}`} look={variant(i % 2 ? 'pack:voter_old' : 'pack:voter_young', i + seed)} state={st} ground={ground - jump} scale={scale} t={t} seed={i + seed} dim={dim} />;
      };
      return (
        <g>
          <Defs />
          <NightSky t={t} glow={[960, 1000, 1100]} moon={[1680, 120]} />
          <Skyline base={440} k={0.72} seed={7} />
          <rect x={0} y={428} width={W} height={H - 428} fill="#16233a" />
          {[[90, 470, 1.2], [1830, 474, 1.25]].map(([x, y, s], i) => <Tree key={i} x={x} y={y} s={s} />)}
          <Sea y0={452} y1={600} r0={5} r1={24} rows={7} front t={t} cheer={up} shade={(c, f) => mix(mix(c, '#ffd9a0', 0.1), NIGHT, 0.42 - 0.2 * f)} seed={3} />
          {/* a big flag carried above the heads */}
          <g transform="translate(250 300)">
            <line x1={0} y1={0} x2={0} y2={330} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
            <line x1={470} y1={14} x2={470} y2={330} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
            <g transform="translate(0 6)">{flag(470, 250, t * 0.6, 0, 5)}</g>
          </g>
          <Flashes t={t} n={8} y0={460} y1={600} />
          {mid.map((x, i) => person(x, i, 860, 0.8, 0.34, 40))}
          {mid.slice(0, 10).map((x, i) => person(x + 92, i + 2, 950, 0.96, 0.18, 80))}
          {frontRow.map((x, i) => person(x, i, 1062, 1.2, 0, 60))}
          {/* crowd barrier */}
          <g>
            <rect x={-10} y={930} width={W + 20} height={18} rx={8} fill="#b7bfc8" strokeWidth={5} {...ink} />
            <rect x={-10} y={1040} width={W + 20} height={16} rx={8} fill="#9aa3ad" strokeWidth={5} {...ink} />
            {[...Array(49)].map((_, i) => <line key={i} x1={i * 40} y1={948} x2={i * 40} y2={1040} stroke={i % 8 === 0 ? C.ink : '#8a939d'} strokeWidth={i % 8 === 0 ? 12 : 7} />)}
            {[...Array(7)].map((_, i) => <line key={`p${i}`} x1={i * 320} y1={948} x2={i * 320} y2={1040} stroke="#b7bfc8" strokeWidth={6} />)}
          </g>
        </g>
      );
    }
    case 'stadium': {
      const aisles = [...Array(13)].map((_, i) => 80 + i * 150);
      const curve = (x: number, top: number, sag: number) => top - sag * (1 - ((x - 960) / 1000) ** 2);
      return (
        <g>
          <Defs />
          <rect width={W} height={H} fill="url(#rlDay)" />
          <circle cx={1700} cy={110} r={150} fill="#fff6cf" opacity={0.5} />
          <circle cx={1700} cy={110} r={56} fill="#fff3b0" />
          <Cloud x={330} y={110} s={1.2} />
          <Cloud x={1180} y={70} s={0.9} />
          <Cloud x={820} y={150} s={0.7} />
          {/* floodlight towers */}
          {[250, 700, 1220, 1670].map((x, i) => (
            <g key={`fl${x}`}>
              <line x1={x} y1={curve(x, 300, 110)} x2={x} y2={curve(x, 300, 110) - 150} stroke={C.ink} strokeWidth={10} />
              <rect x={x - 62} y={curve(x, 300, 110) - 206} width={124} height={62} rx={6} fill="#3b4252" strokeWidth={4.5} {...ink} />
              {[...Array(8)].map((_, j) => <circle key={j} cx={x - 42 + (j % 4) * 28} cy={curve(x, 300, 110) - 188 + Math.floor(j / 4) * 26} r={9} fill="#fff6cf" stroke={C.ink} strokeWidth={2} />)}
              <line x1={x - 30 + i * 0} y1={curve(x, 300, 110) - 144} x2={x} y2={curve(x, 300, 110) - 80} stroke={C.ink} strokeWidth={4} />
              <line x1={x + 30} y1={curve(x, 300, 110) - 144} x2={x} y2={curve(x, 300, 110) - 80} stroke={C.ink} strokeWidth={4} />
            </g>
          ))}
          {/* far stand: two tiers of people under a roof rim */}
          <path d="M-40 300 Q960 80 1960 300 L1960 590 Q960 480 -40 590 Z" fill="#7d8aa3" strokeWidth={5} {...ink} />
          <path d="M-40 300 Q960 80 1960 300 L1960 590 Q960 480 -40 590 Z" fill="url(#rlDots)" />
          <path d="M-40 430 Q960 250 1960 430 L1960 456 Q960 276 -40 456 Z" fill="#e3e7ee" strokeWidth={4} {...ink} />
          {aisles.map((x) => <path key={`a${x}`} d={`M${x} ${curve(x, 300, 110) + 8} L${960 + (x - 960) * 1.04} ${curve(x, 590, 55)}`} stroke="#e3e7ee" strokeWidth={7} opacity={0.85} />)}
          <path d="M-40 300 Q960 80 1960 300 L1960 258 Q960 38 -40 258 Z" fill="#d7dce5" strokeWidth={5} {...ink} />
          <path d="M-40 276 Q960 56 1960 276" fill="none" stroke={C.ink} strokeWidth={3} opacity={0.35} />
          {[...Array(15)].map((_, i) => {
            const x = 100 + i * 123;
            const y = curve(x, 258, 110);
            return (
              <g key={`rf${i}`}>
                <line x1={x} y1={y} x2={x} y2={y - 54} stroke={C.ink} strokeWidth={4} />
                <path d={`M${x} ${y - 54} l${30 + Math.sin(t * 5 + i) * 4} 9 l-${30 + Math.sin(t * 5 + i) * 4} 11 Z`} fill={['#c8372b', '#f4f1ea', '#2a4a8f'][i % 3]} strokeWidth={3} {...ink} />
              </g>
            );
          })}
          {/* video board */}
          <rect x={680} y={84} width={560} height={170} rx={8} fill="#1d2230" strokeWidth={5} {...ink} />
          <rect x={696} y={98} width={528} height={142} fill="#2f58b0" />
          <path d="M696 222 h528 M696 232 h528" stroke="#c8372b" strokeWidth={6} />
          <path d="M696 116 h528" stroke="#f4f1ea" strokeWidth={4} opacity={0.5} />
          {/* side stands rising towards the camera */}
          {[1, -1].map((d) => (
            <g key={`side${d}`} transform={d === 1 ? undefined : `translate(${W} 0) scale(-1 1)`}>
              <path d="M-40 250 L210 318 L420 600 L-40 960 Z" fill="#74819b" strokeWidth={5} {...ink} />
              <path d="M-40 250 L210 318 L420 600 L-40 960 Z" fill="url(#rlDots)" />
              <path d="M-40 520 L300 440 L318 466 L-40 556 Z" fill="#e3e7ee" strokeWidth={4} {...ink} />
              {[0.25, 0.5, 0.75].map((f) => <path key={f} d={`M${-40 + 250 * f} ${250 + 68 * f} L${-40 + 460 * f} ${960 - 360 * f}`} stroke="#e3e7ee" strokeWidth={8} opacity={0.85} />)}
              <path d="M-40 250 L210 318 L226 300 L-40 226 Z" fill="#d7dce5" strokeWidth={5} {...ink} />
              <path d="M420 600 L-40 960 L-40 990 L436 620 Z" fill="#c9cfd9" strokeWidth={4} {...ink} />
            </g>
          ))}
          {/* the field */}
          <path d={`M420 598 Q960 500 1500 598 L${W + 40} 990 V${H} H-40 V990 Z`} fill="#7fae56" strokeWidth={5} {...ink} />
          {[0, 1, 2, 3, 4, 5].map((i) => <path key={`mw${i}`} d={`M${440 - i * 96} ${610 + i * 80} Q960 ${520 + i * 86} ${1480 + i * 96} ${610 + i * 80} L${1528 + i * 96} ${650 + i * 80} Q960 ${562 + i * 86} ${392 - i * 96} ${650 + i * 80} Z`} fill="#8fbb62" opacity={0.7} />)}
          <path d="M440 604 Q960 508 1480 604" fill="none" stroke="#e9f2dc" strokeWidth={5} opacity={0.8} />
          <StageArt x={960} y={690} s={0.62} t={t} lit={false} speaker />
          <Sea y0={700} y1={940} r0={6} r1={31} rows={8} t={t} cheer={up} shade={dayShade} seed={4} skip={(x, y) => Math.abs(x - 960) < 250 && y < 712} />
        </g>
      );
    }
  }
};

export const RallyFront: React.FC<{set: RallySpec; t: number; cheer?: number}> = ({set, t, cheer}) => {
  const up = cheerAt(t, cheer);
  switch (set.view) {
    case 'park':
      return (
        <g>
          <BackRow y={950} s={1.05} n={9} t={t} up={up} dark={0.5} seed={100} />
          <BackRow y={1030} s={1.55} n={6} t={t} up={up} dark={0.62} seed={200} x0={-60} x1={W + 60} />
          <rect width={W} height={H} fill="url(#rlVig)" />
        </g>
      );
    case 'faces':
      return (
        <g>
          <g filter="url(#rlBlur)" opacity={0.96}>
            {[240, 745, 1215, 1720].map((x, i) => <BackFig key={x} i={300 + i} x={x} y={985 + (i % 2) * 26} s={2.1} t={t} up={0} dark={0.42} item="none" />)}
          </g>
          <rect width={W} height={H} fill="url(#rlVig)" />
        </g>
      );
    case 'speaker':
      return (
        <g>
          {/* lectern in front of the speaker, with two microphones */}
          <g transform="translate(640 872)">
            <ellipse cx={0} cy={4} rx={150} ry={16} fill="#0b0d1c" opacity={0.3} />
            <path d="M-116 0 L-96 -272 H96 L116 0 Z" fill="#6b4a2c" strokeWidth={6} {...ink} />
            <path d="M40 -272 H96 L116 0 H70 Z" fill="#0b0d1c" opacity={0.18} />
            <path d="M-84 -236 H84 M-98 -40 H98" stroke={C.ink} strokeWidth={4} opacity={0.4} />
            <rect x={-122} y={-296} width={244} height={28} rx={6} fill="#7d5836" strokeWidth={6} {...ink} />
            <circle cx={0} cy={-140} r={54} fill="#e6bb4a" strokeWidth={5} {...ink} />
            <circle cx={0} cy={-140} r={38} fill="#2a4a8f" strokeWidth={4} {...ink} />
            <path d="M0 -9 L2.6 -3 L9 -3 L4 1.4 L5.8 8 L0 4 L-5.8 8 L-4 1.4 L-9 -3 L-2.6 -3 Z" transform="translate(0 -140) scale(2.6)" fill="#f4f1ea" />
            {[-1, 1].map((d) => (
              <g key={d}>
                <path d={`M${d * 46} -296 Q${d * 58} -350 ${d * 30} -372`} fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
                <ellipse cx={d * 26} cy={-378} rx={13} ry={17} fill="#2b2f3a" strokeWidth={4} {...ink} transform={`rotate(${d * -28} ${d * 26} -378)`} />
              </g>
            ))}
          </g>
          {[1330, 1590, 1850].map((x, i) => <BackFig key={x} i={400 + i} x={x} y={1040 + (i % 2) * 30} s={1.5} t={t} up={up} dark={0.55} />)}
          <rect width={W} height={H} fill="url(#rlVig)" />
        </g>
      );
    case 'unity':
      return <rect width={W} height={H} fill="url(#rlVig)" opacity={0.7} />;
    case 'stadium':
      return (
        <g>
          <BackRow y={965} s={1.05} n={9} t={t} up={up} dark={0} seed={500} />
          <BackRow y={1040} s={1.55} n={6} t={t} up={up} dark={0.08} seed={600} x0={-60} x1={W + 60} />
        </g>
      );
  }
};
