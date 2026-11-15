import {useId} from 'react';
import {C, RIG, FOREGROUND} from './theme';
import {Prop, PROPS} from './props';
import {ROOMS, FOREGROUND_ITEMS, type RoomName, type RoomSet} from './roomRecipes';
import {darker as dk, lighter as lt} from './Wardrobe';
import {AmbientRoom, RoomLight, roomHas, swayDeg} from './Ambient';

// Interior sets. One true one-point-perspective box (vanishing point 960,390), dressed per room by a style row:
// floor, wall treatment and ceiling. Furniture is drawn in two tones with a shaded side and a contact shadow,
// light from the upper left. Wall pieces have their origin at their centre, floor pieces at the floor under them.

const p = RIG.costume;
const VP = {x: 960, y: 390};
const BL = 290, BR = 1630, BT = 120, BB = 625; // back wall
const floorY = (x: number) => BB + Math.abs(x - (x < 960 ? BL : BR)) * (235 / 670); // floor edge of a side wall at x
const ceilY = (x: number) => BT - Math.abs(x - (x < 960 ? BL : BR)) * (270 / 670);
const many = (count: number, fn: (i: number) => React.ReactNode) => Array.from({length: count}, (_, i) => <g key={i}>{fn(i)}</g>);

type Floor = 'wood' | 'tile' | 'carpet' | 'stage' | 'checker' | 'concrete' | 'marble';
type Wall = 'wainscot' | 'panel' | 'plain' | 'studio' | 'tile' | 'stripe' | 'block';
type Ceil = 'cornice' | 'strip' | 'truss' | 'beam' | 'coffer';
type Style = {floor: Floor; wall: Wall; ceil: Ceil; carpet?: string};
const st = (floor: Floor, wall: Wall, ceil: Ceil, carpet?: string): Style => ({floor, wall, ceil, carpet});
const STYLE: Record<RoomName, Style> = {
  oval_office: st('carpet', 'wainscot', 'cornice', '#c9b98f'), cabinet_room: st('carpet', 'wainscot', 'cornice', '#8f5f52'),
  legislature_chamber: st('carpet', 'panel', 'coffer', '#7a4a4a'), parliament_benches: st('carpet', 'panel', 'beam', '#5d7a5c'),
  senate_floor: st('carpet', 'panel', 'coffer', '#516a8c'), hearing_room: st('carpet', 'panel', 'strip', '#6e6a78'),
  courtroom: st('wood', 'panel', 'coffer'), supreme_bench: st('marble', 'panel', 'coffer'),
  press_briefing_room: st('carpet', 'wainscot', 'strip', '#56688a'), debate_stage: st('stage', 'studio', 'truss'),
  tv_studio: st('stage', 'studio', 'truss'), newsroom: st('carpet', 'plain', 'strip', '#6f7f93'),
  campaign_hq: st('wood', 'plain', 'strip'), polling_place: st('wood', 'stripe', 'strip'),
  war_room: st('concrete', 'studio', 'truss'), boardroom: st('carpet', 'plain', 'strip', '#7d8894'),
  trading_floor: st('carpet', 'studio', 'truss', '#3f4a66'), bank_lobby: st('marble', 'wainscot', 'cornice'),
  bank_vault: st('concrete', 'block', 'strip'), central_bank_hall: st('marble', 'wainscot', 'coffer'),
  prison_cell: st('concrete', 'block', 'strip'), hospital_ward: st('tile', 'tile', 'strip'),
  factory_floor: st('concrete', 'block', 'truss'), kitchen_table: st('checker', 'tile', 'beam'),
  living_room_tv: st('wood', 'stripe', 'cornice'), diner: st('checker', 'tile', 'strip'),
  classroom: st('wood', 'plain', 'strip'), airport_lounge: st('tile', 'plain', 'strip'),
  church_sanctuary: st('wood', 'wainscot', 'beam'), hotel_room: st('carpet', 'stripe', 'cornice', '#6d5a72'),
  reception_room: st('wood', 'wainscot', 'cornice'), school_gym: st('wood', 'block', 'truss'), speech_hall: st('marble', 'wainscot', 'coffer'),
};

const WOOD = '#a8713a', WOOD_D = '#7d5230', WOOD_L = '#c58d54';

