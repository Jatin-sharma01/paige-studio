import {C, H, W} from './theme';

// Set kit for the history format. Two recipes (exterior, interior) built from flat fills with a dark outline,
// always in three planes: a low-contrast backdrop, the actor plane, and a dark foreground piece cropped by the
// frame edge. Sets are described, not drawn per shot: a beat sheet picks a recipe and lists items by name.

export type Sky = 'day' | 'dusk' | 'night';
export type SetItem = {kind: 'hut' | 'tower' | 'wall' | 'tree' | 'palm' | 'tent' | 'columns' | 'hall' | 'campfire' | 'well'; x: number; scale?: number; far?: boolean};
export type FgItem = {kind: 'bush' | 'pot' | 'pillar' | 'crate' | 'drape'; side: 'left' | 'right'};
export type SetSpec =
  | {kind: 'exterior'; sky?: Sky; ground?: 'grass' | 'sand' | 'stone' | 'snow'; items?: SetItem[]; fg?: FgItem[]}
  | {kind: 'sea'; sky?: Sky; storm?: boolean; shore?: boolean; ships?: {x: number; scale?: number; sail?: string; far?: boolean; flag?: string}[]; fg?: FgItem[]}
  | {kind: 'interior'; wall?: string; accent?: 'window' | 'banner' | 'throne' | 'none'; rug?: string; night?: boolean; fg?: FgItem[]};

