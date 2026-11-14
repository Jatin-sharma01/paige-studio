import {useId} from 'react';
import {C, EXTERIOR_PALETTE as P} from './theme';
import type {ExteriorSet} from './exteriorRecipes';

// One sky per place, so two exteriors never share the same backdrop. A look sets the day colours (top to
// horizon), where the sun sits and how big it is, the kind of cloud, and the far horizon shape. Dawn, dusk
// and night keep the look's sun position, clouds and horizon but take their colours from the time palette;
// bad weather replaces the clouds with a grey deck and hides the sun.
type Clouds = 'puffs' | 'cumulus' | 'streaks' | 'bands' | 'bank' | 'rows' | 'none';
type Horizon = 'hills' | 'flat' | 'peaks' | 'rolling' | 'none';
type Look = {top: string; low: string; sun: [number, number, number]; clouds: Clouds; horizon: Horizon; extra?: 'contrail' | 'rays' | 'dim'};
const look = (top: string, low: string, sun: [number, number, number], clouds: Clouds, horizon: Horizon, extra?: Look['extra']): Look => ({top, low, sun, clouds, horizon, extra});
const DEFAULT = look('#8fbfdc', '#d3e6e6', [365, 193, 59], 'puffs', 'hills');
export const SKY: Record<string, Look> = {
  capitol_dome: look('#7fb4dc', '#dcebea', [1560, 170, 54], 'cumulus', 'none'),
  executive_mansion: look('#9ac6e2', '#e9efe2', [300, 150, 50], 'streaks', 'rolling'),
  courthouse_steps: look('#a9c4d6', '#e6e4d8', [1620, 230, 62], 'rows', 'none'),
  parliament_square: look('#b7c6d2', '#ecdfd0', [1500, 300, 66], 'bank', 'none', 'dim'),
  port_docks: look('#86b8d4', '#e4e9dc', [420, 250, 64], 'streaks', 'flat'),
  financial_district: look('#9db7cf', '#e3e6e2', [960, 120, 0], 'bands', 'none'),
  skyline_day: look('#8db4d8', '#f4dcc2', [1700, 330, 70], 'streaks', 'none', 'rays'),
  skyline_night: look('#8db4d8', '#f4dcc2', [300, 160, 56], 'puffs', 'none'),
  suburb_street: look('#6fb0e2', '#cfe6ee', [1620, 150, 52], 'cumulus', 'rolling'),
  main_street_small_town: look('#7fa9d0', '#f6dfb4', [200, 330, 74], 'rows', 'none', 'rays'),
  rust_belt_factory: look('#a3b0bb', '#ddd6c8', [520, 210, 50], 'bands', 'flat', 'dim'),
  farm_field: look('#6aaee0', '#d9ecee', [1500, 210, 66], 'cumulus', 'rolling'),
  airport_apron: look('#79b3e0', '#e2eef2', [300, 140, 46], 'streaks', 'flat', 'contrail'),
  border_crossing: look('#a8c2cf', '#ecdcc0', [1300, 170, 56], 'none', 'peaks'),
  embassy_gate: look('#84b8e0', '#dcebe6', [1640, 190, 52], 'puffs', 'none'),
  military_base: look('#6f9fc8', '#d6dfd2', [1100, 130, 44], 'streaks', 'peaks'),
  battlefield_open: look('#b3ab98', '#d8c9a8', [1300, 260, 60], 'bank', 'flat', 'dim'),
  trench_line: look('#9fa39c', '#cfc5ae', [420, 230, 50], 'rows', 'none', 'dim'),
  refugee_road: look('#c2b8a2', '#eccfa0', [960, 330, 84], 'bands', 'rolling', 'dim'),
  village_square: look('#93c4dc', '#f2e6c6', [330, 250, 62], 'puffs', 'rolling', 'rays'),
  protest_square: look('#b4c4cf', '#e6e6e0', [1560, 140, 0], 'rows', 'none'),
  rally_stadium: look('#6d7fb0', '#e2b9a0', [960, 300, 0], 'none', 'none'),
  motorcade_road: look('#72aede', '#d6e8ee', [1700, 130, 48], 'streaks', 'none'),
  bridge: look('#9fc0d4', '#f0e2d2', [1560, 210, 70], 'bank', 'flat', 'rays'),
  oil_field: look('#9cc0d6', '#f6e3b6', [620, 190, 92], 'none', 'flat', 'rays'),
  mine_entrance: look('#93aabb', '#d9d6cc', [1640, 170, 48], 'rows', 'none'),
  desert: look('#4f9bd6', '#f6d9a8', [1420, 250, 96], 'none', 'none', 'rays'),
  mountains_snow: look('#4f8fd0', '#d6e8f4', [1560, 160, 50], 'streaks', 'none'),
  palace: look('#7db6e0', '#e6f0e6', [320, 180, 56], 'cumulus', 'rolling'),
  palace_old: look('#9fc0cf', '#f2dfba', [1580, 240, 66], 'rows', 'hills', 'rays'),
  castle: look('#86badc', '#dce9e2', [365, 193, 59], 'puffs', 'hills'),
};

