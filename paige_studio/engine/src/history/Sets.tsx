import {C, H, W} from './theme';

// Set kit for the history format. Two recipes (exterior, interior) built from flat fills with a dark outline,
// always in three planes: a low-contrast backdrop, the actor plane, and a dark foreground piece cropped by the
// frame edge. Sets are described, not drawn per shot: a beat sheet picks a recipe and lists items by name.
// Every object carries its own detail (window frames, siding, shingles, contact shadow) and reacts to the set:
// snow on the ground puts snow on roofs, fences and branches; dusk and night light the windows and lamps.

export type Sky = 'day' | 'dusk' | 'night';
type Ground = 'grass' | 'sand' | 'stone' | 'snow';
export type SetItem = {kind: 'hut' | 'tower' | 'wall' | 'tree' | 'palm' | 'tent' | 'columns' | 'hall' | 'campfire' | 'well' | 'skyline' | 'stage' | 'whitehouse' | 'house' | 'pine' | 'fence' | 'lamp' | 'barn'; x: number; scale?: number; far?: boolean};
export type FgItem = {kind: 'bush' | 'pot' | 'pillar' | 'crate' | 'drape' | 'fence' | 'pine'; side: 'left' | 'right'};
export type SetSpec =
  // path: x where a path or road meets the horizon; it widens toward the camera
  | {kind: 'exterior'; sky?: Sky; ground?: Ground; snowfall?: boolean; path?: number; items?: SetItem[]; fg?: FgItem[]}
  | {kind: 'sea'; sky?: Sky; storm?: boolean; shore?: boolean; coast?: boolean; ships?: {x: number; scale?: number; sail?: string; far?: boolean; flag?: string; kind?: 'sail' | 'galley' | 'steam'}[]; fg?: FgItem[]}
  /** @deprecated The owner retired the plain box room on 15 Nov 2026; sheetRuleErrors rejects it. Drawing code kept for now. */
  | {kind: 'interior'; wall?: string; accent?: 'window' | 'banner' | 'throne' | 'oval' | 'gym' | 'none'; rug?: string; night?: boolean; fg?: FgItem[]};

