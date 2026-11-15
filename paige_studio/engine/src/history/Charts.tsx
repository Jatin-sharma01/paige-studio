import {actorAt, lookOf, Person} from './Cast';
import {Label} from './devices';
import {fit} from './Lettering';
import {Prop, PROPS} from './props';
import {C, CHART as K, clamp01, easeInOut, easeOut, FONT, pop} from './theme';

// Data and explainer exhibits (T11): charts, politics charts, money to scale, process and relationship diagrams.
// One drawing per `type`, all inside the same 1560 x 660 box, so the same spec works full-frame (explain shot,
// kind "chart") and can be placed smaller elsewhere. Every word and number comes from the beat sheet.
// Rule from the owner: picture the number. Bare counters are not offered here; debt_clock always draws its pile.

type Common = {unit?: string; source?: string; start?: number; xLabel?: string; yLabel?: string};
export type Series = {name?: string; values: number[]; colour?: string};
export type Part = {label: string; value: number; colour?: string; at?: number; show?: string};
export type DNode = {id: string; label: string; look?: string; prop?: string; x?: number; y?: number; at?: number; note?: string};
export type DLink = {from: string; to: string; label?: string; width?: number; at?: number; dashed?: boolean; both?: boolean};
type Side = {label: string; look?: string; pull: number};
export type ChartSpec = Common & (
  | {type: 'bar' | 'hbar' | 'grouped' | 'stacked' | 'line' | 'area' | 'step' | 'multiples'; labels: string[]; series: Series[]; highlight?: number; band?: number; target?: {value: number; label?: string}}
  | {type: 'scatter'; points: {x: number; y: number; label?: string}[]}
  | {type: 'pie' | 'donut' | 'budget' | 'bill_split' | 'coin_split' | 'funnel' | 'pyramid' | 'coalition' | 'seats'; parts: Part[]; majority?: number; centre?: string}
  | {type: 'waterfall'; steps: {label: string; value: number}[]; total?: string}
  | {type: 'bullet'; items: {label: string; value: number; target: number}[]}
  | {type: 'margin' | 'ev_bar'; sides: [Part, Part]; total?: number; need?: number}
  | {type: 'slope' | 'swing'; items: {label: string; from: number; to: number; colour?: string}[]; fromLabel?: string; toLabel?: string}
  | {type: 'table'; columns: string[]; rows: string[][]; highlight?: [number, number]}
  | {type: 'turnout'; value: number; label?: string}
  | {type: 'gauge'; value: number; min?: number; max?: number; label?: string}
  | {type: 'debt_clock'; from: number; to: number; label?: string}
  | {type: 'cash_pile' | 'gold_stack' | 'block_scale'; items: Part[]; per?: number}
  | {type: 'pay_gap'; ratio: number; left: string; right: string}
  | {type: 'basket'; items: {label: string; prop?: string; from: number; to: number}[]; fromLabel?: string; toLabel?: string}
  | {type: 'shrinking_dollar'; fromLabel: string; toLabel: string; value: number}
  | {type: 'web' | 'org' | 'flowchart' | 'cycle' | 'steps' | 'network'; nodes: DNode[]; links?: DLink[]}
  | {type: 'tug_of_war'; left: Side; right: Side}
  | {type: 'dominoes'; labels: string[]; fallAt?: number}
  | {type: 'bridge'; load: Part[]; limit: number}
  | {type: 'timeline'; events: {date: string; label: string; at?: number}[]}
  | {type: 'before_after'; before: {title: string; lines: string[]}; after: {title: string; lines: string[]}}
  | {type: 'said'; columns: {name: string; look: string; lines: string[]}[]}
  | {type: 'cast_board'; people: {look: string; name: string; role?: string}[]}
);
type Member<U, T> = U extends {type: infer K} ? ([T] extends [K] ? U : never) : never;
type Of<T extends ChartSpec['type']> = Member<ChartSpec, T>;

export const BOX = {x: 180, y: 220, w: 1560, h: 660};
const {x: X0, y: Y0, w: BW, h: BH} = BOX, X1 = X0 + BW, Y1 = Y0 + BH, CX = X0 + BW / 2;
const ink = {stroke: C.ink, strokeWidth: 4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const col = (i: number, c?: string) => c ?? K.series[i % K.series.length];
const row = (n: number) => [...Array(Math.max(0, Math.round(n)))].map((_, i) => i);
const halo = (x: number, y: number, s: string, size = 34) => <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontSize={size} fill={C.ink} stroke="#efe7d6" strokeWidth={10} strokeLinejoin="round" paintOrder="stroke">{s}</text>;
const txt = (x: number, y: number, s: string, size = 34, anchor: 'start' | 'middle' | 'end' = 'middle', fill: string = C.ink, opacity = 1, key?: React.Key) =>
  <text key={key} x={x} y={y} textAnchor={anchor} fontFamily={FONT} fontSize={size} fill={fill} opacity={opacity} stroke="none">{s}</text>;
// "$" style units go in front, everything else behind; big numbers get thin-space-free commas.
export const fmt = (v: number, unit = '') => { const n = Math.abs(v) >= 1000 ? Math.round(v).toLocaleString('en-US') : String(Math.round(v * 10) / 10); return /^[$£€₹]/.test(unit) ? `${v < 0 ? '-' : ''}${unit[0]}${n.replace('-', '')}${unit.slice(1)}` : `${n}${unit}`; };
export const niceMax = (v: number) => { if (v <= 0) return 1; const p = 10 ** Math.floor(Math.log10(v)), m = v / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 4 ? 4 : m <= 6 ? 6 : m <= 8 ? 8 : 10) * p; };
const rnd = (i: number, k: number) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
type Ctx = {t: number; id: string; at: (i: number, n?: number) => number};

function Axes({max, min = 0, c, flip}: {max: number; min?: number; c: ChartSpec; flip?: boolean}) {
  return <g>
    {row(5).map((i) => { const v = min + ((max - min) * i) / 4, p = i / 4;
      return flip ? <g key={i}><path d={`M${X0 + p * BW} ${Y0}V${Y1}`} stroke={K.grid} strokeWidth={i ? 3 : 0} strokeDasharray="4 10" />{txt(X0 + p * BW, Y1 + 44, fmt(v, c.unit), 32)}</g>
        : <g key={i}><path d={`M${X0}  ${Y1 - p * BH}H${X1}`} stroke={K.grid} strokeWidth={i ? 3 : 0} strokeDasharray="4 10" />{txt(X0 - 18, Y1 - p * BH + 11, fmt(v, c.unit), 32, 'end')}</g>; })}
    <path d={flip ? `M${X0} ${Y0}V${Y1}` : `M${X0} ${Y1}H${X1}`} {...ink} strokeWidth={6} />
    {c.yLabel && txt(X0 - 20, Y0 - 26, c.yLabel, 32, 'start', C.ink, 0.75)}
    {c.xLabel && txt(X1, Y1 + 92, c.xLabel, 32, 'end', C.ink, 0.75)}
  </g>;
}
const legend = (series: Series[], y = Y0 - 30) => series.length > 1 && series.some((s) => s.name) ? <g>{series.map((s, i) => <g key={i} transform={`translate(${X1 - (series.length - i) * 250} ${y})`}><rect x={0} y={-22} width={28} height={28} rx={6} fill={col(i, s.colour)} {...ink} strokeWidth={3} />{txt(40, 2, s.name ?? '', 32, 'start')}</g>)}</g> : null;

