import {createContext, useContext} from 'react';
import {C, EXTERIOR_PALETTE as P} from './theme';

// true while the weather is snow (set by ExteriorBack and ExteriorFront): trees then wear a flat white cap.
export const SnowContext = createContext(false);

// Shared drawing kit for the exterior sets: buildings, houses, trees, lamps, vehicles, fences.
// Everything is flat fill with one shaded side (light from the upper left) and sits inside a parent
// <g stroke=ink strokeWidth=4>. Origins are at the ground under the object.

export const X = P.town;
export type Ctx = {t: number; night: boolean; state?: string; snow: boolean};
export const row = (n: number) => Array.from({length: n}, (_, i) => i);
const hash = (a: number, b: number, c: number) => (a * 31 + b * 17 + c * 13 + a * b * 7) % 11;

type TowerProps = {x: number; w: number; top: number; base?: number; fill: string; glass?: string; cols: number; rows: number; night?: boolean; seed?: number; cap?: 'flat' | 'spire' | 'crown' | 'tank' | 'step' | 'slant'; band?: boolean};
export function Tower({x, w, top, base = 700, fill, glass = X.glass, cols, rows, night, seed = 0, cap = 'flat', band}: TowerProps) {
  const cw = (w - 20) / cols, rh = (base - top - 30) / rows;
  return <g>
    {cap === 'spire' && <path d={`M${x + w * 0.3} ${top}L${x + w / 2} ${top - w * 0.9}L${x + w * 0.7} ${top}ZM${x + w / 2} ${top - w * 0.9}v${-w * 0.5}`} fill={fill} />}
    {cap === 'crown' && <path d={`M${x + w * 0.12} ${top}v-26h${w * 0.76}v26M${x + w * 0.3} ${top - 26}v-22h${w * 0.4}v22M${x + w / 2} ${top - 48}v-40`} fill={fill} />}
    {cap === 'tank' && <g><path d={`M${x + w * 0.2} ${top}v-14M${x + w * 0.5} ${top}v-14`} strokeWidth="5" /><path d={`M${x + w * 0.14} ${top - 14}h${w * 0.42}v-34h${-w * 0.42}Z`} fill={X.rust} /><path d={`M${x + w * 0.12} ${top - 48}l${w * 0.23} -20 ${w * 0.23} 20Z`} fill={X.rustDark} strokeWidth="3" /></g>}
    {cap === 'step' && <path d={`M${x + w * 0.18} ${top}v-36h${w * 0.64}v36M${x + w * 0.36} ${top - 36}v-30h${w * 0.28}v30`} fill={fill} />}
    {cap === 'slant' && <path d={`M${x} ${top}L${x + w} ${top - w * 0.35}V${top}Z`} fill={fill} />}
    <path d={`M${x} ${top}h${w}V${base}h${-w}Z`} fill={fill} />
    <path d={`M${x + w * 0.8} ${top}h${w * 0.2}V${base}h${-w * 0.2}Z`} fill={C.ink} stroke="none" opacity=".16" />
    {row(cols * rows).map((k) => {
      const i = k % cols, j = Math.floor(k / cols), lit = night && hash(seed, i, j) < 5;
      return <rect key={k} x={x + 10 + i * cw + 3} y={top + 16 + j * rh + 3} width={cw - 6} height={rh - 7} fill={lit ? X.lit : glass} stroke="none" opacity={lit ? 1 : 0.75 + (hash(seed, j, i) % 3) * 0.08} />;
    })}
    {band && <path d={`M${x} ${top + 8}h${w}M${x} ${base - 46}h${w}`} stroke={C.ink} strokeWidth="3" opacity=".5" />}
    <path d={`M${x} ${top}h${w}V${base}h${-w}Z`} fill="none" />
  </g>;
}

