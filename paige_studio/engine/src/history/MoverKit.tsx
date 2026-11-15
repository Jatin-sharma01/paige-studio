import {C, EXTERIOR_PALETTE, MOVER as M} from './theme';

// Shared pieces for everything that moves: vehicles, animals and working machines (T09).
// Every drawing faces right, stands on y = 0 with x = 0 under its middle, and sits inside a parent
// <g stroke=ink strokeWidth=4 strokeLinejoin=round strokeLinecap=round>.
export const X = EXTERIOR_PALETTE.town;
export {M};

export type MoverCtx = {
  t: number; // seconds
  d: number; // distance travelled, in the drawing's own pixels (turns wheels, steps legs)
  go: number; // 0 standing still .. 1 moving
  p: number; // 0..1 progress of the drawing's own action (doors, dish, drawbridge, launch)
  colour?: string;
  state?: string;
  gait?: 'stand' | 'walk' | 'gallop';
  id: string; // unique, for clip paths
  rider?: (x: number, y: number, s: number) => React.ReactNode; // draws the riding actor with feet at x, y
};
export type MoverKind = 'road' | 'rail' | 'water' | 'air' | 'animal' | 'thing';
export type MoverDef = {draw: (c: MoverCtx) => React.ReactNode; w: number; h: number; kind: MoverKind; sound?: string[]; mid?: boolean}; // mid: centred on y = 0 (flying, swimming) instead of standing on it

export const row = (n: number) => Array.from({length: n}, (_, i) => i);
export const TAU = Math.PI * 2;
export const shadow = (rx: number, x = 0) => <ellipse cx={x} cy={3} rx={rx} ry={Math.max(6, rx * 0.06)} fill={C.ink} stroke="none" opacity=".16" />;
export const ink2 = (d: string, colour: string, w: number, key?: React.Key) => <g key={key} fill="none"><path d={d} stroke={C.ink} strokeWidth={w + 7} /><path d={d} stroke={colour} strokeWidth={w} /></g>;

// A road wheel: tyre, hub and a cross that shows the turn.
export function Wheel({x, r, d, y, hub = M.silver}: {x: number; r: number; d: number; y?: number; hub?: string}) {
  return <g transform={`translate(${x} ${y ?? -r})`}>
    <circle r={r} fill={X.tyre} strokeWidth="3" />
    <g transform={`rotate(${(d / r) * 57.3})`}><circle r={r * 0.56} fill={hub} strokeWidth="2.5" /><path d={`M${-r * 0.5} 0H${r * 0.5}M0 ${-r * 0.5}V${r * 0.5}`} stroke={M.silverDark} strokeWidth="3" /></g>
    <circle r={r * 0.16} fill={X.steelDark} stroke="none" />
  </g>;
}

// A spoked wheel: cart, coach, bicycle.
export function Spoked({x, r, d, y, rim = M.woodDark, n = 8, w = 6}: {x: number; r: number; d: number; y?: number; rim?: string; n?: number; w?: number}) {
  return <g transform={`translate(${x} ${y ?? -r})`} fill="none">
    <circle r={r - w / 2} stroke={C.ink} strokeWidth={w + 5} /><circle r={r - w / 2} stroke={rim} strokeWidth={w} />
    <g transform={`rotate(${(d / r) * 57.3})`}>{row(n).map((i) => <path key={i} d={`M0 0L${Math.cos((i / n) * TAU) * (r - w)} ${Math.sin((i / n) * TAU) * (r - w)}`} stroke={rim} strokeWidth={Math.max(2, w * 0.5)} />)}</g>
    <circle r={Math.max(4, r * 0.14)} fill={rim} stroke={C.ink} strokeWidth="2.5" />
  </g>;
}

// The darker lower band and a pale top light, clipped to a body outline.
export function Shade({id, d, y, top}: {id: string; d: string; y: number; top?: number}) {
  return <g stroke="none"><clipPath id={id}><path d={d} /></clipPath>
    <rect x={-900} y={y} width={1800} height={900} fill={C.ink} opacity=".15" clipPath={`url(#${id})`} />
    {top !== undefined && <rect x={-900} y={top} width={1800} height={7} fill={C.white} opacity=".3" clipPath={`url(#${id})`} />}
  </g>;
}