function Bars({c, x}: {c: Of<'bar' | 'hbar' | 'grouped' | 'stacked'>; x: Ctx}) {
  const n = c.labels.length, stacked = c.type === 'stacked', flip = c.type === 'hbar', S = c.series;
  const max = niceMax(Math.max(...(stacked ? c.labels.map((_, i) => S.reduce((a, s) => a + (s.values[i] ?? 0), 0)) : S.flatMap((s) => s.values)), c.target?.value ?? 0));
  const slot = (flip ? BH : BW) / n, per = stacked || S.length === 1 ? 1 : S.length, bw = Math.min(150, (slot * 0.7) / per);
  return <g><Axes max={max} c={c} flip={flip} />{legend(S)}
    {c.labels.map((lab, i) => { const k = easeOut((x.t - x.at(i, n)) / 0.5), mid = (flip ? Y0 : X0) + slot * (i + 0.5); let run = 0;
      return <g key={i} opacity={c.highlight === undefined || c.highlight === i ? 1 : 0.45}>
        {S.map((s, j) => { const v = (s.values[i] ?? 0) * k, len = (v / max) * (flip ? BW : BH), off = stacked ? run : 0, q = mid + (per === 1 ? -bw / 2 : (j - per / 2) * bw); run += len;
          return <g key={j}>{flip ? <rect x={X0 + off} y={q} width={Math.max(0, len)} height={bw} rx={6} fill={col(stacked || per > 1 ? j : i === c.highlight ? 1 : 0, s.colour)} {...ink} /> : <rect x={q} y={Y1 - off - len} width={bw} height={Math.max(0, len)} rx={6} fill={col(stacked || per > 1 ? j : i === c.highlight ? 1 : 0, s.colour)} {...ink} />}
            {k > 0.95 && !stacked && (flip ? txt(X0 + len + 14, q + bw / 2 + 12, fmt(s.values[i], c.unit), 36, 'start') : txt(q + bw / 2, Y1 - len - 14, fmt(s.values[i], c.unit), per > 2 ? 28 : 36))}</g>; })}
        {flip ? txt(X0 - 18, mid + 12, lab, 34, 'end') : txt(mid, Y1 + 46, lab, n > 7 ? 28 : 36)}
      </g>; })}
    {c.target && <g><path d={flip ? `M${X0 + (c.target.value / max) * BW} ${Y0}V${Y1}` : `M${X0} ${Y1 - (c.target.value / max) * BH}H${X1}`} stroke={K.bad} strokeWidth={5} strokeDasharray="16 12" />{c.target.label && txt(flip ? X0 + (c.target.value / max) * BW + 10 : X1 - 8, flip ? Y0 + 30 : Y1 - (c.target.value / max) * BH - 14, c.target.label, 32, flip ? 'start' : 'end', K.bad)}</g>}
  </g>;
}

function Lines({c, x, box}: {c: Of<'line' | 'area' | 'step'>; x: Ctx; box?: {x: number; y: number; w: number; h: number}}) {
  const b = box ?? {...BOX, w: BW - 250}, vals = c.series.flatMap((s) => s.values), max = niceMax(Math.max(...vals) + (c.band ?? 0)), min = Math.min(0, ...vals), n = c.labels.length;
  const px = (i: number) => b.x + (n > 1 ? (i / (n - 1)) * b.w : b.w / 2), py = (v: number) => b.y + b.h - ((v - min) / (max - min)) * b.h, k = clamp01((x.t - x.at(0, 1)) / 1.6);
  const path = (v: number[]) => v.map((y, i) => `${i ? (c.type === 'step' ? `H${px(i)}V` : 'L') : 'M'}${c.type === 'step' && i ? '' : px(i) + ' '}${py(y)}`).join('');
  return <g>{!box && <Axes max={max} min={min} c={c} />}{!box && legend(c.series)}
    {!box && c.labels.map((l, i) => n > 9 && i % 2 ? null : txt(px(i), Y1 + 46, l, 32, 'middle', C.ink, 1, i))}
    <clipPath id={`${x.id}-ln`}><rect x={b.x - 20} y={b.y - 40} width={(b.w + 40) * k} height={b.h + 80} /></clipPath>
    <g clipPath={`url(#${x.id}-ln)`}>{c.series.map((s, i) => <g key={i}>
      {c.band && <path d={`${path(s.values.map((v) => v + c.band!))}${[...s.values].reverse().map((v, j) => `L${px(n - 1 - j)} ${py(v - c.band!)}`).join('')}Z`} fill={col(i, s.colour)} opacity={0.2} />}
      {c.type === 'area' && <path d={`${path(s.values)}L${px(n - 1)} ${py(min)}L${px(0)} ${py(min)}Z`} fill={col(i, s.colour)} opacity={0.35} />}
      <path d={path(s.values)} fill="none" stroke={C.ink} strokeWidth={box ? 9 : 13} strokeLinejoin="round" strokeLinecap="round" /><path d={path(s.values)} fill="none" stroke={col(i, s.colour)} strokeWidth={box ? 5 : 8} strokeLinejoin="round" strokeLinecap="round" />
      {!box && c.type !== 'step' && s.values.map((v, j) => <circle key={j} cx={px(j)} cy={py(v)} r={8} fill={C.white} {...ink} strokeWidth={3} />)}
    </g>)}</g>
    {k >= 1 && c.series.map((s, i) => txt(b.x + b.w + 14, py(s.values[n - 1]) + 12, box ? fmt(s.values[n - 1], c.unit) : `${s.name ? s.name + ' ' : ''}${fmt(s.values[n - 1], c.unit)}`, box ? 28 : 34, 'start', C.ink, 1, i))}
  </g>;
}

function Multiples({c, x}: {c: Of<'multiples'>; x: Ctx}) {
  const n = Math.min(6, c.series.length), cols = n > 3 ? 3 : n, rows = Math.ceil(n / cols), w = BW / cols, h = BH / rows;
  return <g>{c.series.slice(0, 6).map((s, i) => { const bx = X0 + (i % cols) * w + 30, by = Y0 + Math.floor(i / cols) * h + 50;
    return <g key={i}><rect x={bx - 16} y={by - 44} width={w - 60} height={h - 30} rx={14} fill={K.paper} {...ink} strokeWidth={3} />{txt(bx, by - 8, s.name ?? '', 32, 'start')}
      <Lines c={{...c, type: 'line', series: [{...s, colour: col(i, s.colour)}]}} x={{...x, id: `${x.id}m${i}`, at: () => x.at(i, n)}} box={{x: bx + 6, y: by + 16, w: w - 190, h: h - 110}} /></g>; })}</g>;
}

function Scatter({c, x}: {c: Of<'scatter'>; x: Ctx}) {
  const mx = niceMax(Math.max(...c.points.map((p) => p.x))), my = niceMax(Math.max(...c.points.map((p) => p.y)));
  return <g><Axes max={my} c={c} />{row(5).map((i) => txt(X0 + (i / 4) * BW, Y1 + 44, fmt((mx * i) / 4), 32, 'middle', C.ink, 1, i))}
    {c.points.map((p, i) => { const k = pop(x.t, x.at(i, c.points.length)), px = X0 + (p.x / mx) * BW, py = Y1 - (p.y / my) * BH; return k <= 0 ? null : <g key={i}><circle cx={px} cy={py} r={15 * k} fill={col(0)} {...ink} />{p.label && txt(px + 24, py + 10, p.label, 30, 'start')}</g>; })}</g>;
}

const arc = (cx: number, cy: number, r: number, a0: number, a1: number, r2 = 0) => { const p = (a: number, q: number) => `${cx + Math.cos(a) * q} ${cy + Math.sin(a) * q}`, big = a1 - a0 > Math.PI ? 1 : 0;
  return r2 ? `M${p(a0, r)}A${r} ${r} 0 ${big} 1 ${p(a1, r)}L${p(a1, r2)}A${r2} ${r2} 0 ${big} 0 ${p(a0, r2)}Z` : `M${cx} ${cy}L${p(a0, r)}A${r} ${r} 0 ${big} 1 ${p(a1, r)}Z`; };
function Pie({c, x}: {c: Of<'pie'>; x: Ctx}) {
  const total = c.parts.reduce((a, p) => a + p.value, 0), cy = Y0 + BH / 2, r = 290, k = easeInOut((x.t - x.at(0, 1)) / 1.2); let a = -Math.PI / 2;
  return <g>{c.parts.map((p, i) => { const a0 = a, span = (p.value / total) * Math.PI * 2, a1 = a0 + span * k, mid = a0 + span / 2, right = Math.cos(mid) >= 0; a += span * k;
    return <g key={i}><path d={arc(CX, cy, r, a0, Math.max(a0 + 0.001, a1), c.type === 'donut' ? 150 : 0)} fill={col(i, p.colour)} {...ink} />
      {k > 0.98 && <g><path d={`M${CX + Math.cos(mid) * (r + 6)} ${cy + Math.sin(mid) * (r + 6)}L${CX + Math.cos(mid) * (r + 40)} ${cy + Math.sin(mid) * (r + 40)}h${right ? 30 : -30}`} fill="none" {...ink} strokeWidth={3} />
        {txt(CX + Math.cos(mid) * (r + 40) + (right ? 40 : -40), cy + Math.sin(mid) * (r + 40) + 12, `${p.label} ${p.show ?? Math.round((p.value / total) * 100) + '%'}`, 36, right ? 'start' : 'end')}</g>}</g>; })}
    {c.type === 'donut' && c.centre && txt(CX, cy + 18, c.centre, 54)}</g>;
}