export function House({x, y, w = 260, wall, roof, night, seed = 0, garage}: {x: number; y: number; w?: number; wall: string; roof: string; night?: boolean; seed?: number; garage?: boolean}) {
  const h = w * 0.5, r = w * 0.36;
  const win = (wx: number, lit: boolean) => <g><rect x={wx} y={y - h * 0.72} width={w * 0.15} height={h * 0.36} fill={lit ? X.lit : X.glass} strokeWidth="3" /><path d={`M${wx + w * 0.075} ${y - h * 0.72}v${h * 0.36}M${wx} ${y - h * 0.54}h${w * 0.15}`} stroke={X.paint} strokeWidth="3" /><path d={`M${wx - 6} ${y - h * 0.36}h${w * 0.15 + 12}`} stroke={X.paint} strokeWidth="6" /></g>;
  return <g>
    <path d={`M${x + w * 0.62} ${y - h - r * 0.55}v${-r * 0.5}h${w * 0.09}v${r * 0.7}Z`} fill={X.brick} />
    <path d={`M${x} ${y}V${y - h}h${w}V${y}Z`} fill={wall} />
    <path d={`M${x + w * 0.82} ${y - h}h${w * 0.18}V${y}h${-w * 0.18}Z`} fill={C.ink} stroke="none" opacity=".14" />
    <path d={`M${x - 18} ${y - h}L${x + w / 2} ${y - h - r}L${x + w + 18} ${y - h}Z`} fill={roof} />
    <path d={`M${x + w / 2} ${y - h - r}L${x + w + 18} ${y - h}h${-w * 0.3}Z`} fill={C.ink} stroke="none" opacity=".18" />
    <circle cx={x + w / 2} cy={y - h - r * 0.42} r={w * 0.045} fill={X.glass} strokeWidth="3" />
    {win(x + w * 0.1, !!night && seed % 2 === 0)}{!garage && win(x + w * 0.74, !!night)}
    <path d={`M${x + w * 0.42} ${y}V${y - h * 0.62}h${w * 0.16}V${y}Z`} fill={X.door} strokeWidth="3" /><circle cx={x + w * 0.55} cy={y - h * 0.3} r="3.5" fill={X.yellow} stroke="none" />
    <path d={`M${x + w * 0.38} ${y}h${w * 0.24}v8h${-w * 0.24}Z`} fill={X.concrete} strokeWidth="2.5" />
    {garage && <g><path d={`M${x + w * 0.66} ${y}V${y - h * 0.56}h${w * 0.28}V${y}Z`} fill={X.paint} strokeWidth="3" /><path d={`M${x + w * 0.66} ${y - h * 0.38}h${w * 0.28}M${x + w * 0.66} ${y - h * 0.2}h${w * 0.28}`} stroke={X.concreteShade} strokeWidth="3" /></g>}
  </g>;
}

export function Tree({x, y, s = 1, kind = 'round', tone = 0}: {x: number; y: number; s?: number; kind?: 'round' | 'pine' | 'bare' | 'palm' | 'stump'; tone?: number}) {
  const g = tone ? X.greenDark : X.green, d = tone ? X.greenDeep : X.greenDark;
  const snow = useContext(SnowContext);
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    {kind !== 'stump' && <ellipse cx="6" cy="2" rx="46" ry="8" fill={C.ink} stroke="none" opacity=".14" />}
    {kind === 'round' && <><path d="M-9 0V-70M9 0V-70" stroke={C.ink} strokeWidth="5" /><path d="M-8 0V-74h16V0Z" fill={X.trunk} stroke="none" /><path d="M-70 -84Q-96 -130 -56 -150Q-52 -206 4 -190Q62 -206 66 -146Q102 -116 64 -80Q10 -54 -70 -84Z" fill={g} /><path d="M10 -188Q62 -204 66 -146Q102 -116 64 -80Q40 -68 16 -70Q60 -110 10 -188Z" fill={d} stroke="none" /><path d="M-44 -120q10 -18 28 -10M-20 -158q12 -14 26 -4" fill="none" stroke={C.white} strokeWidth="3" opacity=".25" />{snow && <path d="M-54 -146Q-50 -202 4 -186Q58 -200 60 -144Q36 -158 4 -146Q-26 -160 -54 -146Z" fill={X.snow} strokeWidth="3" />}</>}
    {kind === 'pine' && <><path d="M-6 0V-40h12V0Z" fill={X.trunk} strokeWidth="3" /><path d="M-56 -36L0 -116 56 -36ZM-44 -84L0 -160 44 -84ZM-30 -132L0 -200 30 -132Z" fill={g} strokeWidth="3.5" /><path d="M0 -116L56 -36H16ZM0 -160L44 -84H12ZM0 -200L30 -132H8Z" fill={d} stroke="none" />{snow && <path d="M-16 -96L0 -116L16 -96Q0 -102 -16 -96ZM-12 -140L0 -160L12 -140Q0 -146 -12 -140ZM-9 -180L0 -200L9 -180Q0 -185 -9 -180Z" fill={X.snow} strokeWidth="3" />}</>}
    {kind === 'bare' && <><path d="M0 0V-90M0 -60l-36 -40m36 10l32 -44M-36 -100l-18 -8m18 8l-4 -24M32 -104l20 -4m-20 4l2 -26M0 -90l-10 -44m10 44l14 -36" fill="none" stroke={X.trunkDark} strokeWidth="8" />{snow && <path d="M-48 -108q10 -8 22 -2M26 -110q12 -8 24 0M-12 -138q8 -8 18 -2M6 -134q8 -6 16 0" fill="none" stroke={X.snow} strokeWidth="7" strokeLinecap="round" />}</>}
    {kind === 'stump' && <path d="M-16 0L-12 -52l8 12 6 -22 8 18 6 -10L16 0Z" fill={X.trunkDark} strokeWidth="3" />}
    {kind === 'palm' && <><path d="M-6 0Q8 -90 -4 -170" fill="none" stroke={C.ink} strokeWidth="16" /><path d="M-6 0Q8 -90 -4 -170" fill="none" stroke={X.trunk} strokeWidth="9" />{[-70, -30, 10, 50, 90].map((a) => <path key={a} d="M0 0Q50 -40 96 -4Q50 -18 0 0Z" fill={a > 0 ? d : g} strokeWidth="3" transform={`translate(-4 -170) rotate(${a - 30})`} />)}</>}
  </g>;
}