function piece(n: string, a: string, t: number, light?: string) {
  const box = (x: number, y: number, w: number, h: number, fill: string, r = 3, sw?: number) => <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} strokeWidth={sw} />;
  const line = (d: string, c: string = C.ink, w = 4) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
  const shape = (d: string, c: string, sw?: number) => <path d={d} fill={c} strokeWidth={sw} />;
  const flat = (d: string, c: string, o = 1) => <path d={d} fill={c} stroke="none" opacity={o} />;
  const circle = (x: number, y: number, r: number, c: string) => <circle cx={x} cy={y} r={r} fill={c} />;
  const shadow = (w: number, y = 4) => <ellipse cx={8} cy={y} rx={w} ry={w * 0.09 + 5} fill={C.ink} opacity={0.16} stroke="none" />;
  if (!['window', 'desk', 'chair', 'monitor', 'flag', 'plant', 'clock', 'camera', 'bed', 'bench', 'sofa'].includes(n) && Object.hasOwn(PROPS, n)) return <Prop name={n} />;
  switch (n) {
    case 'window': return <>
      {box(-160, -146, 320, 284, lt(WOOD, 0.55), 6)}
      {box(-138, -126, 276, 236, '#a9d3e6', 2)}
      {flat('M-138 34 Q-90 -4 -40 30 Q10 -10 60 22 Q100 2 138 26 V110 H-138Z', p.moss, 0.9)}
      {flat('M-138 70 Q-60 44 0 66 Q70 42 138 62 V110 H-138Z', dk(p.moss, 0.2), 0.9)}
      {flat('M-96 -92 q14 -18 40 -8 q22 -14 40 6 Z M30 -60 q12 -14 32 -6 q18 -10 30 6Z', C.white, 0.75)}
      {flat('M-138 -126 L-60 -126 L-138 -20Z', C.white, 0.22)}
      {line('M0 -126V110 M-138 -8H138', lt(WOOD, 0.55), 12)}
      {line('M0 -126V110 M-138 -8H138', C.ink, 2)}
      {shape('M-176 110 H176 L168 132 H-168Z', lt(WOOD, 0.4))}
      {shape(`M-176 -162 H-128 Q-120 -40 -150 ${120} H-176Z`, a)}{shape(`M176 -162 H128 Q120 -40 150 ${120} H176Z`, a)}
      {line('M-156 -150 Q-150 -40 -164 100 M156 -150 Q150 -40 164 100', dk(a, 0.3), 3)}
      {box(-186, -172, 372, 16, WOOD_D, 5)}
    </>;
    case 'flag': return <>
      {shadow(40)}
      {shape('M-34 0 Q0 -22 34 0Z', p.gold)}
      {line('M0 -8V-340', C.ink, 13)}{line('M0 -8V-340', WOOD_L, 7)}
      {shape(`M6 -330 Q${70 + 6 * Math.sin(t * 2)} -350 104 -300 Q${116 + 4 * Math.sin(t * 2 + 1)} -220 84 -150 Q66 -110 74 -76 Q40 -96 6 -84Z`, a)}
      {line(`M34 -318 Q52 -220 30 -110 M70 -308 Q86 -220 60 -120`, dk(a, 0.3), 3)}
      {shape('M6 -330 L44 -334 L30 -250 L6 -240Z', dk(a, 0.18), 0)}
      {shape('M0 -372 L10 -350 L0 -338 L-10 -350Z', p.gold)}
    </>;
    case 'ovalrug': return <>
      <ellipse rx={345} ry={79} fill={a} />
      <ellipse rx={318} ry={66} fill="none" stroke={lt(a, 0.5)} strokeWidth={8} />
      <ellipse rx={290} ry={54} fill="none" stroke={dk(a, 0.25)} strokeWidth={3} />
      {many(12, (i) => <circle cx={Math.cos(i * Math.PI / 6) * 304} cy={Math.sin(i * Math.PI / 6) * 60} r={5} fill={p.gold} stroke="none" />)}
      <ellipse rx={92} ry={24} fill={lt(a, 0.35)} strokeWidth={3} />
      {shape('M-32 0L0 -14 32 0 0 14Z', p.gold, 3)}
    </>;
    case 'chair': return <>
      {shadow(58)}
      {line('M-44 -34V0 M44 -34V0', C.ink, 13)}{line('M-44 -34V0 M44 -34V0', WOOD_D, 7)}
      {shape('M-50 -162 Q0 -180 50 -162 L54 -50 H-54Z', a)}
      {flat('M22 -168 Q40 -166 50 -160 L54 -52 H26Z', C.ink, 0.14)}
      {line('M-34 -140 Q0 -150 34 -140 M-36 -70 H36', dk(a, 0.3), 3)}
      {many(3, (i) => <circle cx={-24 + i * 24} cy={-108} r={3.5} fill={dk(a, 0.35)} stroke="none" />)}
      {shape('M-62 -58 H62 L58 -30 H-58Z', lt(a, 0.15))}
      {line('M-62 -96 V-52 M62 -96 V-52', C.ink, 12)}{line('M-62 -96 V-52 M62 -96 V-52', WOOD, 6)}
    </>;
    case 'desk': case 'conference': case 'arcdesk': {
      if (n === 'conference') return <>
        {shadow(210)}
        {line('M-168 -78V0 M168 -78V0 M-110 -100V-30 M110 -100V-30', C.ink, 20)}{line('M-168 -78V0 M168 -78V0', WOOD_D, 13)}{line('M-110 -100V-30 M110 -100V-30', dk(WOOD_D, 0.3), 13)}
        {shape('M-222 -96 L-154 -156 H154 L222 -96Z', WOOD_L)}
        {flat('M-150 -148 H-40 L-90 -104 H-204Z', C.white, 0.16)}
        {shape('M-222 -96 H222 L216 -76 H-216Z', WOOD)}
        {line('M-120 -128 H120', dk(WOOD_L, 0.25), 3)}
      </>;
      if (n === 'arcdesk') return <>
        {shadow(220)}
        {shape('M-232 -102 Q0 -168 232 -102 L212 -80 Q0 -118 -212 -80Z', WOOD_L)}
        {shape('M-232 -102 Q0 -140 232 -102 L216 0 Q0 -27 -216 0Z', WOOD)}
        {flat('M80 -131 Q160 -122 232 -102 L216 0 Q150 -16 80 -22Z', C.ink, 0.15)}
        {many(5, (i) => line(`M${-160 + i * 80} ${-112 - (1 - ((i - 2) / 2) ** 2) * 14} v${88}`, WOOD_D, 3))}
        {line('M-222 -84 Q0 -122 222 -84', a, 7)}
        {shape('M-224 -14 Q0 -42 224 -14 L216 0 Q0 -27 -216 0Z', WOOD_D)}
      </>;
      return <>
        {shadow(180)}
        {shape('M-184 -100 L-158 -128 H158 L184 -100Z', WOOD_L)}
        {flat('M-150 -124 H-70 L-104 -104 H-176Z', C.white, 0.18)}
        {shape('M-180 -100 H180 V0 H-180Z', WOOD)}
        {flat('M70 -100 H180 V0 H70Z', C.ink, 0.13)}
        {shape('M-184 -100 H184 V-88 H-184Z', WOOD_D)}
        {line('M-140 -70 V-18 H-20 V-70Z M20 -70 V-18 H140 V-70Z', WOOD_D, 3)}
        {line('M-140 -44 H-20 M20 -44 H140', WOOD_D, 2.5)}
        {many(4, (i) => <circle cx={[-80, -80, 80, 80][i]} cy={[-57, -31, -57, -31][i]} r={4} fill={p.gold} strokeWidth={1.5} />)}
        {shape('M-180 -10 H180 V0 H-180Z', WOOD_D)}
      </>;
    }
    case 'bench': case 'booth': case 'sofa': return <>
      {shadow(190)}
      {line('M-150 -16V0 M150 -16V0', C.ink, 16)}{line('M-150 -16V0 M150 -16V0', WOOD_D, 9)}
      {shape('M-180 -150 Q0 -162 180 -150 L184 -50 H-184Z', a)}
      {flat('M90 -156 Q140 -154 180 -150 L184 -50 H96Z', C.ink, 0.13)}
      {line('M-60 -150 V-58 M60 -150 V-58', dk(a, 0.3), 3)}
      {many(6, (i) => <circle cx={-150 + i * 60} cy={-104} r={3.5} fill={dk(a, 0.35)} stroke="none" />)}
      {shape('M-192 -66 H192 Q198 -40 190 -16 H-190 Q-198 -40 -192 -66Z', lt(a, 0.14))}
      {line('M-170 -44 H170', dk(a, 0.25), 3)}
      {n !== 'bench' && <>{shape('M-206 -112 Q-180 -120 -176 -96 V-16 H-206Z', dk(a, 0.1))}{shape('M206 -112 Q180 -120 176 -96 V-16 H206Z', dk(a, 0.22))}</>}
      {n === 'booth' && <>{line('M0 -66V0', C.ink, 18)}{line('M0 -66V0', p.steel, 11)}{shape('M-136 -92 H136 L130 -72 H-130Z', p.linen)}{flat('M-110 -90 h60 l-6 14 h-58Z', C.white, 0.5)}</>}
    </>;
    case 'gallery': case 'jury': case 'rail': return <>
      {flat('M-216 -62 H216 V28 H-216Z', C.ink, 0.1)}
      {many(12, (i) => <path d={`M${-204 + i * 37} 26 v-30 q-9 -20 0 -40 v-16 h10 v16 q9 20 0 40 v30Z`} fill={i > 7 ? WOOD : WOOD_L} strokeWidth={2.5} />)}
      {shape('M-226 -78 H226 V-58 H-226Z', WOOD_D)}{flat('M-220 -76 H220 V-70 H-220Z', C.white, 0.2)}
      {shape('M-222 24 H222 V40 H-222Z', WOOD_D)}
    </>;
    case 'panel': case 'chalkboard': case 'board': return <>
      {box(-224, -113, 448, 226, WOOD_D, 4)}
      {box(-208, -98, 416, 196, n === 'chalkboard' ? '#3d6b55' : n === 'board' ? p.linen : a, 2)}
      {flat('M-208 -98 H-90 L-208 20Z', C.white, 0.1)}
      {n === 'board' && many(7, (i) => <g transform={`rotate(${(i % 3 - 1) * 4} ${-160 + i * 52} ${-30 + (i % 2) * 50})`}>{box(-178 + i * 52, -52 + (i % 2) * 52, 40, 34, [a, p.gold, p.blue, p.red][i % 4], 1, 2.5)}<circle cx={-158 + i * 52} cy={-48 + (i % 2) * 52} r={3.5} fill={p.red} stroke="none" /></g>)}
      {n === 'board' && line('M-150 -20 L-110 30 L-50 -22 L10 26 L60 -18', p.red, 2.5)}
      {n === 'chalkboard' && <>{line('M-170 38L-104 -32 -46 38Z M22 -30H136 M22 -4H101 M22 22H120', '#e8efe6', 5)}{box(-60, 100, 60, 10, C.white, 2, 2)}{box(40, 100, 44, 12, WOOD_L, 2, 2)}</>}
      {n === 'panel' && <>{line('M-208 -40 H208', dk(a, 0.25), 3)}{line('M-196 -86 H196 V86 H-196Z', lt(a, 0.3), 4)}</>}
      {box(-232, 110, 464, 14, WOOD, 3)}
    </>;
    case 'curtain': return <>
      {box(-310, -143, 620, 286, a, 2)}
      {many(13, (i) => <path d={`M${-290 + i * 46} -138 q20 136 2 278 h22 q16 -140 -2 -278Z`} fill={dk(a, 0.2)} stroke="none" />)}
      {many(13, (i) => <path d={`M${-304 + i * 46} -138 q12 136 0 278`} fill="none" stroke={lt(a, 0.3)} strokeWidth={4} opacity={0.7} />)}
      {flat('M150 -143 H310 V143 H150Z', C.ink, 0.12)}
      {shape('M-326 -168 H326 V-128 Q0 -108 -326 -128Z', dk(a, 0.3))}
      {line('M-326 -134 Q0 -114 326 -134', p.gold, 6)}
      {many(9, (i) => <path d={`M${-296 + i * 74} -122 v16`} stroke={p.gold} strokeWidth={5} />)}
    </>;
    case 'monitor': case 'ticker': case 'departures': return <>
      {box(-162, -88, 324, 176, '#2b2a30', 10)}
      {box(-148, -74, 296, 148, '#1e2a44', 3, 2)}
      {n === 'monitor' ? <>
        {flat('M-146 60L-90 22 -52 36 8 -30 58 -2 146 -56V72H-146Z', a, 0.85)}
        {line('M-146 60L-90 22 -52 36 8 -30 58 -2 146 -56', lt(a, 0.5), 4)}
        {line('M-128 -52H-56 M-128 -36H-84', '#e8eef5', 6)}
        {box(70, -62, 62, 22, p.red, 3, 0)}
      </> : many(15, (i) => <>{box(-136 + (i % 5) * 56, -56 + Math.floor(i / 5) * 42, 40, 12, [p.moss, p.gold, p.red][(i * 7) % 3], 2, 0)}{box(-136 + (i % 5) * 56, -38 + Math.floor(i / 5) * 42, 26 + (i % 3) * 6, 6, '#8fa3c4', 2, 0)}</>)}
      {flat('M-148 -74 H-40 L-148 34Z', C.white, 0.07)}
      {circle(146, 80, 3.5, Math.sin(t * 2) > 0 ? p.gold : p.red)}
    </>;
    case 'clock': return <>
      {circle(0, 0, 70, WOOD_D)}{circle(0, 0, 58, '#fbf3e0')}
      {many(12, (i) => <g transform={`rotate(${i * 30})`}>{line(`M0 -52V${i % 3 ? -46 : -40}`, C.ink, i % 3 ? 2.5 : 4.5)}</g>)}
      {line('M0 0 L-18 -18 M0 0 L22 -30', C.ink, 5)}
      <g transform={`rotate(${t * 6})`}>{line('M0 8V-44', p.red, 2.5)}</g>
      {circle(0, 0, 5, C.ink)}
    </>;
    case 'camera': return <>
      {shadow(70)}
      {line('M0 -124V-90L-68 0 M0 -90L64 0 M0 -90V0', C.ink, 12)}{line('M0 -124V-90L-68 0 M0 -90L64 0 M0 -90V0', '#6a6a70', 5)}
      {box(-76, -210, 150, 86, '#3a3d48', 9)}
      {flat('M20 -206 H68 V-128 H20Z', C.ink, 0.25)}
      {shape('M74 -190 L118 -206 V-134 L74 -148Z', '#25262c')}{circle(118, -170, 20, '#25262c')}{circle(118, -170, 11, '#7fb6d6')}
      {box(-60, -232, 54, 24, '#25262c', 5)}
      {circle(-52, -192, 7, Math.sin(t * 4) > 0 ? p.red : dk(p.red, 0.4))}
      {line('M-30 -150 H40', '#8a8d99', 4)}
    </>;
    case 'spot': case 'pendant': return <>
      {flat('M-50 6 L-150 330 H150 L50 6Z', '#fff3c4', n === 'spot' ? 0.1 : 0.07)}
      {line('M0 -180V-44', C.ink, 5)}
      {shape('M-54 4 Q-50 -52 0 -54 Q50 -52 54 4Z', a)}{flat('M10 -52 Q48 -46 54 4 H16Z', C.ink, 0.16)}
      {shape('M-40 4 H40 Q30 22 0 22 Q-30 22 -40 4Z', '#fff3c4')}
    </>;
    case 'column': return <>
      {shadow(60)}
      {shape('M-44 -384 H44 L48 -30 H-48Z', '#f3ead6')}
      {flat('M10 -384 H44 L48 -30 H12Z', C.ink, 0.13)}
      {line('M-26 -372V-40 M-6 -372V-40 M14 -372V-40 M32 -372V-40', '#c9bb9c', 3)}
      {shape('M-70 -416 H70 L58 -384 H-58Z', '#f8f0de')}{shape('M-62 -428 H62 V-412 H-62Z', '#e6d9bd')}
      {shape('M-58 -32 H58 L68 -8 H-68Z', '#f8f0de')}{shape('M-74 -10 H74 V4 H-74Z', '#e6d9bd')}
    </>;
    case 'deposit': case 'cupboards': return <>
      {box(-206, -148, 412, 296, n === 'deposit' ? '#7c8794' : WOOD, 4)}
      {many(n === 'deposit' ? 24 : 8, (i) => {
        const cols = n === 'deposit' ? 6 : 4, w = 396 / cols, h = n === 'deposit' ? 68 : 138;
        const x = -198 + (i % cols) * w, y = -140 + Math.floor(i / cols) * (h + 4);
        return <>{box(x + 3, y + 3, w - 6, h - 6, n === 'deposit' ? (i % 7 === 3 ? '#b7c1cc' : '#a3adb9') : lt(p.linen, 0.2), 3, 2.5)}
          {n === 'deposit' ? <><circle cx={x + w / 2} cy={y + h / 2} r={6} fill={p.gold} strokeWidth={2} />{line(`M${x + 12} ${y + 14}h${w - 24}`, '#6c7683', 2)}</> : <>{line(`M${x + 12} ${y + 12} h${w - 24} v${h - 24} h${-(w - 24)}Z`, '#d9cdb2', 3)}<circle cx={x + (i % 2 ? 14 : w - 14)} cy={y + h / 2} r={5} fill={p.gold} strokeWidth={2} /></>}</>;
      })}
      {flat('M90 -148 H206 V148 H90Z', C.ink, 0.1)}
    </>;
    case 'bars': return <>
      {box(-122, -166, 244, 332, '#3b3f4d', 2)}
      {many(7, (i) => <>{line(`M${-108 + i * 36} -160V160`, C.ink, 13)}{line(`M${-108 + i * 36} -160V160`, '#aab3bd', 7)}</>)}
      {line('M-122 -40 H122', C.ink, 16)}{line('M-122 -40 H122', '#8d97a2', 10)}
      {box(64, -66, 46, 52, '#6c7683', 4)}{circle(87, -40, 7, C.ink)}
    </>;
    case 'bed': return <>
      {shadow(160, 10)}
      {line('M-146 -20V10 M146 -20V10', C.ink, 13)}{line('M-146 -20V10 M146 -20V10', '#9aa4ae', 7)}
      {shape('M-166 -128 Q-156 -140 -146 -128 V-20 H-166Z', '#9aa4ae')}{line('M-166 -92 H-146', C.ink, 3)}
      {box(-160, -58, 320, 44, '#8d97a2', 6)}
      {shape('M-158 -90 H158 Q164 -70 158 -50 H-158Z', '#f6f1e6')}
      {shape('M-150 -116 Q-112 -126 -76 -114 Q-70 -98 -78 -86 H-148Z', C.white)}
      {shape('M-50 -92 H160 Q166 -70 160 -48 H-50 Q-40 -70 -50 -92Z', a)}
      {line('M-20 -90 Q-12 -70 -20 -50 M70 -90 Q78 -70 70 -50', dk(a, 0.3), 3)}
      {flat('M90 -92 H160 Q166 -70 160 -48 H90Z', C.ink, 0.12)}
    </>;
    case 'iv': return <>
      {shadow(40)}
      {line('M0 -256V0 M-40 0H40 M-34 -256H24', C.ink, 9)}{line('M0 -256V0 M-40 0H40 M-34 -256H24', '#b9c2cb', 4)}
      {shape('M-52 -248 H-12 V-196 Q-32 -176 -52 -196Z', '#bfe3f2')}{flat('M-52 -216 H-12 V-196 Q-32 -176 -52 -196Z', '#7fb6d6')}
      {line('M-32 -180 Q-44 -110 -84 -70', '#7fb6d6', 3)}
    </>;
    case 'sink': return <>
      {shadow(110)}
      {shape('M-96 -70 H96 L84 0 H-84Z', '#8d97a2')}
      {shape('M-116 -126 H116 Q120 -84 96 -70 H-96 Q-120 -84 -116 -126Z', '#f3f1ec')}
      {shape('M-86 -112 H86 Q84 -88 64 -84 H-64 Q-84 -88 -86 -112Z', '#c9d3da', 3)}
      {line('M0 -126 V-164 Q0 -182 22 -180 V-166', C.ink, 12)}{line('M0 -126 V-164 Q0 -182 22 -180 V-166', '#b9c2cb', 6)}
      {circle(-34, -136, 8, '#b9c2cb')}{circle(34, -136, 8, '#b9c2cb')}
      {box(-70, -300, 140, 110, '#bfe3f2', 4)}{flat('M-70 -300 H-10 L-70 -230Z', C.white, 0.4)}
    </>;
    case 'stove': return <>
      {shadow(118)}
      {box(-116, -128, 232, 128, '#f3f1ec', 6)}{flat('M50 -128 H116 V0 H50Z', C.ink, 0.1)}
      {box(-116, -146, 232, 22, '#3a3d48', 4)}
      {many(4, (i) => <ellipse cx={-72 + i * 48} cy={-136} rx={17} ry={5} fill="#17181c" stroke="#8d97a2" strokeWidth={2} />)}
      {box(-88, -82, 176, 66, '#2b2f3a', 6)}{flat('M-80 -76 H-10 L-60 -24 H-80Z', C.white, 0.14)}
      {line('M-76 -96 H76', '#b9c2cb', 7)}
      {many(4, (i) => <circle cx={-66 + i * 44} cy={-112} r={6} fill={p.red} strokeWidth={2} />)}
      {shape('M-32 -182 H32 L26 -146 H-26Z', p.red)}{line('M32 -172 H52', C.ink, 6)}
      {many(2, (i) => <path d={`M${-10 + i * 20} -190 q-8 -14 0 -26 q8 -12 0 -24`} fill="none" stroke="#e8eef5" strokeWidth={4} opacity={0.55 + 0.25 * Math.sin(t * 2 + i)} />)}
    </>;
    case 'machine': return <>
      {shadow(120)}
      {box(-118, -150, 236, 150, '#7f8fa0', 6)}{flat('M50 -150 H118 V0 H50Z', C.ink, 0.14)}
      {box(-96, -128, 110, 66, '#1e2a44', 4)}{line('M-86 -86 l22 -22 18 12 22 -18 20 10', p.moss, 4)}
      {box(30, -128, 70, 40, '#3a3d48', 4)}
      {many(3, (i) => <circle cx={44 + i * 21} cy={-108} r={7} fill={[p.red, p.gold, p.moss][i]} strokeWidth={2} opacity={i === Math.floor(t * 2) % 3 ? 1 : 0.55} />)}
      {circle(64, -52, 22, '#b9c2cb')}<g transform={`rotate(${t * 80} 64 -52)`}>{line('M64 -72V-32 M44 -52H84', C.ink, 4)}</g>
      {line('M-100 -40 H10 M-100 -22 H10', dk('#7f8fa0', 0.3), 4)}
      {shape('M-60 -206 H-20 V-150 H-60Z', '#5d6b7a')}
      {many(3, (i) => <circle cx={-40 + Math.sin(t + i) * 8} cy={-224 - i * 30 - ((t * 18) % 30)} r={12 + i * 6} fill="#e8eef5" stroke="none" opacity={0.4 - i * 0.1} />)}
      {box(-126, -12, 252, 14, '#f2c230', 3)}{many(6, (i) => <path d={`M${-118 + i * 42} 2 l14 -14 h14 l-14 14Z`} fill={C.ink} stroke="none" />)}
    </>;
    case 'conveyor': return <>
      {shadow(300, 66)}
      {line('M-250 11V65 M250 11V65 M0 11V65', C.ink, 18)}{line('M-250 11V65 M250 11V65 M0 11V65', '#6c7683', 10)}
      {box(-312, -62, 624, 74, '#3a3d48', 34)}
      {box(-290, -54, 580, 20, '#55596a', 10, 2)}
      {many(14, (i) => <g>{circle(-278 + i * 42, -14, 15, '#aab3bd')}<g transform={`rotate(${t * 120} ${-278 + i * 42} -14)`}>{line(`M${-278 + i * 42} -24v20`, C.ink, 3)}</g></g>)}
      {many(4, (i) => { const x = ((i * 160 + t * 60) % 600) - 300; return <g transform={`translate(${x} -62)`}>{box(-30, -46, 60, 46, '#c9a06a', 3)}{line('M-30 -28 H30 M0 -46 V-28', WOOD_D, 3)}</g>; })}
    </>;
    case 'barrier': return <>
      {[-166, 166].map((x) => <g key={x}><ellipse cx={x} cy={2} rx={26} ry={8} fill={C.ink} opacity={0.16} stroke="none" />{shape(`M${x - 22} 0 Q${x} -16 ${x + 22} 0Z`, p.gold)}{line(`M${x} -6V-100`, C.ink, 13)}{line(`M${x} -6V-100`, p.gold, 7)}{circle(x, -106, 12, p.gold)}</g>)}
      {line('M-160 -92Q0 -22 160 -92', C.ink, 16)}{line('M-160 -92Q0 -22 160 -92', a, 10)}
    </>;
    case 'plant': return <>
      {shadow(70, 12)}
      {many(9, (i) => <g transform={`rotate(${(i - 4) * 17} 0 -72)`}>{shape('M0 -69Q-52 -136 -6 -222Q30 -160 0 -69Z', i % 2 ? p.moss : dk(p.moss, 0.2))}{line('M-2 -80 Q-10 -150 -5 -205', dk(p.moss, 0.4), 2.5)}</g>)}
      {shape('M-70 -72H70L52 12H-52Z', '#c97b4f')}{flat('M20 -72 H70 L52 12 H16Z', C.ink, 0.15)}
      {shape('M-78 -84 H78 V-64 H-78Z', '#dd9265')}
    </>;
    case 'banner': return <>
      {line('M-150 -74 H150', C.ink, 12)}{line('M-150 -74 H150', WOOD_L, 6)}
      {shape('M-133 -70H133V60L0 96 -133 60Z', a)}{flat('M40 -70 H133 V60 L40 86Z', C.ink, 0.12)}
      {line('M-112 -50 H112 V48 L0 76 L-112 48Z', lt(a, 0.4), 4)}
      {shape('M0 -30 l10 22 h24 l-19 15 7 24 -22 -14 -22 14 7 -24 -19 -15 h24Z', p.gold, 3)}
    </>;
    case 'boxes': return <>
      {shadow(90, 24)}
      {box(-86, -10, 160, 34, '#c9a06a', 2)}{box(-70, -44, 140, 34, '#d6b07a', 2)}{box(-40, -76, 90, 32, '#c9a06a', 2)}
      {line('M-6 -10V24 M0 -44V-10 M5 -76V-44', WOOD_D, 5)}
      {box(20, -34, 34, 14, C.white, 1, 2)}
    </>;
    case 'arched_window': {
      const cols = [p.red, p.blue, p.gold, p.moss];
      return <>
        {shape('M-82 156 V-60 Q-82 -176 0 -176 Q82 -176 82 -60 V156Z', lt(WOOD, 0.5))}
        {shape('M-62 140 V-56 Q-62 -150 0 -152 Q62 -150 62 -56 V140Z', '#2b2a30')}
        {many(5, (i) => <path d={`M0 -56 L${-60 * Math.cos(i * Math.PI / 5)} ${-56 - 96 * Math.sin(i * Math.PI / 5)} L${-60 * Math.cos((i + 1) * Math.PI / 5)} ${-56 - 96 * Math.sin((i + 1) * Math.PI / 5)}Z`} fill={cols[i % 4]} strokeWidth={2.5} />)}
        {many(18, (i) => <rect x={-58 + (i % 3) * 38.7} y={-52 + Math.floor(i / 3) * 31.5} width={38.7} height={31.5} fill={cols[(i * 5 + Math.floor(i / 3)) % 4]} strokeWidth={2.5} />)}
        {flat('M-58 -52 H-6 L-58 100Z', C.white, 0.2)}
        {line('M0 -152V140', C.ink, 5)}
        {box(-96, 150, 192, 14, WOOD_D, 3)}
      </>;
    }
    case 'cross': return <>
      {flat('M-60 -90 H60 V-50 H-60Z', p.gold, 0.18)}
      {shape('M-18 -140 H18 V-58 H72 V-22 H18 V120 H-18 V-22 H-72 V-58 H-18Z', WOOD_L)}
      {flat('M0 -140 H18 V-58 H72 V-22 H18 V120 H0Z', C.ink, 0.15)}
      {line('M0 -126V106 M-58 -40H58', p.gold, 5)}
    </>;
    case 'pew': return <>
      {shadow(190)}
      {shape('M-196 -126 Q0 -138 196 -126 L200 -54 H-200Z', WOOD)}
      {shape('M-200 -142 Q0 -154 200 -142 V-120 Q0 -132 -200 -120Z', WOOD_L)}
      {line('M-120 -112 V-66 M0 -114 V-66 M120 -112 V-66', WOOD_D, 3)}
      {flat('M110 -140 Q160 -140 200 -142 L200 -54 H116Z', C.ink, 0.14)}
      {shape('M-196 -54 H196 V-28 H-196Z', WOOD_D)}
      {shape('M-210 -150 H-186 V0 H-210Z', WOOD_D)}{shape('M186 -150 H210 V0 H186Z', dk(WOOD_D, 0.2))}
      {box(-60, -46, 70, 12, a, 2, 2.5)}
    </>;
    case 'hotel_bed': return <>
      {shadow(200, 10)}
      {box(-190, -222, 380, 164, WOOD_D, 10)}
      {box(-170, -204, 340, 128, dk(a, 0.15), 8, 3)}
      {many(4, (i) => <path d={`M${-120 + i * 80} -196 V-84`} fill="none" stroke={lt(a, 0.3)} strokeWidth={3} />)}
      {many(8, (i) => circle(-120 + (i % 4) * 80, -160 + Math.floor(i / 4) * 52, 5, p.gold))}
      {shape('M-176 -88 H176 L182 -20 H-182Z', '#f6f1e6')}
      {shape('M-150 -134 Q-100 -150 -34 -134 Q-24 -112 -36 -90 H-148Z', C.white)}{shape('M34 -134 Q100 -150 150 -134 Q158 -112 148 -90 H36Z', C.white)}
      {shape('M-180 -78 H180 L186 -10 H-186Z', a)}
      {shape('M-180 -78 H180 L182 -52 H-182Z', lt(a, 0.45))}
      {flat('M90 -78 H180 L186 -10 H100Z', C.ink, 0.13)}
      {box(-192, -34, 384, 38, WOOD, 6)}
      {line('M-170 -16 H170', WOOD_D, 3)}
    </>;
    case 'bedside_lamp': return <>
      {shadow(60)}
      {box(-48, -96, 96, 96, WOOD, 4)}{flat('M16 -96 H48 V0 H16Z', C.ink, 0.13)}
      {box(-40, -88, 80, 40, WOOD_L, 3, 3)}{circle(0, -68, 5, p.gold)}
      {line('M-40 -42 H40', WOOD_D, 3)}
      {shape('M-26 -96 Q0 -108 26 -96Z', p.steel)}{line('M0 -102V-150', C.ink, 9)}{line('M0 -102V-150', p.gold, 4)}
      {shape('M-40 -150 L-26 -204 H26 L40 -150Z', light === 'night' || light === 'evening' || light === 'lamplit' ? '#ffe9a8' : '#f3e3b8')}
      {flat('M8 -204 H26 L40 -150 H14Z', C.ink, 0.12)}
    </>;
    case 'desk_lamp': return <>
      {shape('M-30 0 Q0 -22 30 0Z', '#3a3d48')}
      {line('M0 -8 L-26 -76 L22 -128', C.ink, 9)}{line('M0 -8 L-26 -76 L22 -128', p.steel, 4)}
      {shape('M6 -142 L46 -126 L58 -96 L22 -112Z', light === 'night' || light === 'evening' || light === 'lamplit' ? '#ffe9a8' : p.gold)}
    </>;
    case 'city_window': {
      const sky = ({day: '#a9d3e6', evening: '#f0b27a', night: '#161d3a', dawn: '#f4c9a0', golden: '#f4d08a', overcast: '#b8c0c8', lamplit: '#a9d3e6'} as Record<string, string>)[light ?? 'day'] ?? '#a9d3e6';
      const lit = light === 'night' || light === 'evening';
      const bs = [[-130, 40, 54], [-80, -10, 46], [-40, 60, 50], [4, -30, 56], [56, 30, 48], [100, 0, 44]];
      return <>
        {box(-160, -146, 320, 284, lt(WOOD, 0.55), 6)}
        {box(-138, -126, 276, 236, sky, 2)}
        {lit && many(7, (i) => <circle cx={-120 + i * 40} cy={-100 + (i * 37) % 30} r={2.5} fill="#fff6d0" stroke="none" />)}
        {bs.map(([x, y, w], i) => <g key={i}>{box(x, y, w, 110 - y, lit ? '#262e55' : dk(sky, 0.28), 2, 2.5)}
          {many(6, (k) => <rect x={x + 8 + (k % 2) * 20} y={y + 12 + Math.floor(k / 2) * 22} width={9} height={11} fill={lit ? (k * 3 + i) % 4 === 0 ? '#3a4270' : '#ffe08a' : lt(sky, 0.3)} stroke="none" />)}</g>)}
        {flat('M-138 -126 L-60 -126 L-138 -20Z', C.white, 0.16)}
        {line('M0 -126V110', lt(WOOD, 0.55), 12)}{line('M0 -126V110', C.ink, 2)}
        {shape('M-176 110 H176 L168 132 H-168Z', lt(WOOD, 0.4))}
        {shape('M-190 -162 H-120 Q-110 -40 -150 124 H-190Z', a)}{shape('M190 -162 H120 Q110 -40 150 124 H190Z', a)}
        {line('M-164 -150 Q-156 -40 -172 110 M164 -150 Q156 -40 172 110', dk(a, 0.3), 3)}
        {box(-200, -172, 400, 16, WOOD_D, 5)}
      </>;
    }
    case 'painting': return <>
      {box(-150, -104, 300, 208, p.gold, 4)}
      {box(-132, -86, 264, 172, dk(p.gold, 0.35), 2)}
      {box(-122, -76, 244, 152, '#b9d6e0', 2, 2.5)}
      {flat('M-122 20 Q-70 -20 -20 14 Q30 -26 80 8 Q104 -4 122 6 V76 H-122Z', p.moss, 0.95)}
      {flat('M-122 50 Q-40 30 40 54 Q90 40 122 52 V76 H-122Z', dk(p.moss, 0.25), 0.95)}
      {circle(70, -38, 14, '#fbe9a0')}
      {line('M-70 50 V10', WOOD_D, 6)}{circle(-70, -2, 20, dk(p.moss, 0.1))}
      {flat('M-122 -76 H-50 L-122 -10Z', C.white, 0.2)}
      {box(-40, 100, 80, 18, p.gold, 2, 2.5)}
    </>;
    case 'sconce': return <>
      {shape('M-8 40 H8 L12 12 H-12Z', p.gold)}{line('M0 12V-14', p.gold, 6)}
      {shape('M-22 -50 H22 L16 -10 H-16Z', '#fff0c0')}
      {flat('M4 -50 H22 L16 -10 H8Z', C.ink, 0.13)}
      {shape('M-12 -60 Q0 -86 12 -60Z', '#ffd35e')}
    </>;
    case 'side_table': return <>
      {shadow(110)}
      {box(-100, -118, 200, 16, WOOD_L, 4)}
      {box(-88, -102, 176, 102, WOOD, 4)}{flat('M40 -102 H88 V0 H40Z', C.ink, 0.13)}
      {box(-76, -90, 152, 40, WOOD_L, 3, 3)}{circle(0, -70, 5, p.gold)}
      {line('M-76 -40 V0 M76 -40 V0', WOOD_D, 6)}
      {many(3, (i) => <g transform={`translate(${-60 + i * 26} -118)`}>{shape('M-9 -50 H9 L6 -22 H-6Z', '#dcecf4')}{shape('M-5 -22 H5 V-6 H-5Z', '#dcecf4')}{line('M-9 -4 H9', '#dcecf4', 4)}<rect x={-6} y={-38} width={12} height={14} fill={p.gold} stroke="none" opacity={0.7} /></g>)}
      {shape('M50 -118 V-146 Q50 -154 56 -156 V-176 H72 V-156 Q78 -154 78 -146 V-118Z', dk(p.moss, 0.35))}
      {box(46, -164, 36, 12, C.white, 2, 2)}
    </>;
    case 'hoop': return <>
      {box(-96, -64, 192, 128, '#eef1f2', 6)}
      {line('M-40 -2 V44 H40 V-2Z', p.red, 6)}
      {flat('M-96 -64 H-30 L-96 10Z', C.white, 0.5)}
      {shape('M-14 66 H14 V92 H-14Z', '#6a6a70')}
      <ellipse cx={0} cy={86} rx={44} ry={10} fill="none" stroke="#e8631f" strokeWidth={8} />
      {many(7, (i) => <path d={`M${-40 + i * 13.3} 90 L${-22 + i * 7.3} 150`} fill="none" stroke={C.white} strokeWidth={3} />)}
      {line('M-34 114 H34 M-28 134 H28', C.white, 3)}
    </>;
    case 'bleachers': return <>
      {shadow(270, 6)}
      {[3, 2, 1, 0].map((i) => <g key={i}>
        {box(-262 + i * 4, -42 - i * 48, 524 - i * 8, 26, dk(WOOD_L, 0.05), 3)}
        {box(-258 + i * 4, -16 - i * 48, 516 - i * 8, 48, '#6a6a70', 2)}
        {many(8, (k) => <path d={`M${-230 + i * 4 + k * 66} ${-12 - i * 48} v40`} fill="none" stroke="#8a8d99" strokeWidth={3} />)}
      </g>)}
      {line('M-266 -190V0 M266 -190V0 M-266 -190H266', C.ink, 11)}{line('M-266 -190V0 M266 -190V0 M-266 -190H266', '#aab3bd', 5)}
      {flat('M130 -190 H266 V0 H130Z', C.ink, 0.1)}
    </>;
    case 'high_window': return <>
      {box(-104, -48, 208, 96, '#8a8d99', 4)}
      {box(-92, -36, 184, 72, '#cfe6ef', 2, 3)}
      {line('M-30 -36V36 M30 -36V36 M-92 0H92', '#8a8d99', 5)}
      {flat('M-92 -36 H-30 L-92 20Z', C.white, 0.3)}
    </>;
    case 'court_lines': {
      const X = (x0: number, y: number) => 960 + (x0 - 960) * (y - 390) / (660 - 390);
      const yy = 930;
      return <g fill="none" stroke="#f5efe0" strokeWidth={7} strokeLinecap="round" opacity={0.9}>
        <path d={`M${X(40, 660)} 660 H${X(1880, 660)}`} />
        <path d={`M820 660 L${X(820, yy)} ${yy} H${X(1100, yy)} L1100 660`} />
        <path d={`M${X(820, yy)} ${yy} Q960 ${yy + 150} ${X(1100, yy)} ${yy}`} />
      </g>;
    }
    case 'us_flag': return <>
      {shadow(40)}
      {shape('M-34 0 Q0 -22 34 0Z', p.gold)}
      {line('M0 -8V-340', C.ink, 13)}{line('M0 -8V-340', WOOD_L, 7)}
      {many(7, (i) => <path d={`M6 ${-326 + i * 12.4} Q${40 + 4 * Math.sin(t * 2 + i)} ${-332 + i * 12.4} 118 ${-326 + i * 12.4} V${-314 + i * 12.4} Q${40 + 4 * Math.sin(t * 2 + i)} ${-320 + i * 12.4} 6 ${-314 + i * 12.4}Z`} fill={i % 2 ? C.white : '#c8312f'} strokeWidth={2} />)}
      {shape('M6 -326 H56 V-264 H6Z', '#243b73', 2)}
      {many(6, (i) => circle(16 + (i % 3) * 16, -314 + Math.floor(i / 3) * 22, 3.5, C.white))}
      {shape('M0 -372 L10 -350 L0 -338 L-10 -350Z', p.gold)}
    </>;
    case 'gallery_wide': return <>
      {shape('M-670 -90 H670 V-30 H-670Z', dk(a, 0.35))}
      {many(26, (i) => <rect x={-650 + i * 50} y={-84} width={30} height={46} rx={4} fill={[WOOD_L, lt(a, 0.3), p.linen][i % 3]} strokeWidth={2} opacity={0.75} />)}
      {shape('M-676 -30 H676 V0 H-676Z', WOOD_D)}
      {many(41, (i) => <path d={`M${-640 + i * 32} 28 v-20 q-7 -10 0 -20 v-8 h8 v8 q7 10 0 20 v20Z`} fill={WOOD_L} strokeWidth={2} />)}
      {shape('M-676 28 H676 V46 H-676Z', WOOD_D)}
    </>;
    case 'hung_flag': return <>
      {shape('M-190 -230 H190 V0 H-190Z', C.white, 3)}
      {many(7, (i) => <rect x={-190} y={-230 + i * 35.4} width={380} height={17.7} fill="#c8312f" stroke="none" />)}
      {shape('M-190 -230 H-20 V-106 H-190Z', '#243b73', 3)}
      {many(15, (i) => circle(-170 + (i % 5) * 34, -208 + Math.floor(i / 5) * 36, 5, C.white))}
      {flat('M110 -230 H190 V0 H110Z', C.ink, 0.13)}
      {line('M-190 -230 V0 M190 -230 V0', C.ink, 3)}
      {shape('M-200 -240 H200 V-228 H-200Z', p.gold)}
    </>;
    case 'rostrum': return <>
      {shadow(300, 6)}
      {shape('M-90 -250 Q0 -278 90 -250 L96 -166 H-96Z', '#7a2e33')}{line('M-70 -236 Q0 -258 70 -236', p.gold, 4)}
      {line('M-40 -250 Q0 -262 40 -250', lt('#7a2e33', 0.3), 3)}
      {shape('M-160 -170 H160 L150 -108 H-150Z', WOOD_L)}
      {shape('M-150 -112 H150 V-104 H-150Z', WOOD_D)}
      {shape('M-186 -108 H186 V-54 H-186Z', WOOD)}
      {shape('M-186 -112 H186 L196 -104 H-196Z', WOOD_L)}
      {many(5, (i) => box(-150 + i * 60, -100, 36, 38, WOOD_D, 2, 2.5))}
      {shape('M-250 -54 H250 V0 H-250Z', WOOD)}
      {shape('M-250 -58 H250 L262 -50 H-262Z', WOOD_L)}
      {circle(0, -26, 17, p.gold)}{line('M-7 -26 H7 M0 -33 V-19', C.ink, 3)}
      {box(-30, -122, 60, 8, C.white, 1, 2)}{box(-130, -128, 34, 10, C.white, 1, 2)}{box(90, -128, 34, 10, C.white, 1, 2)}
      {flat('M110 -170 H160 L150 -108 H110Z', C.ink, 0.13)}{flat('M130 -54 H250 V0 H130Z', C.ink, 0.13)}
    </>;
    case 'stage_riser': return <>
      {shape('M-520 0 H520 L610 236 H-610Z', WOOD_L)}
      {flat('M-520 0 H-200 L-290 236 H-610Z', C.white, 0.12)}
      {shape('M-610 236 H610 V272 H-610Z', WOOD_D)}
      {line('M-610 236 H610', C.ink, 5)}
    </>;
    default: return null;
  }
}