// One long bar cut into labelled parts: a budget, a $100 bill, a tax coin row.
function Split({c, x}: {c: Of<'budget' | 'bill_split' | 'coin_split'>; x: Ctx}) {
  const total = c.parts.reduce((a, p) => a + p.value, 0), y = Y0 + 190, h = 230, bill = c.type === 'bill_split'; let run = X0;
  if (c.type === 'coin_split') { let n0 = 0; return <g>{c.parts.map((p, i) => { const coins = Math.max(1, Math.round((p.value / total) * 100)), from = n0; n0 += coins;
    return <g key={i}>{row(coins).map((j) => { const q = from + j, k = pop(x.t, x.at(i, c.parts.length) + j * 0.01); return k <= 0 ? null : <g key={j} transform={`translate(${X0 + 40 + (q % 25) * 60} ${Y0 + 60 + Math.floor(q / 25) * 64}) scale(${k})`}><circle r={25} fill={col(i, p.colour)} {...ink} strokeWidth={3} /><circle r={15} fill="none" stroke={C.white} strokeWidth={2.5} opacity={0.5} /></g>; })}
      <g transform={`translate(${X0 + 30 + (i % 3) * 520} ${Y0 + 400 + Math.floor(i / 3) * 70})`}><circle r={18} fill={col(i, p.colour)} {...ink} strokeWidth={3} />{txt(34, 12, `${p.label}: ${p.show ?? coins + ' of 100'}`, 36, 'start')}</g></g>; })}</g>; }
  return <g>
    {bill && <rect x={X0 - 14} y={y - 14} width={BW + 28} height={h + 28} rx={16} fill={K.billLight} {...ink} />}
    {c.parts.map((p, i) => { const w = (p.value / total) * BW * easeOut((x.t - x.at(i, c.parts.length)) / 0.4), x0 = run, up = i % 2 === 0; run += (p.value / total) * BW;
      return w <= 0 ? null : <g key={i}><rect x={x0} y={y} width={w} height={h} fill={bill ? (i % 2 ? K.bill : K.billDark) : col(i, p.colour)} {...ink} />
        {bill && w > 70 && <ellipse cx={x0 + w / 2} cy={y + h / 2} rx={Math.min(40, w * 0.3)} ry={56} fill={K.billLight} {...ink} strokeWidth={3} />}
        <path d={`M${x0 + w / 2} ${up ? y - 14 : y + h + 14}v${up ? -40 : 40}`} {...ink} strokeWidth={3} />{txt(x0 + w / 2, up ? y - 104 : y + h + 92, p.label, 36)}{txt(x0 + w / 2, up ? y - 66 : y + h + 132, p.show ?? fmt(p.value, c.unit), 36, 'middle', C.ink, 0.75)}</g>; })}
    <rect x={X0} y={y} width={BW} height={h} fill="none" {...ink} strokeWidth={6} rx={4} />
  </g>;
}

function Shape({c, x}: {c: Of<'funnel' | 'pyramid'>; x: Ctx}) {
  const n = c.parts.length, h = BH / n, pyr = c.type === 'pyramid', max = Math.max(...c.parts.map((p) => p.value));
  return <g>{c.parts.map((p, i) => { const k = easeOut((x.t - x.at(i, n)) / 0.35); if (k <= 0) return null;
    const w0 = pyr ? (i / n) * 900 : (c.parts[i].value / max) * 1100, w1 = pyr ? ((i + 1) / n) * 900 : ((c.parts[i + 1]?.value ?? p.value * 0.7) / max) * 1100, y = Y0 + i * h, cx = CX - 180;
    return <g key={i} opacity={k}><path d={`M${cx - w0 / 2} ${y}H${cx + w0 / 2}L${cx + w1 / 2} ${y + h - 8}H${cx - w1 / 2}Z`} fill={col(i, p.colour)} {...ink} />
      <path d={`M${cx + Math.max(w0, w1) / 2 + 10} ${y + h / 2}H${cx + 600}`} {...ink} strokeWidth={3} strokeDasharray="4 10" />{txt(cx + 616, y + h / 2 + 12, `${p.label}${pyr && !p.show ? '' : ' ' + (p.show ?? fmt(p.value, c.unit))}`, 38, 'start')}</g>; })}</g>;
}

// A hemicycle of seats, filled party by party from the left, with the majority line.
function Seats({c, x}: {c: Of<'seats'>; x: Ctx}) {
  const total = c.parts.reduce((a, p) => a + p.value, 0), rows = total > 300 ? 9 : total > 120 ? 7 : 5, cy = Y1 - 20, r0 = 210, gap = (520 - r0) / (rows - 1);
  const per = row(rows).map((i) => r0 + i * gap), sum = per.reduce((a, b) => a + b, 0), counts = per.map((r) => Math.round((total * r) / sum));
  counts[rows - 1] += total - counts.reduce((a, b) => a + b, 0);
  const seats = per.flatMap((r, i) => row(counts[i]).map((j) => ({a: Math.PI + ((j + 0.5) / counts[i]) * Math.PI, r}))).sort((p, q) => p.a - q.a || p.r - q.r);
  const dot = Math.min(gap * 0.42, (Math.PI * r0) / counts[0] * 0.42); let run = 0;
  const owner = c.parts.flatMap((p, i) => row(p.value).map(() => i)), shown = Math.floor(total * clamp01((x.t - x.at(0, 1)) / 1.6));
  return <g>
    {seats.map((s, i) => <circle key={i} cx={CX + Math.cos(s.a) * s.r} cy={cy + Math.sin(s.a) * s.r} r={dot} fill={i < shown ? col(owner[i], c.parts[owner[i]].colour) : K.muted} stroke={C.ink} strokeWidth={dot > 7 ? 3 : 1.5} />)}
    {c.majority !== undefined && <g><path d={`M${CX} ${cy - r0 + 30}V${cy - 560}`} stroke={C.ink} strokeWidth={5} strokeDasharray="14 10" />{txt(CX, cy - 574, `majority ${c.majority}`, 36)}</g>}
    {c.parts.map((p, i) => { run += p.value; return <g key={i} transform={`translate(${X0 + (i % 4) * (BW / 4)} ${Y0 - 40 + Math.floor(i / 4) * 50})`}><circle cx={14} cy={-10} r={15} fill={col(i, p.colour)} {...ink} strokeWidth={3} />{txt(40, 2, `${p.label} ${p.value}`, 34, 'start')}</g>; })}
    {txt(CX, cy - 30, `${total} seats`, 52)}
  </g>;
}

function Coalition({c, x}: {c: Of<'coalition'>; x: Ctx}) {
  const total = c.parts.reduce((a, p) => a + p.value, 0), need = c.majority ?? total / 2, scale = BW / Math.max(total, need * 1.15), y = Y0 + 250; let run = X0;
  return <g>
    {c.parts.map((p, i) => { const at = p.at ?? x.at(i, c.parts.length), k = easeOut((x.t - at) / 0.35), w = p.value * scale, x0 = run; if (k > 0) run += w;
      return k <= 0 ? null : <g key={i} transform={`translate(0 ${(1 - k) * -260})`}><rect x={x0 + 3} y={y} width={w - 6} height={170} rx={12} fill={col(i, p.colour)} {...ink} />{w >= 150 ? <>{txt(x0 + w / 2, y + 76, p.label, 38, 'middle', C.white)}{txt(x0 + w / 2, y + 126, String(p.value), 40, 'middle', C.white)}</> : <><path d={`M${x0 + w / 2} ${y + 170}v${30 + (i % 2) * 50}`} {...ink} strokeWidth={3} />{txt(x0 + w / 2, y + 232 + (i % 2) * 50, `${p.label} ${p.value}`, 34, i % 2 ? 'end' : 'start')}</>}</g>; })}
    <path d={`M${X0 + need * scale} ${y - 70}V${y + 250}`} stroke={C.ink} strokeWidth={6} strokeDasharray="16 12" />{txt(X0 + need * scale, y - 86, `majority ${need}`, 38)}
    {run - X0 >= need * scale - 1 && <Label x={CX} y={Y1 + 30} text={c.centre ?? ''} t={x.t} at={0} size={64} colour={K.good} />}
  </g>;
}

