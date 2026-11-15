import regions from '../../../library/maps/regions.json';
import states from '../../../library/maps/us_states.json';
import world from '../../../library/maps/world.json';
import {actorAt, lookOf, Person} from './Cast';
import {Label, Pop} from './devices';
import {C, clamp01, easeOut, FONT, H, MAP as K, pop} from './theme';
import type {LonLat, MapShot} from './types';

// The politics layers of the map family (T10): sub-regions coloured by value with a tally, borders, flows of
// trade / money / people / troops, sanction lines, event markers, lettering styles, portrait chips and a drawn
// city plan. Everything keeps its screen size while the map moves under it. Colours live in theme.ts (MAP).

type XY = [number, number];
export type Project = (p: LonLat) => XY;
type Shape = LonLat[][][];
const COUNTRY = new Map((world as unknown as {countries: {iso: string; shapes: Shape}[]}).countries.map((c) => [c.iso, c.shapes]));
// US states: Natural Earth 1:50m admin 1 (public domain), see library/maps/us_states.json "source".
const STATE = new Map((states as unknown as {states: {postal: string; shapes: Shape}[]}).states.map((s) => [s.postal, s.shapes]));
export const US_STATES = [...STATE.keys()];
// States, departments and districts of GBR, FRA, DEU, IND and BRA: Natural Earth 1:10m admin 1 (public domain), de
// facto boundaries, see library/maps/regions.json "source" and build_regions.py. A unit is named by its ISO 3166-2
// code ("DE-BY"); a group by country prefix and name ("FR:Occitanie", "GB:Scotland", "IN:South").
const UNITS = (regions as unknown as {units: {id: string; country: string; group: string; shapes: Shape}[]}).units;
const UNIT = new Map(UNITS.map((u) => [u.id, u.shapes]));
const GROUP = new Map<string, Shape>();
for (const u of UNITS) if (u.group) { const key = `${u.id.slice(0, 2)}:${u.group}`; GROUP.set(key, [...(GROUP.get(key) ?? []), ...u.shapes]); }
export const REGION_IDS = [...UNIT.keys()], REGION_GROUPS = [...GROUP.keys()];
export const isGroup = (id: string) => GROUP.has(id);
// "US-NY" or "NY" is a US state; "DE-BY" a unit; "FR:Occitanie" a group; a three-letter ISO code is a country.
export const shapeOf = (id: string): Shape | undefined => STATE.get(id.replace(/^US-/, '')) ?? UNIT.get(id) ?? GROUP.get(id) ?? COUNTRY.get(id);