function Shell({kind, wall, accent, t, night}: {kind: RoomName; wall: string; accent: string; t: number; night: boolean}) {
  const id = useId();
  const s = STYLE[kind];
  const dark = s.wall === 'studio';
  const floor = s.floor === 'wood' ? '#b98552' : s.floor === 'tile' ? '#d5dde0' : s.floor === 'carpet' ? s.carpet ?? '#8f5f52' : s.floor === 'stage' ? '#2c3348' : s.floor === 'checker' ? '#efe7d6' : s.floor === 'marble' ? '#e6dfd0' : '#a7a8a6';
  const fl = (x: number) => `M${VP.x + (x - VP.x) * ((BB - VP.y) / (1080 - VP.y))} ${BB} L${x} 1080`;
  const rows = [0.07, 0.17, 0.3, 0.47, 0.7, 1].map((k) => BB + (1080 - BB) * k);
  const sideQuad = (x0: number, x1: number, f0: number, f1: number) => `M${x0} ${floorY(x0) - (floorY(x0) - ceilY(x0)) * f0} L${x1} ${floorY(x1) - (floorY(x1) - ceilY(x1)) * f0} L${x1} ${floorY(x1) - (floorY(x1) - ceilY(x1)) * f1} L${x0} ${floorY(x0) - (floorY(x0) - ceilY(x0)) * f1}Z`;
  const dado = s.wall === 'wainscot' || s.wall === 'panel' ? (s.wall === 'panel' ? WOOD : lt(wall, 0.45)) : s.wall === 'tile' ? '#f1f4f2' : null;
  const dadoF = s.wall === 'panel' ? 0.42 : 0.3;
  const dadoY = BB - (BB - BT) * dadoF;
  return <g>
    <defs>
      <clipPath id={`${id}f`}><path d={`M0 ${floorY(0)} L${BL} ${BB} H${BR} L1920 ${floorY(1920)} V1080 H0Z`} /></clipPath>
    </defs>
    {/* walls: back wall full colour, side walls a step darker, right darkest */}
    <rect width={1920} height={1080} fill={wall} stroke="none" />
    <path d={`M0 ${ceilY(0)} L${BL} ${BT} V${BB} L0 ${floorY(0)}Z`} fill={dk(wall, 0.07)} />
    <path d={`M1920 ${ceilY(1920)} L${BR} ${BT} V${BB} L1920 ${floorY(1920)}Z`} fill={dk(wall, 0.17)} />
    {s.wall === 'stripe' && <g stroke="none" opacity={0.5}>{many(17, (i) => <rect x={BL + 30 + i * 80} y={BT} width={34} height={BB - BT} fill={lt(wall, 0.35)} />)}</g>}
    {s.wall === 'block' && <g stroke={dk(wall, 0.22)} strokeWidth={2.5} fill="none">{many(8, (i) => <path d={`M${BL} ${BT + 60 + i * 63} H${BR}`} />)}{many(40, (i) => <path d={`M${BL + 80 + (i % 10) * 134 + (Math.floor(i / 10) % 2) * 67} ${BT + 60 + Math.floor(i / 10) * 126} v63`} />)}</g>}
    {dark && <g stroke="none">{many(8, (i) => <rect x={BL + 40 + i * 164} y={BT + 40} width={110} height={BB - BT - 40} fill={lt(wall, 0.06)} />)}<path d={`M${BL} ${BB - 40} H${BR} V${BB} H${BL}Z`} fill={dk(wall, 0.3)} /></g>}
    {/* dado: wainscot, wood panelling or wall tiles, carried round the side walls */}
    {dado && <>
      <path d={sideQuad(0, BL, 0, dadoF)} fill={dk(dado, 0.08)} /><path d={sideQuad(BR, 1920, 0, dadoF)} fill={dk(dado, 0.2)} />
      <rect x={BL} y={dadoY} width={BR - BL} height={BB - dadoY} fill={dado} />
      {s.wall === 'tile' ? <g stroke="#cfd8d6" strokeWidth={2.5} fill="none">{many(3, (i) => <path d={`M${BL} ${dadoY + 38 + i * 38} H${BR}`} />)}{many(34, (i) => <path d={`M${BL + 40 + i * 40} ${dadoY} V${BB}`} />)}</g>
        : many(10, (i) => <g>
          <rect x={BL + 14 + i * 134} y={dadoY + 26} width={106} height={BB - dadoY - 50} fill={s.wall === 'panel' ? WOOD_L : dado} stroke={s.wall === 'panel' ? WOOD_D : dk(dado, 0.25)} strokeWidth={3.5} />
          <path d={`M${BL + 24 + i * 134} ${BB - 34} V${dadoY + 36} h86`} fill="none" stroke={C.white} strokeWidth={3} opacity={0.3} />
        </g>)}
      <path d={`M0 ${floorY(0) - (floorY(0) - ceilY(0)) * dadoF} L${BL} ${dadoY} H${BR} L1920 ${floorY(1920) - (floorY(1920) - ceilY(1920)) * dadoF}`} fill="none" stroke={s.wall === 'tile' ? accent : s.wall === 'panel' ? WOOD_D : accent} strokeWidth={9} />
    </>}
    {!dado && !dark && <path d={`M0 ${floorY(0) - (floorY(0) - ceilY(0)) * 0.3} L${BL} ${BB - (BB - BT) * 0.3} H${BR} L1920 ${floorY(1920) - (floorY(1920) - ceilY(1920)) * 0.3}`} fill="none" stroke={accent} strokeWidth={7} />}
    {/* ceiling */}
    <path d={`M0 0 H1920 V${ceilY(1920)} L${BR} ${BT} H${BL} L0 ${ceilY(0)}Z`} fill={dark ? dk(wall, 0.35) : lt(wall, 0.55)} />
    {s.ceil === 'cornice' && <><path d={`M0 ${ceilY(0) + 22} L${BL} ${BT + 22} H${BR} L1920 ${ceilY(1920) + 22}`} fill="none" stroke={lt(wall, 0.7)} strokeWidth={26} strokeLinejoin="miter" /><path d={`M0 ${ceilY(0) + 38} L${BL} ${BT + 36} H${BR} L1920 ${ceilY(1920) + 38} M0 ${ceilY(0) + 8} L${BL} ${BT + 9} H${BR} L1920 ${ceilY(1920) + 8}`} fill="none" strokeWidth={3} />{many(26, (i) => <rect x={BL + 16 + i * 51} y={BT + 16} width={22} height={12} fill={dk(wall, 0.12)} stroke="none" />)}</>}
    {s.ceil === 'coffer' && <g fill="none" stroke={dk(wall, 0.2)} strokeWidth={6}>{[-700, -350, 0, 350, 700].map((x) => <path key={x} d={`M${VP.x + x * 0.82} ${BT} L${VP.x + x * 2.4} ${BT - (VP.y - BT) * (2.4 / 0.82 - 1) * 0.345}`} />)}<path d={`M${BL - 150} ${BT - 60} H${BR + 150} M${BL - 60} ${BT - 24} H${BR + 60}`} /></g>}
    {s.ceil === 'beam' && many(3, (i) => <path d={`M${BL - 55 - i * 110} ${BT - 22 - i * 44} H${BR + 55 + i * 110} v${16 + i * 7} H${BL - 55 - i * 110}Z`} fill={WOOD_D} />)}
    {s.ceil === 'strip' && many(4, (i) => <g><path d={`M${470 + i * 290} 62 h170 l10 24 h-190Z`} fill="#fdfbe9" /><path d={`M${470 + i * 290} 86 L${400 + i * 300} 420 h310 L${650 + i * 290} 86Z`} fill="#fdfbe9" stroke="none" opacity={night ? 0.02 : 0.06} /></g>)}
    {s.ceil === 'truss' && <g stroke={C.ink} strokeWidth={7} fill="none"><path d={`M120 62 H1800 M150 106 H1770`} />{many(18, (i) => <path d={`M${150 + i * 90} 104 l45 -40 45 40`} />)}{many(6, (i) => <g fill="#3a3d48" strokeWidth={3.5}><path d={`M${330 + i * 250} 106 v22 l-22 34 h44 l-22 -34`} /><path d={`M${308 + i * 250} 162 L${220 + i * 262} 560 h220 L${352 + i * 250} 162Z`} fill="#fff3c4" stroke="none" opacity={night ? 0.03 : 0.07 + 0.01 * Math.sin(t * 0.9 + i)} /></g>)}</g>}
    {/* floor */}
    <path d={`M0 ${floorY(0)} L${BL} ${BB} H${BR} L1920 ${floorY(1920)} V1080 H0Z`} fill={floor} />
    <g clipPath={`url(#${id}f)`}>
      {s.floor === 'wood' && <g stroke={dk(floor, 0.28)} strokeWidth={3} fill="none">{many(21, (i) => <path d={fl(-2400 + i * 336)} />)}{many(30, (i) => { const r = i % 5; const y = rows[r] - (rows[r] - (rows[r - 1] ?? BB)) * 0.5; const x = (i * 397) % 1920; return <path d={`M${x} ${y} h${40 + r * 30}`} opacity={0.6} />; })}</g>}
      {(s.floor === 'tile' || s.floor === 'marble' || s.floor === 'concrete') && <g stroke={dk(floor, s.floor === 'concrete' ? 0.14 : 0.2)} strokeWidth={3} fill="none">{many(s.floor === 'concrete' ? 9 : 21, (i) => <path d={fl(s.floor === 'concrete' ? -2400 + i * 840 : -2400 + i * 336)} />)}{rows.map((y) => <path key={y} d={`M0 ${y} H1920`} />)}</g>}
      {s.floor === 'marble' && <g stroke="none" fill={dk(floor, 0.1)}>{many(12, (i) => <path d={`M${(i * 331) % 1900} ${700 + (i * 97) % 340} q40 -12 90 4 q-40 14 -90 -4Z`} />)}</g>}
      {s.floor === 'checker' && many(6, (r) => { const y0 = r ? rows[r - 1] : BB, y1 = rows[r]; const k0 = (y0 - VP.y) / (1080 - VP.y), k1 = (y1 - VP.y) / (1080 - VP.y); return <g stroke="none" fill={accent}>{many(24, (i) => { if ((i + r) % 2) return null; const xa = -3000 + i * 300, xb = xa + 300; return <path d={`M${VP.x + (xa - VP.x) * k0} ${y0} L${VP.x + (xb - VP.x) * k0} ${y0} L${VP.x + (xb - VP.x) * k1} ${y1} L${VP.x + (xa - VP.x) * k1} ${y1}Z`} />; })}</g>; })}
      {s.floor === 'carpet' && <><path d={`M0 ${floorY(0) + 26} L${BL + 22} ${BB + 16} H${BR - 22} L1920 ${floorY(1920) + 26}`} fill="none" stroke={lt(floor, 0.3)} strokeWidth={7} /><g stroke="none" fill={dk(floor, 0.1)}>{many(40, (i) => <circle cx={(i * 263) % 1920} cy={660 + (i * 131) % 400} r={3} />)}</g></>}
      {s.floor === 'stage' && <><g stroke={lt(floor, 0.14)} strokeWidth={3} fill="none">{many(13, (i) => <path d={fl(-2400 + i * 560)} />)}</g><path d="M520 700 Q960 650 1400 700 Q1500 900 960 940 Q420 900 520 700Z" fill="#fff3c4" stroke="none" opacity={0.07} /></>}
      {/* light falling across the floor from the upper left, and the walls' own shade at the edges */}
      <path d={`M${BL} ${BB} H${BL + 520} L${BL + 760} 1080 H0 V${floorY(0)}Z`} fill={C.white} stroke="none" opacity={night ? 0 : dark ? 0.03 : 0.1} />
      <path d={`M${BR} ${BB} L1920 ${floorY(1920)} V1080 H1560Z`} fill={C.ink} stroke="none" opacity={0.1} />
      <path d={`M${BL} ${BB} H${BR} v18 H${BL}Z`} fill={C.ink} stroke="none" opacity={0.12} />
    </g>
    {/* skirting board and the room's corner lines */}
    <path d={`M0 ${floorY(0)} L${BL} ${BB} H${BR} L1920 ${floorY(1920)}`} fill="none" stroke={C.ink} strokeWidth={15} strokeLinejoin="miter" />
    <path d={`M0 ${floorY(0)} L${BL} ${BB} H${BR} L1920 ${floorY(1920)}`} fill="none" stroke={dark ? '#1d2233' : dado ? dk(dado, 0.3) : lt(wall, 0.6)} strokeWidth={9} strokeLinejoin="miter" />
    <path d={`M${BL} ${BT} V${BB} M${BR} ${BT} V${BB}`} fill="none" stroke={C.ink} strokeWidth={3} opacity={0.55} />
  </g>;
}

