import {useId} from 'react';
import {ANIMALS} from './Animals';
import type {MoverCtx, MoverDef} from './MoverKit';
import {C, clamp01, easeInOut} from './theme';
import {THINGS} from './Things';
import {VEHICLES} from './Vehicles';

// Everything that moves (T09): vehicles, animals, working machines. Named in a scene's `props` list like any
// other prop, but drawn with time: wheels turn, legs step, rotors spin. In a scene, x and y are the point on
// the ground under the middle (for flying and swimming things, the middle itself).
export const MOVERS: Record<string, MoverDef> = {...VEHICLES, ...ANIMALS, ...THINGS};
export const isMover = (name: string) => Object.hasOwn(MOVERS, name);
// Sound cue names for T16 (engine, horn, siren, hooves, rotor ...).
export const MOVER_SOUND: Record<string, string[]> = Object.fromEntries(Object.entries(MOVERS).map(([name, def]) => [name, def.sound ?? []]));

export type Fleet = {count: number; layout?: 'column' | 'row' | 'wedge' | 'flock'; gap?: number};
export type MoverMove = {at: number; x?: number; speed?: number; path?: [number, number][]; ease?: 'linear' | 'in' | 'out' | 'inout'};
export type MoverAct = {at: number; dur?: number};

// Where each member of a fleet stands relative to the leader, in the drawing's own pixels, back to front.
export function fleetOffsets(name: string, fleet?: Fleet): {x: number; y: number; s: number; i: number}[] {
  if (!fleet || fleet.count <= 1) return [{x: 0, y: 0, s: 1, i: 0}];
  const def = MOVERS[name], n = Math.min(40, Math.round(fleet.count)), gap = fleet.gap ?? def.w * 1.08, air = !!def.mid;
  const rnd = (i: number, k: number) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
  const out = [...Array(n)].map((_, i) => {
    if (!i) return {x: 0, y: 0, s: 1, i};
    const rank = Math.ceil(i / 2), side = i % 2 ? 1 : -1;
    if (fleet.layout === 'row') return {x: -i * gap * 0.3, y: i * (air ? 60 : 22), s: 1 + i * 0.05, i};
    if (fleet.layout === 'wedge') return {x: -rank * gap * 0.75, y: side * rank * (air ? def.h * 0.7 : 30), s: 1 + (air ? 0 : side * rank * 0.04), i};
    if (fleet.layout === 'flock') return {x: -rnd(i, 1) * gap * Math.sqrt(n) * 1.5, y: (rnd(i, 2) - 0.5) * (air ? def.h * 3 : 90), s: 0.85 + rnd(i, 2) * 0.3, i};
    return {x: -i * gap, y: 0, s: 1, i};
  });
  return out.sort((a, b) => a.y - b.y);
}

// Position along a move at time t. A plain `x` move keeps the old ease-in-out roll; a path is linear unless told otherwise.
export function moveAt(start: [number, number], move: MoverMove | undefined, t: number) {
  if (!move) return {x: start[0], y: start[1], d: 0, go: 0, dir: 0 as 0 | 1 | -1, tilt: 0};
  const pts: [number, number][] = [start, ...(move.path ?? [[move.x ?? start[0], start[1]] as [number, number]])];
  const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), total = lens.reduce((a, b) => a + b, 0) || 1;
  const dur = total / (move.speed ?? 260), k = clamp01((t - move.at) / dur);
  const ease = move.ease ?? (move.path ? 'linear' : 'inout');
  const e = ease === 'linear' ? k : ease === 'in' ? k * k : ease === 'out' ? 1 - (1 - k) * (1 - k) : easeInOut(k);
  let s = e * total, i = 0;
  while (i < lens.length - 1 && s > lens[i]) s -= lens[i++];
  const a = pts[i], b = pts[i + 1], f = lens[i] ? s / lens[i] : 0, dx = b[0] - a[0], dy = b[1] - a[1];
  const go = k > 0 && k < 1 ? Math.min(1, k * dur * 4, (1 - k) * dur * 4) : 0;
  return {x: a[0] + dx * f, y: a[1] + dy * f, d: e * total, go, dir: (dx > 0 ? 1 : dx < 0 ? -1 : 0) as 0 | 1 | -1, tilt: go ? Math.max(-28, Math.min(28, (Math.atan2(dy, Math.abs(dx) || 0.001) * 180) / Math.PI)) * go : 0};
}

export const actAt = (act: MoverAct | undefined, state: string | undefined, t: number) => act ? easeInOut(clamp01((t - act.at) / (act.dur ?? 1.2))) : ['open', 'up', 'on', 'lowered', 'raised', 'launch'].includes(state ?? '') ? 1 : 0;

export type MoverProps = {name: string; t: number; d?: number; go?: number; p?: number; colour?: string; state?: string; gait?: MoverCtx['gait']; rider?: MoverCtx['rider']; fleet?: Fleet};
export const Mover: React.FC<MoverProps> = ({name, t, d = 0, go = 0, p = 0, colour, state, gait, rider, fleet}) => {
  const id = useId().replace(/:/g, '');
  const def = MOVERS[name];
  if (!def) throw new Error(`Unknown mover "${name}". Known: ${Object.keys(MOVERS).join(', ')}`);
  return <g stroke={C.ink} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round">
    {fleetOffsets(name, fleet).map((o) => <g key={o.i} transform={o.i || fleet ? `translate(${o.x} ${o.y}) scale(${o.s})` : undefined}>
      {def.draw({t: t + o.i * 0.37, d: d + o.i * 53, go, p, colour, state, gait, id: `${id}m${o.i}`, rider: o.i === 0 ? rider : undefined})}
    </g>)}
  </g>;
};

// A still copy for prop lists and exhibits: fitted into the 300 x 300 prop box and centred on (0, 0).
export const MoverStill: React.FC<{name: string}> = ({name}) => {
  const def = MOVERS[name], k = Math.min(1, 300 / def.w, 300 / def.h);
  return <g transform={`scale(${k}) translate(0 ${def.mid ? 0 : def.h / 2})`}><Mover name={name} t={1} d={40} p={0} /></g>;
};