// A smooth line through the given places, sampled densely so it can be drawn part-way.
export const sample = (pts: LonLat[], per = 18): LonLat[] => {
  if (pts.length < 3) return pts;
  const out: LonLat[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < per; j++) {
      const t = j / per;
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
};
export const partial = (xy: XY[], k: number) => {
  const len = xy.slice(1).map((p, i) => Math.hypot(p[0] - xy[i][0], p[1] - xy[i][1]));
  const total = len.reduce((a, b) => a + b, 0);
  let left = total * clamp01(k);
  const out: XY[] = [xy[0]];
  let dir: XY = [1, 0];
  for (let i = 0; i < len.length; i++) {
    const a = xy[i], b = xy[i + 1];
    if (len[i] > 0) dir = [(b[0] - a[0]) / len[i], (b[1] - a[1]) / len[i]];
    if (left >= len[i]) {
      out.push(b);
      left -= len[i];
    } else {
      out.push([a[0] + dir[0] * left, a[1] + dir[1] * left]);
      break;
    }
  }
  return {pts: out, head: out[out.length - 1], dir, total};
};
export const pathOf = (pts: XY[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
const shapePath = (shape: Shape, pr: Project) => shape.flatMap((poly) => poly).map((ring) => pathOf(ring.map(pr)) + ' Z').join(' ');
const ink = {stroke: C.ink, strokeWidth: 4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const rnd = (i: number, k: number) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };

type Pane = Pick<MapShot, 'view' | 'plan' | 'election' | 'borders' | 'flows' | 'markers' | 'sequence' | 'chips' | 'lettering'>;

// A drawn city plan in place of terrain: paper, blocks, streets, a river, parks and a wall. The streets are made
// from the seed, in map degrees, so they stay put under a push-in. It is a generic plan, not a real city.
function Plan({plan, view, pr, pw}: {plan: NonNullable<MapShot['plan']>; view: MapShot['view']; pr: Project; pw: number}) {
  const c = view.from.center, w = view.from.width * 1.5, h = w * (H / pw), seed = plan.seed ?? 1, n = 22, step = w / n;
  const a = ((rnd(seed, 1) - 0.5) * 30 * Math.PI) / 180, rot = (x: number, y: number): LonLat => [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)];
  const street = (i: number, across: boolean): LonLat[] => [...Array(9)].map((_, j) => {
    const u = -w / 2 + (j / 8) * w, v = -w / 2 + i * step + (rnd(seed + i * 7 + (across ? 50 : 0), 2) - 0.5) * step * 0.5 + Math.sin(j * 0.9 + i) * step * 0.12;
    return across ? rot(u, v * (h / w) * 1.6) : rot(v, u);
  });
  const line = (pts: LonLat[], colour: string, width: number, key: string, dash?: string) => <path key={key} d={pathOf(sample(pts, 6).map(pr))} fill="none" stroke={colour} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} />;
  const minor = [...Array(n + 1)].flatMap((_, i) => [street(i, false), street(i, true)]);
  const major = [street(6, false), street(16, false), street(8, true), street(14, true), [rot(-w / 2, -w / 3), rot(-w / 8, -w / 16), rot(w / 6, w / 9), rot(w / 2, w / 3)]];
  const corner = pr([c[0] - w, c[1] + w]), far = pr([c[0] + w, c[1] - w]);
  return <g>
    <rect x={corner[0]} y={corner[1]} width={far[0] - corner[0]} height={far[1] - corner[1]} fill={K.planBlock} />
    {(plan.parks ?? []).map((p, i) => { const [x, y] = pr(p), r = (pw / view.from.width) * step * 1.1; return <g key={i}><rect x={x - r} y={y - r * 0.7} width={r * 2} height={r * 1.4} rx={r * 0.2} fill={K.planPark} /><circle cx={x - r * 0.4} cy={y} r={r * 0.22} fill={K.planTree} /><circle cx={x + r * 0.3} cy={y - r * 0.2} r={r * 0.26} fill={K.planTree} /><circle cx={x + r * 0.5} cy={y + r * 0.3} r={r * 0.18} fill={K.planTree} /></g>; })}
    {minor.map((s, i) => line(s, K.planEdge, 13, `e${i}`))}{minor.map((s, i) => line(s, K.planStreet, 9, `m${i}`))}
    {major.map((s, i) => line(s, K.planEdge, 26, `f${i}`))}{major.map((s, i) => line(s, K.planMajor, 20, `g${i}`))}
    {plan.river && <>{line(plan.river, K.planWaterEdge, 76, 'r0')}{line(plan.river, K.planWater, 66, 'r1')}{line(plan.river, K.planWaterLight, 4, 'r2', '26 40')}</>}
    {plan.wall && <g>{line([...plan.wall, plan.wall[0]], C.ink, 20, 'w0')}{line([...plan.wall, plan.wall[0]], K.planWall, 12, 'w1')}{plan.wall.map((p, i) => { const [x, y] = pr(p); return <rect key={i} x={x - 17} y={y - 17} width={34} height={34} fill={K.planWall} {...ink} />; })}</g>}
  </g>;
}

// Layers that sit on the terrain, under the pins and routes: the plan, coloured sub-regions and borders.
export function MapUnder({shot, t, pr, pw}: {shot: Pane; t: number; pr: Project; pw: number}) {
  const el = shot.election;
  const ids = el ? Object.keys(el.values) : [];
  return <g>
    {shot.plan && <Plan plan={shot.plan} view={shot.view} pr={pr} pw={pw} />}
    {el && el.base && US_STATES.filter((s) => !ids.some((id) => id.replace(/^US-/, '') === s)).map((s) => <path key={s} d={shapePath(STATE.get(s)!, pr)} fill={el.base} fillOpacity={0.9 * easeOut((t - el.at) / 0.3)} stroke={K.edge} strokeOpacity={easeOut((t - el.at) / 0.3)} strokeWidth={2} strokeLinejoin="round" fillRule="evenodd" />)}
    {el && ids.map((id, i) => {
      const shape = shapeOf(id), k = easeOut((t - el.at - i * (el.stagger ?? 0.04)) / 0.25);
      if (!shape) throw new Error(`Map election: no outline for "${id}" (use a US postal code such as "NY" or "US-NY", a unit such as "DE-BY", a group such as "FR:Occitanie", or a three-letter country code)`);
      return k <= 0 ? null : <path key={id} d={shapePath(shape, pr)} fill={el.values[id]} fillOpacity={0.92 * k} stroke={isGroup(id) ? el.values[id] : K.edge} strokeOpacity={k} strokeWidth={2} strokeLinejoin="round" fillRule="evenodd" />;
    })}
  </g>;
}

const head = (x: number, y: number, dir: XY, colour: string, s: number) => <g transform={`translate(${x} ${y}) rotate(${(Math.atan2(dir[1], dir[0]) * 180) / Math.PI}) scale(${s})`}><path d="M18 0L-12 -15L-5 0L-12 15Z" fill={colour} {...ink} strokeWidth={3 / s} /></g>;
const TRAVELLER: Record<string, React.ReactNode> = {
  ship: <g {...ink} strokeWidth={3}><path d="M-26 0H26L18 14H-18Z" fill={K.hull} /><path d="M-12 0v-12h20v12M-2 -12v-10h8v10" fill={C.white} /></g>,
  plane: <g {...ink} strokeWidth={3}><path d="M-26 0C-26 -6 -10 -7 14 -7C24 -7 30 -3 30 0C30 3 24 7 14 7C-10 7 -26 6 -26 0Z" fill={C.white} /><path d="M2 -6L-10 -24h8L10 -6ZM2 6L-10 24h8L10 6ZM-22 -5l-6 -10h6l6 10Z" fill={K.steel} /></g>,
  train: <g {...ink} strokeWidth={3}><path d="M-28 -16h46q10 0 10 16v6h-56Z" fill={K.sanction} /><path d="M-22 -11h10v8h-10ZM-6 -11h10v8h-10Z" fill={C.white} strokeWidth={2} /><circle cx={-16} cy={8} r={5} fill={C.ink} /><circle cx={12} cy={8} r={5} fill={C.ink} /></g>,
  truck: <g {...ink} strokeWidth={3}><path d="M-28 -18h34v24h-34Z" fill={C.white} /><path d="M6 -10h12l10 8v8h-22Z" fill={K.supply} /><circle cx={-16} cy={8} r={5} fill={C.ink} /><circle cx={16} cy={8} r={5} fill={C.ink} /></g>,
};
const FLOW = {trade: K.trade, money: K.money, people: K.people, migration: K.people, troops: K.troops, sanction: K.sanction, supply: K.supply} as const;

function Flow({f, t, pr}: {f: NonNullable<MapShot['flows']>[number]; t: number; pr: Project}) {
  if (t < f.at) return null;
  const kind = f.kind ?? 'trade', k = clamp01((t - f.at) / f.dur), all = sample(f.points).map(pr), part = partial(all, k), d = pathOf(part.pts);
  const col = f.colour ?? FLOW[kind], w = f.width ?? (kind === 'troops' ? 22 : kind === 'sanction' ? 8 : kind === 'people' || kind === 'migration' ? 9 : 10);
  const dash = kind === 'trade' ? `${w * 2.4} ${w * 1.6}` : kind === 'supply' ? `${w} ${w * 1.5}` : kind === 'people' || kind === 'migration' ? `1 ${w * 2}` : undefined;
  const mid = partial(all, 0.5), moving = k < 1;
  return <g>
    <path d={d} fill="none" stroke={C.ink} strokeWidth={w + 7} strokeLinecap="round" strokeLinejoin="round" opacity={0.6} strokeDasharray={kind === 'people' || kind === 'migration' ? dash : undefined} strokeDashoffset={-t * 46} />
    <path d={d} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} strokeDashoffset={-t * 46} />
    {kind === 'money' && [...Array(Math.max(1, Math.round((part.total * k) / 90)))].map((_, i, arr) => { const p = partial(part.pts, ((i + (t * 0.5) % 1) / arr.length)).head; return <g key={i} transform={`translate(${p[0]} ${p[1]})`}><circle r={w * 1.15} fill={K.coin} {...ink} strokeWidth={3} /><circle r={w * 0.6} fill="none" stroke={K.coinDark} strokeWidth={2.5} /></g>; })}
    {kind === 'sanction' && [...Array(Math.max(1, Math.floor(part.total / 230)))].map((_, i, arr) => { const p = partial(all, (i + 0.5) / arr.length), on = (i + 0.5) / arr.length <= k; return on ? <g key={i} transform={`translate(${p.head[0]} ${p.head[1]}) scale(${pop(t, f.at + ((i + 0.5) / arr.length) * f.dur)})`}><circle r={21} fill={C.white} {...ink} /><path d="M-10 -10L10 10M10 -10L-10 10" stroke={K.sanction} strokeWidth={8} strokeLinecap="round" /></g> : null; })}
    {f.icon ? <g transform={`translate(${part.head[0]} ${part.head[1] - (f.icon === 'plane' ? 0 : 8) + (moving && f.icon !== 'plane' ? Math.sin(t * 8) * 2 : 0)}) scale(${pop(t, f.at) * 1.7 * (part.dir[0] < 0 ? -1 : 1)} ${pop(t, f.at) * 1.7})${f.icon === 'plane' ? ` rotate(${(Math.atan2(part.dir[1], Math.abs(part.dir[0])) * 180) / Math.PI})` : ''}`}>{TRAVELLER[f.icon]}</g>
      : kind !== 'sanction' && k > 0.03 ? head(part.head[0], part.head[1], part.dir, col, kind === 'troops' ? 2.6 : 1.3 + w / 20) : null}
    {f.chip && t >= f.at + f.dur * 0.5 && <g transform={`translate(${mid.head[0]} ${mid.head[1] - w - 34}) scale(${pop(t, f.at + f.dur * 0.5)})`}>
      <rect x={-(f.chip.length * 11 + 22)} y={-25} width={f.chip.length * 22 + 44} height={50} rx={12} fill={kind === 'troops' ? col : K.chip} {...ink} />
      <text textAnchor="middle" y={12} fontFamily={FONT} fontSize={34} fill={kind === 'troops' ? C.white : C.ink}>{f.chip}</text>
    </g>}
  </g>;
}

