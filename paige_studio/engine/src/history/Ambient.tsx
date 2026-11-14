import {AMBIENT as A, C, LIGHT} from './theme';
import {ROOMS, type RoomName, type RoomSet} from './roomRecipes';
import {EXTERIORS, type ExteriorName, type ExteriorSet} from './exteriorRecipes';
import {SKY} from './ExteriorSky';
import {darker as dk} from './Wardrobe';

// T17 ambient motion and light. Every new loop repeats exactly every PERIOD seconds (all phases are whole cycles of
// t / PERIOD, nothing is random), so the frame at t and the frame at t + 8 are identical and a held shot of any length
// loops cleanly. Loops are flat shapes with a few translucent fills, never gradients.
//
// Which loops a set has:
//   base   loops the set already drew before T17 (counted from the set's own recipe, see below)
//   extra  new loops, in order of preference
//   auto   the extra loops drawn by default: just enough to bring the set to MIN_LOOPS, so sets that already breathe
//          keep their old look. `ambient: "full"` draws all of `extra`; `ambient: "off"` draws none of the new ones.
export const PERIOD = 8;
export const MIN_LOOPS = 2;
export const AMBIENT_MODES = ['auto', 'full', 'off'] as const;
export const ROOM_LIGHTS = ['day', 'evening', 'night', 'dawn', 'golden', 'overcast', 'lamplit'] as const;
export type AmbientMode = typeof AMBIENT_MODES[number];

const TAU = Math.PI * 2;
const ph = (t: number, cycles = 1, offset = 0) => ((((t / PERIOD) * cycles + offset) % 1) + 1) % 1; // 0 to 1, repeats every PERIOD / cycles
const ang = (t: number, cycles = 1, offset = 0) => TAU * ph(t, cycles, offset);
const range = (n: number) => Array.from({length: n}, (_, i) => i);
const round = (v: number) => Math.round(v * 100) / 100;

// ---------------------------------------------------------------- registry
const ROOM_ANIMATED: Record<string, string> = {monitor: 'screen_glow', ticker: 'screen_glow', departures: 'screen_glow', clock: 'clock_hands', flag: 'flag_ripple',
  camera: 'camera_light', conveyor: 'conveyor_belt', machine: 'machine_gears', stove: 'stove_steam'};
// Which sets may carry which new loop. `auto` picks only from loops a set is allowed, in this order of preference
// (loops tied to something the set draws first, then window light, then the universal soft ones).
const hasItem = (kind: RoomName, ...names: string[]) => ROOMS[kind].items.some((v) => names.includes(v[0]));
const FAN_ROOMS: string[] = ['diner', 'classroom', 'kitchen_table', 'factory_floor', 'hospital_ward', 'airport_lounge', 'polling_place', 'living_room_tv'];
export const ROOM_RULES: Record<string, (kind: RoomName) => boolean> = {
  banner_sway: (k) => hasItem(k, 'banner'),
  drape_sway: (k) => hasItem(k, 'curtain'),
  lamp_glow: (k) => hasItem(k, 'pendant', 'spot'),
  light_shafts: (k) => hasItem(k, 'window'),
  curtain_sway: (k) => hasItem(k, 'window'),
  ceiling_fan: (k) => FAN_ROOMS.includes(k),
  lamp_breath: () => true,
  // opt-in extras (only with ambient: "full"; they come after lamp_breath so the default pick never changes)
  scales_sway: (k) => hasItem(k, 'scales_of_justice'),
  jury_breath: (k) => hasItem(k, 'jury'),
  chair_sway: (k) => k === 'supreme_bench',
};
export const ROOM_EXTRA = Object.keys(ROOM_RULES);

export function roomLoops(kind: RoomName) {
  const base = ['dust_motes', ...new Set(ROOMS[kind].items.map((v) => ROOM_ANIMATED[v[0]]).filter(Boolean))];
  const extra = ROOM_EXTRA.filter((n) => ROOM_RULES[n](kind));
  return {base, extra, auto: extra.slice(0, Math.max(0, MIN_LOOPS - base.length))};
}

const hashKind = (s: string) => [...s].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 9973, 7);
// jets and passing leaves only where the recipe is modern / has trees
const MODERN = ['capitol_dome', 'executive_mansion', 'courthouse_steps', 'parliament_square', 'financial_district', 'skyline_day', 'skyline_night', 'suburb_street', 'main_street_small_town',
  'rust_belt_factory', 'farm_field', 'port_docks', 'border_crossing', 'embassy_gate', 'military_base', 'protest_square', 'motorcade_road', 'bridge'];