export const EXT_GROUND = 900; // where main actors stand outdoors
export const INT_GROUND = 930;
const HORIZON = 650;
const SHADE = '#1d1a22';
const ink = {stroke: C.ink, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

const SKY: Record<Sky, [string, string]> = {day: ['#8fbfe6', '#e4f1f7'], dusk: ['#3d3768', '#f3a35e'], night: ['#0d1330', '#2c3660']};
const GROUNDS = {grass: ['#9db85f', '#8ba751', '#9fbd94'], sand: ['#e4c58c', '#d3ae76', '#ecd9b0'], stone: ['#bdb6aa', '#a39c90', '#cfc9be'], snow: ['#eef3f6', '#d5e0e8', '#f8fbfd']};

type Env = {snow: boolean; lit: boolean};

// a small waving stars-and-stripes, drawn from its top-left corner
const usFlag = (w: number, h: number, t: number, ph = 0, sw = 3) => {
  const a = Math.sin(t * 3 + ph) * h * 0.1;
  const line = (y: number) => `M0 ${y} Q${w * 0.3} ${y - a} ${w * 0.55} ${y} T${w} ${y}`;
  return (
    <g>
      <path d={`${line(0)} L${w} ${h} Q${w * 0.75} ${h + a} ${w * 0.5} ${h} T0 ${h} Z`} fill="#f4f1ea" strokeWidth={sw} {...ink} />
      {[0.12, 0.35, 0.58, 0.81].map((f) => <path key={f} d={line(h * f)} fill="none" stroke="#c8372b" strokeWidth={h * 0.11} />)}
      <rect x={1} y={1} width={w * 0.42} height={h * 0.5} fill="#2a4a8f" />
      <path d={`${line(0)} L${w} ${h} Q${w * 0.75} ${h + a} ${w * 0.5} ${h} T0 ${h} Z`} fill="none" strokeWidth={sw} {...ink} />
    </g>
  );
};

const Item: React.FC<{it: SetItem; t: number; env: Env}> = ({it, t, env}) => {
  const s = (it.scale ?? 1) * (it.far ? 0.55 : 1);
  const y = it.far ? HORIZON + 6 : HORIZON + 70;
  const sw = 5 / s;
  const {snow, lit} = env;
  const glass = lit ? '#f7d774' : '#a9d3ea';
  const shadow = (rx: number, ry = 14) => <ellipse cx={0} cy={4} rx={rx} ry={ry} fill={SHADE} opacity={0.18} />;
  const win = (x: number, wy: number, w: number, h: number, shutter?: string) => (
    <g key={`w${x}_${wy}`}>
      {lit ? <rect x={x - 12} y={wy - 12} width={w + 24} height={h + 24} rx={12} fill="#f7d774" opacity={0.22} /> : null}
      {shutter ? <><rect x={x - 17} y={wy - 2} width={14} height={h + 4} fill={shutter} strokeWidth={sw * 0.7} {...ink} /><rect x={x + w + 3} y={wy - 2} width={14} height={h + 4} fill={shutter} strokeWidth={sw * 0.7} {...ink} /></> : null}
      <rect x={x} y={wy} width={w} height={h} fill={glass} strokeWidth={sw} {...ink} />
      <path d={`M${x + w / 2} ${wy} v${h} M${x} ${wy + h / 2} h${w}`} stroke="#fbf7ea" strokeWidth={sw * 0.8} />
      <rect x={x - 6} y={wy + h} width={w + 12} height={8} fill={snow ? '#ffffff' : '#fbf7ea'} strokeWidth={sw * 0.6} {...ink} />
    </g>
  );
  const wrap = (children: React.ReactNode) => (
    <g transform={`translate(${it.x} ${y}) scale(${s})`} opacity={it.far ? 0.86 : 1}>
      {children}
    </g>
  );
  switch (it.kind) {
    case 'hut':
      return wrap(<>
        {shadow(190)}
        <rect x={-120} y={-150} width={240} height={150} fill="#e6d3ad" strokeWidth={sw} {...ink} />
        <path d="M-120 -150 V0 M120 -150 V0 M-120 -76 H120 M-56 -150 V0 M56 -150 V-76 M-120 -150 L-56 -76 M120 -150 L56 -76" fill="none" stroke="#6e4a2c" strokeWidth={9} strokeLinecap="round" />
        <path d="M66 -150 H120 V0 H66 Z" fill={SHADE} opacity={0.08} />
        <path d="M-158 -140 L-20 -268 Q0 -278 20 -268 L158 -140 Q80 -128 0 -150 Q-80 -128 -158 -140 Z" fill={snow ? '#fff' : '#c79a4e'} strokeWidth={sw} {...ink} />
        {snow ? null : <path d="M-110 -160 L-30 -240 M-70 -150 L-6 -226 M-24 -156 L10 -236 M30 -156 L24 -240 M76 -150 L40 -226 M116 -158 L60 -220" fill="none" stroke={C.ink} strokeWidth={2.5} opacity={0.4} />}
        <rect x={-30} y={-96} width={60} height={96} rx={6} fill="#7a5133" strokeWidth={sw} {...ink} />
        <path d="M-10 -96 V0 M10 -96 V0 M-30 -66 H30 M-30 -26 H30" stroke={C.ink} strokeWidth={2.5} opacity={0.45} />
        <circle cx={20} cy={-46} r={4} fill="#2b2320" />
        {win(66, -124, 40, 40)}
        <rect x={-104} y={-22} width={34} height={22} rx={4} fill="#8c6a4a" strokeWidth={sw * 0.8} {...ink} />
        <path d="M-100 -22 q14 -18 26 0" fill="#d8ad61" strokeWidth={sw * 0.6} {...ink} />
      </>);
    case 'tower':
      return wrap(<>
        {shadow(120)}
        <rect x={-74} y={-380} width={148} height={380} fill="#c2b59e" strokeWidth={sw} {...ink} />
        {[...Array(9)].map((_, r) => <g key={r}><line x1={-74} y1={-340 + r * 40} x2={74} y2={-340 + r * 40} stroke={C.ink} strokeWidth={2} opacity={0.28} />{[0, 1, 2].map((c) => <line key={c} x1={-40 + c * 46 + (r % 2) * 22} y1={-340 + r * 40} x2={-40 + c * 46 + (r % 2) * 22} y2={-300 + r * 40} stroke={C.ink} strokeWidth={2} opacity={0.22} />)}</g>)}
        <rect x={34} y={-380} width={40} height={380} fill={SHADE} opacity={0.12} />
        <path d="M-92 -380 h30 v-36 h32 v36 h30 v-36 h32 v36 h30 v-36 h30 v52 h-184 Z" fill="#cdc1ab" strokeWidth={sw} {...ink} />
        {snow ? <path d="M-92 -416 h30 M0 -416 h32 M62 -416 h30 M-30 -380 h30 M32 -380 h30" stroke="#fff" strokeWidth={10} strokeLinecap="round" /> : null}
        <path d="M-28 0 v-92 a28 28 0 0 1 56 0 v92 Z" fill="#5a3b26" strokeWidth={sw} {...ink} />
        <path d="M0 -120 V0 M-28 -60 H28 M-28 -26 H28" stroke={C.ink} strokeWidth={2.5} opacity={0.5} />
        <path d="M-40 0 v-96 a40 40 0 0 1 80 0 v96" fill="none" stroke="#a8997f" strokeWidth={8} />
        {[-230, -300].map((wy, i) => <path key={wy} d={`M${i ? 26 : -12} ${wy} v-44 a12 12 0 0 1 24 0 v44 Z`} fill={lit ? '#f7d774' : '#3b3b44'} strokeWidth={sw} {...ink} />)}
        <line x1={0} y1={-416} x2={0} y2={-500} stroke={C.ink} strokeWidth={sw} />
        <path d={`M0 -498 Q26 ${-506 + Math.sin(t * 3 + it.x) * 5} 52 -486 Q26 ${-478 + Math.sin(t * 3 + it.x) * 5} 0 -470 Z`} fill="#b3402f" strokeWidth={sw * 0.8} {...ink} />
      </>);
    case 'wall':
      return wrap(<>
        {shadow(360)}
        <rect x={-330} y={-170} width={660} height={170} fill="#c9bca4" strokeWidth={sw} {...ink} />
        {[...Array(5)].map((_, r) => <g key={r}><line x1={-330} y1={-136 + r * 34} x2={330} y2={-136 + r * 34} stroke={C.ink} strokeWidth={2} opacity={0.28} />{[...Array(10)].map((__, c) => <line key={c} x1={-296 + c * 66 + (r % 2) * 33} y1={-170 + r * 34} x2={-296 + c * 66 + (r % 2) * 33} y2={-136 + r * 34} stroke={C.ink} strokeWidth={2} opacity={0.2} />)}</g>)}
        {[...Array(9)].map((_, i) => <g key={`m${i}`}><rect x={-330 + i * 76} y={-206} width={48} height={38} fill="#d2c6af" strokeWidth={sw} {...ink} />{snow ? <path d={`M${-332 + i * 76} -206 q26 -16 52 0 Z`} fill="#fff" stroke={C.ink} strokeWidth={1.5} /> : null}</g>)}
        <rect x={-330} y={-34} width={660} height={34} fill={SHADE} opacity={0.1} />
        {[-180, 0, 180].map((x) => <rect key={`as${x}`} x={x - 5} y={-120} width={10} height={44} rx={5} fill="#3b3b44" strokeWidth={sw * 0.6} {...ink} />)}
        {snow ? null : [-250, 90, 260].map((x) => <path key={`mo${x}`} d={`M${x} 0 q10 -26 24 -12 q10 -20 22 12 Z`} fill="#6f9a50" strokeWidth={sw * 0.6} {...ink} />)}
      </>);
    case 'tree': {
      const trunk = <><path d="M-26 0 C-16 -50 -14 -110 -18 -170 L16 -170 C14 -110 18 -50 30 0 Z" fill="#7a5133" strokeWidth={sw} {...ink} /><path d="M-6 -20 C-4 -70 -6 -110 -4 -150 M10 -40 C8 -70 8 -90 8 -110" fill="none" stroke={C.ink} strokeWidth={2} opacity={0.35} /></>;
      if (snow) {
        // winter: bare branches carrying snow
        const br = ['M-2 -160 C-20 -220 -70 -250 -110 -300', 'M0 -160 C10 -240 0 -300 -10 -370', 'M2 -160 C30 -220 80 -240 120 -290', 'M-52 -236 C-70 -250 -80 -280 -74 -310', 'M56 -228 C80 -250 84 -280 80 -320', 'M-4 -280 C-30 -310 -40 -330 -44 -356', 'M0 -290 C24 -310 34 -330 40 -350', 'M-84 -272 C-110 -270 -130 -262 -146 -250', 'M92 -262 C116 -262 134 -256 150 -244'];
        return wrap(<>{shadow(90)}{br.map((d, i) => <path key={i} d={d} fill="none" stroke={C.ink} strokeWidth={i < 3 ? 22 : 13} strokeLinecap="round" />)}{br.map((d, i) => <path key={`b${i}`} d={d} fill="none" stroke="#7a5133" strokeWidth={i < 3 ? 14 : 6} strokeLinecap="round" />)}{br.map((d, i) => <path key={`s${i}`} d={d} fill="none" stroke="#fff" strokeWidth={i < 3 ? 5 : 3} strokeLinecap="round" transform="translate(-2 -5)" />)}{trunk}<ellipse cx={0} cy={2} rx={64} ry={12} fill="#fff" /></>);
      }
      const sway = Math.sin(t * 0.8 + it.x) * 1.5;
      const blobs: [number, number, number][] = [[0, -300, 104], [-88, -240, 72], [90, -242, 74], [-46, -336, 70], [54, -340, 66]];
      return wrap(<>{shadow(110)}{trunk}<path d="M-6 -160 L-52 -214 M8 -160 L54 -216" stroke="#7a5133" strokeWidth={14} strokeLinecap="round" />
        <g transform={`rotate(${sway} 0 -170)`}>
          {blobs.map(([x, by, r], i) => <circle key={i} cx={x} cy={by} r={r} fill="#5f8f47" strokeWidth={sw * 2} {...ink} />)}
          {blobs.map(([x, by, r], i) => <circle key={`f${i}`} cx={x} cy={by} r={r - 1} fill="#5f8f47" />)}
          {[[-74, -222, 44], [78, -224, 46], [0, -262, 50]].map(([x, by, r], i) => <circle key={`d${i}`} cx={x} cy={by} r={r} fill="#3f6b38" opacity={0.55} />)}
          {[[-34, -352, 44], [44, -350, 36], [-96, -262, 28], [16, -306, 30]].map(([x, by, r], i) => <circle key={`l${i}`} cx={x} cy={by} r={r} fill="#86b660" opacity={0.9} />)}
          <path d="M-60 -300 q10 -10 20 0 M20 -270 q10 -10 20 0 M64 -300 q10 -10 20 0 M-24 -240 q10 -10 20 0 M-104 -226 q10 -10 20 0 M96 -220 q10 -10 20 0 M-10 -372 q10 -10 20 0" fill="none" stroke={C.ink} strokeWidth={3} opacity={0.4} strokeLinecap="round" />
        </g></>);
    }
    case 'palm': {
      const sway = Math.sin(t * 0.9 + it.x) * 3;
      return wrap(<><path d="M-10 0 C-4 -120 8 -200 22 -300 L40 -298 C28 -200 20 -120 14 0 Z" fill="#9a7447" strokeWidth={sw} {...ink} /><g transform={`translate(30 -300) rotate(${sway})`}>{[-150, -110, -60, -20, 20, 60].map((a, i) => <path key={i} d="M0 0 C40 -40 110 -40 160 10 C110 -10 50 -6 0 0 Z" transform={`rotate(${a})`} fill="#5c9654" strokeWidth={sw} {...ink} />)}</g></>);
    }
    case 'tent':
      return wrap(<>
        {shadow(190)}
        <path d="M-190 0 L-150 -40 M190 0 L150 -40" stroke={C.ink} strokeWidth={3} />
        <path d="M-196 4 l8 -14 M196 4 l-8 -14" stroke="#6e4a2c" strokeWidth={7} strokeLinecap="round" />
        <path d="M-150 0 L0 -196 L150 0 Z" fill="#e8dcbd" strokeWidth={sw} {...ink} />
        {[-100, -50, 50, 100].map((x) => <path key={x} d={`M0 -196 L${x} 0 L${x + (x > 0 ? 25 : -25)} 0 Z`} fill="#b3402f" opacity={0.85} />)}
        <path d="M0 -196 L150 0 L74 0 Z" fill={SHADE} opacity={0.1} />
        <path d="M-150 0 L0 -196 L150 0 Z" fill="none" strokeWidth={sw} {...ink} />
        <path d="M0 -196 L-30 0 L30 0 Z" fill="#4a3a2a" strokeWidth={sw} {...ink} />
        <path d="M0 -196 L-30 0 L-52 0 Z" fill="#d9cba6" strokeWidth={sw * 0.8} {...ink} />
        {snow ? <path d="M-34 -152 L0 -198 L34 -152 q-34 -14 -68 0 Z" fill="#fff" strokeWidth={sw * 0.6} {...ink} /> : null}
        <line x1={0} y1={-196} x2={0} y2={-246} stroke={C.ink} strokeWidth={sw} />
        <path d={`M0 -246 Q20 ${-250 + Math.sin(t * 4 + it.x) * 4} 40 -234 Q20 ${-228 + Math.sin(t * 4 + it.x) * 4} 0 -222 Z`} fill="#b3402f" strokeWidth={sw * 0.8} {...ink} />
      </>);
    case 'columns':
      return wrap(<>
        {shadow(310)}
        <rect x={-236} y={-300} width={472} height={290} fill="#bfb6a4" strokeWidth={sw} {...ink} />
        <path d="M-40 -10 v-150 h80 v150 Z" fill="#5a4a3c" strokeWidth={sw} {...ink} />
        {[-210, -105, 0, 105, 210].map((x) => <g key={x}><rect x={x - 22} y={-290} width={44} height={270} fill="#f1ecdf" strokeWidth={sw} {...ink} />{[-10, 0, 10].map((d) => <line key={d} x1={x + d} y1={-282} x2={x + d} y2={-28} stroke={C.ink} strokeWidth={2} opacity={0.22} />)}<rect x={x - 30} y={-302} width={60} height={14} fill="#f7f3e8" strokeWidth={sw * 0.8} {...ink} /><rect x={x - 30} y={-24} width={60} height={14} fill="#f7f3e8" strokeWidth={sw * 0.8} {...ink} /></g>)}
        <rect x={-262} y={-336} width={524} height={36} fill="#e6e0d2" strokeWidth={sw} {...ink} />
        {[...Array(13)].map((_, i) => <rect key={`tr${i}`} x={-250 + i * 40} y={-328} width={18} height={20} fill="#cfc7b6" stroke={C.ink} strokeWidth={1.5} />)}
        <path d="M-282 -336 L0 -430 L282 -336 Z" fill="#ddd6c6" strokeWidth={sw} {...ink} />
        <path d="M-220 -344 L0 -416 L220 -344 Z" fill="#c9c1b0" strokeWidth={sw * 0.6} {...ink} />
        <circle cx={0} cy={-370} r={18} fill="#e6bb4a" strokeWidth={sw * 0.7} {...ink} />
        {snow ? <path d="M-282 -338 L0 -432 L282 -338 L262 -338 L0 -416 L-262 -338 Z" fill="#fff" strokeWidth={sw * 0.6} {...ink} /> : null}
        {[0, 1, 2].map((i) => <rect key={`st${i}`} x={-270 - i * 16} y={-10 + i * 8} width={540 + i * 32} height={9} fill={i % 2 ? '#cfc8b8' : '#ddd6c6'} strokeWidth={sw * 0.6} {...ink} />)}
      </>);
    case 'hall':
      return wrap(<>
        {shadow(300)}
        <rect x={150} y={-400} width={50} height={110} fill="#a39c90" strokeWidth={sw} {...ink} />
        {[0, 1, 2].map((i) => { const k = (t * 0.22 + i / 3) % 1; return <circle key={`sm${i}`} cx={175 + Math.sin(k * 5 + i) * 20 + k * 36} cy={-410 - k * 170} r={14 + k * 28} fill="#f1f1f1" opacity={0.55 * (1 - k)} />; })}
        <rect x={-240} y={-230} width={480} height={230} fill="#dcc79d" strokeWidth={sw} {...ink} />
        <path d="M-240 -230 V0 M240 -230 V0 M-240 -116 H240 M-120 -230 V0 M120 -230 V0 M-240 -230 L-120 -116 M240 -230 L120 -116" fill="none" stroke="#6e4a2c" strokeWidth={10} strokeLinecap="round" />
        <path d="M130 -230 H240 V0 H130 Z" fill={SHADE} opacity={0.08} />
        <path d="M-276 -224 L0 -356 L276 -224 Z" fill={snow ? '#fff' : '#8c4b34'} strokeWidth={sw} {...ink} />
        {snow ? null : <path d="M-200 -250 H200 M-140 -280 H140 M-76 -310 H76 M-180 -224 v-26 M-90 -224 v-26 M0 -224 v-26 M90 -224 v-26 M180 -224 v-26 M-110 -250 v-30 M-30 -250 v-30 M50 -250 v-30 M120 -250 v-30 M-50 -280 v-30 M30 -280 v-30" fill="none" stroke={C.ink} strokeWidth={2.5} opacity={0.35} />}
        <path d="M-44 0 v-112 a44 44 0 0 1 88 0 v112 Z" fill="#5a3b26" strokeWidth={sw} {...ink} />
        <path d="M0 -156 V0 M-22 -150 V0 M22 -150 V0" stroke={C.ink} strokeWidth={2.5} opacity={0.4} />
        <path d="M-44 -86 H44 M-44 -34 H44" stroke="#2b2320" strokeWidth={7} />
        <circle cx={12} cy={-60} r={6} fill="none" stroke="#c9a23a" strokeWidth={3.5} />
        {[-204, 160].map((x) => <g key={`hw${x}`}>{lit ? <rect x={x - 10} y={-196} width={64} height={84} rx={12} fill="#f7d774" opacity={0.22} /> : null}<path d={`M${x} -116 v-48 a22 22 0 0 1 44 0 v48 Z`} fill={glass} strokeWidth={sw} {...ink} /><path d={`M${x + 22} -186 v70 M${x} -150 h44`} stroke="#6e4a2c" strokeWidth={sw * 0.8} /></g>)}
        <rect x={-64} y={-6} width={128} height={10} fill="#a39c90" strokeWidth={sw * 0.7} {...ink} />
      </>);
    case 'house': {
      const wall = '#e9dfc8';
      const roof = '#6d4a4f';
      return wrap(<>
        {shadow(330, 18)}
        {/* chimney and smoke */}
        {[0, 1, 2].map((i) => { const k = (t * 0.22 + i / 3) % 1; return <circle key={`sm${i}`} cx={92 + Math.sin(k * 5 + i) * 22 + k * 40} cy={-350 - k * 190} r={14 + k * 30} fill="#f1f1f1" opacity={0.6 * (1 - k)} />; })}
        <rect x={70} y={-334} width={44} height={120} fill="#a5644f" strokeWidth={sw} {...ink} />
        <path d="M70 -304 h44 M70 -276 h44 M70 -248 h44 M92 -334 v30 M82 -304 v28 M102 -276 v28" stroke={C.ink} strokeWidth={2} opacity={0.45} />
        <rect x={62} y={-346} width={60} height={16} rx={3} fill="#7d4a3b" strokeWidth={sw} {...ink} />
        {snow ? <path d="M60 -344 q32 -24 64 0 Z" fill="#fff" strokeWidth={sw * 0.6} {...ink} /> : null}
        {/* side wing */}
        <rect x={-300} y={-140} width={140} height={140} fill="#ddd2b8" strokeWidth={sw} {...ink} />
        {[...Array(5)].map((_, i) => <line key={`ws${i}`} x1={-300} y1={-116 + i * 24} x2={-160} y2={-116 + i * 24} stroke={C.ink} strokeWidth={2} opacity={0.2} />)}
        <path d="M-318 -136 L-286 -206 L-150 -206 L-158 -136 Z" fill={roof} strokeWidth={sw} {...ink} />
        <path d="M-306 -160 h146 M-296 -183 h142" stroke={C.ink} strokeWidth={2} opacity={0.35} />
        {snow ? <path d="M-290 -208 L-150 -208 L-152 -186 q-30 12 -62 0 q-30 12 -68 2 Z" fill="#fff" strokeWidth={sw * 0.6} {...ink} /> : null}
        {win(-258, -108, 56, 62, '#4d6b5a')}
        {/* main body with a front gable */}
        <path d="M-170 0 V-190 L0 -320 L170 -190 V0 Z" fill={wall} strokeWidth={sw} {...ink} />
        {[...Array(7)].map((_, i) => <line key={`sd${i}`} x1={-170} y1={-168 + i * 24} x2={170} y2={-168 + i * 24} stroke={C.ink} strokeWidth={2} opacity={0.2} />)}
        {[[-210, 144], [-234, 112], [-258, 81], [-282, 50]].map(([gy, hw]) => <line key={gy} x1={-hw} y1={gy} x2={hw} y2={gy} stroke={C.ink} strokeWidth={2} opacity={0.2} />)}
        <path d="M100 -190 H170 V0 H100 Z" fill={SHADE} opacity={0.08} />
        <path d="M-204 -172 L0 -338 L204 -172 L186 -154 L0 -304 L-186 -154 Z" fill={roof} strokeWidth={sw} {...ink} />
        {snow ? <path d="M-204 -176 L0 -342 L204 -176 L196 -168 L0 -326 L-196 -168 Z" fill="#fff" strokeWidth={sw * 0.6} {...ink} /> : null}
        {snow ? [-150, -96, 96, 150].map((x) => <path key={`ic${x}`} d={`M${x - 5} ${-160 - (170 - Math.abs(x)) * 0.02} l5 22 l5 -22 Z`} fill="#dff0fa" stroke={C.ink} strokeWidth={1.5} />) : null}
        <circle cx={0} cy={-236} r={24} fill={glass} strokeWidth={sw} {...ink} />
        <path d="M0 -260 v48 M-24 -236 h48" stroke="#fbf7ea" strokeWidth={sw * 0.8} />
        {win(-138, -132, 60, 76, '#4d6b5a')}
        {win(78, -132, 60, 76, '#4d6b5a')}
        {/* porch, door, steps */}
        <rect x={-66} y={-126} width={10} height={118} fill="#fbf7ea" strokeWidth={sw * 0.7} {...ink} />
        <rect x={56} y={-126} width={10} height={118} fill="#fbf7ea" strokeWidth={sw * 0.7} {...ink} />
        <rect x={-36} y={-112} width={72} height={104} fill="#fbf7ea" strokeWidth={sw * 0.7} {...ink} />
        <rect x={-28} y={-104} width={56} height={96} rx={3} fill="#8c3b30" strokeWidth={sw} {...ink} />
        <rect x={-18} y={-94} width={36} height={26} fill={glass} strokeWidth={sw * 0.6} {...ink} />
        <rect x={-18} y={-58} width={36} height={40} fill="none" stroke={C.ink} strokeWidth={2} opacity={0.4} />
        <circle cx={17} cy={-48} r={4} fill="#f0c35a" stroke={C.ink} strokeWidth={1.5} />
        {snow ? <><circle cx={0} cy={-74} r={15} fill="none" stroke="#3f7a4c" strokeWidth={8} /><circle cx={0} cy={-60} r={4} fill="#c8372b" /></> : null}
        <path d="M-84 -122 L0 -166 L84 -122 Z" fill={roof} strokeWidth={sw} {...ink} />
        {snow ? <path d="M-84 -124 L0 -168 L84 -124 L70 -124 L0 -152 L-70 -124 Z" fill="#fff" strokeWidth={sw * 0.6} {...ink} /> : null}
        <rect x={-76} y={-10} width={152} height={10} fill="#bdb6aa" strokeWidth={sw * 0.7} {...ink} />
        <rect x={-90} y={0} width={180} height={10} fill="#a9a296" strokeWidth={sw * 0.7} {...ink} />
        {/* shrubs under the windows */}
        {[-128, 128].map((x) => <g key={`sh${x}`}><path d={`M${x - 52} 0 a26 26 0 0 1 30 -30 a30 30 0 0 1 48 -4 a24 24 0 0 1 26 34 Z`} fill={snow ? '#f6fafc' : '#587f46'} strokeWidth={sw * 0.8} {...ink} />{snow ? <path d={`M${x - 40} -6 q40 -16 84 0`} fill="none" stroke="#b9cbdb" strokeWidth={3} /> : null}</g>)}
      </>);
    }
    case 'whitehouse': {
      const stone = '#f3f0e8';
      const pane = lit ? '#f7d774' : '#6f8aa3';
      const wwin = (x: number, wy: number, h: number, ped: boolean) => (
        <g key={`${x}_${wy}`}>
          <rect x={x - 20} y={wy} width={40} height={h} fill={pane} strokeWidth={sw} {...ink} />
          <path d={`M${x} ${wy} v${h} M${x - 20} ${wy + h / 2} h40`} stroke="#fbfaf5" strokeWidth={sw * 0.7} />
          {ped ? <path d={`M${x - 28} ${wy - 6} L${x} ${wy - 24} L${x + 28} ${wy - 6} Z`} fill="#fbfaf5" strokeWidth={sw * 0.7} {...ink} /> : <rect x={x - 26} y={wy - 12} width={52} height={8} fill="#fbfaf5" strokeWidth={sw * 0.7} {...ink} />}
          <rect x={x - 24} y={wy + h} width={48} height={7} fill="#fbfaf5" strokeWidth={sw * 0.6} {...ink} />
        </g>
      );
      return wrap(<>
        {shadow(480, 20)}
        {/* wings */}
        <rect x={-450} y={-214} width={900} height={214} fill={stone} strokeWidth={sw} {...ink} />
        <rect x={-460} y={-226} width={920} height={16} fill="#fbfaf5" strokeWidth={sw * 0.8} {...ink} />
        {[...Array(46)].map((_, i) => <line key={`bl${i}`} x1={-450 + i * 20} y1={-250} x2={-450 + i * 20} y2={-226} stroke={C.ink} strokeWidth={2} opacity={i > 14 && i < 31 ? 0 : 0.55} />)}
        <path d="M-454 -252 h160 M294 -252 h160" stroke={C.ink} strokeWidth={sw * 0.8} />
        <path d="M-450 -112 h280 M170 -112 h280" stroke={C.ink} strokeWidth={2} opacity={0.3} />
        <rect x={-450} y={-22} width={900} height={22} fill="#e2ddd0" strokeWidth={sw * 0.7} {...ink} />
        {[-400, -330, -260, 260, 330, 400].map((x) => <g key={`ww${x}`}>{wwin(x, -186, 52, true)}{wwin(x, -96, 60, false)}</g>)}
        <path d="M330 -214 H450 V0 H330 Z" fill={SHADE} opacity={0.06} />
        {/* portico */}
        <rect x={-176} y={-262} width={352} height={262} fill="#d5d9dc" strokeWidth={sw} {...ink} />
        {[-120, 0, 120].map((x) => <g key={`pw${x}`}>{x ? wwin(x, -220, 56, false) : null}{x ? wwin(x, -118, 70, false) : null}</g>)}
        <path d="M-30 -22 v-104 a30 30 0 0 1 60 0 v104 Z" fill="#5d4a3c" strokeWidth={sw} {...ink} />
        <path d="M0 -150 v128" stroke={C.ink} strokeWidth={2} opacity={0.5} />
        <path d="M0 -262 v40" stroke={C.ink} strokeWidth={2} /><path d="M-10 -222 h20 l-4 22 h-12 Z" fill={lit ? '#ffe9a0' : '#e8e2c8'} strokeWidth={sw * 0.6} {...ink} />
        {[-156, -94, -32, 32, 94, 156].map((x) => <g key={`col${x}`}><rect x={x - 11} y={-250} width={22} height={228} fill="#ffffff" strokeWidth={sw} {...ink} /><line x1={x + 5} y1={-244} x2={x + 5} y2={-28} stroke={C.ink} strokeWidth={2} opacity={0.18} /><rect x={x - 16} y={-262} width={32} height={12} fill="#fbfaf5" strokeWidth={sw * 0.7} {...ink} /><rect x={x - 16} y={-30} width={32} height={10} fill="#fbfaf5" strokeWidth={sw * 0.7} {...ink} /></g>)}
        <rect x={-190} y={-282} width={380} height={22} fill="#fbfaf5" strokeWidth={sw} {...ink} />
        <path d="M-196 -282 L0 -362 L196 -282 Z" fill="#f7f5ef" strokeWidth={sw} {...ink} />
        <path d="M-150 -288 L0 -348 L150 -288 Z" fill="#e7e3d8" strokeWidth={sw * 0.6} {...ink} />
        {snow ? <path d="M-196 -284 L0 -364 L196 -284 L180 -284 L0 -350 L-180 -284 Z" fill="#fff" strokeWidth={sw * 0.6} {...ink} /> : null}
        {[0, 1, 2].map((i) => <rect key={`st${i}`} x={-190 - i * 14} y={-20 + i * 7} width={380 + i * 28} height={8} fill={i % 2 ? '#d9d4c7' : '#ebe7dc'} strokeWidth={sw * 0.6} {...ink} />)}
        {/* flag */}
        <line x1={0} y1={-362} x2={0} y2={-470} stroke={C.ink} strokeWidth={sw} />
        <g transform="translate(2 -468)">{usFlag(74, 42, t, it.x, sw * 0.7)}</g>
        {/* fountain on the lawn */}
        <ellipse cx={0} cy={58} rx={130} ry={20} fill="#8cc3e0" strokeWidth={sw} {...ink} />
        <ellipse cx={0} cy={54} rx={104} ry={13} fill="#b5dcef" />
        {[-1, 0, 1].map((i) => <path key={`j${i}`} d={`M0 54 q${i * 26} ${-70 - Math.sin(t * 4 + i) * 6} ${i * 52} -6`} fill="none" stroke="#ffffff" strokeWidth={5} strokeLinecap="round" opacity={0.9} />)}
        {/* clipped hedges */}
        {[-400, -300, 300, 400].map((x) => <path key={`hd${x}`} d={`M${x - 40} 0 v-22 a40 30 0 0 1 80 0 v22 Z`} fill={snow ? '#f6fafc' : '#4f7a44'} strokeWidth={sw * 0.8} {...ink} />)}
      </>);
    }
    case 'skyline': {
      const B: [number, number, number, string, string][] = [[-520, 260, 96, '#3a4260', 'flat'], [-410, 380, 110, '#2f3650', 'step'], [-286, 300, 84, '#414a6a', 'flat'], [-190, 560, 120, '#1f2433', 'sears'], [-56, 340, 104, '#39415e', 'slant'], [60, 470, 96, '#2b3149', 'hancock'], [170, 290, 110, '#414a6a', 'flat'], [292, 400, 100, '#333a56', 'step'], [404, 250, 110, '#3d4563', 'flat']];
      return wrap(<>
        {[-590, -460, -350, -130, 10, 240, 360, 470, 540].map((x, i) => { const h = 200 + ((i * 97) % 190); return <rect key={`bk${i}`} x={x} y={-h} width={92} height={h} fill="#5d6890" opacity={0.5} />; })}
        {B.map(([x, h, w, col, top], i) => {
          const cols = Math.floor((w - 16) / 24);
          const rows = Math.floor((h - 24) / 30) - (top === 'slant' ? 1 : 0);
          const gx = (w - cols * 24 + 10) / 2;
          const y0 = -h + (top === 'slant' ? 54 : 18);
          return (
            <g key={i}>
              {top === 'sears' ? <><path d={`M${x + w * 0.36} ${-h - 66} v-96 M${x + w * 0.64} ${-h - 66} v-96`} stroke="#e9ecf2" strokeWidth={sw * 1.2} /><rect x={x + w * 0.2} y={-h - 70} width={w * 0.6} height={74} fill={col} strokeWidth={sw} {...ink} /></> : null}
              {top === 'step' ? <rect x={x + w * 0.25} y={-h - 40} width={w * 0.5} height={44} fill={col} strokeWidth={sw} {...ink} /> : null}
              {top === 'hancock' ? <path d={`M${x + w * 0.4} ${-h} v-86 M${x + w * 0.6} ${-h} v-86`} stroke="#e9ecf2" strokeWidth={sw} /> : null}
              {top === 'slant' ? <path d={`M${x} 0 V${-h + 40} L${x + w} ${-h} V0 Z`} fill={col} strokeWidth={sw} {...ink} /> : top === 'hancock' ? <path d={`M${x - 8} 0 L${x + 8} ${-h} H${x + w - 8} L${x + w + 8} 0 Z`} fill={col} strokeWidth={sw} {...ink} /> : <rect x={x} y={-h} width={w} height={h} fill={col} strokeWidth={sw} {...ink} />}
              {[...Array(Math.max(rows, 0))].map((_, r) => [...Array(cols)].map((__, c) => <rect key={`${r}_${c}`} x={x + gx + c * 24} y={y0 + r * 30} width={14} height={18} fill={(i * 7 + r * 13 + c * 5) % 4 ? '#f5d977' : '#20263a'} opacity={0.92} />))}
              {top === 'hancock' ? <path d={`M${x} ${-h * 0.66} L${x + w} ${-h * 0.34} M${x + w} ${-h * 0.66} L${x} ${-h * 0.34} M${x + 4} ${-h * 0.98} L${x + w - 2} ${-h * 0.68} M${x + w - 4} ${-h * 0.98} L${x + 2} ${-h * 0.68}`} stroke={C.ink} strokeWidth={sw} opacity={0.55} /> : null}
              {top === 'flat' || top === 'step' || top === 'sears' ? <rect x={x + w * 0.74} y={-h} width={w * 0.26} height={h} fill={SHADE} opacity={0.2} /> : null}
            </g>
          );
        })}
        <rect x={-600} y={-16} width={1200} height={16} fill="#263042" strokeWidth={sw * 0.6} {...ink} />
      </>);
    }
    case 'stage':
      return wrap(<>
        {shadow(400, 18)}
        {/* truss, lights and backdrop */}
        <rect x={-342} y={-480} width={20} height={480} fill="#2b2f3a" strokeWidth={sw} {...ink} />
        <rect x={322} y={-480} width={20} height={480} fill="#2b2f3a" strokeWidth={sw} {...ink} />
        <rect x={-342} y={-490} width={684} height={24} fill="#2b2f3a" strokeWidth={sw} {...ink} />
        <path d={`M-330 -468 ${[...Array(16)].map((_, i) => `L${-310 + i * 42} ${i % 2 ? -468 : -488}`).join(' ')}`} fill="none" stroke="#6c7384" strokeWidth={3} />
        <rect x={-300} y={-440} width={600} height={320} fill="#27408b" strokeWidth={sw} {...ink} />
        {[...Array(9)].map((_, i) => <path key={`sr${i}`} d="M0 -9 L2.6 -3 L9 -3 L4 1.4 L5.8 8 L0 4 L-5.8 8 L-4 1.4 L-9 -3 L-2.6 -3 Z" transform={`translate(${-240 + i * 60} -400)`} fill="#f4f1ea" />)}
        <rect x={-300} y={-206} width={600} height={12} fill="#f4f1ea" /><rect x={-300} y={-194} width={600} height={24} fill="#c8372b" />
        {[-240, -80, 80, 240].map((x) => <g key={`lt${x}`}><path d={`M${x - 12} -440 L${x - 96} -100 L${x + 96} -100 L${x + 12} -440 Z`} fill="#fff3b8" opacity={0.13} /><rect x={x - 15} y={-468} width={30} height={30} rx={5} fill="#15171d" strokeWidth={sw * 0.8} {...ink} /><ellipse cx={x} cy={-438} rx={11} ry={4} fill="#fff3b8" /></g>)}
        {/* flags */}
        {[-214, 196].map((x, i) => <g key={`fl${x}`}><line x1={x} y1={-100} x2={x} y2={-340} stroke={C.ink} strokeWidth={sw * 1.2} /><circle cx={x} cy={-344} r={6} fill="#f0c35a" stroke={C.ink} strokeWidth={2} /><g transform={`translate(${x + 2} -336)`}>{usFlag(96, 58, t, i * 2, sw * 0.7)}</g></g>)}
        {/* platform with bunting */}
        <rect x={-364} y={-102} width={728} height={24} fill="#566079" strokeWidth={sw} {...ink} />
        <rect x={-352} y={-78} width={704} height={78} fill="#2f3646" strokeWidth={sw} {...ink} />
        {[-290, -174, -58, 58, 174, 290].map((x) => <g key={`bn${x}`}><path d={`M${x - 56} -78 A56 56 0 0 0 ${x + 56} -78 Z`} fill="#f4f1ea" strokeWidth={sw * 0.8} {...ink} /><path d={`M${x - 38} -78 A38 38 0 0 0 ${x + 38} -78 Z`} fill="#c8372b" /><path d={`M${x - 20} -78 A20 20 0 0 0 ${x + 20} -78 Z`} fill="#2a4a8f" /></g>)}
        {[0, 1, 2].map((i) => <rect key={`sp${i}`} x={-440 + i * 26} y={-26 - i * 26} width={90 - i * 26} height={26} fill="#454d61" strokeWidth={sw * 0.8} {...ink} />)}
        {/* podium */}
        <path d="M-42 -102 L-34 -206 H34 L42 -102 Z" fill="#6b4a2c" strokeWidth={sw} {...ink} />
        <rect x={-46} y={-218} width={92} height={14} rx={3} fill="#7d5836" strokeWidth={sw} {...ink} />
        <circle cx={0} cy={-154} r={20} fill="#e6bb4a" strokeWidth={sw * 0.8} {...ink} /><circle cx={0} cy={-154} r={11} fill="#2a4a8f" />
        <path d="M0 -218 L16 -256" stroke={C.ink} strokeWidth={4} strokeLinecap="round" /><circle cx={18} cy={-260} r={7} fill="#2b2f3a" stroke={C.ink} strokeWidth={2} />
      </>);
    case 'well':
      return wrap(<>
        {shadow(90)}
        <path d="M-54 -74 v-92 M54 -74 v-92" stroke={C.ink} strokeWidth={14} strokeLinecap="round" /><path d="M-54 -74 v-92 M54 -74 v-92" stroke="#7a5133" strokeWidth={8} strokeLinecap="round" />
        <path d="M-54 -138 H54" stroke={C.ink} strokeWidth={10} /><path d="M-54 -138 H54" stroke="#8c6a4a" strokeWidth={5} />
        <path d="M54 -138 h22 v20" fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        <line x1={0} y1={-138} x2={0} y2={-96} stroke={C.ink} strokeWidth={3} />
        <path d="M-15 -98 h30 l-4 26 h-22 Z" fill="#8c6a4a" strokeWidth={sw * 0.8} {...ink} />
        <rect x={-62} y={-74} width={124} height={74} rx={6} fill="#b9b2a6" strokeWidth={sw} {...ink} />
        <path d="M-62 -50 H62 M-62 -24 H62 M-30 -74 v24 M10 -74 v24 M44 -74 v24 M-46 -50 v26 M-8 -50 v26 M28 -50 v26 M-28 -24 v24 M12 -24 v24 M46 -24 v24" stroke={C.ink} strokeWidth={2} opacity={0.3} />
        <rect x={-68} y={-84} width={136} height={14} rx={5} fill="#cfc9be" strokeWidth={sw * 0.8} {...ink} />
        <path d="M-80 -160 L0 -212 L80 -160 Z" fill={snow ? '#fff' : '#8c4b34'} strokeWidth={sw} {...ink} />
        {snow ? null : <path d="M-50 -172 H50 M-26 -190 H26" stroke={C.ink} strokeWidth={2.5} opacity={0.35} />}
      </>);
    case 'campfire': {
      return wrap(<><path d="M-50 0 L50 -14 M-50 -14 L50 0" stroke="#6e4a2c" strokeWidth={14} strokeLinecap="round" />{[-22, 0, 22].map((x, i) => <g key={i} transform={`translate(${x} -14) scale(${0.9 + (i % 2) * 0.3} ${1 + Math.sin(t * 13 + i * 2) * 0.16})`}><path d="M0 -70 C26 -36 34 -12 20 6 C10 18 -10 18 -20 6 C-34 -12 -16 -28 -10 -42 C-4 -32 2 -36 0 -70 Z" fill="#e8562a" strokeWidth={sw} {...ink} /><path d="M0 -34 C10 -18 14 -6 8 2 C4 8 -4 8 -8 2 C-12 -6 -4 -14 0 -34 Z" fill={C.yellow} /></g>)}{[0, 1, 2].map((i) => { const k = (t * 0.5 + i / 3) % 1; return <circle key={`s${i}`} cx={Math.sin(k * 6 + i) * 14} cy={-90 - k * 170} r={10 + k * 16} fill="#9a9a9a" opacity={0.5 * (1 - k)} />; })}</>);
    }
    case 'pine':
      return wrap(<>
        {shadow(110)}
        <rect x={-14} y={-60} width={28} height={60} fill="#6a4a36" strokeWidth={sw} {...ink} />
        {[3, 2, 1, 0].map((i) => { const top = -400 + i * 82; const hw = 58 + i * 32; return (
          <g key={i}>
            <path d={`M0 ${top} L${hw} ${top + 130} Q${hw * 0.5} ${top + 112} 0 ${top + 124} Q${-hw * 0.5} ${top + 112} ${-hw} ${top + 130} Z`} fill={i % 2 ? '#3c6a4c' : '#447556'} strokeWidth={sw} {...ink} />
            <path d={`M0 ${top} L${hw} ${top + 130} Q${hw * 0.5} ${top + 112} 0 ${top + 124} Z`} fill={SHADE} opacity={0.16} />
            {snow ? <path d={`M0 ${top - 2} L${hw * 0.55} ${top + 72} Q${hw * 0.3} ${top + 52} ${hw * 0.1} ${top + 68} Q${-hw * 0.2} ${top + 50} ${-hw * 0.55} ${top + 72} Z`} fill="#fff" strokeWidth={sw * 0.6} {...ink} /> : null}
          </g>); })}
      </>);
    case 'fence':
      return wrap(<>
        {[...Array(14)].map((_, i) => { const x = -260 + i * 40; return <g key={i}><path d={`M${x - 9} 0 V-78 L${x} -92 L${x + 9} -78 V0 Z`} fill="#f4efe2" strokeWidth={sw * 0.8} {...ink} />{snow ? <path d={`M${x - 10} -76 L${x} -94 L${x + 10} -76 Z`} fill="#fff" stroke={C.ink} strokeWidth={1.5} /> : null}</g>; })}
        <path d="M-272 -58 h544 M-272 -24 h544" stroke={C.ink} strokeWidth={sw * 2} />
        <path d="M-272 -58 h544 M-272 -24 h544" stroke="#e6dfcc" strokeWidth={sw} />
      </>);
    case 'lamp':
      return wrap(<>
        {shadow(40, 8)}
        <rect x={-7} y={-300} width={14} height={300} fill="#2f3440" strokeWidth={sw} {...ink} />
        <rect x={-17} y={-18} width={34} height={18} rx={3} fill="#2f3440" strokeWidth={sw} {...ink} />
        <path d="M-26 -300 h52 l-10 -58 h-32 Z" fill={lit ? '#ffe9a0' : '#dfe7ea'} strokeWidth={sw} {...ink} />
        <path d="M-32 -358 h64 l-12 -18 h-40 Z" fill="#2f3440" strokeWidth={sw} {...ink} />
        {snow ? <path d="M-22 -376 q22 -16 44 0 Z" fill="#fff" stroke={C.ink} strokeWidth={1.5} /> : null}
        {lit ? <circle cx={0} cy={-328} r={170} fill="url(#lampGlow)" /> : null}
      </>);
    case 'barn':
      return wrap(<>
        {shadow(270, 16)}
        <rect x={160} y={-300} width={90} height={300} fill="#cfd3d6" strokeWidth={sw} {...ink} />
        <path d="M160 -300 a45 42 0 0 1 90 0 Z" fill={snow ? '#fff' : '#aeb4b9'} strokeWidth={sw} {...ink} />
        {[...Array(6)].map((_, i) => <line key={`sl${i}`} x1={160} y1={-250 + i * 46} x2={250} y2={-250 + i * 46} stroke={C.ink} strokeWidth={2} opacity={0.3} />)}
        <path d="M-170 0 V-160 L-130 -232 L0 -292 L130 -232 L170 -160 V0 Z" fill="#b3402f" strokeWidth={sw} {...ink} />
        {[...Array(9)].map((_, i) => <line key={`pl${i}`} x1={-136 + i * 34} y1={-150} x2={-136 + i * 34} y2={0} stroke={C.ink} strokeWidth={2} opacity={0.22} />)}
        <path d="M-184 -152 L-138 -238 L0 -302 L138 -238 L184 -152" fill="none" stroke={C.ink} strokeWidth={24} strokeLinejoin="round" strokeLinecap="round" />
        <path d="M-184 -152 L-138 -238 L0 -302 L138 -238 L184 -152" fill="none" stroke={snow ? '#fff' : '#5d4a48'} strokeWidth={15} strokeLinejoin="round" strokeLinecap="round" />
        <rect x={-58} y={-112} width={116} height={112} fill="#8f2f25" strokeWidth={sw} {...ink} />
        <path d="M-58 -112 L58 0 M58 -112 L-58 0 M0 -112 V0" stroke="#f4efe2" strokeWidth={5} />
        <rect x={-58} y={-112} width={116} height={112} fill="none" stroke="#f4efe2" strokeWidth={5} />
        <rect x={-24} y={-222} width={48} height={46} fill={glass} strokeWidth={sw} {...ink} />
        <path d="M0 -222 v46 M-24 -199 h48" stroke="#f4efe2" strokeWidth={sw * 0.8} />
      </>);
  }
};

const Foreground: React.FC<{fg: FgItem; snow: boolean}> = ({fg, snow}) => {
  const flip = fg.side === 'right';
  const body = (() => {
    switch (fg.kind) {
      case 'bush':
        return <>
          <circle cx={-40} cy={900} r={112} fill="#2e4029" stroke={C.ink} strokeWidth={6} />
          <circle cx={210} cy={1060} r={132} fill="#3b5233" stroke={C.ink} strokeWidth={6} />
          <circle cx={40} cy={1010} r={172} fill="#33472d" stroke={C.ink} strokeWidth={6} />
          {[[-70, 850], [10, 900], [90, 960], [-20, 980], [170, 1000], [250, 1030], [-90, 940]].map(([x, y], i) => <path key={i} d={`M${x} ${y} q16 -22 34 0 q-16 12 -34 0 Z`} fill="#4f7042" opacity={0.9} />)}
          {snow ? <><ellipse cx={-44} cy={806} rx={84} ry={24} fill="#fff" stroke={C.ink} strokeWidth={4} /><ellipse cx={44} cy={856} rx={124} ry={30} fill="#fff" stroke={C.ink} strokeWidth={4} /><ellipse cx={226} cy={946} rx={98} ry={24} fill="#fff" stroke={C.ink} strokeWidth={4} /></> : null}
        </>;
      case 'pot':
        return <><path d="M20 1080 C-30 960 0 880 60 850 L170 850 C230 880 260 960 210 1080 Z" fill="#6b3f2a" stroke={C.ink} strokeWidth={6} /><path d="M40 930 q75 24 150 0 M30 990 q85 26 170 0" fill="none" stroke="#e0b070" strokeWidth={6} opacity={0.7} /><rect x={48} y={822} width={134} height={34} rx={10} fill="#7c4a31" stroke={C.ink} strokeWidth={6} /></>;
      case 'pillar':
        return <><rect x={-20} y={-10} width={170} height={1100} fill="#6f675c" stroke={C.ink} strokeWidth={6} /><path d="M20 0 V980 M64 0 V980 M108 0 V980" stroke={C.ink} strokeWidth={3} opacity={0.3} /><rect x={-40} y={980} width={210} height={110} fill="#5d564c" stroke={C.ink} strokeWidth={6} /></>;
      case 'crate':
        return <><rect x={-20} y={860} width={250} height={230} fill="#5f4128" stroke={C.ink} strokeWidth={6} /><path d="M-20 930 h250 M-20 1004 h250" stroke={C.ink} strokeWidth={3} opacity={0.45} /><path d="M-20 860 L230 1090 M230 860 L-20 1090" stroke={C.ink} strokeWidth={14} opacity={0.5} /><rect x={-20} y={860} width={250} height={230} fill="none" stroke="#7a5536" strokeWidth={18} opacity={0.6} />{snow ? <path d="M-26 866 q60 -34 130 -14 q70 -24 132 14 Z" fill="#fff" stroke={C.ink} strokeWidth={4} /> : null}</>;
      case 'drape':
        return <><path d="M-10 -10 L220 -10 C200 240 120 420 150 640 C100 700 40 720 -10 700 Z" fill="#5a2330" stroke={C.ink} strokeWidth={6} /><path d="M60 0 C56 240 40 420 50 690 M130 0 C120 220 80 400 104 676" fill="none" stroke={C.ink} strokeWidth={4} opacity={0.35} /></>;
      case 'fence':
        return <>
          {[0, 1, 2, 3, 4].map((i) => <g key={i}><path d={`M${-30 + i * 74} 1090 V${840 + i * 10} L${-2 + i * 74} ${800 + i * 10} L${26 + i * 74} ${840 + i * 10} V1090 Z`} fill="#4a3a30" stroke={C.ink} strokeWidth={6} />{snow ? <path d={`M${-32 + i * 74} ${842 + i * 10} L${-2 + i * 74} ${796 + i * 10} L${28 + i * 74} ${842 + i * 10} Z`} fill="#fff" stroke={C.ink} strokeWidth={4} /> : null}</g>)}
          <path d="M-40 920 L340 968" stroke={C.ink} strokeWidth={30} /><path d="M-40 920 L340 968" stroke="#5a463a" strokeWidth={20} />
          {snow ? <path d="M-40 908 L340 956" stroke="#fff" strokeWidth={8} strokeLinecap="round" /> : null}
        </>;
      case 'pine':
        return <>
          <path d="M-40 420 L250 700 Q150 690 96 724 L310 900 Q170 880 90 924 L330 1100 H-40 Z" fill="#24402f" stroke={C.ink} strokeWidth={6} />
          <path d="M-40 520 L120 700 M-40 720 L150 900 M-40 900 L170 1080" stroke={C.ink} strokeWidth={4} opacity={0.3} />
          {snow ? <><path d="M-40 420 L250 700 Q170 676 110 690 L-40 560 Z" fill="#fff" stroke={C.ink} strokeWidth={4} /><path d="M96 724 L310 900 Q230 880 170 886 L60 790 Z" fill="#fff" stroke={C.ink} strokeWidth={4} /></> : null}
        </>;
    }
  })();
  return <g transform={flip ? `translate(${W} 0) scale(-1 1)` : undefined}>{body}</g>;
};

export const SetBack: React.FC<{set: SetSpec; t: number}> = ({set, t}) => {
  if (set.kind === 'sea') {
    const sky = set.sky ?? 'day';
    const storm = !!set.storm;
    const night = sky === 'night' && !storm;
    const [top, bottom] = storm ? ['#39424f', '#8b97a6'] : SKY[sky];
    const sea = storm ? ['#46677f', '#3a5a74', '#2f4d68', '#274159', '#203850'] : sky === 'night' ? ['#27457a', '#1f3a63', '#19304f', '#142843', '#10213a'] : sky === 'dusk' ? ['#6f7fb0', '#56689e', '#44578c', '#374879', '#2c3b66'] : ['#58a6d6', '#3f8fc4', '#3580b4', '#2c70a2', '#245f8e'];
    const amp = storm ? 26 : 10;
    const lightX = sky === 'dusk' ? 1380 : sky === 'night' ? 1560 : 1640; // where the sun or moon stands
    const glint = night ? '#dfe6ff' : sky === 'dusk' ? '#ffd9a0' : '#fff6cf';
    const cloudCol = sky === 'dusk' ? '#f7c9a8' : '#ffffff';
    const wave = (y: number, i: number) => {
      const off = ((t * (30 + i * 14) * (i % 2 ? -1 : 1)) % 160) - 160;
      let d = `M${off} ${y}`;
      for (let x = off; x < W + 160; x += 160) d += ` q40 ${-amp} 80 0 q40 ${amp} 80 0`;
      return (
        <g key={`w${i}`}>
          <path d={`${d} L${W + 200} ${H} L${off} ${H} Z`} fill={sea[i]} stroke={C.ink} strokeWidth={3} strokeOpacity={0.35} />
          {/* foam on the crests, and a darker line in the troughs */}
          <path d={d} fill="none" stroke="#ffffff" strokeWidth={storm ? 7 : 4} strokeLinecap="round" strokeDasharray={storm ? '70 90' : '46 114'} strokeDashoffset={-6} opacity={storm ? 0.75 : night ? 0.3 : 0.6} transform="translate(0 5)" />
          <path d={d} fill="none" stroke="#0e2238" strokeWidth={5} strokeLinecap="round" strokeDasharray="50 110" strokeDashoffset={-86} opacity={0.16} transform="translate(0 20)" />
        </g>
      );
    };
    type Ship = NonNullable<Extract<SetSpec, {kind: 'sea'}>['ships']>[number];
    const ship = (sh: Ship, i: number) => {
      const sc = (sh.scale ?? 1) * (sh.far ? 0.5 : 1);
      const y = sh.far ? 640 : 760;
      const rock = Math.sin(t * (storm ? 2.6 : 1.3) + i * 1.7) * (storm ? 7 : 3);
      const bob = Math.sin(t * (storm ? 2.2 : 1.1) + i) * (storm ? 14 : 6);
      const flutter = 44 + Math.sin(t * 6 + i) * 6;
      const sail = sh.sail ?? '#f1ead8';
      const flag = (x: number, fy: number) => <path d={`M${x} ${fy} l${flutter} 12 l-${flutter} 14 Z`} fill={sh.flag ?? '#b3402f'} strokeWidth={4} {...ink} />;
      const foam = (w: number, fy: number) => <path d={`M${-w} ${fy} q${w * 0.17} -16 ${w * 0.34} 0 q${w * 0.16} -14 ${w * 0.33} 0 q${w * 0.16} -16 ${w * 0.33} 0 q${w * 0.17} -14 ${w * 0.34} 0 q${w * 0.16} -16 ${w * 0.33} 0 q${w * 0.17} -12 ${w * 0.33} 0`} fill="none" stroke="#ffffff" strokeWidth={7} strokeLinecap="round" opacity={0.8} />;
      const body = sh.kind === 'galley' ? (
        <>
          {/* oars pulling together */}
          {[-120, -80, -40, 0, 40, 80, 120].map((x) => <line key={x} x1={x} y1={6} x2={x - 30 + Math.sin(t * 3 + i) * 16} y2={78} stroke="#5f3d22" strokeWidth={6} strokeLinecap="round" />)}
          <line x1={0} y1={-14} x2={0} y2={-236} stroke={C.ink} strokeWidth={8} />
          <path d="M-92 -218 Q0 -234 92 -218 L100 -84 Q0 -60 -100 -84 Z" fill={sail} strokeWidth={5} {...ink} />
          <path d="M-30 -226 L-33 -70 L33 -70 L30 -226 Z" fill={sh.flag ?? '#b3402f'} opacity={0.85} />
          <path d="M-100 -84 Q0 -60 100 -84 L98 -104 Q0 -82 -98 -104 Z" fill={SHADE} opacity={0.14} />
          <path d="M-92 -218 L-150 -90 M92 -218 L190 -26" stroke={C.ink} strokeWidth={2.5} opacity={0.5} />
          <path d="M-190 -10 C-204 -62 -184 -100 -148 -106 C-166 -74 -150 -32 -118 -14 L150 -14 L222 -34 L160 44 L-150 44 Q-182 32 -190 -10 Z" fill="#9a6a3a" strokeWidth={5} {...ink} />
          <path d="M-176 8 L176 8 M-166 28 L166 28" stroke={C.ink} strokeWidth={3} opacity={0.35} />
          <path d="M-118 -14 L150 -14" stroke="#5f3d22" strokeWidth={9} strokeLinecap="round" />
          <circle cx={170} cy={-8} r={11} fill="#f4f1ea" strokeWidth={3.5} {...ink} /><circle cx={173} cy={-8} r={4.5} fill={C.ink} />
          {foam(170, 46)}
        </>
      ) : sh.kind === 'steam' ? (
        <>
          {/* smoke trailing from the funnels */}
          {[0, 1, 2, 3, 4, 5].map((j) => { const p = (t * 0.35 + j / 6 + i * 0.13) % 1; return <circle key={j} cx={-30 - p * 230} cy={-176 - p * 110 + Math.sin(p * 9 + j) * 8} r={16 + p * 36} fill={storm ? '#3b424d' : '#6f7682'} opacity={0.6 * (1 - p)} />; })}
          <path d="M-150 -20 L-150 -196 M150 -20 L150 -170" stroke={C.ink} strokeWidth={5} />
          <path d="M-150 -190 L-52 -150 M150 -166 L62 -150" stroke={C.ink} strokeWidth={2.5} opacity={0.5} />
          {[-52, 26].map((x) => <g key={x}><rect x={x} y={-158} width={40} height={92} fill={sail === '#f1ead8' ? '#d9a13a' : sail} strokeWidth={5} {...ink} /><rect x={x} y={-158} width={40} height={22} fill="#23262e" strokeWidth={5} {...ink} /></g>)}
          <rect x={-128} y={-72} width={236} height={54} rx={4} fill="#f4f1ea" strokeWidth={5} {...ink} />
          {[-104, -68, -32, 4, 40, 76].map((x) => <rect key={x} x={x} y={-58} width={18} height={18} rx={3} fill={sky === 'day' && !storm ? '#7fb2d6' : '#ffd97a'} strokeWidth={3} {...ink} />)}
          <path d="M-214 -22 L196 -22 L240 -48 L200 58 L-198 58 Z" fill="#2f3440" strokeWidth={5} {...ink} />
          <path d="M-204 30 L210 30 L200 58 L-198 58 Z" fill="#a8382c" strokeWidth={4} {...ink} />
          {[-160, -110, -60, -10, 40, 90, 140].map((x) => <circle key={x} cx={x} cy={4} r={6} fill="#ffd97a" strokeWidth={2.5} {...ink} />)}
          {flag(-150, -196)}
          {foam(210, 58)}
        </>
      ) : (
        <>
          <path d="M30 -286 L-158 -44 M30 -286 L226 -70 M-84 -222 L-160 -44" stroke={C.ink} strokeWidth={2.5} opacity={0.5} />
          <line x1={130} y1={-14} x2={230} y2={-70} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
          <line x1={-84} y1={-12} x2={-84} y2={-226} stroke={C.ink} strokeWidth={7} />
          <line x1={30} y1={-12} x2={30} y2={-300} stroke={C.ink} strokeWidth={8} />
          <path d="M40 -276 L222 -70 L124 -44 Z" fill={sail} strokeWidth={5} {...ink} />
          <path d="M-138 -204 Q-84 -216 -34 -204 L-28 -80 Q-84 -62 -144 -80 Z" fill={sail} strokeWidth={5} {...ink} />
          <path d="M-46 -264 Q30 -282 108 -264 L118 -72 Q30 -46 -56 -72 Z" fill={sail} strokeWidth={5} {...ink} />
          <path d="M-20 -270 L-24 -62 M30 -276 L30 -52 M80 -270 L86 -62 M-106 -208 L-108 -70 M-62 -208 L-60 -70" stroke={C.ink} strokeWidth={2.5} opacity={0.22} />
          <path d="M-56 -72 Q30 -46 118 -72 L116 -98 Q30 -72 -54 -98 Z M-144 -80 Q-84 -62 -28 -80 L-29 -100 Q-84 -84 -143 -100 Z" fill={SHADE} opacity={0.14} />
          <rect x={14} y={-300} width={32} height={13} rx={3} fill="#8a5a33" strokeWidth={4} {...ink} />
          {flag(30, -326)}
          <line x1={30} y1={-300} x2={30} y2={-326} stroke={C.ink} strokeWidth={5} />
          <path d="M-166 -48 L-100 -48 L-100 -12 L130 -12 L192 -42 L126 62 L-124 62 Q-156 20 -166 -48 Z" fill="#8a5a33" strokeWidth={5} {...ink} />
          <path d="M-146 10 L152 10 M-136 36 L138 36" stroke={C.ink} strokeWidth={3} opacity={0.35} />
          <path d="M-100 -12 L130 -12 M-166 -48 L-100 -48" stroke="#5f3d22" strokeWidth={9} strokeLinecap="round" />
          <rect x={-150} y={-34} width={13} height={14} rx={2} fill="#ffd97a" strokeWidth={3} {...ink} /><rect x={-126} y={-34} width={13} height={14} rx={2} fill="#ffd97a" strokeWidth={3} {...ink} />
          {[-60, -10, 40, 90].map((x) => <rect key={x} x={x} y={-2} width={14} height={12} rx={2} fill="#3a2616" />)}
          {foam(150, 60)}
        </>
      );
      return (
        <g key={`s${i}${sh.far ? 'f' : 'n'}`} transform={`translate(${sh.x} ${y + bob}) rotate(${rock}) scale(${sc})`} opacity={sh.far ? 0.88 : 1}>
          <ellipse cx={0} cy={70} rx={210} ry={22} fill="#0e2238" opacity={0.25} />
          {body}
        </g>
      );
    };
    const ships = set.ships ?? [];
    // the light of the sun or moon lying on the water, as a column of short bright strokes
    const path = (y0: number, y1: number, n: number, w0: number, w1: number) => [...Array(n)].map((_, i) => { const k = i / (n - 1); const w = w0 + (w1 - w0) * k + Math.sin(t * 2.4 + i * 1.9) * 12; return <rect key={`lp${y0}${i}`} x={lightX - w / 2 + Math.sin(t * 1.3 + i) * 8} y={y0 + (y1 - y0) * k} width={w} height={5 + k * 3} rx={4} fill={glint} opacity={0.55 - k * 0.2} />; });
    return (
      <g>
        <defs>
          <linearGradient id="seaSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={top} />
            <stop offset="1" stopColor={bottom} />
          </linearGradient>
          <linearGradient id="seaHaze" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity={0} />
            <stop offset="0.75" stopColor="#fff" stopOpacity={night ? 0.1 : storm ? 0.2 : 0.4} />
            <stop offset="1" stopColor="#fff" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="seaDeep" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity={0.12} />
            <stop offset="0.4" stopColor="#fff" stopOpacity={0} />
            <stop offset="1" stopColor="#0a1626" stopOpacity={0.3} />
          </linearGradient>
        </defs>
        <rect width={W} height={640} fill="url(#seaSky)" />
        {storm ? null : night ? (
          <>
            {[...Array(70)].map((_, i) => <circle key={i} cx={(i * 397) % W} cy={(i * 211) % 540} r={1.2 + (i % 3)} fill="#fff" opacity={0.45 + 0.5 * Math.sin(t * 2 + i)} />)}
            <circle cx={1560} cy={170} r={150} fill="#f4f1d6" opacity={0.08} /><circle cx={1560} cy={170} r={100} fill="#f4f1d6" opacity={0.1} />
            <circle cx={1560} cy={170} r={64} fill="#f4f1d6" /><circle cx={1586} cy={152} r={56} fill={top} />
          </>
        ) : sky === 'dusk' ? (
          <>
            <circle cx={1380} cy={590} r={360} fill="#ffd9a0" opacity={0.14} /><circle cx={1380} cy={590} r={230} fill="#ffd9a0" opacity={0.22} />
            <circle cx={1380} cy={590} r={110} fill="#ffd27a" />
            {[[200, 430, 520], [900, 380, 420], [1500, 470, 560], [600, 520, 380], [1250, 330, 300]].map(([x, cy, w], i) => { const dx = ((x + t * (4 + i)) % (W + 700)) - 350; return <rect key={`ds${i}`} x={dx} y={cy} width={w} height={14 + (i % 2) * 8} rx={11} fill={i % 2 ? '#f6b08a' : '#c9739a'} opacity={0.5} />; })}
          </>
        ) : (
          <>
            <circle cx={1640} cy={150} r={190} fill="#fffbe6" opacity={0.16} /><circle cx={1640} cy={150} r={122} fill="#fffbe6" opacity={0.3} />
            <circle cx={1640} cy={150} r={70} fill="#ffe48f" stroke="#f0c35a" strokeWidth={4} />
          </>
        )}
        {storm ? (
          <>
            {/* a low roof of storm cloud, darker underneath */}
            <rect width={W} height={150} fill="#424b58" />
            {[...Array(15)].map((_, i) => <circle key={`sl${i}`} cx={i * 140 - 20 + Math.sin(t * 0.3 + i * 2) * 20} cy={170 + (i % 3) * 30} r={112 + (i % 2) * 22} fill="#424b58" />)}
            {[...Array(17)].map((_, i) => <circle key={`sd${i}`} cx={i * 124 - 30 + Math.sin(t * 0.25 + i) * 18} cy={70 + (i % 2) * 36} r={104 + (i % 3) * 14} fill="#535d6c" />)}
          </>
        ) : !night ? [[260, 170, 1], [900, 110, 0.8], [1350, 250, 0.9], [1750, 330, 0.6], [560, 300, 0.55]].map(([x, cy, s], i) => { const dx = ((x + t * (6 + i * 2)) % (W + 400)) - 200; return (
          <g key={`c${i}`} transform={`translate(${dx} ${cy}) scale(${s})`} opacity={sky === 'dusk' ? 0.75 : 0.96}>
            <circle cx={0} cy={0} r={46} fill={cloudCol} /><circle cx={56} cy={8} r={38} fill={cloudCol} /><circle cx={-54} cy={12} r={34} fill={cloudCol} /><circle cx={104} cy={22} r={24} fill={cloudCol} />
            <rect x={-84} y={10} width={212} height={38} rx={19} fill={cloudCol} />
            <rect x={-70} y={36} width={186} height={12} rx={6} fill={sky === 'dusk' ? '#b0607a' : '#8fb0cf'} opacity={0.35} />
          </g>); }) : null}
        {sky === 'day' && !storm ? [0, 1, 2, 3].map((i) => { const bx = ((t * 46 + i * 90) % (W + 300)) - 100; return <path key={`gu${i}`} d={`M${bx} ${230 + i * 34} q13 -${10 + Math.sin(t * 8 + i) * 7} 26 0 q13 -${10 + Math.sin(t * 8 + i) * 7} 26 0`} fill="none" stroke={C.ink} strokeWidth={3.5} opacity={0.65} />; }) : null}
        {/* a far coast on the horizon */}
        {set.coast ? <path d="M0 622 C160 560 300 590 470 566 C640 540 760 600 900 610 L900 640 L0 640 Z M1180 640 L1180 612 C1320 590 1420 560 1600 574 C1760 586 1840 560 1920 570 L1920 640 Z" fill={storm ? '#5d6b78' : night ? '#22305a' : sky === 'dusk' ? '#6a5a86' : '#8fb0a8'} opacity={0.9} /> : null}
        <rect x={0} y={470} width={W} height={190} fill="url(#seaHaze)" />
        {wave(610, 0)}
        {!storm ? path(618, 690, 9, 40, 190) : null}
        {ships.filter((x) => x.far).map(ship)}
        {wave(700, 1)}
        {!storm ? path(716, 800, 7, 150, 300) : null}
        {ships.filter((x) => !x.far).map(ship)}
        {wave(820, 2)}
        {wave(930, 3)}
        {wave(1020, 4)}
        {/* small glints scattered over the water */}
        {!storm ? [...Array(26)].map((_, i) => { const x = (i * 311 + 90 + t * (i % 2 ? 9 : -7)) % W; const gy = 650 + ((i * 137) % 400); const k = 0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.7); return <rect key={`gl${i}`} x={x} y={gy} width={22 + (i % 3) * 14} height={4} rx={2} fill="#ffffff" opacity={(night ? 0.22 : 0.5) * k} />; }) : [...Array(16)].map((_, i) => { const x = (i * 263 + 60) % W; const p = (t * 1.1 + i * 0.37) % 1; return <circle key={`sp${i}`} cx={x + p * 30} cy={700 + ((i * 97) % 300) - Math.sin(p * Math.PI) * 60} r={5 + (i % 3) * 2} fill="#eaf2f7" opacity={0.7 * (1 - p)} />; })}
        <rect x={0} y={600} width={W} height={H - 600} fill="url(#seaDeep)" />
        {set.shore ? (
          <>
            <path d={`M0 ${H} L0 ${886 + Math.sin(t * 1.4) * 6} C400 846 900 916 1300 886 C1600 866 1800 886 ${W} 866 L${W} ${H} Z`} fill="#ffffff" opacity={0.85} />
            <path d={`M0 ${H} L0 900 C400 860 900 930 1300 900 C1600 880 1800 900 ${W} 880 L${W} ${H} Z`} fill="#c9a970" strokeWidth={4} {...ink} />
            <path d={`M0 ${H} L0 930 C400 892 900 962 1300 932 C1600 912 1800 932 ${W} 912 L${W} ${H} Z`} fill="#e4c58c" />
            {[...Array(12)].map((_, i) => { const x = (i * 331 + 120) % W; const ry = 968 + ((i * 71) % 96); return <path key={`sr${i}`} d={`M${x - 40} ${ry} q20 -8 40 0 q20 8 40 0`} fill="none" stroke="#d3ae76" strokeWidth={3} strokeLinecap="round" />; })}
            {[...Array(7)].map((_, i) => <ellipse key={`pb${i}`} cx={(i * 523 + 240) % W} cy={980 + ((i * 53) % 80)} rx={12 + (i % 3) * 5} ry={7 + (i % 2) * 3} fill={i % 2 ? '#a8a195' : '#f1e6d2'} strokeWidth={3} {...ink} />)}
          </>
        ) : null}
        {storm ? <>{[...Array(90)].map((_, i) => { const x = ((i * 173 + t * 900) % (W + 200)) - 100; const y = (i * 97 + t * 1500) % H; return <line key={i} x1={x} y1={y} x2={x - 14} y2={y + 44} stroke="#dfe8f0" strokeWidth={3} opacity={0.5} />; })}<rect width={W} height={H} fill="#141c2c" opacity={0.25} /></> : null}
        {sky !== 'day' && !storm ? <rect width={W} height={H} fill={night ? '#0b1030' : '#5a2f4a'} opacity={night ? 0.3 : 0.12} /> : null}
      </g>
    );
  }
  if (set.kind === 'interior') {
    const wall = set.wall ?? '#e3cfa6';
    const accent = set.accent ?? 'window';
    const dark = set.night ? 0.3 : 0;
    const modern = accent === 'oval' || accent === 'gym';
    const pal = accent === 'gym' ? {l: '#d8d2c0', r: '#cfc9b6', ceil: '#b9b4a6', floor: '#d2a064'} : accent === 'oval' ? {l: '#e4d9bd', r: '#dccfb1', ceil: '#f4eedd', floor: '#8a5e3c'} : {l: '#cfb98f', r: '#c7b086', ceil: '#bda67d', floor: '#a9774c'};
    const armchair = (x: number) => (
      <g key={`ac${x}`}>
        <ellipse cx={x} cy={836} rx={156} ry={12} fill={SHADE} opacity={0.2} />
        <rect x={x - 106} y={806} width={16} height={28} fill="#5a3b26" strokeWidth={4} {...ink} />
        <rect x={x + 90} y={806} width={16} height={28} fill="#5a3b26" strokeWidth={4} {...ink} />
        <path d={`M${x - 104} 770 V640 Q${x - 104} 588 ${x - 56} 584 H${x + 56} Q${x + 104} 588 ${x + 104} 640 V770 Z`} fill="#d9a931" strokeWidth={5} {...ink} />
        <path d={`M${x - 80} 770 V650 Q${x - 80} 612 ${x - 44} 608 H${x + 44} Q${x + 80} 612 ${x + 80} 650 V770 Z`} fill="#e3b741" />
        {[[-40, 650], [0, 650], [40, 650], [-20, 696], [20, 696]].map(([dx, dy], i) => <circle key={i} cx={x + dx} cy={dy} r={5} fill="#a87c1c" />)}
        <rect x={x - 98} y={728} width={196} height={52} rx={20} fill="#ecc85a" strokeWidth={5} {...ink} />
        <rect x={x - 140} y={690} width={46} height={122} rx={21} fill="#cf9d28" strokeWidth={5} {...ink} />
        <rect x={x + 94} y={690} width={46} height={122} rx={21} fill="#cf9d28" strokeWidth={5} {...ink} />
        <rect x={x - 112} y={774} width={224} height={38} rx={10} fill="#c9982a" strokeWidth={5} {...ink} />
        <path d={`M${x - 100} 800 h200`} stroke={C.ink} strokeWidth={2} opacity={0.35} />
      </g>
    );
    return (
      <g>
        <defs>
          <linearGradient id="ovalView" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#a9d6f2" />
            <stop offset="1" stopColor="#e6f3f8" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill={wall} />
        {/* one-point box: back wall, side walls, ceiling, floor */}
        <path d={`M0 0 L340 150 L340 760 L0 ${H} Z`} fill={pal.l} strokeWidth={4} {...ink} />
        <path d={`M${W} 0 L${W - 340} 150 L${W - 340} 760 L${W} ${H} Z`} fill={pal.r} strokeWidth={4} {...ink} />
        <path d={`M0 0 L${W} 0 L${W - 340} 150 L340 150 Z`} fill={pal.ceil} strokeWidth={4} {...ink} />
        <rect x={340} y={150} width={W - 680} height={610} fill={wall} strokeWidth={4} {...ink} />
        <path d={`M0 ${H} L340 760 L${W - 340} 760 L${W} ${H} Z`} fill={pal.floor} strokeWidth={4} {...ink} />
        {/* floor boards run toward the back wall */}
        {[...Array(13)].map((_, i) => <line key={`fb${i}`} x1={340 + ((i + 1) * (W - 680)) / 14} y1={760} x2={((i + 1) * W) / 14} y2={H} stroke={C.ink} strokeWidth={2} opacity={0.22} />)}
        <path d={`M218 840 H${W - 218} M96 930 H${W - 96}`} stroke={C.ink} strokeWidth={2} opacity={0.12} />
        {modern ? <><rect x={332} y={150} width={W - 664} height={26} fill="#fbf7ea" strokeWidth={4} {...ink} /><rect x={340} y={744} width={W - 680} height={16} fill="#fbf7ea" strokeWidth={3} {...ink} /></> : <><rect x={330} y={150} width={W - 660} height={34} fill="#7a5133" strokeWidth={4} {...ink} />{[...Array(9)].map((_, i) => <circle key={i} cx={420 + i * 135} cy={167} r={11} fill="#31a8a4" strokeWidth={3} {...ink} />)}<rect x={340} y={740} width={W - 680} height={20} fill="#8c6a4a" strokeWidth={3} {...ink} /></>}
        {accent === 'window' ? [720, 1200].map((x) => <g key={x}><path d={`M${x - 90} 600 v-250 a90 90 0 0 1 180 0 v250 Z`} fill={set.night ? '#1c2548' : '#9fd0ee'} strokeWidth={5} {...ink} /><path d={`M${x} 262 v338 M${x - 90} 450 h180`} stroke={C.ink} strokeWidth={4} /><rect x={x - 104} y={598} width={208} height={16} fill="#8c6a4a" strokeWidth={4} {...ink} /></g>) : null}
        {accent === 'banner' ? [640, 960, 1280].map((x) => <g key={x}><path d={`M${x - 60} 200 h120 v300 l-60 -50 l-60 50 Z`} fill="#8f2f3a" strokeWidth={5} {...ink} /><circle cx={x} cy={310} r={28} fill="#f0b429" strokeWidth={4} {...ink} /></g>) : null}
        {accent === 'oval' ? (
          <g>
            {/* panelled lower wall */}
            <rect x={340} y={612} width={W - 680} height={132} fill="#f6f0df" strokeWidth={4} {...ink} />
            {[...Array(8)].map((_, i) => <rect key={`pn${i}`} x={362 + i * 151} y={630} width={129} height={96} fill="none" stroke={C.ink} strokeWidth={2} opacity={0.28} />)}
            {/* portraits on the side walls */}
            <path d="M110 300 L250 334 L250 566 L110 606 Z" fill="#c9a23a" strokeWidth={5} {...ink} /><path d="M132 330 L230 354 L230 548 L132 576 Z" fill="#5b6f7c" strokeWidth={3} {...ink} /><ellipse cx={181} cy={430} rx={26} ry={34} fill="#e9c7a4" /><path d="M140 560 q40 -90 86 -12 Z" fill="#2c3550" />
            <path d={`M${W - 110} 300 L${W - 250} 334 L${W - 250} 566 L${W - 110} 606 Z`} fill="#c9a23a" strokeWidth={5} {...ink} /><path d={`M${W - 132} 330 L${W - 230} 354 L${W - 230} 548 L${W - 132} 576 Z`} fill="#7a6a58" strokeWidth={3} {...ink} /><ellipse cx={W - 181} cy={430} rx={26} ry={34} fill="#e9c7a4" /><path d={`M${W - 140} 560 q-40 -90 -86 -12 Z`} fill="#3b2c2c" />
            {/* three tall windows onto the garden, gold drapes */}
            {[600, 960, 1320].map((x) => (
              <g key={x}>
                <rect x={x - 92} y={214} width={184} height={398} fill="url(#ovalView)" strokeWidth={5} {...ink} />
                <path d={`M${x - 92} 530 q30 -50 70 -16 q30 -44 64 -6 q26 -30 50 2 v102 h-184 Z`} fill="#7fae6a" />
                <path d={`M${x - 92} 566 q92 -22 184 0 v46 h-184 Z`} fill="#5f9150" />
                <path d={`M${x - 31} 214 v398 M${x + 31} 214 v398 M${x - 92} 314 h184 M${x - 92} 414 h184 M${x - 92} 514 h184`} stroke="#fbf7ea" strokeWidth={6} />
                <rect x={x - 92} y={214} width={184} height={398} fill="none" strokeWidth={5} {...ink} />
                <path d={`M${x - 130} 196 h64 C${x - 72} 380 ${x - 94} 470 ${x - 122} 520 C${x - 104} 560 ${x - 100} 660 ${x - 96} 744 h-40 Z`} fill="#d4a936" strokeWidth={5} {...ink} />
                <path d={`M${x - 110} 230 C${x - 104} 360 ${x - 112} 450 ${x - 126} 510 M${x - 90} 230 C${x - 86} 340 ${x - 98} 430 ${x - 110} 500 M${x - 118} 560 C${x - 114} 640 ${x - 116} 700 ${x - 116} 740`} fill="none" stroke={C.ink} strokeWidth={3} opacity={0.3} />
                <rect x={x - 136} y={508} width={30} height={14} rx={5} fill="#8c6a1f" strokeWidth={3} {...ink} />
                <path d={`M${x + 130} 196 h-64 C${x + 72} 380 ${x + 94} 470 ${x + 122} 520 C${x + 104} 560 ${x + 100} 660 ${x + 96} 744 h40 Z`} fill="#d4a936" strokeWidth={5} {...ink} />
                <path d={`M${x + 110} 230 C${x + 104} 360 ${x + 112} 450 ${x + 126} 510 M${x + 90} 230 C${x + 86} 340 ${x + 98} 430 ${x + 110} 500 M${x + 118} 560 C${x + 114} 640 ${x + 116} 700 ${x + 116} 740`} fill="none" stroke={C.ink} strokeWidth={3} opacity={0.3} />
                <rect x={x + 106} y={508} width={30} height={14} rx={5} fill="#8c6a1f" strokeWidth={3} {...ink} />
                <path d={`M${x - 140} 178 h280 v42 q-35 28 -70 0 q-35 28 -70 0 q-35 28 -70 0 q-35 28 -70 0 Z`} fill="#c2962b" strokeWidth={5} {...ink} />
              </g>
            ))}
            {/* flags */}
            {[404, 1516].map((x, i) => (
              <g key={x}>
                <rect x={x - 20} y={744} width={40} height={16} rx={4} fill="#c9a23a" strokeWidth={4} {...ink} />
                <line x1={x} y1={748} x2={x} y2={300} stroke={C.ink} strokeWidth={8} /><line x1={x} y1={748} x2={x} y2={300} stroke="#c9a23a" strokeWidth={4} />
                <circle cx={x} cy={294} r={9} fill="#f0c35a" strokeWidth={3} {...ink} />
                <path d={`M${x} 312 q${i ? -74 : 74} 26 ${i ? -92 : 92} 190 q${i ? 16 : -16} 90 ${i ? 50 : -50} 150 q${i ? 34 : -34} -10 ${i ? 42 : -42} -30 Z`} fill={i ? '#27408b' : '#b3402f'} strokeWidth={5} {...ink} />
                {i ? <circle cx={x - 46} cy={470} r={18} fill="#e6bb4a" stroke={C.ink} strokeWidth={3} /> : <><path d={`M${x + 22} 340 q30 60 36 150 M${x + 44} 366 q22 60 26 130`} fill="none" stroke="#f4f1ea" strokeWidth={9} /><path d={`M${x + 2} 318 q24 8 40 40 l-10 60 q-16 -20 -30 -24 Z`} fill="#2a4a8f" /></>}
              </g>
            ))}
            {/* desk with chair, lamp, phone and papers */}
            <path d="M914 640 V560 Q914 520 960 520 Q1006 520 1006 560 V640 Z" fill="#5a3b2a" strokeWidth={5} {...ink} />
            <rect x={792} y={624} width={336} height={140} fill="#6b4428" strokeWidth={5} {...ink} />
            {[806, 912, 1018].map((x) => <rect key={`dp${x}`} x={x} y={644} width={96} height={104} fill="none" stroke={C.ink} strokeWidth={3} opacity={0.4} />)}
            <circle cx={960} cy={696} r={30} fill="#7d5232" stroke="#d9a931" strokeWidth={5} /><circle cx={960} cy={696} r={12} fill="#d9a931" />
            <rect x={776} y={608} width={368} height={20} rx={4} fill="#7d5232" strokeWidth={5} {...ink} />
            <path d="M826 608 v-30 M812 608 h28" stroke={C.ink} strokeWidth={5} /><path d="M802 578 h48 l-10 -34 h-28 Z" fill="#f2e2b0" strokeWidth={4} {...ink} />
            <rect x={1062} y={592} width={50} height={16} rx={4} fill="#22262e" strokeWidth={3} {...ink} />
            <path d="M880 606 l52 -6 l6 8 l-54 4 Z M990 600 l46 4 l-2 6 l-46 -2 Z" fill="#fbf7ea" stroke={C.ink} strokeWidth={2} />
            {/* armchairs and the low table between them */}
            {armchair(700)}
            {armchair(1220)}
            {/* oval rug with the seal */}
            <ellipse cx={960} cy={922} rx={640} ry={128} fill={set.rug ?? '#27408b'} strokeWidth={5} {...ink} />
            <ellipse cx={960} cy={922} rx={590} ry={108} fill="none" stroke="#e6bb4a" strokeWidth={6} />
            <ellipse cx={960} cy={922} rx={150} ry={34} fill="#e6bb4a" strokeWidth={4} {...ink} />
            <ellipse cx={960} cy={922} rx={108} ry={23} fill={set.rug ?? '#27408b'} />
            {[...Array(12)].map((_, i) => <circle key={`rs${i}`} cx={960 + Math.cos((i / 12) * Math.PI * 2) * 128} cy={922 + Math.sin((i / 12) * Math.PI * 2) * 28} r={4} fill="#27408b" />)}
            <ellipse cx={960} cy={846} rx={110} ry={10} fill={SHADE} opacity={0.2} />
            <rect x={868} y={800} width={184} height={16} rx={5} fill="#7d5232" strokeWidth={4} {...ink} />
            <path d="M884 816 v26 M1036 816 v26" stroke={C.ink} strokeWidth={8} /><path d="M884 816 v26 M1036 816 v26" stroke="#6b4428" strokeWidth={4} />
            <path d="M926 800 q34 22 68 0 Z" fill="#dfe7ea" strokeWidth={3} {...ink} />
            {[940, 960, 980].map((x, i) => <circle key={`ap${x}`} cx={x} cy={i === 1 ? 788 : 794} r={11} fill={i === 1 ? '#c8372b' : '#d9483a'} stroke={C.ink} strokeWidth={2.5} />)}
          </g>
        ) : null}
        {accent === 'gym' ? (
          <g>
            {/* painted block wall with a colour band */}
            <rect x={340} y={176} width={W - 680} height={568} fill="#e6e1d2" />
            <rect x={340} y={520} width={W - 680} height={224} fill="#d3cdbb" />
            <rect x={340} y={500} width={W - 680} height={36} fill="#3d6aa3" strokeWidth={3} {...ink} />
            {[...Array(13)].map((_, i) => <line key={`bk${i}`} x1={340} y1={216 + i * 40} x2={W - 340} y2={216 + i * 40} stroke={C.ink} strokeWidth={2} opacity={0.13} />)}
            {[...Array(13)].map((_, r) => [...Array(11)].map((__, c) => <line key={`bv${r}_${c}`} x1={400 + c * 112 + (r % 2) * 56} y1={176 + r * 40} x2={400 + c * 112 + (r % 2) * 56} y2={216 + r * 40} stroke={C.ink} strokeWidth={2} opacity={0.1} />))}
            {/* side walls: padded mats */}
            <path d={`M0 ${H} L340 760 L340 600 L0 780 Z`} fill="#3d6aa3" strokeWidth={4} {...ink} /><path d={`M114 ${H - 108} V716 M228 ${H - 214} V658`} stroke={C.ink} strokeWidth={3} opacity={0.4} />
            <path d={`M${W} ${H} L${W - 340} 760 L${W - 340} 600 L${W} 780 Z`} fill="#3d6aa3" strokeWidth={4} {...ink} /><path d={`M${W - 114} ${H - 108} V716 M${W - 228} ${H - 214} V658`} stroke={C.ink} strokeWidth={3} opacity={0.4} />
            {/* wall flag, hoop and scoreboard */}
            <g transform="translate(420 236)">{usFlag(190, 110, 0, 0, 4)}</g>
            <rect x={950} y={176} width={20} height={80} fill="#6c7384" strokeWidth={4} {...ink} />
            <rect x={856} y={250} width={208} height={136} rx={6} fill="#fbf7ea" strokeWidth={5} {...ink} />
            <rect x={924} y={304} width={72} height={58} fill="none" stroke="#c8372b" strokeWidth={5} />
            <path d="M922 392 L936 452 H984 L998 392 M936 392 L948 452 M960 392 V452 M984 392 L972 452 M928 414 H992 M932 434 H988" fill="none" stroke="#fbf7ea" strokeWidth={3} />
            <path d="M922 392 L936 452 H984 L998 392" fill="none" stroke={C.ink} strokeWidth={1.5} opacity={0.5} />
            <ellipse cx={960} cy={390} rx={40} ry={9} fill="none" stroke={C.ink} strokeWidth={10} /><ellipse cx={960} cy={390} rx={40} ry={9} fill="none" stroke="#e8662a" strokeWidth={6} />
            <rect x={1180} y={212} width={264} height={112} rx={8} fill="#22262e" strokeWidth={5} {...ink} />
            {[1210, 1262, 1336, 1388].map((x) => <rect key={`dg${x}`} x={x} y={244} width={34} height={54} rx={8} fill="none" stroke="#e8452f" strokeWidth={6} />)}
            <circle cx={1312} cy={258} r={4} fill="#e8452f" /><circle cx={1312} cy={284} r={4} fill="#e8452f" />
            {/* bleachers */}
            {[0, 1, 2, 3, 4].map((r) => <g key={`bl${r}`}><rect x={380} y={590 + r * 31} width={300 + r * 34} height={31} fill={r % 2 ? '#b98346' : '#c8934f'} strokeWidth={4} {...ink} /><line x1={380} y1={600 + r * 31} x2={680 + r * 34} y2={600 + r * 31} stroke={C.ink} strokeWidth={2} opacity={0.3} /></g>)}
            {/* double doors with an exit sign */}
            <rect x={1340} y={488} width={84} height={30} rx={4} fill="#2f8f4e" strokeWidth={3} {...ink} />
            <text x={1382} y={511} textAnchor="middle" fontSize={22} fontWeight={700} fill="#fbf7ea" fontFamily="Arial, sans-serif">EXIT</text>
            <rect x={1292} y={528} width={180} height={216} fill="#8e5f3a" strokeWidth={5} {...ink} />
            <line x1={1382} y1={528} x2={1382} y2={744} stroke={C.ink} strokeWidth={4} />
            {[1312, 1402].map((x) => <g key={`dr${x}`}><rect x={x} y={548} width={50} height={70} fill="#a9d3ea" strokeWidth={3} {...ink} /><rect x={x - 6} y={648} width={62} height={10} rx={4} fill="#c9cdd2" strokeWidth={2.5} {...ink} /></g>)}
            {/* sign-in table */}
            <path d="M1010 684 v70 M1250 684 v70 M1010 720 L1040 684 M1250 720 L1220 684" stroke={C.ink} strokeWidth={5} />
            <rect x={992} y={668} width={276} height={16} rx={4} fill="#ece7d9" strokeWidth={4} {...ink} />
            <rect x={1034} y={618} width={76} height={50} fill="#c9a26a" strokeWidth={4} {...ink} /><rect x={1054} y={612} width={36} height={8} rx={3} fill="#3b2c2c" />
            <path d="M1150 664 l56 -6 l6 8 l-58 4 Z M1196 656 l40 2 l0 8 l-40 0 Z" fill="#fbf7ea" stroke={C.ink} strokeWidth={2} />
            {/* court markings and shine on the floor */}
            <path d={`M296 792 H${W - 296}`} stroke="#fbf7ea" strokeWidth={6} opacity={0.85} />
            <ellipse cx={960} cy={920} rx={330} ry={64} fill="none" stroke="#fbf7ea" strokeWidth={6} opacity={0.85} />
            <path d={`M960 792 V${H}`} stroke="#fbf7ea" strokeWidth={6} opacity={0.85} />
            {[560, 960, 1360].map((x) => <g key={`lp${x}`}><path d={`M${x - 40} 44 L${x - 250} 760 L${x + 250} 760 L${x + 40} 44 Z`} fill="#fff6c8" opacity={0.08} /><line x1={x} y1={0} x2={x} y2={26} stroke={C.ink} strokeWidth={4} /><path d={`M${x - 50} 52 L${x - 30} 22 H${x + 30} L${x + 50} 52 Z`} fill="#4a5060" strokeWidth={4} {...ink} /><ellipse cx={x} cy={52} rx={46} ry={8} fill="#fff6c8" stroke={C.ink} strokeWidth={2} /><rect x={x - 50} y={770} width={100} height={H - 770} fill="#fff" opacity={0.07} /></g>)}
          </g>
        ) : null}
        {accent === 'throne' ? <g><rect x={830} y={300} width={260} height={400} rx={30} fill="#8f2f3a" strokeWidth={5} {...ink} /><rect x={800} y={600} width={320} height={160} rx={10} fill="#c98a3a" strokeWidth={5} {...ink} /><circle cx={960} cy={300} r={26} fill="#f0b429" strokeWidth={5} {...ink} /></g> : null}
        {modern ? null : <><path d={`M560 ${H - 60} L700 800 L1220 800 L1360 ${H - 60} Z`} fill={set.rug ?? '#a8332c'} strokeWidth={5} {...ink} /><path d={`M610 ${H - 84} L724 820 L1196 820 L1310 ${H - 84} Z`} fill="none" stroke="#ecb348" strokeWidth={5} /></>}
        {/* light from the window side, shade on the other */}
        <rect width={W} height={H} fill="url(#roomLight)" />
        {dark ? <rect width={W} height={H} fill="#0b1030" opacity={dark} /> : null}
      </g>
    );
  }
  const sky = set.sky ?? 'day';
  const ground: Ground = set.ground ?? 'grass';
  const snow = ground === 'snow';
  const g = GROUNDS[ground];
  const [top, bottom] = SKY[sky];
  const items = set.items ?? [];
  const env: Env = {snow, lit: sky !== 'day'};
  const cloudCol = sky === 'dusk' ? '#f7c9a8' : '#ffffff';
  const treeCol = snow ? '#8ea3b3' : '#6c9466';
  const px = set.path;
  const hills = (dy: number) => `M0 ${HORIZON + dy} C300 ${HORIZON - 120 + dy} 520 ${HORIZON - 40 + dy} 760 ${HORIZON - 90 + dy} C1040 ${HORIZON - 150 + dy} 1300 ${HORIZON - 30 + dy} 1560 ${HORIZON - 100 + dy} C1740 ${HORIZON - 140 + dy} 1860 ${HORIZON - 70 + dy} ${W} ${HORIZON - 90 + dy} L${W} ${HORIZON + 40} L0 ${HORIZON + 40} Z`;
  return (
    <g>
      <defs>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
        <linearGradient id="gndGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={g[2]} />
          <stop offset="0.3" stopColor={g[0]} />
          <stop offset="1" stopColor={g[1]} />
        </linearGradient>
        <linearGradient id="hazeGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={0} />
          <stop offset="0.7" stopColor="#fff" stopOpacity={sky === 'night' ? 0.1 : 0.4} />
          <stop offset="1" stopColor="#fff" stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect width={W} height={HORIZON + 20} fill="url(#skyGrad)" />
      {sky === 'night' ? (
        <>
          {[...Array(70)].map((_, i) => <circle key={i} cx={(i * 397) % W} cy={(i * 211) % 540} r={1.2 + (i % 3)} fill="#fff" opacity={0.45 + 0.5 * Math.sin(t * 2 + i)} />)}
          <circle cx={1560} cy={170} r={150} fill="#f4f1d6" opacity={0.08} /><circle cx={1560} cy={170} r={100} fill="#f4f1d6" opacity={0.1} />
          <circle cx={1560} cy={170} r={64} fill="#f4f1d6" /><circle cx={1586} cy={152} r={56} fill={top} />
          <ellipse cx={960} cy={HORIZON} rx={1000} ry={190} fill="#7b88d0" opacity={0.2} />
        </>
      ) : sky === 'dusk' ? (
        <>
          <circle cx={1380} cy={600} r={360} fill="#ffd9a0" opacity={0.14} /><circle cx={1380} cy={600} r={230} fill="#ffd9a0" opacity={0.22} />
          <circle cx={1380} cy={600} r={110} fill="#ffd27a" />
          {[[200, 430, 520], [900, 380, 420], [1500, 470, 560], [600, 520, 380], [1250, 330, 300]].map(([x, cy, w], i) => { const dx = ((x + t * (4 + i)) % (W + 700)) - 350; return <rect key={`ds${i}`} x={dx} y={cy} width={w} height={14 + (i % 2) * 8} rx={11} fill={i % 2 ? '#f6b08a' : '#c9739a'} opacity={0.5} />; })}
        </>
      ) : (
        <>
          <circle cx={1640} cy={150} r={190} fill="#fffbe6" opacity={0.16} /><circle cx={1640} cy={150} r={122} fill="#fffbe6" opacity={0.3} />
          <circle cx={1640} cy={150} r={70} fill="#ffe48f" stroke="#f0c35a" strokeWidth={4} />
        </>
      )}
      {sky !== 'night' ? [[260, 170, 1], [900, 110, 0.8], [1350, 250, 0.9], [1750, 330, 0.6], [560, 300, 0.55]].map(([x, cy, s], i) => { const dx = ((x + t * (6 + i * 2)) % (W + 400)) - 200; return (
        <g key={`c${i}`} transform={`translate(${dx} ${cy}) scale(${s})`} opacity={sky === 'dusk' ? 0.75 : 0.96}>
          <circle cx={0} cy={0} r={46} fill={cloudCol} /><circle cx={56} cy={8} r={38} fill={cloudCol} /><circle cx={-54} cy={12} r={34} fill={cloudCol} /><circle cx={104} cy={22} r={24} fill={cloudCol} />
          <rect x={-84} y={10} width={212} height={38} rx={19} fill={cloudCol} />
          <rect x={-70} y={36} width={186} height={12} rx={6} fill={sky === 'dusk' ? '#b0607a' : '#8fb0cf'} opacity={0.35} />
        </g>); }) : null}
      {sky === 'day' ? [0, 1, 2].map((i) => { const bx = ((t * 40 + i * 70) % (W + 300)) - 100; return <path key={i} d={`M${bx} ${200 + i * 26} q12 -${10 + Math.sin(t * 8 + i) * 6} 24 0 q12 -${10 + Math.sin(t * 8 + i) * 6} 24 0`} fill="none" stroke={C.ink} strokeWidth={3} opacity={0.6} />; }) : null}
      {/* two ranges of far hills, a tree line, and haze where they meet the ground */}
      <path d={hills(-46)} fill={g[2]} opacity={sky === 'night' ? 0.22 : 0.5} transform={`translate(${W} 0) scale(-1 1)`} />
      <path d={hills(0)} fill={g[2]} opacity={sky === 'night' ? 0.4 : 0.92} />
      {ground === 'grass' || snow ? [...Array(64)].map((_, i) => { const x = i * 31 + ((i * 53) % 17); const h = 26 + ((i * 37) % 30); const ty = HORIZON - 4 - Math.sin(i * 0.5) * 8; return i % 3 ? <path key={`tl${i}`} d={`M${x} ${ty - h} L${x + 13} ${ty + 8} L${x - 13} ${ty + 8} Z`} fill={treeCol} /> : <circle key={`tl${i}`} cx={x} cy={ty - h * 0.4} r={h * 0.5} fill={treeCol} />; }) : null}
      <rect x={0} y={HORIZON - 150} width={W} height={200} fill="url(#hazeGrad)" />
      {items.filter((i) => i.far).map((it, i) => <Item key={`f${i}`} it={it} t={t} env={env} />)}
      <path d={`M0 ${HORIZON + 30} C400 ${HORIZON - 20} 800 ${HORIZON + 40} 1200 ${HORIZON + 6} C1500 ${HORIZON - 16} 1760 ${HORIZON + 30} ${W} ${HORIZON + 10} L${W} ${H} L0 ${H} Z`} fill="url(#gndGrad)" strokeWidth={4} {...ink} />
      <path d={`M0 ${EXT_GROUND + 60} C500 ${EXT_GROUND + 20} 1300 ${EXT_GROUND + 90} ${W} ${EXT_GROUND + 40} L${W} ${H} L0 ${H} Z`} fill={g[1]} opacity={0.7} />
      {/* ground detail */}
      {[...Array(9)].map((_, i) => <ellipse key={`gp${i}`} cx={(i * 463 + 180) % W} cy={HORIZON + 110 + ((i * 97) % 280)} rx={70 + (i % 3) * 30} ry={9 + (i % 2) * 4} fill={g[1]} opacity={0.5} />)}
      {snow ? (
        <>
          {[...Array(9)].map((_, i) => { const x = (i * 467 + 120) % W; const dy = HORIZON + 96 + ((i * 113) % 300); const w = 180 + (i % 3) * 80; return <g key={`dr${i}`}><path d={`M${x - w / 2} ${dy} q${w / 2} ${-30 - (i % 2) * 10} ${w} 0 q${-w / 2} 14 ${-w} 0 Z`} fill="#ffffff" /><path d={`M${x - w / 2} ${dy} q${w / 2} 14 ${w} 0`} fill="none" stroke="#b9cbdb" strokeWidth={4} strokeLinecap="round" /></g>; })}
          {[...Array(8)].map((_, i) => { const x = (i * 389 + 260) % W; const ty = HORIZON + 120 + ((i * 171) % 290); return <path key={`st${i}`} d={`M${x - 8} ${ty - 14} L${x} ${ty} L${x + 9} ${ty - 16} M${x} ${ty} L${x + 1} ${ty - 20}`} fill="none" stroke="#9a8a62" strokeWidth={3} strokeLinecap="round" />; })}
        </>
      ) : ground === 'grass' ? (
        <>
          {[...Array(34)].map((_, i) => { const x = (i * 311 + 90) % W; const ty = HORIZON + 84 + ((i * 131) % 330); return <path key={`gt${i}`} d={`M${x - 9} ${ty - 12} L${x} ${ty} L${x + 9} ${ty - 13} M${x} ${ty} L${x} ${ty - 16}`} fill="none" stroke="#6f8f44" strokeWidth={3} strokeLinecap="round" opacity={0.85} />; })}
          {[...Array(18)].map((_, i) => { const x = (i * 577 + 210) % W; const fy = HORIZON + 110 + ((i * 149) % 300); return <g key={`fl${i}`}><line x1={x} y1={fy} x2={x} y2={fy - 14} stroke="#6f8f44" strokeWidth={3} /><circle cx={x} cy={fy - 16} r={5.5} fill={['#ffffff', '#f6d34a', '#f29bb0'][i % 3]} stroke={C.ink} strokeWidth={1.5} /></g>; })}
        </>
      ) : ground === 'sand' ? (
        [...Array(18)].map((_, i) => { const x = (i * 311 + 90) % W; const ry = HORIZON + 90 + ((i * 131) % 320); return <path key={`gt${i}`} d={`M${x - 40} ${ry} q20 -8 40 0 q20 8 40 0`} fill="none" stroke={g[1]} strokeWidth={3} strokeLinecap="round" opacity={0.9} />; })
      ) : (
        <>
          {[...Array(6)].map((_, i) => <line key={`pv${i}`} x1={0} y1={HORIZON + 70 + i * i * 12 + i * 20} x2={W} y2={HORIZON + 70 + i * i * 12 + i * 20} stroke={C.ink} strokeWidth={2} opacity={0.18} />)}
          {[...Array(15)].map((_, i) => <line key={`pw${i}`} x1={960 + (i - 7) * 90} y1={HORIZON + 50} x2={960 + (i - 7) * 260} y2={H} stroke={C.ink} strokeWidth={2} opacity={0.14} />)}
        </>
      )}
      {/* a path that widens toward the camera */}
      {px !== undefined ? (
        <>
          <path d={`M${px - 16} ${HORIZON + 26} C${px - 60} ${HORIZON + 140} ${px - 280} ${HORIZON + 250} ${px - 460} ${H} L${px + 160} ${H} C${px + 70} ${HORIZON + 250} ${px + 50} ${HORIZON + 140} ${px + 16} ${HORIZON + 26} Z`} fill={snow ? '#d6e1ec' : ground === 'grass' ? '#d6c193' : g[1]} stroke={C.ink} strokeWidth={3} strokeOpacity={0.35} />
          {snow ? [...Array(7)].map((_, i) => { const k = (i + 0.6) / 7; const fy = HORIZON + 60 + k * k * 360; const fx = px - 20 - k * k * 170 + (i % 2 ? 1 : -1) * (10 + k * 26); return <ellipse key={`fp${i}`} cx={fx} cy={fy} rx={7 + k * 16} ry={3 + k * 6} fill={snow ? '#aebfd0' : '#b59d6c'} opacity={0.8} />; }) : null}
        </>
      ) : null}
      <rect x={0} y={HORIZON} width={W} height={H - HORIZON} fill="url(#groundShade)" />
      {items.filter((i) => !i.far).map((it, i) => <Item key={`n${i}`} it={it} t={t} env={env} />)}
      {sky !== 'day' ? <rect width={W} height={H} fill={sky === 'night' ? '#0b1030' : '#5a2f4a'} opacity={sky === 'night' ? 0.36 : 0.14} /> : null}
      {set.snowfall ? [...Array(130)].map((_, i) => { const near = i % 4 === 0; const x = ((i * 211 + Math.sin(t * 0.8 + i) * 40 + t * (near ? 70 : 30)) % (W + 100)) - 50; const fy = (i * 137 + t * ((near ? 190 : 100) + (i % 5) * 24)) % H; return <circle key={`sn${i}`} cx={x} cy={fy} r={near ? 7 + (i % 3) * 2 : 2.5 + (i % 3)} fill="#fff" opacity={near ? 0.9 : 0.75} />; }) : null}
      {sky === 'night' ? items.filter((i) => i.kind === 'campfire').map((it, i) => <circle key={`g${i}`} cx={it.x} cy={HORIZON + 40} r={430 + Math.sin(t * 9) * 14} fill="url(#fireGlow)" />) : null}
    </g>
  );
};