function Waterfall({c, x}: {c: Of<'waterfall'>; x: Ctx}) {
  let run = 0; const tops = c.steps.map((s) => (run += s.value)), max = niceMax(Math.max(...tops, 0)), min = Math.min(0, ...tops), n = c.steps.length + 1, slot = BW / n, py = (v: number) => Y1 - ((v - min) / (max - min)) * BH;
  return <g><Axes max={max} min={min} c={c} />
    {c.steps.map((s, i) => { const k = easeOut((x.t - x.at(i, n)) / 0.4), a = tops[i] - s.value, b = a + s.value * k, x0 = X0 + slot * i + slot * 0.18, w = slot * 0.64;
      return k <= 0 ? null : <g key={i}><rect x={x0} y={Math.min(py(a), py(b))} width={w} height={Math.abs(py(a) - py(b))} rx={5} fill={i === 0 ? col(0) : s.value >= 0 ? K.good : K.bad} {...ink} /><path d={`M${x0 + w} ${py(tops[i])}h${slot * 0.36}`} stroke={C.ink} strokeWidth={3} strokeDasharray="6 8" />
        {txt(x0 + w / 2, Math.min(py(a), py(b)) - 12, `${i && s.value > 0 ? '+' : ''}${fmt(s.value, c.unit)}`, 32)}{txt(x0 + w / 2, Y1 + 44, s.label, 30)}</g>; })}
    {x.t > x.at(n - 1, n) && <g><rect x={X0 + slot * (n - 1) + slot * 0.18} y={py(run)} width={slot * 0.64} height={py(0) - py(run)} rx={5} fill={col(2)} {...ink} />{txt(X0 + slot * (n - 0.5), py(run) - 12, fmt(run, c.unit), 34)}{txt(X0 + slot * (n - 0.5), Y1 + 44, c.total ?? 'total', 30)}</g>}
  </g>;
}

function Bullet({c, x}: {c: Of<'bullet'>; x: Ctx}) {
  const max = niceMax(Math.max(...c.items.flatMap((i) => [i.value, i.target]))), h = Math.min(150, BH / c.items.length), w = BW - 320;
  return <g>{c.items.map((it, i) => { const y = Y0 + 30 + i * h, k = easeOut((x.t - x.at(i, c.items.length)) / 0.5), x0 = X0 + 320, ok = it.value >= it.target;
    return <g key={i}>{txt(x0 - 20, y + h * 0.42, it.label, 36, 'end')}<rect x={x0} y={y} width={w} height={h * 0.6} rx={8} fill={K.cardShade} {...ink} strokeWidth={3} />
      <rect x={x0} y={y + h * 0.14} width={(it.value / max) * w * k} height={h * 0.32} rx={6} fill={ok ? K.good : K.bad} {...ink} strokeWidth={3} />
      <path d={`M${x0 + (it.target / max) * w} ${y - 8}v${h * 0.6 + 16}`} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />{txt(x0 + (it.target / max) * w, y + h * 0.6 + 40, `target ${fmt(it.target, c.unit)}`, 28)}
      {k > 0.95 && txt(x0 + (it.value / max) * w + 14, y + h * 0.42, fmt(it.value, c.unit), 34, 'start')}</g>; })}</g>;
}

// Two sides on one bar that fill towards each other: an election margin or an electoral-vote count with its line.
function TwoSided({c, x}: {c: Of<'margin' | 'ev_bar'>; x: Ctx}) {
  const [a, b] = c.sides, total = c.total ?? a.value + b.value, k = easeOut((x.t - x.at(0, 1)) / 1.4), y = Y0 + 240, h = 150, margin = Math.abs(a.value - b.value);
  return <g>
    <rect x={X0} y={y} width={BW} height={h} rx={14} fill={K.cardShade} {...ink} />
    <rect x={X0} y={y} width={(a.value / total) * BW * k} height={h} rx={14} fill={col(0, a.colour)} {...ink} /><rect x={X1 - (b.value / total) * BW * k} y={y} width={(b.value / total) * BW * k} height={h} rx={14} fill={col(1, b.colour)} {...ink} />
    {txt(X0, y - 30, a.label, 52, 'start')}{txt(X1, y - 30, b.label, 52, 'end')}
    {txt(X0 + 24, y + 98, a.show ?? fmt(a.value * k, c.unit), 72, 'start', C.white)}{txt(X1 - 24, y + 98, b.show ?? fmt(b.value * k, c.unit), 72, 'end', C.white)}
    {c.need !== undefined && <g><path d={`M${X0 + (c.need / total) * BW} ${y - 40}V${y + h + 40}`} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />{txt(X0 + (c.need / total) * BW, y + h + 86, `${fmt(c.need, c.unit)} to win`, 40)}</g>}
    {c.type === 'margin' && k >= 1 && <g><path d={`M${X0 + (Math.min(a.value, b.value) / total) * BW} ${y + h + 30}v24H${X0 + (Math.max(a.value, b.value) / total) * BW}v-24`} fill="none" {...ink} strokeWidth={5} />{txt(X0 + ((a.value + b.value) / 2 / total) * BW, y + h + 110, `margin ${fmt(margin, c.unit)}`, 44, 'middle', K.bad)}</g>}
  </g>;
}

function Slope({c, x}: {c: Of<'slope' | 'swing'>; x: Ctx}) {
  const all = c.items.flatMap((i) => [i.from, i.to]), max = Math.max(...all), min = Math.min(...all), py = (v: number) => Y1 - 30 - ((v - min) / (max - min || 1)) * (BH - 80), xa = X0 + 430, xb = X1 - 430;
  const spread = (key: 'from' | 'to') => { const order = c.items.map((it, i) => ({i, y: py(it[key])})).sort((a, b) => a.y - b.y); for (let j = 1; j < order.length; j++) if (order[j].y - order[j - 1].y < 44) order[j].y = order[j - 1].y + 44; return new Map(order.map((o) => [o.i, o.y])); }, ya = spread('from'), yb = spread('to');
  if (c.type === 'swing') { const big = Math.max(...c.items.map((i) => Math.abs(i.to - i.from))), h = Math.min(120, BH / c.items.length);
    return <g><path d={`M${CX} ${Y0}V${Y1}`} {...ink} strokeWidth={5} />{c.items.map((it, i) => { const d = it.to - it.from, k = easeOut((x.t - x.at(i, c.items.length)) / 0.5), len = (d / big) * 560 * k, y = Y0 + 40 + i * h;
      return <g key={i}>{txt(CX + (d < 0 ? 30 : -30), y + 12, it.label, 38, d < 0 ? 'start' : 'end')}<path d={`M${CX} ${y}h${len}`} stroke={C.ink} strokeWidth={30} /><path d={`M${CX} ${y}h${len}`} stroke={d < 0 ? col(0, it.colour) : col(1, it.colour)} strokeWidth={22} />
        {Math.abs(len) > 20 && <path d={`M${CX + len + Math.sign(d) * 34} ${y}l${-Math.sign(d) * 40} -30v60Z`} fill={d < 0 ? col(0, it.colour) : col(1, it.colour)} {...ink} />}{k > 0.95 && txt(CX + len + Math.sign(d) * 50, y + 12, `${d > 0 ? '+' : ''}${fmt(d, c.unit)}`, 38, d < 0 ? 'end' : 'start')}</g>; })}</g>; }
  return <g><path d={`M${xa} ${Y0}V${Y1}M${xb} ${Y0}V${Y1}`} {...ink} strokeWidth={5} />{txt(xa, Y1 + 50, c.fromLabel ?? '', 40)}{txt(xb, Y1 + 50, c.toLabel ?? '', 40)}
    {c.items.map((it, i) => { const k = clamp01((x.t - x.at(i, c.items.length)) / 0.6), up = it.to >= it.from, colour = it.colour ?? (up ? K.good : K.bad);
      return k <= 0 ? null : <g key={i}><path d={`M${xa} ${py(it.from)}L${xa + (xb - xa) * k} ${py(it.from) + (py(it.to) - py(it.from)) * k}`} stroke={C.ink} strokeWidth={13} /><path d={`M${xa} ${py(it.from)}L${xa + (xb - xa) * k} ${py(it.from) + (py(it.to) - py(it.from)) * k}`} stroke={colour} strokeWidth={8} />
        <circle cx={xa} cy={py(it.from)} r={11} fill={C.white} {...ink} />{txt(xa - 24, ya.get(i)! + 12, `${it.label} ${fmt(it.from, c.unit)}`, 36, 'end')}{k >= 1 && <g><circle cx={xb} cy={py(it.to)} r={11} fill={C.white} {...ink} />{txt(xb + 24, yb.get(i)! + 12, `${fmt(it.to, c.unit)} ${it.label}`, 36, 'start')}</g>}</g>; })}</g>;
}