function Door({open}: {open: boolean}) {
  const x0 = 1716, x1 = 1836;
  const top = (x: number) => floorY(x) - (floorY(x) - ceilY(x)) * 0.66;
  return <g>
    <path d={`M${x0 - 12} ${floorY(x0 - 12)} V${top(x0 - 12) - 14} L${x1 + 12} ${top(x1 + 12) - 16} V${floorY(x1 + 12)}Z`} fill={WOOD_D} />
    <path d={`M${x0} ${floorY(x0)} V${top(x0)} L${x1} ${top(x1)} V${floorY(x1)}Z`} fill={open ? '#3a2c24' : WOOD} />
    {open ? <path d={`M${x0} ${floorY(x0)} V${top(x0)} L${x0 + 46} ${top(x0) + 34} V${floorY(x0) + 26}Z`} fill={WOOD_L} />
      : <><path d={`M${x0 + 18} ${floorY(x0 + 18) - 30} V${top(x0 + 18) + 28} L${x1 - 18} ${top(x1 - 18) + 30} V${floorY(x1 - 18) - 34}Z`} fill="none" stroke={WOOD_D} strokeWidth={4} /><path d={`M${x0 + 18} ${(floorY(x0) + top(x0)) / 2 + 20} L${x1 - 18} ${(floorY(x1) + top(x1)) / 2 + 22}`} stroke={WOOD_D} strokeWidth={4} /></>}
    <circle cx={open ? x0 + 34 : x1 - 20} cy={(floorY(x1) + top(x1)) / 2 + 36} r={8} fill={p.gold} strokeWidth={3} />
  </g>;
}