const TREED = ['capitol_dome', 'executive_mansion', 'parliament_square', 'suburb_street', 'main_street_small_town', 'farm_field', 'village_square', 'embassy_gate', 'protest_square', 'motorcade_road', 'bridge', 'palace', 'skyline_day'];
export const EXTERIOR_RULES: Record<string, (kind: ExteriorName) => boolean> = {
  sun_glints: (k) => !!SKY[k] && SKY[k].sun[2] > 0,
  leaf_fall: (k) => TREED.includes(k),
  jet_pass: (k) => MODERN.includes(k) && SKY[k]?.extra !== 'contrail',
  air_motes: () => true,
};
export function exteriorLoops(kind: ExteriorName) {
  const look = SKY[kind];
  const base = ['birds_crossing'];
  if (!look || look.clouds !== 'none') base.push('cloud_drift');
  if (look?.extra === 'rays') base.push('sun_rays');
  if (look?.extra === 'contrail') base.push('contrail');
  const extra = Object.keys(EXTERIOR_RULES).filter((n) => EXTERIOR_RULES[n](kind));
  return {base, extra, auto: extra.slice(0, Math.max(0, MIN_LOOPS - base.length))};
}

export const loopsDrawn = (loops: {base: string[]; extra: string[]; auto: string[]}, mode: AmbientMode = 'auto') =>
  [...loops.base, ...(mode === 'full' ? loops.extra : mode === 'off' ? [] : loops.auto)];
const wants = (loops: {extra: string[]; auto: string[]}, mode: AmbientMode | undefined, name: string) => (mode === 'full' ? loops.extra : mode === 'off' ? [] : loops.auto).includes(name);

// ---------------------------------------------------------------- rooms
// does this room draw `loop` for this set? (used by RoomBack to sway the banner and drape pieces)
export const roomHas = (set: RoomSet, loop: string) => {
  const mode = (set as {ambient?: AmbientMode}).ambient, l = roomLoops(set.kind);
  return (mode === 'full' ? l.extra : mode === 'off' ? [] : l.auto).includes(loop);
};
// skew (degrees) for a hanging banner or drape, anchored at its top edge
export const swayDeg = (t: number, amp: number) => round(amp * Math.sin(ang(t)));
const winOf = (kind: RoomName) => ROOMS[kind].items.filter((v) => v[0] === 'window').map(([, x, y, s]) => ({x, y, s}));
// where light enters the room: the windows, or one opening on the left wall when the room has none
const openings = (kind: RoomName) => {
  const w = winOf(kind);
  return w.length ? w.slice(0, 4) : [{x: 520, y: 330, s: 0.8}];
};

function LightShafts({kind, light, t}: {kind: RoomName; light: string; t: number}) {
  const L = LIGHT[light as keyof typeof LIGHT] ?? LIGHT.day;
  const slant = round(L.dir[0] * 150);
  const breathe = 0.055 + 0.02 * Math.sin(ang(t));
  return <g stroke="none">
    {openings(kind).map(({x, y, s}, i) => {
      const half = 78 * s, bottom = y + 100 * s, floorY = 905;
      const x0 = x - half, x1 = x + half, f0 = x0 + slant, f1 = x1 + slant * 1.25 + 40;
      const motes = range(7).map((m) => {
        const v = ph(t, 1, m / 7 + i * 0.13);
        const yy = floorY - v * (floorY - bottom - 20), xx = f0 + (f1 - f0) * 0.5 - (f0 + (f1 - f0) * 0.5 - (x0 + x1) / 2) * v + Math.sin(ang(t, 2, m * 0.37)) * 12 * (1 - v * 0.4);
        return <circle key={m} cx={round(xx + (m - 3) * 16)} cy={round(yy)} r={2.6 + (m % 3)} fill={A.mote} opacity={round(0.65 * Math.sin(Math.PI * v))} />;
      });
      return <g key={i}>
        <path d={`M${x0} ${bottom}H${x1}L${f1} ${floorY}H${f0}Z`} fill={A.shaft} opacity={round(breathe)} />
        {motes}
      </g>;
    })}
  </g>;
}