function Table({c, x}: {c: Of<'table'>; x: Ctx}) {
  const cols = c.columns.length, w = BW / cols, h = Math.min(110, BH / (c.rows.length + 1));
  return <g><rect x={X0} y={Y0} width={BW} height={h * (c.rows.length + 1)} rx={12} fill={K.paper} {...ink} /><rect x={X0} y={Y0} width={BW} height={h} rx={12} fill={K.cardShade} {...ink} />
    {c.highlight && x.t > x.at(c.rows.length, c.rows.length + 1) && <rect x={X0 + c.highlight[1] * w + 6} y={Y0 + (c.highlight[0] + 1) * h + 6} width={w - 12} height={h - 12} rx={10} fill={K.highlight} stroke={K.bad} strokeWidth={6} />}
    {c.columns.map((s, j) => <g key={j}>{j > 0 && <path d={`M${X0 + j * w} ${Y0}v${h * (c.rows.length + 1)}`} {...ink} strokeWidth={3} />}{txt(X0 + (j + 0.5) * w, Y0 + h * 0.64, s, fit(s, w - 24, 38).size)}</g>)}
    {c.rows.map((r, i) => <g key={i} opacity={easeOut((x.t - x.at(i, c.rows.length)) / 0.3)}><path d={`M${X0} ${Y0 + (i + 1) * h}h${BW}`} {...ink} strokeWidth={3} />{r.map((s, j) => txt(X0 + (j + 0.5) * w, Y0 + (i + 1.64) * h, s, fit(s, w - 24, 38).size, 'middle', C.ink, 1, j))}</g>)}</g>;
}

function Turnout({c, x}: {c: Of<'turnout'>; x: Ctx}) {
  const n = Math.round(c.value), shown = Math.floor(n * clamp01((x.t - x.at(0, 1)) / 1.4));
  return <g>{row(100).map((i) => { const cx = X0 + 110 + (i % 20) * 50, cy = Y0 + 60 + Math.floor(i / 20) * 110, on = i < shown;
    return <g key={i} opacity={on ? 1 : 0.35}><circle cx={cx} cy={cy} r={15} fill={on ? col(0) : K.muted} {...ink} strokeWidth={3} /><path d={`M${cx - 17} ${cy + 52}q0 -32 17 -32t17 32Z`} fill={on ? col(0) : K.muted} {...ink} strokeWidth={3} /></g>; })}
    {txt(X0 + 1140, Y0 + 250, `${shown} of 100`, 110, 'start', col(0))}{txt(X0 + 1140, Y0 + 330, c.label ?? '', 44, 'start')}</g>;
}

function Gauge({c, x}: {c: Of<'gauge'>; x: Ctx}) {
  const min = c.min ?? 0, max = c.max ?? 100, cy = Y1 - 60, r = 430, k = easeOut((x.t - x.at(0, 1)) / 1.2), a = Math.PI + ((c.value - min) / (max - min)) * Math.PI * k;
  return <g>{[K.bad, col(2), K.good].map((f, i) => <path key={i} d={arc(CX, cy, r, Math.PI + (i * Math.PI) / 3, Math.PI + ((i + 1) * Math.PI) / 3, r - 120)} fill={f} {...ink} />)}
    {[0, 1, 3, 4].map((i) => txt(CX + Math.cos(Math.PI + (i * Math.PI) / 4) * (r + 50), cy + Math.sin(Math.PI + (i * Math.PI) / 4) * (r + 50) + 12, fmt(min + ((max - min) * i) / 4, c.unit), 36, 'middle', C.ink, 1, i))}
    <path d={`M${CX} ${cy}L${CX + Math.cos(a) * (r - 40)} ${cy + Math.sin(a) * (r - 40)}`} stroke={C.ink} strokeWidth={16} strokeLinecap="round" /><circle cx={CX} cy={cy} r={34} fill={K.card} {...ink} strokeWidth={6} />
    {txt(CX, cy - r - 30, fmt(min + (c.value - min) * k, c.unit), 96)}{txt(CX, cy + 100, c.label ?? '', 48)}</g>;
}

const billStack = (x: number, y: number, n: number, w = 110, key?: React.Key) => <g key={key}>{row(n).map((i) => <g key={i}><rect x={x - w / 2} y={y - (i + 1) * 13} width={w} height={13} fill={i % 2 ? K.bill : K.billDark} stroke={C.ink} strokeWidth={2.5} /><rect x={x - 12} y={y - (i + 1) * 13} width={24} height={13} fill={K.paper} stroke={C.ink} strokeWidth={2} /></g>)}</g>;
const person = (x: number, y: number, h = 150) => <g transform={`translate(${x} ${y}) scale(${h / 150})`} fill={C.ink} stroke="none"><circle cx={0} cy={-128} r={20} /><path d="M-22 -104h44l8 62h-14v42h-12v-42h-8v42h-12v-42h-14Z" /></g>;

// The number as a pile: the digits roll, but the stack of cash beside a person is what you read.
function DebtClock({c, x}: {c: Of<'debt_clock'>; x: Ctx}) {
  const k = clamp01((x.t - x.at(0, 1)) / 2.4), v = c.from + (c.to - c.from) * k, stacks = Math.max(1, Math.round(4 + 20 * (v / Math.max(c.from, c.to)))), s = fmt(v, c.unit);
  return <g>{row(stacks).map((i) => billStack(X0 + 120 + (i % 12) * 118, Y1 - Math.floor(i / 12) * 172, 12, 110, i))}{person(X0 + 30, Y1)}
    <rect x={CX - 60} y={Y0 - 10} width={BW / 2 + 60} height={170} rx={18} fill={C.ink} />
    {txt(X1 - 30, Y0 + 112, s, Math.min(120, 1500 / s.length), 'end', K.gold)}{txt(X1 - 30, Y0 + 216, c.label ?? '', 44, 'end')}</g>;
}

// Money to scale: every item is drawn as the same bundles, pallets or blocks, with a person beside them.
function Piles({c, x}: {c: Of<'cash_pile' | 'gold_stack' | 'block_scale'>; x: Ctx}) {
  const n = c.items.length, slot = (BW - 100) / n, max = Math.max(...c.items.map((i) => i.value)), per = c.per ?? max / 60;
  return <g><path d={`M${X0} ${Y1}H${X1}`} {...ink} strokeWidth={6} />{person(X0 + 40, Y1)}{txt(X0 + 40, Y1 + 44, 'a person', 28)}
    {c.items.map((it, i) => { const cx = X0 + 100 + slot * (i + 0.5), k = easeOut((x.t - x.at(i, n)) / 0.8);
      if (c.type === 'block_scale') { const side = Math.cbrt(it.value / max) * 430 * k; return <g key={i}><rect x={cx - side / 2} y={Y1 - side} width={side} height={side} fill={col(i, it.colour)} {...ink} /><path d={`M${cx - side / 2} ${Y1 - side}l${side * 0.2} ${-side * 0.2}h${side}v${side}l${-side * 0.2} ${side * 0.2}M${cx + side / 2} ${Y1 - side}l${side * 0.2} ${-side * 0.2}`} fill="none" {...ink} />
        {txt(cx, Y1 + 46, it.label, 36)}{txt(cx, Y1 - side * 1.2 - 16, it.show ?? fmt(it.value, c.unit), 40)}</g>; }
      const units = Math.max(1, Math.round((it.value / per) * k)), colsN = Math.max(1, Math.min(Math.floor(slot / 124), Math.ceil(Math.sqrt(units / 2))));
      if (c.type === 'gold_stack') { const w = 74, perRow = Math.max(1, Math.min(Math.floor((slot - 30) / w), Math.ceil(Math.sqrt(units * 2)))); let left = units, r = 0; const bars: React.ReactNode[] = [];
        while (left > 0) { const m = Math.min(left, Math.max(1, perRow - r)); for (let j = 0; j < m; j++) bars.push(<path key={`${r}-${j}`} d={`M${cx + (j - m / 2) * w + 6} ${Y1 - r * 34}h${w - 12}l-10 -32h${-(w - 32)}Z`} fill={K.gold} {...ink} strokeWidth={3} />); left -= m; r++; if (r > 40) break; }
        return <g key={i}>{bars}{txt(cx, Y1 + 46, it.label, 36)}{txt(cx, Y1 - r * 34 - 20, it.show ?? fmt(it.value, c.unit), 40)}</g>; }
      const rowsN = Math.ceil(units / colsN / 12);
      return <g key={i}>{row(Math.ceil(units / 12)).map((j) => billStack(cx + ((j % colsN) - (colsN - 1) / 2) * 118, Y1 - Math.floor(j / colsN) * 160, Math.min(12, units - j * 12), 110, j))}
        {txt(cx, Y1 + 46, it.label, 36)}{txt(cx, Y1 - rowsN * 160 - 20, it.show ?? fmt(it.value, c.unit), 40)}</g>; })}
    {c.type !== 'block_scale' && c.per !== undefined && txt(X1, Y0 - 20, `one ${c.type === 'gold_stack' ? 'bar' : 'bundle'} = ${fmt(c.per, c.unit)}`, 34, 'end', C.ink, 0.75)}</g>;
}