// Rising, drifting puffs. Unlike the set Smoke this one trails backwards when the mover is travelling.
export function Puffs({x, y, t, n = 5, colour = EXTERIOR_PALETTE.weather.cloud, s = 1, back = 0}: {x: number; y: number; t: number; n?: number; colour?: string; s?: number; back?: number}) {
  return <g stroke="none">{row(n).map((i) => { const k = (t * 0.3 + i / n) % 1; return <circle key={i} cx={x - k * back * s + Math.sin(t * 1.3 + i * 2) * 5 + k * 20 * s * (back ? 0 : 1)} cy={y - k * 130 * s} r={(10 + k * 30) * s} fill={colour} opacity={0.6 * (1 - k)} />; })}</g>;
}

// A flame that flickers: three nested tongues.
export function Flame({x, y, s = 1, t, seed = 0}: {x: number; y: number; s?: number; t: number; seed?: number}) {
  const f = (k: number) => 1 + Math.sin(t * 11 + seed + k * 2.1) * 0.1;
  const tongue = (w: number, h: number, lean: number) => `M${-w} 0C${-w * 1.2} ${-h * 0.4} ${-w * 0.3} ${-h * 0.5} ${lean} ${-h}C${w * 0.4} ${-h * 0.6} ${w * 1.2} ${-h * 0.4} ${w} 0Z`;
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={tongue(30, 96 * f(0), Math.sin(t * 7 + seed) * 8)} fill={M.fire} strokeWidth="3" />
    <path d={tongue(21, 66 * f(1), Math.sin(t * 9 + seed) * 6)} fill={M.amber} stroke="none" />
    <path d={tongue(11, 38 * f(2), Math.sin(t * 12 + seed) * 4)} fill={M.flameHot} stroke="none" />
  </g>;
}

// Legs for a four-legged animal. Each leg: [hip x, phase in turns]. Feet rest on y = 0 when standing.
export type LegSpec = [number, number];
export function Legs({c, legs, L, w, colour, stride, hoof = M.hoof, knee = 0.5}: {c: MoverCtx; legs: LegSpec[]; L: number; w: number; colour: string; stride?: number; hoof?: string; knee?: number}) {
  const gallop = c.gait === 'gallop';
  const A = c.gait === 'stand' ? 0 : c.go * (gallop ? 0.7 : 0.4);
  const ph = (c.d / ((stride ?? L * 1.4) * (gallop ? 2.4 : 1))) * TAU;
  return <g>{legs.map(([hx, off], i) => {
    const f = ph + off * TAU, a = Math.sin(f) * A, b = Math.max(0, Math.cos(f)) * A * 1.4;
    const kx = hx + Math.sin(a) * L * knee, ky = -L + Math.cos(a) * L * knee;
    const fx = kx + Math.sin(a - b) * L * (1 - knee), fy = ky + Math.cos(a - b) * L * (1 - knee);
    return <g key={i}>{ink2(`M${hx} ${-L - 6}L${kx} ${ky}L${fx} ${fy - w * 0.3}`, colour, w)}<path d={`M${fx - w * 0.55} ${fy - w * 0.25}h${w * 1.1}`} stroke={hoof} strokeWidth={w * 0.6} /></g>;
  })}</g>;
}
// The riding actor, cut off below `cut` so legs and ground shadow do not show under the mount or hull.
export const riderAbove = (c: MoverCtx, x: number, y: number, s: number, cut: number) => c.rider ? <g><clipPath id={c.id + 'rc'}><rect x={-3000} y={-4000} width={6000} height={4000 + cut} /></clipPath><g clipPath={`url(#${c.id}rc)`}>{c.rider(x, y, s)}</g></g> : null;
export const riderLeg = (x: number, y: number, len: number, lean = 16) => <g>{ink2(`M${x} ${y}L${x + lean * 0.75} ${y + len * 0.6}L${x + lean} ${y + len}`, M.trouser, 15)}<path d={`M${x + lean - 8} ${y + len + 4}h26`} stroke={M.hoof} strokeWidth="11" /></g>;
export const stridePhase = (c: MoverCtx, L: number, stride?: number) => (c.d / ((stride ?? L * 1.4) * (c.gait === 'gallop' ? 2.4 : 1))) * TAU;