function CeilingFan({t}: {t: number}) {
  const a = ang(t, 2); // two turns per loop, one every four seconds
  const blades = range(4).map((i) => {
    const b = a + (i * TAU) / 4;
    return {x: round(960 + Math.cos(b) * 190), y: round(86 + Math.sin(b) * 20), z: Math.sin(b)};
  }).sort((u, v) => u.z - v.z);
  return <g strokeLinecap="round">
    <path d="M960 40V76" stroke={C.ink} strokeWidth="9" />
    {blades.map((b, i) => <g key={i}>
      <path d={`M960 86L${b.x} ${b.y}`} stroke={C.ink} strokeWidth="21" />
      <path d={`M960 86L${b.x} ${b.y}`} stroke={A.fanBlade} strokeWidth="13" />
    </g>)}
    <ellipse cx="960" cy="88" rx="22" ry="12" fill={A.fanHub} />
  </g>;
}

function CurtainSway({t, colour}: {t: number; colour: string}) {
  const sw = 7 * Math.sin(ang(t));
  const sw2 = 5 * Math.sin(ang(t, 1, 0.2));
  return <g>
    <path d={`M0 56H126Q${round(130 + sw * 0.5)} 260 ${round(116 + sw)} 430Q${round(112 + sw * 1.5)} 560 ${round(122 + sw2 * 1.4)} 640H0Z`} fill={colour} />
    <path d={`M44 56Q${round(44 + sw * 0.4)} 300 ${round(38 + sw)} 640M86 56Q${round(88 + sw * 0.5)} 300 ${round(80 + sw * 1.2)} 640`} fill="none" stroke={A.curtainFold} strokeWidth="3" opacity=".3" />
    <path d="M0 52H132" stroke={C.ink} strokeWidth="9" />
  </g>;
}

// Dust always drifts in RoomBack already (dust_motes). New loops by room.
export function AmbientRoom({set, t}: {set: RoomSet; t: number}) {
  const loops = roomLoops(set.kind);
  const mode = (set as {ambient?: AmbientMode}).ambient;
  if (mode === 'off') return null;
  const light = set.light ?? 'day';
  return <g>
    {wants(loops, mode, 'light_shafts') && <LightShafts kind={set.kind} light={light} t={t} />}
    {wants(loops, mode, 'ceiling_fan') && <CeilingFan t={t} />}
    {wants(loops, mode, 'lamp_glow') && ROOMS[set.kind].items.filter((v) => v[0] === 'pendant' || v[0] === 'spot').map(([, x, y, sc], i) => <circle key={i} cx={x} cy={round(y + 36 * sc)} r={round((58 * sc + 14) * (1 + 0.05 * Math.sin(ang(t, 1, i * 0.11))))} fill={A.speck} opacity={round(0.13 + 0.04 * Math.sin(ang(t, 1, i * 0.11)))} stroke="none" />)}
    {wants(loops, mode, 'lamp_breath') && <rect x={290} y={0} width={1340} height={150} fill={A.speck} stroke="none" opacity={Math.round((0.045 + 0.02 * Math.sin(ang(t))) * 1000) / 1000} />}
    {wants(loops, mode, 'curtain_sway') && <CurtainSway t={t} colour={dk(ROOMS[set.kind].accent, 0.1)} />}
  </g>;
}

// The room light model: flat wash, floor patches under the windows, warm pools under lamps.
export function RoomLight({set, t}: {set: RoomSet; t: number}) {
  const light = set.light;
  if (!light || light === 'day' || light === 'evening' || light === 'night') return null;
  const L = LIGHT[light];
  const slant = round(-L.dir[0] * 140);
  const lamp = light === 'lamplit';
  const pools = ROOMS[set.kind].items.filter((v) => ['desk', 'conference', 'arcdesk', 'lectern_with_mics', 'map_table', 'table'].includes(v[0])).slice(0, 3);
  const breathe = 1 + 0.04 * Math.sin(ang(t));
  return <g stroke="none">
    <rect width={1920} height={1080} fill={L.tint} opacity={L.tintOpacity} />
    {L.patch > 0 && openings(set.kind).map(({x, s}, i) => {
      const half = 70 * s;
      return <g key={i}>
        <path d={`M${x - half} 690H${x + half}L${x + half * 1.5 + slant} 950H${x - half * 1.5 + slant}Z`} fill={L.colour} opacity={L.patch} />
        <path d={`M${x} 690L${round(x + slant * 1.1)} 950`} stroke={C.ink} strokeWidth="5" opacity={0.05} />
      </g>;
    })}
    {lamp && (pools.length ? pools : [['desk', 960, 760, 1] as const]).map(([, x, y, s], i) => <g key={i}>
      <ellipse cx={x} cy={y + 24} rx={round((190 * s + 70) * breathe)} ry={round((46 * s + 20) * breathe)} fill={LIGHT.lamplit.pool} opacity={0.2} />
      <ellipse cx={x} cy={y + 24} rx={round((100 * s + 40) * breathe)} ry={round((24 * s + 11) * breathe)} fill={LIGHT.lamplit.pool} opacity={0.16} />
    </g>)}
  </g>;
}