function PayGap({c, x}: {c: Of<'pay_gap'>; x: Ctx}) {
  const n = Math.min(400, Math.round(c.ratio)), cols = n > 200 ? 30 : n > 80 ? 22 : 14, size = Math.min(1100 / cols, 560 / Math.ceil(n / cols)), shown = Math.floor(n * clamp01((x.t - x.at(0, 1)) / 2));
  return <g>{person(X0 + 120, Y1 - 60, 300)}{txt(X0 + 120, Y1, c.left, 40)}{txt(X0 + 300, Y0 + BH / 2, '=', 110)}
    {row(shown).map((i) => person(X0 + 420 + (i % cols) * size + size / 2, Y0 + 40 + (Math.floor(i / cols) + 1) * size, size * 0.86))}
    {txt(X0 + 420 + (cols * size) / 2, Y1, `${shown} × ${c.right}`, 40)}</g>;
}

function Basket({c, x}: {c: Of<'basket'>; x: Ctx}) {
  const n = c.items.length, slot = BW / n;
  return <g>{c.items.map((it, i) => { const cx = X0 + slot * (i + 0.5), k = easeOut((x.t - x.at(i, n)) / 0.5), up = it.to >= it.from;
    return <g key={i} opacity={k}><g transform={`translate(${cx} ${Y0 + 150}) scale(${Math.min(0.9, slot / 360)})`}>{it.prop && Object.hasOwn(PROPS, it.prop) ? <Prop name={it.prop} /> : <circle r={90} fill={K.cardShade} {...ink} />}</g>{txt(cx, Y0 + 330, it.label, 40)}
      <rect x={cx - 150} y={Y0 + 360} width={130} height={76} rx={12} fill={K.card} {...ink} />{txt(cx - 85, Y0 + 412, fmt(it.from, c.unit), 36)}
      <path d={`M${cx - 10} ${Y0 + 398}h36m-14 -14l14 14 -14 14`} fill="none" {...ink} strokeWidth={5} />
      <rect x={cx + 36} y={Y0 + 350} width={150} height={96} rx={12} fill={up ? K.bad : K.good} {...ink} />{txt(cx + 111, Y0 + 414, fmt(it.to, c.unit), 44, 'middle', C.white)}
      {txt(cx, Y0 + 500, `${up ? '+' : ''}${Math.round(((it.to - it.from) / it.from) * 100)}%`, 44, 'middle', up ? K.bad : K.good)}</g>; })}
    {txt(X0, Y1 + 40, `${c.fromLabel ?? ''}  →  ${c.toLabel ?? ''}`, 36, 'start', C.ink, 0.75)}</g>;
}

function ShrinkingDollar({c, x}: {c: Of<'shrinking_dollar'>; x: Ctx}) {
  const k = easeInOut((x.t - x.at(0, 1) - 0.6) / 1.4), s = 1 - (1 - Math.sqrt(c.value)) * k, w = 640, h = 280;
  const bill = (cx: number, sc: number, ghost: boolean) => <g transform={`translate(${cx} ${Y0 + 300}) scale(${sc})`} opacity={ghost ? 0.3 : 1}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} fill={ghost ? K.muted : K.bill} {...ink} strokeWidth={5 / sc} strokeDasharray={ghost ? '14 12' : undefined} />
    {!ghost && <><rect x={-w / 2 + 24} y={-h / 2 + 24} width={w - 48} height={h - 48} rx={10} fill="none" stroke={K.billDark} strokeWidth={5} /><ellipse rx={92} ry={104} fill={K.billLight} {...ink} />{txt(0, 44, '$', 150, 'middle', K.billDark)}</>}</g>;
  return <g>{bill(X0 + 400, 1, false)}{txt(X0 + 400, Y0 + 500, c.fromLabel, 48)}{txt(X0 + 400, Y0 + 560, fmt(1, '$') + '.00', 44, 'middle', C.ink, 0.75)}
    <path d={`M${CX - 70} ${Y0 + 300}h140m-30 -28l30 28 -30 28`} fill="none" {...ink} strokeWidth={8} />
    {bill(X1 - 400, 1, true)}{bill(X1 - 400, s, false)}{txt(X1 - 400, Y0 + 500, c.toLabel, 48)}{txt(X1 - 400, Y0 + 560, `buys what $${(1 - (1 - c.value) * k).toFixed(2)} did`, 44, 'middle', K.bad)}</g>;
}

const Head = ({look, r, t, id}: {look: string; r: number; t: number; id: string}) => <g><circle r={r} fill={K.cardShade} {...ink} strokeWidth={5} /><clipPath id={id}><circle r={r - 3} /></clipPath><g clipPath={`url(#${id})`}><Person look={lookOf(look)} state={actorAt(t, {x: 0})} ground={r * 4.35} scale={r / 82} t={t} seed={2} /></g><circle r={r} fill="none" {...ink} strokeWidth={5} /></g>;