export const SetFront: React.FC<{set: SetSpec}> = ({set}) => (
  <g>
    {(set.fg ?? []).map((f, i) => (
      <Foreground key={i} fg={f} snow={set.kind === 'exterior' && set.ground === 'snow'} />
    ))}
    <rect width={W} height={H} fill="url(#setVignette)" />
  </g>
);

export const SetDefs: React.FC = () => (
  <defs>
    <linearGradient id="roomLight" x1="0" y1="0" x2="1" y2="0.3">
      <stop offset="0" stopColor="#fff6d8" stopOpacity={0.2} />
      <stop offset="0.55" stopColor="#fff6d8" stopOpacity={0} />
      <stop offset="1" stopColor="#2a1c14" stopOpacity={0.2} />
    </linearGradient>
    <linearGradient id="groundShade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fff" stopOpacity={0.1} />
      <stop offset="0.45" stopColor="#fff" stopOpacity={0} />
      <stop offset="1" stopColor="#2a1c14" stopOpacity={0.12} />
    </linearGradient>
    <radialGradient id="fireGlow">
      <stop offset="0" stopColor="#ffb347" stopOpacity={0.5} />
      <stop offset="0.5" stopColor="#ff8a3a" stopOpacity={0.16} />
      <stop offset="1" stopColor="#ff8a3a" stopOpacity={0} />
    </radialGradient>
    <radialGradient id="lampGlow">
      <stop offset="0" stopColor="#ffe9a0" stopOpacity={0.6} />
      <stop offset="0.4" stopColor="#ffd27a" stopOpacity={0.2} />
      <stop offset="1" stopColor="#ffd27a" stopOpacity={0} />
    </radialGradient>
    <radialGradient id="setVignette" cx="0.5" cy="0.5" r="0.75">
      <stop offset="0.62" stopColor="#1d1a22" stopOpacity={0} />
      <stop offset="1" stopColor="#1d1a22" stopOpacity={0.26} />
    </radialGradient>
  </defs>
);