const star = (r: number, r2: number) => [...Array(10)].map((_, i) => { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, q = i % 2 ? r2 : r; return `${i ? 'L' : 'M'}${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}`; }).join('') + 'Z';
const disc = (fill: string, r = 30) => <><ellipse cx={0} cy={r + 2} rx={r * 0.7} ry={5} fill="rgba(0,0,0,0.35)" /><circle r={r} fill={fill} {...ink} /></>;
function MarkerArt({kind, n, t}: {kind: NonNullable<MapShot['markers']>[number]['kind']; n?: number; t: number}) {
  switch (kind) {
    case 'capital': return <>{disc(K.badge)}<path d={star(21, 9)} fill={K.coin} {...ink} strokeWidth={2.5} /></>;
    case 'battle': return <>{disc(C.white, 32)}{[1, -1].map((s) => <g key={s} transform={`scale(${s} 1) rotate(42)`}><path d="M-3 -26h6v36h-6Z" fill={K.steel} {...ink} strokeWidth={2.5} /><path d="M-10 10h20M0 10v12" stroke={C.ink} strokeWidth={5} strokeLinecap="round" /></g>)}</>;
    case 'explosion': return <g transform={`scale(${1 + Math.sin(t * 12) * 0.06})`}><path d={star(40, 22)} fill={K.sanction} {...ink} /><path d={star(25, 12)} fill={K.coin} transform="rotate(18)" /></g>;
    case 'factory': return <>{disc(C.white, 34)}<path d="M-22 16V-4l12 8v-8l12 8v-8l10 7V-22h8V16Z" fill={K.supply} {...ink} strokeWidth={3} /><circle cx={16 + Math.sin(t * 2) * 2} cy={-30 - ((t * 8) % 8)} r={6} fill={K.steel} opacity={0.8} /></>;
    case 'bank': return <>{disc(C.white, 34)}<path d="M-24 -8L0 -24L24 -8ZM-24 14h48v6h-48Z" fill={K.steel} {...ink} strokeWidth={3} /><path d="M-16 -8v22M-5 -8v22M6 -8v22M17 -8v22" stroke={C.ink} strokeWidth={5} /></>;
    case 'ballot': return <>{disc(C.white, 34)}<path d="M-20 -4h40v22h-40Z" fill={K.badge} {...ink} strokeWidth={3} /><path d="M-8 -4l4 -20h12l-2 20" fill={C.white} {...ink} strokeWidth={3} /><path d="M-10 -4h20" stroke={C.ink} strokeWidth={4} /></>;
    case 'tower': return <>{disc(C.white, 34)}<path d="M0 -22L-12 20M0 -22L12 20M-7 2h14M-10 12h20" fill="none" {...ink} strokeWidth={3.5} />{[10, 18].map((r, i) => <path key={r} d={`M${-r} ${-22 - r * 0.5}A${r} ${r} 0 0 1 ${r} ${-22 - r * 0.5}`} fill="none" stroke={K.sanction} strokeWidth={3.5} strokeLinecap="round" opacity={(Math.floor(t * 3) + i) % 2 ? 1 : 0.35} transform={`translate(0 ${r * 0.9})`} />)}</>;
    default: return <>{disc(K.badge)}<text textAnchor="middle" y={13} fontFamily={FONT} fontSize={38} fill={C.white}>{n ?? ''}</text></>;
  }
}