export function Lamp({x, y, h = 230, night, arm = 1}: {x: number; y: number; h?: number; night?: boolean; arm?: 1 | -1}) {
  return <g>
    {night && <circle cx={x + arm * 34} cy={y - h + 14} r="70" fill={X.lit} stroke="none" opacity=".2" />}
    <path d={`M${x} ${y}V${y - h}q0 -14 ${arm * 34} -14`} fill="none" stroke={C.ink} strokeWidth="10" /><path d={`M${x} ${y}V${y - h}q0 -14 ${arm * 34} -14`} fill="none" stroke={X.steelDark} strokeWidth="5" />
    <path d={`M${x + arm * 22} ${y - h - 14}h${arm * 26}l${arm * -4} 14h${arm * -18}Z`} fill={night ? X.lit : X.paint} strokeWidth="3" />
    <path d={`M${x - 9} ${y}h18l-3 -18h-12Z`} fill={X.steelDark} strokeWidth="3" />
  </g>;
}

export function Car({x, y, s = 1, colour, kind = 'sedan', flip}: {x: number; y: number; s?: number; colour: string; kind?: 'sedan' | 'pickup' | 'taxi' | 'truck' | 'limo' | 'jeep'; flip?: boolean}) {
  const wheel = (wx: number) => <g key={wx}><circle cx={wx} cy="-16" r="17" fill={X.tyre} strokeWidth="3" /><circle cx={wx} cy="-16" r="7" fill={X.steel} stroke="none" /></g>;
  const body = kind === 'pickup' ? 'M-96 -18V-50h70l14 -30h46l22 30h36v32Z' : kind === 'truck' ? 'M-120 -18V-118h150v62h40l30 26v12Z' : kind === 'limo' ? 'M-130 -18V-46l30 -6 22 -28h110l30 28 48 8v26Z' : kind === 'jeep' ? 'M-90 -18V-58h44l6 -34h64v34h56v40Z' : 'M-96 -18V-44l26 -6 24 -30h72l30 30 34 8v24Z';
  const glass = kind === 'pickup' ? 'M-6 -52l10 -22h30l16 22Z' : kind === 'truck' ? 'M36 -52v-28h22l22 28Z' : kind === 'limo' ? 'M-70 -52l16 -22h40v22ZM-6 -52v-22h40l20 22Z' : kind === 'jeep' ? 'M-34 -60l4 -26h46v26Z' : 'M-62 -50l18 -24h28v24ZM-8 -50v-24h30l22 24Z';
  return <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <ellipse cx="0" cy="2" rx={kind === 'truck' || kind === 'limo' ? 140 : 110} ry="9" fill={C.ink} stroke="none" opacity=".18" />
    <path d={body} fill={colour} />
    <path d={glass} fill={X.glass} strokeWidth="3" />
    {kind === 'truck' && <path d="M-120 -118h150v62h-150ZM-90 -118v62M-40 -118v62M-120 -88h150" fill="none" stroke={C.ink} strokeWidth="2.5" opacity=".4" />}
    {kind === 'taxi' && <path d="M-16 -80h30v-12h-30Z" fill={X.paint} strokeWidth="3" />}
    <path d={`M${kind === 'limo' ? -124 : kind === 'truck' ? -114 : -90} -30h${kind === 'limo' ? 264 : kind === 'truck' ? 228 : 184}`} stroke={C.ink} strokeWidth="2.5" opacity=".35" />
    <path d={`M${kind === 'truck' ? 96 : kind === 'limo' ? 132 : 88} -38h10v10h-10Z`} fill={X.lit} strokeWidth="2.5" />
    {(kind === 'truck' ? [-80, 50] : kind === 'limo' ? [-84, 90] : [-58, 56]).map(wheel)}
  </g>;
}