const range = (n: number) => Array.from({length: n}, (_, i) => i);
const CUMULUS = 'M0 40Q-8 12 28 12Q36 -20 78 -8Q106 -42 152 -12Q198 -22 206 14Q238 16 230 40Z';
const PUFF = 'M0 29Q15 0 58 13Q85 -26 132 0Q166 -5 195 29Z';

export function ExteriorSky({set, t, time}: {set: ExteriorSet; t: number; time: 'dawn' | 'day' | 'golden' | 'dusk' | 'night'}) {
  const id = useId();
  const L = SKY[set.kind] ?? DEFAULT;
  const night = time === 'night', low = time === 'dawn' || time === 'dusk' || time === 'golden';
  const bad = !!set.weather && set.weather !== 'clear';
  const storm = set.weather === 'storm';
  const [pTop, pLow, pSun] = P.sky[time];
  const top = bad ? (night ? '#232c3d' : storm ? '#5b6577' : '#a4b0b8') : time === 'day' ? L.top : pTop;
  const bottom = bad ? (night ? '#39445a' : storm ? '#8b929c' : '#d3d8d6') : time === 'day' ? L.low : time === 'night' ? pLow : P.sky[time][2];
  const [sx, sy0, sr] = L.sun;
  const sy = low ? Math.max(sy0, time === 'golden' ? 360 : 430) : sy0;
  const sun = night ? '#ece9d4' : time === 'day' ? (L.extra === 'dim' ? '#f6ecd0' : '#fff2b8') : pSun;
  const cloud = night ? '#55617c' : bad ? (storm ? P.weather.storm : '#eef0ee') : low ? '#f6ddca' : '#f7f9f7';
  const shade = night ? '#3f4a63' : bad ? (storm ? '#232a3c' : '#c3cacb') : low ? '#d9a99a' : '#cfdde2';
  const drift = (i: number, speed: number, span = 2500) => ((i * 631 + t * speed) % span) - 260;
  const kind: Clouds = bad ? 'rows' : L.clouds;
  return <g>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset=".72" stopColor={bottom} /><stop offset="1" stopColor={bottom} /></linearGradient></defs>
    <rect width="1920" height="1080" fill={`url(#${id})`} />
    {night && range(34).map((i) => <circle key={i} cx={(i * 317 + 47) % 1920} cy={(i * 127 + 21) % 520} r={(i % 3) + 1} opacity={0.5 + 0.3 * Math.sin(t * 1.3 + i)} fill="#ece9d4" />)}
    {!bad && sr > 0 && <g>
      {L.extra === 'rays' && !night && <g transform={`rotate(${t * 1.5} ${sx} ${sy})`} opacity=".07">{range(10).map((i) => <path key={i} d={`M${sx} ${sy}L${sx + 900} ${sy - 70}L${sx + 900} ${sy + 70}Z`} fill={sun} transform={`rotate(${i * 36} ${sx} ${sy})`} />)}</g>}
      <circle cx={sx} cy={sy} r={sr * (L.extra === 'dim' ? 2.6 : 1.9)} fill={sun} opacity={L.extra === 'dim' ? 0.14 : 0.16} />
      <circle cx={sx} cy={sy} r={sr * 1.35} fill={sun} opacity=".16" />
      <circle cx={sx} cy={sy} r={sr} fill={sun} opacity={L.extra === 'dim' && !night ? 0.8 : 1} />
      {night && <g fill="#cfccb8"><circle cx={sx - sr * 0.3} cy={sy - sr * 0.2} r={sr * 0.2} /><circle cx={sx + sr * 0.3} cy={sy + sr * 0.3} r={sr * 0.14} /><circle cx={sx + sr * 0.1} cy={sy - sr * 0.5} r={sr * 0.1} /></g>}
    </g>}
    {L.extra === 'contrail' && !bad && <g opacity={night ? 0.3 : 0.75}><path d={`M${900 + ((t * 20) % 700)} ${250 - ((t * 5) % 175)}L260 410`} stroke={C.white} strokeWidth="9" strokeLinecap="round" opacity=".7" /><path d={`M${900 + ((t * 20) % 700)} ${250 - ((t * 5) % 175)}l26 -10 -8 14Z`} fill={C.white} /></g>}
    {kind === 'puffs' && range(4).map((i) => <path key={i} transform={`translate(${drift(i, 12 + i)} ${150 + (i * 113) % 260}) scale(${1 + (i % 2) * 0.5})`} d={PUFF} fill={cloud} opacity=".7" />)}
    {kind === 'cumulus' && range(4).map((i) => <g key={i} transform={`translate(${drift(i, 8 + i * 2)} ${120 + (i * 97) % 240}) scale(${1.5 + (i % 3) * 0.5})`}><path d={CUMULUS} fill={shade} transform="translate(0 9)" /><path d={CUMULUS} fill={cloud} /><path d="M40 10q20 -14 40 -4M110 -6q22 -12 40 2" fill="none" stroke={C.white} strokeWidth="4" opacity=".6" /></g>)}
    {kind === 'streaks' && range(6).map((i) => <path key={i} transform={`translate(${drift(i, 6 + i)} ${110 + (i * 71) % 300}) scale(${1.4 + (i % 3) * 0.6} 1)`} d="M0 0q130 -22 300 -8q-90 2 -170 10q-70 6 -130 -2Z" fill={cloud} opacity=".6" />)}
    {kind === 'bands' && range(5).map((i) => <rect key={i} x={drift(i, 4, 2800) - 200} y={330 + i * 62} width={900 + (i % 3) * 300} height={20 + (i % 2) * 12} rx="16" fill={i % 2 ? cloud : shade} opacity=".38" />)}
    {kind === 'rows' && range(14).map((i) => <g key={i} transform={`translate(${((i * 331 + t * (bad ? 10 : 5)) % 2600) - 300} ${70 + (i % 4) * (bad ? 92 : 70) + (i % 3) * 14}) scale(${(bad ? 2.2 : 1.1) + (i % 3) * 0.3} ${bad ? 1.5 : 0.8})`}><path d={CUMULUS} fill={shade} transform="translate(0 9)" opacity={bad ? 0.9 : 0.6} /><path d={CUMULUS} fill={cloud} opacity={bad ? 0.92 : 0.65} /></g>)}
    {kind === 'bank' && <g opacity=".85">{range(5).map((i) => <g key={i} transform={`translate(${-120 + i * 440 + Math.sin(t * 0.2 + i) * 20} ${400 + (i % 2) * 50}) scale(${3 + (i % 2)})`}><path d={CUMULUS} fill={shade} transform="translate(0 6)" /><path d={CUMULUS} fill={cloud} /></g>)}</g>}
    {/* far horizon */}
    {L.horizon === 'hills' && <path d="M0 610Q270 402 580 572Q720 451 960 560Q1280 415 1490 548Q1730 452 1920 537V748H0Z" fill={bottom} opacity=".9" />}
    {L.horizon === 'rolling' && <><path d="M0 640Q300 560 620 620Q960 540 1300 610Q1620 560 1920 620V748H0Z" fill={shade} opacity=".7" /><path d="M0 670Q420 610 900 660Q1400 610 1920 660V748H0Z" fill={bottom} opacity=".8" /></>}
    {L.horizon === 'peaks' && <><path d="M0 640L180 520 320 600 520 450 700 590 900 500 1080 610 1300 470 1500 600 1700 520 1920 610V748H0Z" fill={shade} opacity=".65" /><path d="M520 450L600 510 540 520ZM1300 470L1380 530 1320 540Z" fill={C.white} opacity=".35" /></>}
    {L.horizon === 'flat' && <path d="M0 668Q960 640 1920 668V748H0Z" fill={shade} opacity=".6" />}
  </g>;
}