// Boxes (or heads, or props) joined by arrows. The layout depends on the type; a web takes x, y from the sheet (0..1).
function Diagram({c, x}: {c: Of<'web' | 'org' | 'flowchart' | 'cycle' | 'steps' | 'network'>; x: Ctx}) {
  const n = c.nodes.length, links: DLink[] = c.links ?? (c.type === 'steps' || c.type === 'cycle' ? c.nodes.slice(c.type === 'cycle' ? 0 : 1).map((nd, i) => ({from: c.nodes[c.type === 'cycle' ? i : i].id, to: c.nodes[(i + 1) % n].id})) : []);
  const depth = new Map<string, number>();
  if (c.type === 'org' || c.type === 'flowchart') { const kids = new Set(links.map((l) => l.to)); c.nodes.forEach((nd) => { if (!kids.has(nd.id)) depth.set(nd.id, 0); }); for (let pass = 0; pass < n; pass++) links.forEach((l) => { if (depth.has(l.from) && !depth.has(l.to)) depth.set(l.to, depth.get(l.from)! + 1); }); }
  const levels = Math.max(0, ...depth.values()) + 1;
  const pos = new Map(c.nodes.map((nd, i) => {
    if (nd.x !== undefined && nd.y !== undefined) return [nd.id, [X0 + nd.x * BW, Y0 + nd.y * BH] as [number, number]];
    if (c.type === 'steps') { const perRow = n > 5 ? Math.ceil(n / 2) : n, r = Math.floor(i / perRow), j = r % 2 ? perRow - 1 - (i % perRow) : i % perRow; return [nd.id, [X0 + (BW / perRow) * (j + 0.5), Y0 + (n > 5 ? 150 + r * 330 : BH / 2 - 30)] as [number, number]]; }
    if (c.type === 'org' || c.type === 'flowchart') { const d = depth.get(nd.id) ?? 0, peers = c.nodes.filter((m) => (depth.get(m.id) ?? 0) === d), j = peers.indexOf(nd); return [nd.id, [X0 + (BW / peers.length) * (j + 0.5), Y0 + 70 + (d * (BH - 140)) / Math.max(1, levels - 1)] as [number, number]]; }
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2; return [nd.id, [CX + Math.cos(a) * 560, Y0 + BH / 2 + Math.sin(a) * 250] as [number, number]];
  }));
  const bw = Math.min(300, BW / Math.max(3, c.type === 'steps' ? (n > 5 ? Math.ceil(n / 2) : n) : 5) - 40), rad = (nd: DNode) => (nd.look || nd.prop ? 86 : 0);
  const when = new Map(c.nodes.map((nd, i) => [nd.id, nd.at ?? x.at(i, n)]));
  return <g>
    {links.map((l, i) => { const a = pos.get(l.from), b = pos.get(l.to); if (!a || !b) return null; const at = l.at ?? Math.max(when.get(l.from) ?? 0, when.get(l.to) ?? 0), k = easeOut((x.t - at) / 0.4); if (k <= 0) return null;
      const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, na = c.nodes.find((m) => m.id === l.from)!, nb = c.nodes.find((m) => m.id === l.to)!;
      const inset = (nd: DNode) => rad(nd) ? rad(nd) + 10 : Math.min(Math.abs((bw / 2 + 14) / (ux || 1e-6)), Math.abs(58 / (uy || 1e-6)));
      const twins = links.filter((m) => (m.from === l.from && m.to === l.to) || (m.from === l.to && m.to === l.from)), side = twins.length > 1 ? (twins.indexOf(l) - (twins.length - 1) / 2) * 64 * (l.from < l.to ? 1 : -1) : 0, ox = -uy * side * (l.from < l.to ? 1 : -1), oy = ux * side * (l.from < l.to ? 1 : -1);
      const s: [number, number] = [a[0] + ux * inset(na) + ox, a[1] + uy * inset(na) + oy], e: [number, number] = [b[0] - ux * inset(nb) + ox, b[1] - uy * inset(nb) + oy], w = 6 + (l.width ?? 1) * 5, h: [number, number] = [s[0] + (e[0] - s[0]) * k, s[1] + (e[1] - s[1]) * k];
      const tip = (p: [number, number], sx: number) => <path d={`M${p[0]} ${p[1]}l${(-ux * 30 - uy * 18) * sx} ${(-uy * 30 + ux * 18) * sx}l${uy * 36 * sx} ${-ux * 36 * sx}Z`} fill={C.ink} stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />;
      return <g key={i}><path d={`M${s[0]} ${s[1]}L${h[0] - ux * 20} ${h[1] - uy * 20}`} stroke={C.ink} strokeWidth={w} strokeLinecap="round" strokeDasharray={l.dashed ? '14 14' : undefined} />{tip(h, 1)}{l.both && tip(s, -1)}
        {l.label && k >= 1 && <g transform={`translate(${(s[0] + e[0]) / 2 + ux * side * 1.4} ${(s[1] + e[1]) / 2 + uy * side * 1.4})`}><rect x={-(l.label.length * 10 + 14)} y={-24} width={l.label.length * 20 + 28} height={46} rx={10} fill={K.highlight} {...ink} strokeWidth={3} />{txt(0, 10, l.label, 32)}</g>}</g>; })}
    {c.nodes.map((nd, i) => { const p = pos.get(nd.id)!, k = pop(x.t, when.get(nd.id) ?? 0); if (k <= 0) return null;
      return <g key={nd.id} transform={`translate(${p[0]} ${p[1]}) scale(${k})`}>
        {nd.look ? <><Head look={nd.look} r={78} t={x.t} id={`${x.id}-h${i}`} />{halo(0, 124, nd.label)}</> : nd.prop && Object.hasOwn(PROPS, nd.prop) ? <><circle r={84} fill={K.card} {...ink} /><g transform="scale(.46)"><Prop name={nd.prop} /></g>{halo(0, 130, nd.label)}</>
          : <><rect x={-bw / 2} y={-48} width={bw} height={96} rx={c.type === 'flowchart' && /\?$/.test(nd.label) ? 48 : 14} fill={c.type === 'flowchart' && /\?$/.test(nd.label) ? K.highlight : K.card} {...ink} />{c.type === 'steps' && <g transform={`translate(${-bw / 2} -48)`}><circle r={24} fill={col(0)} {...ink} strokeWidth={3} />{txt(0, 11, String(i + 1), 30, 'middle', C.white)}</g>}{txt(0, 12, nd.label, Math.max(24, fit(nd.label, bw - 28, 34, 'hand', 0.6).size))}</>}
        {nd.note && txt(0, nd.look || nd.prop ? 164 : 86, nd.note, 28, 'middle', C.ink, 0.75)}</g>; })}
  </g>;
}

function Tug({c, x}: {c: Of<'tug_of_war'>; x: Ctx}) {
  const k = easeInOut((x.t - x.at(0, 1) - 0.6) / 1.6), shift = ((c.right.pull - c.left.pull) / Math.max(1, c.left.pull + c.right.pull)) * 330 * k + Math.sin(x.t * 9) * 5, y = Y1 - 150;
  const side = (s: Side, d: number) => <g>{[0, 1, 2].slice(0, Math.max(1, Math.min(3, Math.round(s.pull)))).map((i) => <g key={i} transform={`translate(${CX + shift + d * (330 + i * 150)} ${Y1}) rotate(${d * -14})`}><Person look={lookOf(s.look ?? 'pack:worker_blue_collar')} state={actorAt(x.t, {x: 0, facing: d > 0 ? -1 : 1, pose: 'hold'})} ground={0} scale={0.72} t={x.t} seed={i + (d > 0 ? 5 : 0)} /></g>)}{txt(CX + d * 520, Y0 + 20, s.label, 52)}</g>;
  return <g><path d={`M${X0} ${Y1}H${X1}`} {...ink} strokeWidth={6} /><path d={`M${CX} ${Y1}v-40`} stroke={K.bad} strokeWidth={8} />
    <path d={`M${CX + shift - 700} ${y}H${CX + shift + 700}`} stroke={C.ink} strokeWidth={18} /><path d={`M${CX + shift - 700} ${y}H${CX + shift + 700}`} stroke={K.rope} strokeWidth={11} strokeDasharray="18 6" />
    <path d={`M${CX + shift} ${y - 6}v60l-22 -16v-44Z`} fill={K.bad} {...ink} />{side(c.left, -1)}{side(c.right, 1)}</g>;
}

function Dominoes({c, x}: {c: Of<'dominoes'>; x: Ctx}) {
  const n = c.labels.length, slot = BW / n, start = c.fallAt ?? x.at(n, n + 1);
  return <g><path d={`M${X0} ${Y1}H${X1}`} {...ink} strokeWidth={6} />{c.labels.map((l, i) => { const k = easeInOut((x.t - start - i * 0.28) / 0.4), ang = k * (i === n - 1 ? 86 : 64), px = X0 + slot * (i + 0.3), w = Math.min(90, slot * 0.34);
    return <g key={i} opacity={pop(x.t, x.at(i, n)) > 0 ? 1 : 0}><g transform={`rotate(${ang} ${px + w} ${Y1})`}><rect x={px} y={Y1 - 330} width={w} height={330} rx={10} fill={k > 0.5 ? K.bad : K.card} {...ink} /><path d={`M${px + 10} ${Y1 - 165}h${w - 20}`} {...ink} strokeWidth={3} /><circle cx={px + w / 2} cy={Y1 - 250} r={9} fill={C.ink} /><circle cx={px + w / 2} cy={Y1 - 84} r={9} fill={C.ink} /></g>
      <g transform={`translate(${px + w / 2} ${Y1 - 370}) rotate(-24)`}>{txt(0, 0, l, 34, 'start')}</g></g>; })}</g>;
}

function Bridge({c, x}: {c: Of<'bridge'>; x: Ctx}) {
  let load = 0; const shown = c.load.filter((p, i) => x.t >= (p.at ?? x.at(i, c.load.length))); shown.forEach((p) => (load += p.value)); const over = load > c.limit, sag = Math.min(1, load / c.limit) * 50 + (over ? 60 + Math.sin(x.t * 20) * 4 : 0), y = Y0 + 380;
  return <g><path d={`M${X0} ${y}v${BH - 380}h180V${y}ZM${X1} ${y}v${BH - 380}h-180V${y}Z`} fill={K.steel} {...ink} />
    <path d={`M${X0 + 180} ${y}Q${CX} ${y + sag * 2} ${X1 - 180} ${y}v34Q${CX} ${y + 34 + sag * 2} ${X0 + 180} ${y + 34}Z`} fill={over ? K.bad : K.wood} {...ink} />
    {over && <path d={`M${CX - 20} ${y + sag - 10}l14 30 -18 20 16 34`} fill="none" {...ink} strokeWidth={6} />}
    {shown.map((p, i) => { const px = X0 + 320 + i * ((BW - 640) / Math.max(1, c.load.length - 1)), q = (px - X0 - 180) / (BW - 360), py = y + 4 * q * (1 - q) * sag, w = 90 + (p.value / c.limit) * 220;
      return <g key={i} transform={`translate(${px} ${py - (1 - easeOut((x.t - (p.at ?? x.at(i, c.load.length))) / 0.3)) * 300})`}><rect x={-w / 2} y={-w * 0.6} width={w} height={w * 0.6} rx={8} fill={col(i, p.colour)} {...ink} />{txt(0, -w * 0.6 - 14, p.label, 32)}{txt(0, -w * 0.3 + 12, p.show ?? fmt(p.value, c.unit), 30, 'middle', C.white)}</g>; })}
    {txt(CX, Y1 - 10, `load ${fmt(load, c.unit)}  /  holds ${fmt(c.limit, c.unit)}`, 44, 'middle', over ? K.bad : C.ink)}</g>;
}