export const EXT_GROUND = 900; // where main actors stand outdoors
export const INT_GROUND = 930;
const HORIZON = 650;
const ink = {stroke: C.ink, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

const SKY: Record<Sky, [string, string]> = {day: ['#9cc6e6', '#e1eff6'], dusk: ['#3d3768', '#f3a35e'], night: ['#0d1330', '#2c3660']};
const GROUNDS = {grass: ['#9db85f', '#8ba751', '#9fbd94'], sand: ['#e4c58c', '#d3ae76', '#ecd9b0'], stone: ['#bdb6aa', '#a39c90', '#cfc9be'], snow: ['#eef3f6', '#d5e0e8', '#f8fbfd']};

const Item: React.FC<{it: SetItem; t: number}> = ({it, t}) => {
  const s = (it.scale ?? 1) * (it.far ? 0.55 : 1);
  const y = it.far ? HORIZON + 6 : HORIZON + 70;
  const sw = 5 / s;
  const wrap = (children: React.ReactNode) => (
    <g transform={`translate(${it.x} ${y}) scale(${s})`} opacity={it.far ? 0.82 : 1}>
      {children}
    </g>
  );
  switch (it.kind) {
    case 'hut':
      return wrap(<><rect x={-110} y={-150} width={220} height={150} fill="#d9b98a" strokeWidth={sw} {...ink} /><path d="M-140 -150 L0 -260 L140 -150 Z" fill="#a8683a" strokeWidth={sw} {...ink} /><rect x={-28} y={-92} width={56} height={92} rx={6} fill="#6e4a2c" strokeWidth={sw} {...ink} /><rect x={52} y={-116} width={36} height={36} fill="#3f5a6e" strokeWidth={sw} {...ink} /></>);
    case 'tower':
      return wrap(<><rect x={-70} y={-380} width={140} height={380} fill="#c2b59e" strokeWidth={sw} {...ink} /><path d="M-86 -380 h28 v-34 h30 v34 h28 v-34 h30 v34 h28 v-34 h28 v34 Z" fill="#c2b59e" strokeWidth={sw} {...ink} /><path d="M-24 0 v-90 a24 24 0 0 1 48 0 v90 Z" fill="#4a3526" strokeWidth={sw} {...ink} /><rect x={-14} y={-260} width={28} height={50} rx={12} fill="#3b3b44" strokeWidth={sw} {...ink} /></>);
    case 'wall':
      return wrap(<><rect x={-330} y={-170} width={660} height={170} fill="#c9bca4" strokeWidth={sw} {...ink} />{[...Array(9)].map((_, i) => <rect key={i} x={-330 + i * 76} y={-204} width={46} height={34} fill="#c9bca4" strokeWidth={sw} {...ink} />)}<path d="M-320 -110 h640 M-320 -54 h640" fill="none" stroke={C.ink} strokeWidth={2} opacity={0.3} /></>);
    case 'tree':
      return wrap(<><rect x={-16} y={-150} width={32} height={150} fill="#7a5133" strokeWidth={sw} {...ink} /><circle cx={0} cy={-210} r={96} fill="#6f9a50" strokeWidth={sw} {...ink} /><circle cx={-62} cy={-168} r={56} fill="#6f9a50" strokeWidth={sw} {...ink} /><circle cx={64} cy={-170} r={58} fill="#6f9a50" strokeWidth={sw} {...ink} /><circle cx={0} cy={-200} r={84} fill="#6f9a50" /></>);
    case 'palm': {
      const sway = Math.sin(t * 0.9 + it.x) * 3;
      return wrap(<><path d="M-10 0 C-4 -120 8 -200 22 -300 L40 -298 C28 -200 20 -120 14 0 Z" fill="#9a7447" strokeWidth={sw} {...ink} /><g transform={`translate(30 -300) rotate(${sway})`}>{[-150, -110, -60, -20, 20, 60].map((a, i) => <path key={i} d="M0 0 C40 -40 110 -40 160 10 C110 -10 50 -6 0 0 Z" transform={`rotate(${a})`} fill="#5c9654" strokeWidth={sw} {...ink} />)}</g></>);
    }
    case 'tent':
      return wrap(<><path d="M-150 0 L0 -190 L150 0 Z" fill="#e2d6b8" strokeWidth={sw} {...ink} /><path d="M0 -190 L-26 0 L26 0 Z" fill="#6e5a3c" strokeWidth={sw} {...ink} /><path d="M0 -190 v-34 l34 12 l-34 12" fill="#b3402f" strokeWidth={sw} {...ink} /></>);
    case 'columns':
      return wrap(<><rect x={-260} y={-330} width={520} height={34} fill="#e6e0d2" strokeWidth={sw} {...ink} /><path d="M-280 -330 L0 -420 L280 -330 Z" fill="#ddd6c6" strokeWidth={sw} {...ink} />{[-210, -105, 0, 105, 210].map((x) => <rect key={x} x={x - 20} y={-296} width={40} height={296} fill="#eee9dc" strokeWidth={sw} {...ink} />)}<rect x={-270} y={-10} width={540} height={20} fill="#d6cfbf" strokeWidth={sw} {...ink} /></>);
    case 'hall':
      return wrap(<><rect x={-240} y={-230} width={480} height={230} fill="#cdb48c" strokeWidth={sw} {...ink} /><path d="M-270 -230 L0 -350 L270 -230 Z" fill="#8c4b34" strokeWidth={sw} {...ink} /><path d="M-40 0 v-110 a40 40 0 0 1 80 0 v110 Z" fill="#5a3b26" strokeWidth={sw} {...ink} />{[-160, 130].map((x) => <rect key={x} x={x} y={-160} width={44} height={62} rx={20} fill="#3f5a6e" strokeWidth={sw} {...ink} />)}</>);
    case 'well':
      return wrap(<><rect x={-58} y={-70} width={116} height={70} fill="#b9b2a6" strokeWidth={sw} {...ink} /><path d="M-52 -70 v-90 M52 -70 v-90 M-70 -160 L0 -200 L70 -160 Z" fill="#8c4b34" strokeWidth={sw} {...ink} /></>);
    case 'campfire': {
      return wrap(<><path d="M-50 0 L50 -14 M-50 -14 L50 0" stroke="#6e4a2c" strokeWidth={14} strokeLinecap="round" />{[-22, 0, 22].map((x, i) => <g key={i} transform={`translate(${x} -14) scale(${0.9 + (i % 2) * 0.3} ${1 + Math.sin(t * 13 + i * 2) * 0.16})`}><path d="M0 -70 C26 -36 34 -12 20 6 C10 18 -10 18 -20 6 C-34 -12 -16 -28 -10 -42 C-4 -32 2 -36 0 -70 Z" fill="#e8562a" strokeWidth={sw} {...ink} /><path d="M0 -34 C10 -18 14 -6 8 2 C4 8 -4 8 -8 2 C-12 -6 -4 -14 0 -34 Z" fill={C.yellow} /></g>)}{[0, 1, 2].map((i) => { const k = (t * 0.5 + i / 3) % 1; return <circle key={`s${i}`} cx={Math.sin(k * 6 + i) * 14} cy={-90 - k * 170} r={10 + k * 16} fill="#9a9a9a" opacity={0.5 * (1 - k)} />; })}</>);
    }
  }
};

const Foreground: React.FC<{fg: FgItem}> = ({fg}) => {
  const flip = fg.side === 'right';
  const body = (() => {
    switch (fg.kind) {
      case 'bush':
        return <><circle cx={40} cy={1010} r={170} fill="#33472d" /><circle cx={210} cy={1060} r={130} fill="#3b5233" /><circle cx={-40} cy={900} r={110} fill="#2e4029" /></>;
      case 'pot':
        return <><path d="M20 1080 C-30 960 0 880 60 850 L170 850 C230 880 260 960 210 1080 Z" fill="#6b3f2a" stroke={C.ink} strokeWidth={6} /><rect x={48} y={822} width={134} height={34} rx={10} fill="#7c4a31" stroke={C.ink} strokeWidth={6} /></>;
      case 'pillar':
        return <><rect x={-20} y={-10} width={170} height={1100} fill="#6f675c" stroke={C.ink} strokeWidth={6} /><rect x={-40} y={980} width={210} height={110} fill="#5d564c" stroke={C.ink} strokeWidth={6} /></>;
      case 'crate':
        return <><rect x={-20} y={860} width={250} height={230} fill="#5f4128" stroke={C.ink} strokeWidth={6} /><path d="M-20 860 L230 1090 M230 860 L-20 1090" stroke={C.ink} strokeWidth={5} opacity={0.6} /></>;
      case 'drape':
        return <path d="M-10 -10 L220 -10 C200 240 120 420 150 640 C100 700 40 720 -10 700 Z" fill="#5a2330" stroke={C.ink} strokeWidth={6} />;
    }
  })();
  return <g transform={flip ? `translate(${W} 0) scale(-1 1)` : undefined}>{body}</g>;
};

export const SetBack: React.FC<{set: SetSpec; t: number}> = ({set, t}) => {
  if (set.kind === 'sea') {
    const sky = set.sky ?? 'day';
    const [top, bottom] = set.storm ? ['#3f4a5c', '#8b97a6'] : SKY[sky];
    const sea = set.storm ? ['#3c5f7c', '#2f4d68', '#274159'] : sky === 'night' ? ['#1f3a63', '#19304f', '#142843'] : ['#3f8fc4', '#3580b4', '#2c70a2'];
    const amp = set.storm ? 26 : 10;
    const wave = (y: number, i: number, fill: string) => {
      const off = ((t * (30 + i * 14) * (i % 2 ? -1 : 1)) % 160) - 160;
      let d = `M${off} ${y}`;
      for (let x = off; x < W + 160; x += 160) d += ` q40 ${-amp} 80 0 q40 ${amp} 80 0`;
      return <path key={i} d={`${d} L${W + 200} ${H} L${off} ${H} Z`} fill={fill} stroke={C.ink} strokeWidth={3} strokeOpacity={0.35} />;
    };
    const ship = (sh: {x: number; scale?: number; sail?: string; far?: boolean; flag?: string}, i: number) => {
      const sc = (sh.scale ?? 1) * (sh.far ? 0.5 : 1);
      const y = sh.far ? 640 : 760;
      const rock = Math.sin(t * (set.storm ? 2.6 : 1.3) + i * 1.7) * (set.storm ? 7 : 3);
      const bob = Math.sin(t * (set.storm ? 2.2 : 1.1) + i) * (set.storm ? 14 : 6);
      const flutter = 44 + Math.sin(t * 6 + i) * 6;
      return (
        <g key={`s${i}${sh.far ? 'f' : 'n'}`} transform={`translate(${sh.x} ${y + bob}) rotate(${rock}) scale(${sc})`} opacity={sh.far ? 0.85 : 1}>
          <path d="M-150 -10 L150 -10 L112 60 L-112 60 Z" fill="#8a5a33" strokeWidth={5} {...ink} />
          <path d="M-140 14 L140 14" stroke={C.ink} strokeWidth={3} opacity={0.4} />
          <line x1={0} y1={-10} x2={0} y2={-250} stroke={C.ink} strokeWidth={8} />
          <path d="M-96 -226 Q0 -250 96 -226 L104 -60 Q0 -36 -104 -60 Z" fill={sh.sail ?? '#f1ead8'} strokeWidth={5} {...ink} />
          <path d={`M0 -250 l${flutter} 12 l-${flutter} 14 Z`} fill={sh.flag ?? '#b3402f'} strokeWidth={4} {...ink} />
        </g>
      );
    };
    const ships = set.ships ?? [];
    return (
      <g>
        <defs>
          <linearGradient id="seaSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={top} />
            <stop offset="1" stopColor={bottom} />
          </linearGradient>
        </defs>
        <rect width={W} height={640} fill="url(#seaSky)" />
        {!set.storm && sky !== 'night' ? <circle cx={sky === 'dusk' ? 1380 : 1640} cy={sky === 'dusk' ? 560 : 150} r={sky === 'dusk' ? 110 : 70} fill="#ffe48f" /> : null}
        {set.storm ? [[300, 150, 1.5], [900, 110, 1.9], [1500, 170, 1.6]].map(([x, y, sc], i) => <g key={i} transform={`translate(${x + Math.sin(t * 0.3 + i) * 30} ${y}) scale(${sc})`}><circle r={60} fill="#56606f" /><circle cx={70} cy={14} r={48} fill="#56606f" /><circle cx={-70} cy={16} r={44} fill="#56606f" /><rect x={-100} y={14} width={210} height={46} rx={23} fill="#56606f" /></g>) : null}
        {wave(610, 0, sea[0])}
        {ships.filter((x) => x.far).map(ship)}
        {wave(700, 1, sea[1])}
        {ships.filter((x) => !x.far).map(ship)}
        {wave(820, 2, sea[2])}
        {wave(940, 3, sea[1])}
        {set.shore ? <path d={`M0 ${H} L0 900 C400 860 900 930 1300 900 C1600 880 1800 900 ${W} 880 L${W} ${H} Z`} fill="#e4c58c" strokeWidth={4} {...ink} /> : null}
        {set.storm ? <>{[...Array(70)].map((_, i) => { const x = ((i * 173 + t * 900) % (W + 200)) - 100; const y = (i * 97 + t * 1500) % H; return <line key={i} x1={x} y1={y} x2={x - 14} y2={y + 44} stroke="#dfe8f0" strokeWidth={3} opacity={0.5} />; })}<rect width={W} height={H} fill="#141c2c" opacity={0.25} /></> : null}
        {sky === 'night' && !set.storm ? <rect width={W} height={H} fill="#0b1030" opacity={0.35} /> : null}
      </g>
    );
  }
  if (set.kind === 'interior') {
    const wall = set.wall ?? '#e3cfa6';
    const accent = set.accent ?? 'window';
    const dark = set.night ? 0.3 : 0;
    return (
      <g>
        <rect width={W} height={H} fill={wall} />
        {/* one-point box: back wall, side walls, ceiling, floor */}
        <path d={`M0 0 L340 150 L340 760 L0 ${H} Z`} fill="#cfb98f" strokeWidth={4} {...ink} />
        <path d={`M${W} 0 L${W - 340} 150 L${W - 340} 760 L${W} ${H} Z`} fill="#c7b086" strokeWidth={4} {...ink} />
        <path d={`M0 0 L${W} 0 L${W - 340} 150 L340 150 Z`} fill="#bda67d" strokeWidth={4} {...ink} />
        <rect x={340} y={150} width={W - 680} height={610} fill={wall} strokeWidth={4} {...ink} />
        <path d={`M0 ${H} L340 760 L${W - 340} 760 L${W} ${H} Z`} fill="#a9774c" strokeWidth={4} {...ink} />
        <rect x={330} y={150} width={W - 660} height={34} fill="#7a5133" strokeWidth={4} {...ink} />
        {[...Array(9)].map((_, i) => <circle key={i} cx={420 + i * 135} cy={167} r={11} fill="#31a8a4" strokeWidth={3} {...ink} />)}
        {accent === 'window' ? [720, 1200].map((x) => <g key={x}><path d={`M${x - 90} 600 v-250 a90 90 0 0 1 180 0 v250 Z`} fill={set.night ? '#1c2548' : '#9fd0ee'} strokeWidth={5} {...ink} /><path d={`M${x} 262 v338 M${x - 90} 450 h180`} stroke={C.ink} strokeWidth={4} /></g>) : null}
        {accent === 'banner' ? [640, 960, 1280].map((x) => <path key={x} d={`M${x - 60} 200 h120 v300 l-60 -50 l-60 50 Z`} fill="#8f2f3a" strokeWidth={5} {...ink} />) : null}
        {accent === 'throne' ? <g><rect x={830} y={300} width={260} height={400} rx={30} fill="#8f2f3a" strokeWidth={5} {...ink} /><rect x={800} y={600} width={320} height={160} rx={10} fill="#c98a3a" strokeWidth={5} {...ink} /><circle cx={960} cy={300} r={26} fill="#f0b429" strokeWidth={5} {...ink} /></g> : null}
        <path d={`M560 ${H - 60} L700 800 L1220 800 L1360 ${H - 60} Z`} fill={set.rug ?? '#a8332c'} strokeWidth={5} {...ink} />
        <path d={`M610 ${H - 84} L724 820 L1196 820 L1310 ${H - 84} Z`} fill="none" stroke="#ecb348" strokeWidth={5} />
        {/* light from the window side, shade on the other */}
        <rect width={W} height={H} fill="url(#roomLight)" />
        {dark ? <rect width={W} height={H} fill="#0b1030" opacity={dark} /> : null}
      </g>
    );
  }
  const sky = set.sky ?? 'day';
  const g = GROUNDS[set.ground ?? 'grass'];
  const [top, bottom] = SKY[sky];
  const items = set.items ?? [];
  return (
    <g>
      <defs>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
      </defs>
      <rect width={W} height={HORIZON + 20} fill="url(#skyGrad)" />
      {sky === 'night' ? <>{[...Array(40)].map((_, i) => <circle key={i} cx={(i * 397) % W} cy={(i * 211) % 520} r={1.5 + (i % 3)} fill="#fff" opacity={0.5 + 0.5 * Math.sin(t * 2 + i)} />)}<circle cx={1560} cy={170} r={64} fill="#f4f1d6" /><circle cx={1586} cy={152} r={56} fill={top} /></> : <circle cx={sky === 'dusk' ? 1380 : 1640} cy={sky === 'dusk' ? 600 : 150} r={sky === 'dusk' ? 110 : 70} fill={sky === 'dusk' ? '#ffd27a' : '#ffe48f'} stroke={sky === 'dusk' ? 'none' : '#f0c35a'} strokeWidth={4} />}
      {sky === 'day' ? <circle cx={1640} cy={150} r={118} fill="#fffbe6" opacity={0.3} /> : null}
      {sky !== 'night' ? [[260, 170, 1], [900, 110, 0.8], [1350, 250, 0.9]].map(([x, y, s], i) => { const dx = ((x + t * (6 + i * 2)) % (W + 400)) - 200; return <g key={i} transform={`translate(${dx} ${y}) scale(${s})`} opacity={sky === 'dusk' ? 0.6 : 0.95}><circle cx={0} cy={0} r={44} fill="#fff" /><circle cx={52} cy={10} r={36} fill="#fff" /><circle cx={-50} cy={12} r={32} fill="#fff" /><rect x={-70} y={10} width={150} height={34} rx={17} fill="#fff" /></g>; }) : null}
      {sky === 'day' ? [0, 1, 2].map((i) => { const bx = ((t * 40 + i * 70) % (W + 300)) - 100; return <path key={i} d={`M${bx} ${200 + i * 26} q12 -${10 + Math.sin(t * 8 + i) * 6} 24 0 q12 -${10 + Math.sin(t * 8 + i) * 6} 24 0`} fill="none" stroke={C.ink} strokeWidth={3} opacity={0.6} />; }) : null}
      {/* far hills, lighter than the ground */}
      <path d={`M0 ${HORIZON} C300 ${HORIZON - 120} 520 ${HORIZON - 40} 760 ${HORIZON - 90} C1040 ${HORIZON - 150} 1300 ${HORIZON - 30} 1560 ${HORIZON - 100} C1740 ${HORIZON - 140} 1860 ${HORIZON - 70} ${W} ${HORIZON - 90} L${W} ${HORIZON + 40} L0 ${HORIZON + 40} Z`} fill={g[2]} opacity={sky === 'night' ? 0.35 : 0.9} />
      {items.filter((i) => i.far).map((it, i) => <Item key={`f${i}`} it={it} t={t} />)}
      <path d={`M0 ${HORIZON + 30} C400 ${HORIZON - 20} 800 ${HORIZON + 40} 1200 ${HORIZON + 6} C1500 ${HORIZON - 16} 1760 ${HORIZON + 30} ${W} ${HORIZON + 10} L${W} ${H} L0 ${H} Z`} fill={g[0]} strokeWidth={4} {...ink} />
      <path d={`M0 ${EXT_GROUND + 60} C500 ${EXT_GROUND + 20} 1300 ${EXT_GROUND + 90} ${W} ${EXT_GROUND + 40} L${W} ${H} L0 ${H} Z`} fill={g[1]} opacity={0.8} />
      <rect x={0} y={HORIZON} width={W} height={H - HORIZON} fill="url(#groundShade)" />
      {/* ground detail: darker patches, and tufts on grass or ripples on sand */}
      {[...Array(9)].map((_, i) => <ellipse key={`gp${i}`} cx={(i * 463 + 180) % W} cy={HORIZON + 110 + ((i * 97) % 280)} rx={70 + (i % 3) * 30} ry={9 + (i % 2) * 4} fill={g[1]} opacity={0.55} />)}
      {[...Array(16)].map((_, i) => { const x = (i * 311 + 90) % W; const y = HORIZON + 90 + ((i * 131) % 320); return (set.ground ?? 'grass') === 'grass' ? <path key={`gt${i}`} d={`M${x - 9} ${y - 12} L${x} ${y} L${x + 9} ${y - 13} M${x} ${y} L${x} ${y - 16}`} fill="none" stroke="#6f8f44" strokeWidth={3} strokeLinecap="round" opacity={0.8} /> : <path key={`gt${i}`} d={`M${x - 40} ${y} q20 -8 40 0 q20 8 40 0`} fill="none" stroke={g[1]} strokeWidth={3} strokeLinecap="round" opacity={0.9} />; })}
      {items.filter((i) => !i.far).map((it, i) => <Item key={`n${i}`} it={it} t={t} />)}
      {sky !== 'day' ? <rect width={W} height={H} fill={sky === 'night' ? '#0b1030' : '#5a2f4a'} opacity={sky === 'night' ? 0.42 : 0.16} /> : null}
      {sky === 'night' ? items.filter((i) => i.kind === 'campfire').map((it, i) => <circle key={`g${i}`} cx={it.x} cy={HORIZON + 40} r={430 + Math.sin(t * 9) * 14} fill="url(#fireGlow)" />) : null}
    </g>
  );
};

export const SetFront: React.FC<{set: SetSpec}> = ({set}) => (
  <g>
    {(set.fg ?? []).map((f, i) => (
      <Foreground key={i} fg={f} />
    ))}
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
  </defs>
);