// A head-and-shoulders portrait in a round badge, pinned to a place with a short stem.
function Chip({c, t, pr, id}: {c: NonNullable<MapShot['chips']>[number]; t: number; pr: Project; id: string}) {
  const [x, y] = pr(c.place), r = 74, cy = -r - 46;
  return <Pop x={x} y={y} t={t} at={c.at}>
    <path d={`M0 0L-16 ${cy + r - 8}h32Z`} fill={K.chip} {...ink} /><circle cx={0} cy={0} r={8} fill={K.coin} {...ink} strokeWidth={3} />
    <circle cx={0} cy={cy} r={r} fill={K.chipBack} {...ink} strokeWidth={6} />
    <clipPath id={id}><circle cx={0} cy={cy} r={r - 3} /></clipPath>
    <g clipPath={`url(#${id})`}><Person look={lookOf(c.look)} state={actorAt(t, {x: 0})} ground={cy + 322} scale={0.9} t={t} seed={3} /></g>
    <circle cx={0} cy={cy} r={r} fill="none" {...ink} strokeWidth={6} />
    {c.name && <g transform={`translate(0 ${cy - r - 30})`}><rect x={-(c.name.length * 10 + 20)} y={-23} width={c.name.length * 20 + 40} height={46} rx={12} fill={K.chip} {...ink} /><text textAnchor="middle" y={11} fontFamily={FONT} fontSize={32} fill={C.ink}>{c.name}</text></g>}
  </Pop>;
}