// ---------------------------------------------------------------- exteriors
const star = (x: number, y: number, r: number) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;

// behind the scene art, in front of the clouds
export function AmbientSky({set, t, time}: {set: ExteriorSet; t: number; time: 'dawn' | 'day' | 'golden' | 'dusk' | 'night'}) {
  const loops = exteriorLoops(set.kind);
  const mode = (set as {ambient?: AmbientMode}).ambient;
  if (mode === 'off') return null;
  const bad = !!set.weather && set.weather !== 'clear';
  const look = SKY[set.kind];
  const night = time === 'night';
  return <g stroke="none">
    {wants(loops, mode, 'sun_glints') && look && !bad && !night && range(3).map((i) => {
      const [sx, sy, sr] = look.sun;
      const k = Math.max(0, Math.sin(ang(t, 1, i / 3))) ** 2;
      const r = round(14 + 22 * k);
      return <path key={i} d={star(round(sx + Math.cos(i * 2.4 + 0.6) * sr * 1.5), round(sy + Math.sin(i * 2.4 + 0.6) * sr * 1.2), r)} fill={A.glint} opacity={round(0.85 * k)} />;
    })}
    {wants(loops, mode, 'jet_pass') && !bad && (() => {
      const x = round(ph(t) * 2500 - 300), y = round(118 + (hashKind(set.kind) % 5) * 22);
      return <g opacity={night ? 0.55 : 1}>
        <path d={`M${x - 360} ${y + 22}L${x - 10} ${y + 2}`} stroke={A.trail} strokeWidth="6" strokeLinecap="round" opacity={0.55} />
        <path d={`M${x - 14} ${y}h46l10 3l-10 4h-20l-14 12h-10l8 -12h-10l-6 8h-6l4 -10Z`} fill={A.jet} stroke={C.ink} strokeWidth="2.5" />
      </g>;
    })()}
  </g>;
}

// in front of everything: falling leaves and drifting specks (not in rain, storm or snow)
export function AmbientFront({set, t, time}: {set: ExteriorSet; t: number; time: 'dawn' | 'day' | 'golden' | 'dusk' | 'night'}) {
  const loops = exteriorLoops(set.kind);
  const mode = (set as {ambient?: AmbientMode}).ambient;
  if (mode === 'off') return null;
  if (set.weather === 'rain' || set.weather === 'storm' || set.weather === 'snow') return null;
  return <g stroke="none">
    {wants(loops, mode, 'leaf_fall') && time !== 'night' && range(7).map((i) => {
      const v = ph(t, 1, i / 7);
      const x = round(((i * 277 + 140) % 1800) + Math.sin(ang(t, 2, i * 0.21)) * 46 + 60);
      const y = round(-30 + v * 1140);
      return <g key={i} transform={`translate(${x} ${y}) rotate(${round(ang(t, 3, i * 0.17) * 57.3)})`} opacity={round(Math.min(1, Math.sin(Math.PI * v) * 2.4))}>
        <path d="M0 -9Q9 -2 0 11Q-9 -2 0 -9Z" fill={A.leaf[i % 3]} stroke={C.ink} strokeWidth="2" />
      </g>;
    })}
    {wants(loops, mode, 'air_motes') && range(16).map((i) => {
      const v = ph(t, 1, i / 16);
      const x = round(((i * 419 + 90) % 1860) + Math.sin(ang(t, 2, i * 0.3)) * 20 + 30);
      const y = round(1060 - v * (460 + (i % 4) * 90));
      return <circle key={i} cx={x} cy={y} r={2 + (i % 3)} fill={A.speck} opacity={round(0.55 * Math.sin(Math.PI * v))} />;
    })}
  </g>;
}