export function RoomBack({set, t}: {set: RoomSet; t: number}) {
  const r = ROOMS[set.kind], night = set.light === 'night' || !!set.state?.lightsOff, accent = set.state?.banner ? p.red : r.accent;
  return <g stroke={C.ink} strokeWidth={4} strokeLinejoin="round">
    <Shell kind={set.kind} wall={r.wall} accent={accent} t={t} night={night} />
    {set.kind === 'oval_office' && <path d={`M${BL} ${BB - 6} Q960 ${BB + 46} ${BR} ${BB - 6}`} fill="none" stroke={WOOD_D} strokeWidth={10} />}
    <Door open={!!set.state?.doorOpen} />
    {r.items.map(([n, x, y, s], i) => {
      const top = n === 'banner' ? -74 : -143, amp = n === 'banner' ? 1.6 : n === 'curtain' ? 0.8 : 0;
      const slow = n === 'scales_of_justice' && roomHas(set, 'scales_sway') ? `translate(0 -143) rotate(${swayDeg(t, 1.4)}) translate(0 143)` : n === 'jury' && roomHas(set, 'jury_breath') ? `translate(0 ${swayDeg(t, 2.5)})` : n === 'chair' && roomHas(set, 'chair_sway') ? `translate(0 -100) skewX(${swayDeg(t + i * 0.9, 1)}) translate(0 100)` : undefined;
      const sway = amp && roomHas(set, n === 'banner' ? 'banner_sway' : 'drape_sway') ? `translate(0 ${top}) skewX(${swayDeg(t, amp)}) translate(0 ${-top})` : undefined;
      return <g key={i} transform={`translate(${x} ${y}) scale(${s})`}><g transform={sway ?? slow}>{piece(n, accent, t, set.light)}</g></g>;
    })}
    {set.state?.papers && <g transform="translate(1090 720) scale(.5 .18)"><Prop name="indictment_papers" /></g>}
    <g stroke="none" fill={p.linen}>{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={377 + i * 79 + 9 * Math.sin(t + i)} cy={280 + i * 93 + 6 * Math.cos(t * 0.8 + i)} r={3} opacity={0.4} />)}</g>
    <AmbientRoom set={set} t={t} />
    <RoomLight set={set} t={t} />
    {(night || set.light === 'evening') && <rect width={1920} height={1080} fill={night ? '#2a3350' : p.gold} opacity={night ? 0.5 : 0.18} stroke="none" />}
    {(night || set.light === 'evening' || set.light === 'lamplit') && r.items.filter((v) => ['bedside_lamp', 'desk_lamp', 'sconce'].includes(v[0])).map(([n, x, y, s], i) => {
      const cy = y + (n === 'bedside_lamp' ? -177 : n === 'desk_lamp' ? -110 : -35) * s, cx = x + (n === 'desk_lamp' ? 30 : 0) * s;
      return <g key={'g' + i} stroke="none" fill="#ffd35e">{[150, 100, 56].map((rr, k) => <circle key={k} cx={cx} cy={cy} r={rr * s} opacity={0.1 + k * 0.07} />)}</g>;
    })}
  </g>;
}
export function RoomFront({set}: {set: RoomSet}) {
  const r = ROOMS[set.kind];
  return <g stroke={C.ink} strokeWidth={4} strokeLinejoin="round" transform="translate(5 1090) scale(1.55)">{piece(r.front, r.accent, 0)}</g>;
}