// Layers above the pins and routes: flows, markers, lettering, chips.
export function MapOver({shot, t, pr, id, nudge = {}}: {shot: Pane; t: number; pr: Project; id: string; nudge?: Record<string, {dx: number; dy: number; size: number}>}) {
  const markers = shot.markers ?? [], numbered = markers.filter((m) => m.kind === 'number').sort((a, b) => (a.n ?? 0) - (b.n ?? 0));
  return <g>
    {(shot.borders ?? []).map((b, i) => {
      const at = b.at ?? 0;
      if (t < at) return null;
      const d = pathOf(partial(sample(b.points).map(pr), (t - at) / 0.8).pts), style = b.style ?? 'solid', w = b.width ?? 6;
      return <g key={i} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={d} stroke={C.ink} strokeWidth={w + 6} opacity={0.6} />
        {style === 'disputed' && <path d={d} stroke={K.edge} strokeWidth={w} />}
        <path d={d} stroke={b.colour ?? (style === 'disputed' ? K.disputed : style === 'historic' ? K.historic : K.edge)} strokeWidth={w} strokeDasharray={style === 'disputed' ? `${w * 3} ${w * 2.6}` : style === 'historic' ? `1 ${w * 2.2}` : undefined} />
      </g>;
    })}
    {(shot.flows ?? []).map((f, i) => <Flow key={i} f={f} t={t} pr={pr} />)}
    {shot.sequence && numbered.slice(1).map((m, i) => t < m.at ? null : <path key={i} d={pathOf(partial([pr(numbered[i].place), pr(m.place)], (t - m.at + 0.25) / 0.25).pts)} fill="none" stroke={C.white} strokeWidth={5} strokeDasharray="10 12" strokeLinecap="round" opacity={0.9} />)}
    {markers.map((m, i) => {
      const [x, y] = pr(m.place), left = m.side === 'left', ring = ((t - m.at) % 1.6) / 1.6;
      return <g key={i}>
        {m.pulse && t >= m.at && <circle cx={x} cy={y} r={30 + ring * 70} fill="none" stroke={K.pulse} strokeWidth={6 * (1 - ring)} opacity={1 - ring} />}
        <Pop x={x} y={y} t={t} at={m.at}><g transform="scale(1.3)"><MarkerArt kind={m.kind} n={m.n} t={t} /></g></Pop>
        {m.label ? <Label x={x + (left ? -56 : 56) + (nudge[`mk${i}`]?.dx ?? 0)} y={y + 18 + (nudge[`mk${i}`]?.dy ?? 0)} text={m.label} t={t} at={m.at + 0.12} size={nudge[`mk${i}`]?.size ?? 52} outline anchor={left ? 'end' : 'start'} /> : null}
      </g>;
    })}
    {(shot.lettering ?? []).map((l, i) => {
      if (t < l.at) return null;
      const k = easeOut((t - l.at) / 0.4), size = l.size ?? (l.style === 'region' ? 96 : l.style === 'sea' ? 54 : 44);
      const fill = l.style === 'sea' ? K.sea : C.white, text = l.style === 'region' ? l.text.toUpperCase() : l.text;
      const common = {fontFamily: FONT, fontSize: size, fill, fillOpacity: (l.style === 'region' ? 0.82 : 1) * k, stroke: C.ink, strokeOpacity: k, strokeWidth: size * (l.style === 'sea' ? 0.09 : 0.13), paintOrder: 'stroke' as const, strokeLinejoin: 'round' as const,
        letterSpacing: l.style === 'region' ? size * 0.32 : l.style === 'sea' ? size * 0.16 : 0, fontStyle: l.style === 'sea' ? ('italic' as const) : undefined};
      if (l.along) return <g key={i}><path id={`${id}-l${i}`} d={pathOf(sample(l.along).map(pr))} fill="none" /><text {...common} textAnchor="middle"><textPath href={`#${id}-l${i}`} startOffset="50%">{text}</textPath></text></g>;
      const [x, y] = pr(l.place ?? [0, 0]);
      return <g key={i}>{l.style === 'city' && <circle cx={x} cy={y} r={8} fill={C.white} stroke={C.ink} strokeWidth={4} opacity={k} />}<text {...common} x={x + (l.style === 'city' ? 18 : 0)} y={y + (l.style === 'city' ? size * 0.34 : 0)} textAnchor={l.style === 'city' ? 'start' : 'middle'}>{text}</text></g>;
    })}
    {(shot.chips ?? []).map((c, i) => <Chip key={i} c={c} t={t} pr={pr} id={`${id}-chip${i}`} />)}
  </g>;
}