function Timeline({c, x}: {c: Of<'timeline'>; x: Ctx}) {
  const n = c.events.length, y = Y0 + BH / 2, slot = BW / n, k = clamp01((x.t - x.at(0, 1)) / 0.8);
  return <g><path d={`M${X0} ${y}h${BW * k}`} {...ink} strokeWidth={10} />{c.events.map((e, i) => { const px = X0 + slot * (i + 0.5), up = i % 2 === 0, p = pop(x.t, e.at ?? x.at(i, n) + 0.3); if (p <= 0) return null;
    return <g key={i}><path d={`M${px} ${y}v${up ? -90 : 90}`} {...ink} strokeWidth={4} /><circle cx={px} cy={y} r={17 * p} fill={col(i % 2)} {...ink} />
      {txt(px, y + (up ? -104 : 142), e.date, 44, 'middle', col(i % 2))}{e.label.split('\n').map((l, j, arr) => txt(px, up ? y - 156 - (arr.length - 1 - j) * 36 : y + 186 + j * 36, l, n > 8 ? 26 : 32, 'middle', C.ink, 1, j))}</g>; })}</g>;
}

function Columns({cols, x, marks}: {cols: {title: string; look?: string; lines: string[]; tone?: string}[]; x: Ctx; marks?: boolean}) {
  const n = cols.length, w = BW / n;
  return <g>{cols.map((c, i) => { const x0 = X0 + i * w + 20, top = c.look ? 236 : 80;
    return <g key={i} opacity={easeOut((x.t - x.at(i, n)) / 0.35)}><rect x={x0} y={Y0} width={w - 40} height={BH} rx={18} fill={c.tone ?? K.card} {...ink} />
      {c.look && <g transform={`translate(${x0 + (w - 40) / 2} ${Y0 + 96})`}><Head look={c.look} r={74} t={x.t} id={`${x.id}-c${i}`} /></g>}
      {txt(x0 + (w - 40) / 2, Y0 + top, c.title, 46)}<path d={`M${x0 + 30} ${Y0 + top + 22}h${w - 100}`} {...ink} strokeWidth={3} />
      {c.lines.map((l, j) => <g key={j} opacity={easeOut((x.t - x.at(i, n) - 0.3 - j * 0.25) / 0.3)}>{marks && <circle cx={x0 + 46} cy={Y0 + top + 74 + j * 62} r={8} fill={C.ink} />}{txt(x0 + (marks ? 70 : (w - 40) / 2), Y0 + top + 86 + j * 62, c.look ? `“${l}”` : l, fit(l, w - (marks ? 130 : 80), 36, 'hand', 0.7).size, marks ? 'start' : 'middle')}</g>)}</g>; })}</g>;
}

function CastBoard({c, x}: {c: Of<'cast_board'>; x: Ctx}) {
  const n = c.people.length, cols = n > 8 ? 6 : n > 4 ? Math.ceil(n / 2) : n, rows = Math.ceil(n / cols), w = BW / cols, h = BH / rows, r = Math.min(88, w * 0.26, h * 0.24);
  return <g>{c.people.map((p, i) => { const k = pop(x.t, x.at(i, n)); return k <= 0 ? null : <g key={i} transform={`translate(${X0 + w * ((i % cols) + 0.5)} ${Y0 + h * (Math.floor(i / cols) + 0.42)}) scale(${k})`}>
    <rect x={-w / 2 + 14} y={-h * 0.42 + 6} width={w - 28} height={h - 16} rx={16} fill={K.card} {...ink} /><Head look={p.look} r={r} t={x.t} id={`${x.id}-p${i}`} />{txt(0, r + 46, p.name, fit(p.name, w - 50, 36).size)}{p.role && txt(0, r + 82, p.role, fit(p.role, w - 50, 30).size, 'middle', C.ink, 0.75)}</g>; })}</g>;
}

export const ChartArt: React.FC<{chart: ChartSpec; t: number; id: string}> = ({chart: c, t, id}) => {
  const start = c.start ?? 0.4, x: Ctx = {t, id, at: (i, n = 8) => start + i * Math.min(0.22, 1.8 / Math.max(1, n))};
  const body = (() => { switch (c.type) {
    case 'bar': case 'hbar': case 'grouped': case 'stacked': return <Bars c={c} x={x} />;
    case 'line': case 'area': case 'step': return <Lines c={c} x={x} />;
    case 'multiples': return <Multiples c={c} x={x} />;
    case 'scatter': return <Scatter c={c} x={x} />;
    case 'pie': case 'donut': return <Pie c={c as Of<'pie'>} x={x} />;
    case 'budget': case 'bill_split': case 'coin_split': return <Split c={c as Of<'budget'>} x={x} />;
    case 'funnel': case 'pyramid': return <Shape c={c as Of<'funnel'>} x={x} />;
    case 'seats': return <Seats c={c as Of<'seats'>} x={x} />;
    case 'coalition': return <Coalition c={c as Of<'coalition'>} x={x} />;
    case 'waterfall': return <Waterfall c={c} x={x} />;
    case 'bullet': return <Bullet c={c} x={x} />;
    case 'margin': case 'ev_bar': return <TwoSided c={c} x={x} />;
    case 'slope': case 'swing': return <Slope c={c} x={x} />;
    case 'table': return <Table c={c} x={x} />;
    case 'turnout': return <Turnout c={c} x={x} />;
    case 'gauge': return <Gauge c={c} x={x} />;
    case 'debt_clock': return <DebtClock c={c} x={x} />;
    case 'cash_pile': case 'gold_stack': case 'block_scale': return <Piles c={c} x={x} />;
    case 'pay_gap': return <PayGap c={c} x={x} />;
    case 'basket': return <Basket c={c} x={x} />;
    case 'shrinking_dollar': return <ShrinkingDollar c={c} x={x} />;
    case 'web': case 'org': case 'flowchart': case 'cycle': case 'steps': case 'network': return <Diagram c={c} x={x} />;
    case 'tug_of_war': return <Tug c={c} x={x} />;
    case 'dominoes': return <Dominoes c={c} x={x} />;
    case 'bridge': return <Bridge c={c} x={x} />;
    case 'timeline': return <Timeline c={c} x={x} />;
    case 'before_after': return <Columns x={x} marks cols={[{title: c.before.title, lines: c.before.lines}, {title: c.after.title, lines: c.after.lines, tone: K.highlight}]} />;
    case 'said': return <Columns x={x} cols={c.columns.map((s) => ({title: s.name, look: s.look, lines: s.lines}))} />;
    case 'cast_board': return <CastBoard c={c} x={x} />;
  } })();
  return <g>{body}{c.source && txt(X0, 1050, `source: ${c.source}`, 26, 'start', C.ink, 0.7)}</g>;
};
export const CHART_TYPES = ['bar', 'hbar', 'grouped', 'stacked', 'line', 'area', 'step', 'scatter', 'pie', 'donut', 'waterfall', 'bullet', 'slope', 'multiples', 'table', 'seats', 'margin', 'ev_bar', 'turnout', 'budget', 'debt_clock', 'gauge', 'swing', 'coalition',
  'cash_pile', 'gold_stack', 'bill_split', 'block_scale', 'pay_gap', 'basket', 'shrinking_dollar', 'coin_split', 'steps', 'flowchart', 'cycle', 'funnel', 'pyramid', 'tug_of_war', 'dominoes', 'bridge', 'web', 'org', 'network', 'timeline', 'before_after', 'said', 'cast_board'] as const;