// T17b foreground plane: dark, two-tone, low detail pieces cut by the frame edge. They sit still with the set (no parallax).
export type ForegroundItem = typeof FOREGROUND_ITEMS[number];
export function Foreground({items}: {items: readonly ForegroundItem[]}) {
  const F = FOREGROUND;
  return <g stroke={C.ink} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round">
    {[...new Set(items)].map((n) => {
      if (n === 'plant') return <g key={n}>
        <path d="M-40 920Q-20 760 70 700Q60 800 120 880Q150 780 230 740Q200 850 190 930Z" fill={F.leaf} />
        <path d="M70 700Q85 800 110 880" fill="none" stroke={F.leafShade} strokeWidth={9} />
        <path d="M-40 930H200L176 1100H-40Z" fill={F.base} />
        <path d="M-40 930H200V960H-40Z" fill={F.shade} />
      </g>;
      if (n === 'chair_back') return <g key={n}>
        <path d="M1690 1100V820Q1690 720 1790 716H1960V1100Z" fill={F.base} />
        <path d="M1722 1100V840Q1722 756 1800 752H1960" fill="none" stroke={F.shade} strokeWidth={14} />
      </g>;
      if (n === 'railing') return <g key={n}>
        <path d="M-10 1008H1930V1040H-10Z" fill={F.shade} />
        {[100, 560, 1020, 1480, 1900].map((x) => <path key={x} d={`M${x - 20} 1040V1100H${x + 20}V1040Z`} fill={F.base} />)}
      </g>;
      return <g key={n}>
        <path d="M150 1100V640" fill="none" stroke={F.base} strokeWidth={16} />
        <path d="M150 640Q170 600 214 596" fill="none" stroke={F.base} strokeWidth={12} />
        <ellipse cx={226} cy={594} rx={26} ry={36} fill={F.shade} transform="rotate(28 226 594)" />
        <path d="M90 1100Q150 1060 210 1100Z" fill={F.base} />
      </g>;
    })}
  </g>;
}