// The vote tally: a bar that fills from both ends towards the line that wins. Numbers come from the beat sheet.
export function Tally({tally, t, at, cx}: {tally: NonNullable<NonNullable<MapShot['election']>['tally']>; t: number; at: number; cx: number}) {
  const start = tally.at ?? at, k = easeOut((t - start) / 1.2);
  if (t < start) return null;
  const [a, b] = tally.sides, total = tally.total ?? a.votes + (b?.votes ?? 0), w = 760, x0 = cx - w / 2, y = 64;
  return <g transform={`translate(0 ${(1 - easeOut((t - start) / 0.3)) * -140})`}>
    <rect x={x0 - 26} y={y - 46} width={w + 52} height={150} rx={22} fill={K.chip} {...ink} />
    <rect x={x0} y={y + 44} width={w} height={34} rx={8} fill={K.chipBack} {...ink} strokeWidth={3} />
    <rect x={x0} y={y + 44} width={(w * a.votes * k) / total} height={34} rx={8} fill={a.colour} {...ink} strokeWidth={3} />
    {b && <rect x={x0 + w - (w * b.votes * k) / total} y={y + 44} width={(w * b.votes * k) / total} height={34} rx={8} fill={b.colour} {...ink} strokeWidth={3} />}
    {tally.need !== undefined && <g><path d={`M${x0 + (w * tally.need) / total} ${y + 34}v54`} stroke={C.ink} strokeWidth={5} strokeLinecap="round" /><text x={x0 + (w * tally.need) / total} y={y + 28} textAnchor="middle" fontFamily={FONT} fontSize={26} fill={C.ink}>{tally.need}</text></g>}
    <text x={x0} y={y + 22} fontFamily={FONT} fontSize={44} fill={C.ink}>{a.name} <tspan fill={a.colour} stroke={C.ink} strokeWidth={1.5} fontSize={52}>{Math.round(a.votes * k)}</tspan></text>
    {b && <text x={x0 + w} y={y + 22} textAnchor="end" fontFamily={FONT} fontSize={44} fill={C.ink}><tspan fill={b.colour} stroke={C.ink} strokeWidth={1.5} fontSize={52}>{Math.round(b.votes * k)}</tspan> {b.name}</text>}
  </g>;
}