export function Fence({x0, x1, y, kind = 'picket', h = 60}: {x0: number; x1: number; y: number; kind?: 'picket' | 'chain' | 'wire' | 'rail' | 'barrier'; h?: number}) {
  const n = Math.max(2, Math.round((x1 - x0) / (kind === 'picket' ? 22 : kind === 'barrier' ? 150 : 120)));
  const step = (x1 - x0) / n;
  if (kind === 'picket') return <g>{row(n + 1).map((i) => <path key={i} d={`M${x0 + i * step - 6} ${y}v${-h + 8}l6 -8 6 8V${y}Z`} fill={X.paint} strokeWidth="2.5" />)}<path d={`M${x0} ${y - h * 0.62}H${x1}M${x0} ${y - h * 0.25}H${x1}`} stroke={C.ink} strokeWidth="2.5" opacity=".6" /></g>;
  if (kind === 'barrier') return <g>{row(n).map((i) => <g key={i}><path d={`M${x0 + i * step + 6} ${y}v${-h}h${step - 12}v${h}`} fill="none" stroke={C.ink} strokeWidth="9" /><path d={`M${x0 + i * step + 6} ${y}v${-h}h${step - 12}v${h}`} fill="none" stroke={X.steel} strokeWidth="4" />{row(6).map((j) => <path key={j} d={`M${x0 + i * step + 6 + (j + 1) * (step - 12) / 7} ${y - h}v${h - 12}`} stroke={X.steelDark} strokeWidth="3.5" />)}</g>)}</g>;
  return <g>
    {kind === 'chain' && <path d={`M${x0} ${y - h}H${x1}V${y}H${x0}Z`} fill={X.steel} stroke="none" opacity=".28" />}
    {kind === 'chain' && row(Math.round((x1 - x0) / 26)).map((i) => <path key={i} d={`M${x0 + i * 26} ${y - h}l26 ${h}M${x0 + i * 26 + 26} ${y - h}l-26 ${h}`} stroke={X.steelDark} strokeWidth="1.6" opacity=".55" />)}
    {row(n + 1).map((i) => <g key={i}><path d={`M${x0 + i * step} ${y}v${-h - (kind === 'wire' ? 0 : 10)}`} stroke={C.ink} strokeWidth="9" /><path d={`M${x0 + i * step} ${y}v${-h - (kind === 'wire' ? 0 : 10)}`} stroke={kind === 'rail' ? X.trunk : X.steelDark} strokeWidth="4" /></g>)}
    <path d={kind === 'rail' ? `M${x0} ${y - h * 0.8}H${x1}M${x0} ${y - h * 0.4}H${x1}` : `M${x0} ${y - h}H${x1}`} stroke={kind === 'rail' ? X.trunk : X.steelDark} strokeWidth={kind === 'rail' ? 7 : 4} />
    {kind === 'wire' && row(3).map((j) => <path key={j} d={`M${x0} ${y - h + 6 + j * 16}${row(n).map((i) => `q${step / 2} ${10} ${step} 0`).join('')}`} fill="none" stroke={X.steelDark} strokeWidth="2.5" strokeDasharray="10 4" />)}
    {kind === 'chain' && <path d={`M${x0} ${y - h - 8}${row(Math.round((x1 - x0) / 24)).map(() => 'q6 -12 12 0q6 12 12 0').join('')}`} fill="none" stroke={X.steelDark} strokeWidth="2.5" />}
  </g>;
}

// Smoke or steam: soft puffs rising and drifting.
export function Smoke({x, y, t, n = 5, colour = P.weather.cloud, s = 1}: {x: number; y: number; t: number; n?: number; colour?: string; s?: number}) {
  return <g stroke="none">{row(n).map((i) => { const k = ((t * 0.25 + i / n) % 1); return <circle key={i} cx={x + k * 70 * s + Math.sin(t + i) * 6} cy={y - k * 150 * s} r={(14 + k * 34) * s} fill={colour} opacity={0.55 * (1 - k)} />; })}</g>;
}

// A plain ground with a darker far edge; most scenes start from this.
export function Ground({top = 700, fill, edge}: {top?: number; fill: string; edge?: string}) {
  return <g stroke="none"><path d={`M0 ${top}H1920V1080H0Z`} fill={fill} />{edge && <path d={`M0 ${top}H1920v26H0Z`} fill={edge} opacity=".5" />}</g>;
}
