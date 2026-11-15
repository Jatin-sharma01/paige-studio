import {C} from './theme';
import {bovine, equine} from './Animals';
import {Flame, ink2, M, Puffs, riderAbove, riderLeg, row, shadow, Shade, Spoked, TAU, Wheel, X, type MoverCtx, type MoverDef} from './MoverKit';

// Vehicles (T09): road, rail, water, air. All face right. Road and rail stand on y = 0; ships float with the
// waterline at y = 0; aircraft are centred on y = 0.

type AutoProps = {c: MoverCtx; colour: string; body: string; glass: string; wheels: number[]; r?: number; shadeY?: number; top?: number; len: number;
  seat?: [number, number, number]; open?: [number, number, number]; under?: React.ReactNode; children?: React.ReactNode};
// A car-like body: optional rider seen through the glass (seat) or standing through the roof (open).
function Auto({c, colour, body, glass, wheels, r = 24, shadeY = -44, top, len, seat, open, under, children}: AutoProps) {
  return <g>
    {shadow(len / 2)}{under}
    {open && riderAbove(c, open[0], open[1], open[2], open[1] - 30)}
    <path d={body} fill={colour} /><Shade id={c.id + 'a'} d={body} y={shadeY} top={top} />
    <path d={glass} fill={X.glass} strokeWidth="3" />
    {seat && c.rider && <g><clipPath id={c.id + 'g'}><path d={glass} /></clipPath><g clipPath={`url(#${c.id}g)`}>{c.rider(...seat)}</g><path d={glass} fill="none" strokeWidth="3" /></g>}
    {children}
    {wheels.map((x) => <Wheel key={x} x={x} r={r} d={c.d} />)}
  </g>;
}
const lamp = (x: number, y: number, colour: string = X.lit, w = 12) => <path d={`M${x} ${y}h${w}v10h${-w}Z`} fill={colour} strokeWidth="2.5" />;
const lightBar = (c: MoverCtx, x: number, y: number, two = true) => { const on = Math.floor(c.t * 6) % 2 === 0;
  return <g><path d={`M${x - 24} ${y}h48v-13h-48Z`} fill={M.silver} strokeWidth="3" /><path d={`M${x - 22} ${y - 2}h20v-9h-20Z`} fill={M.lightRed} stroke="none" opacity={on ? 1 : 0.35} /><path d={`M${x + 2} ${y - 2}h20v-9h-20Z`} fill={two ? M.lightBlue : M.lightRed} stroke="none" opacity={on ? 0.35 : 1} />
    <circle cx={x + (on ? -12 : 12)} cy={y - 7} r="26" fill={on ? M.lightRed : two ? M.lightBlue : M.lightRed} stroke="none" opacity=".22" /></g>; };
const pennant = (c: MoverCtx, x: number, y: number) => <g><path d={`M${x} ${y}v-34`} strokeWidth="3" /><path d={`M${x} ${y - 34}q-12 ${-3 + Math.sin(c.t * 9) * 3} -26 0v16q14 ${-3 + Math.sin(c.t * 9 + 1) * 3} 26 0Z`} fill={M.comb} strokeWidth="2.5" /></g>;

const SEDAN = 'M-150 -22V-52q0 -10 14 -12l34 -6 30 -34q6 -6 16 -6h66q10 0 18 6l36 34 60 10q16 3 16 16v22Z';
const SEDAN_GLASS = 'M-66 -62l24 -28h34v28ZM4 -62v-28h34l30 28Z';
function sedan(c: MoverCtx, kind: 'sedan' | 'police' | 'taxi' | 'flag' = 'sedan') {
  const colour = c.colour ?? (kind === 'police' ? M.white : kind === 'taxi' ? X.yellow : kind === 'flag' ? M.black : X.blue);
  return <Auto c={c} colour={colour} body={SEDAN} glass={SEDAN_GLASS} wheels={[-88, 92]} len={300} top={-108} seat={[30, 10, 0.3]}>
    {kind === 'police' && <path d="M-70 -62H72l6 34H-74Z" fill={M.black} strokeWidth="3" />}
    {kind === 'taxi' && <g><path d="M-18 -104h36v-15h-36Z" fill={M.white} strokeWidth="3" />{row(12).map((i) => <rect key={i} x={-72 + i * 12} y={-48 + (i % 2) * 6} width="12" height="6" fill={M.black} stroke="none" />)}</g>}
    <path d="M-2 -62V-26M-66 -40h12M8 -40h12" strokeWidth="2.5" opacity=".6" />
    {lamp(138, -56)}{lamp(-150, -56, M.lightRed, 8)}
    {kind === 'police' && lightBar(c, 0, -104)}
    {kind === 'flag' && <>{pennant(c, 120, -62)}{pennant(c, 96, -64)}</>}
  </Auto>;
}
const LIMO = 'M-210 -22V-54q0 -10 14 -12l40 -6 26 -30q6 -6 16 -6h170q10 0 18 6l34 30 76 12q16 3 16 16v22Z';
const limo = (c: MoverCtx) => <Auto c={c} colour={c.colour ?? M.black} body={LIMO} glass="M-116 -64l20 -26h40v26ZM-46 -64v-26h50v26ZM14 -64v-26h50v26ZM74 -64v-26h34l28 26Z" wheels={[-140, 140]} len={420} top={-104} open={[-16, -34, 0.46]}>
  <path d="M-52 -64V-26M8 -64V-26M68 -64V-26" strokeWidth="2.5" opacity=".5" /><path d="M-200 -40h396" stroke={M.silver} strokeWidth="3" opacity=".8" />
  {lamp(196, -54)}{lamp(-210, -56, M.lightRed, 8)}{pennant(c, 176, -62)}
</Auto>;

const VAN = 'M-160 -22V-130q0 -10 10 -10h190q12 0 20 8l50 54 40 10q10 3 10 14v32Z';
function van(c: MoverCtx, kind: 'ambulance' | 'news') {
  const up = c.p, dish = <g transform={`translate(-70 ${-140 - up * 64})`}>
    <g transform={`rotate(${-90 + up * 52})`}><path d="M-34 0C-34 -30 34 -30 34 0Z" fill={M.white} strokeWidth="3.5" /><path d="M-34 0h68" strokeWidth="3.5" /><path d="M0 -22v-26" strokeWidth="3" /><circle cx={0} cy={-50} r="5" fill={M.silverDark} strokeWidth="2.5" /></g>
  </g>;
  return <Auto c={c} colour={c.colour ?? (kind === 'news' ? M.navy : M.white)} body={VAN} glass="M48 -128v46h76l-44 -46Z" wheels={[-96, 98]} r={26} len={330} top={-138} seat={[84, -14, 0.3]}
    under={kind === 'news' ? <g>{ink2(`M-70 -136V${-140 - up * 60}`, M.silverDark, 7)}{dish}</g> : undefined}>
    {kind === 'ambulance' ? <g><path d="M-160 -64H118" stroke={M.lightRed} strokeWidth="13" /><path d="M-92 -106h13v-13h14v13h13v14h-13v13h-14v-13h-13Z" fill={M.lightBlue} strokeWidth="2.5" />{lightBar(c, -20, -140, false)}</g>
      : <g><path d="M-150 -96h170v40h-170Z" fill={M.white} strokeWidth="3" /><path d="M-138 -84h60M-138 -70h96" stroke={M.navyDark} strokeWidth="5" opacity=".5" /><path d="M-160 -44H150" stroke={M.amber} strokeWidth="6" /></g>}
    <path d="M36 -128V-26M-150 -130V-28" strokeWidth="2.5" opacity=".45" />{lamp(148, -58)}{lamp(-160, -60, M.lightRed, 8)}
  </Auto>;
}

const FIRE = 'M-210 -22V-112h250v-22q0 -8 8 -8h96q10 0 16 8l30 44q10 12 10 24v44Z';
const fireTruck = (c: MoverCtx) => <Auto c={c} colour={c.colour ?? M.fire} body={FIRE} glass="M112 -134v46h76l-30 -46Z" wheels={[-140, -78, 136]} r={28} len={430} top={-110} shadeY={-50}>
  <path d="M-200 -98h230v54h-230Z" fill={M.silver} strokeWidth="3" /><path d="M-142 -98v54M-84 -98v54M-26 -98v54" strokeWidth="2.5" opacity=".6" /><circle cx={-170} cy={-72} r="15" fill={M.fireDark} strokeWidth="3" /><circle cx={-170} cy={-72} r="6" fill={M.silver} stroke="none" />
  <g transform="rotate(-4 -200 -120)"><path d="M-204 -120h270M-204 -138h270" stroke={C.ink} strokeWidth="8" /><path d="M-204 -120h270M-204 -138h270" stroke={M.silver} strokeWidth="3.5" />{row(13).map((i) => <path key={i} d={`M${-196 + i * 21} -138v18`} stroke={M.silverDark} strokeWidth="3" />)}</g>
  <path d="M-210 -34H210" stroke={M.white} strokeWidth="6" />{lightBar(c, 110, -142, false)}{lamp(200, -66)}
</Auto>;

function truck(c: MoverCtx) {
  const CAB = 'M84 -22V-132q0 -8 8 -8h66q10 0 16 8l34 50q12 6 12 20v40Z', BOX = 'M-230 -40V-184h304v144Z';
  return <g>{shadow(236)}
    <path d="M-230 -44H90v20H-230Z" fill={X.steelDark} /><path d={BOX} fill={c.colour ?? M.white} /><Shade id={c.id + 'tb'} d={BOX} y={-78} top={-182} />
    <path d="M-154 -184v144M-78 -184v144M-2 -184v144" strokeWidth="2.5" opacity=".3" /><path d="M-230 -110H74" stroke={X.blue} strokeWidth="12" opacity=".8" />
    <path d={CAB} fill={X.red} /><Shade id={c.id + 'tc'} d={CAB} y={-56} top={-138} /><path d="M124 -132v46h62l-30 -46Z" fill={X.glass} strokeWidth="3" />
    {c.rider && <g><clipPath id={c.id + 'tg'}><path d="M124 -132v46h62l-30 -46Z" /></clipPath><g clipPath={`url(#${c.id}tg)`}>{c.rider(150, -14, 0.3)}</g></g>}
    <path d="M100 -140v-40" stroke={M.silverDark} strokeWidth="8" />{lamp(206, -62)}
    {[-176, -114, 150].map((x) => <Wheel key={x} x={x} r={28} d={c.d} />)}
  </g>;
}

const tractor = (c: MoverCtx) => <g>{shadow(140)}
  <Puffs x={76} y={-150} t={c.t} n={4} s={0.5} back={c.go * 120} colour={M.silverDark} />
  {ink2('M76 -84V-146', M.black, 8)}
  <path d="M-96 -84V-176M-10 -84V-176" stroke={C.ink} strokeWidth="9" /><path d="M-106 -176h108v-13h-108Z" fill={c.colour ?? M.green} /><path d="M-88 -170h70v60h-70Z" fill={X.glass} opacity=".6" strokeWidth="3" />
  {c.rider?.(-52, -40, 0.36)}
  <path d="M-110 -40V-90h100v-16h118q12 0 12 12v54Z" fill={c.colour ?? M.green} /><path d="M20 -92h86M20 -76h86" stroke={M.greenDark} strokeWidth="4" />{lamp(112, -84)}
  <path d="M-122 -62C-122 -116 -22 -116 -22 -62" fill="none" stroke={C.ink} strokeWidth="16" /><path d="M-122 -62C-122 -116 -22 -116 -22 -62" fill="none" stroke={M.greenDark} strokeWidth="9" />
  <Wheel x={-72} r={62} d={c.d} hub={X.yellow} /><Wheel x={90} r={34} d={c.d} hub={X.yellow} />
</g>;

const bicycle = (c: MoverCtx) => <g>{shadow(110)}
  {riderAbove(c, -22, -6, 0.46, -96)}
  <Spoked x={-62} r={44} d={c.d} rim={M.black} n={10} w={4} /><Spoked x={62} r={44} d={c.d} rim={M.black} n={10} w={4} />
  {ink2('M-62 -44L-20 -104H38L62 -44M-20 -104L6 -44H-62M38 -104L6 -44M38 -104l6 -24h18', c.colour ?? X.red, 5)}
  <path d="M-34 -112h28" stroke={M.black} strokeWidth="9" /><circle cx={6} cy={-44} r="9" fill={M.silver} strokeWidth="3" />
  <path d={`M6 -44l${Math.cos(c.d / 30) * 16} ${Math.sin(c.d / 30) * 16}`} stroke={C.ink} strokeWidth="5" />
  {c.rider && riderLeg(-20, -106, 56, 26 + Math.cos(c.d / 30) * 12)}
</g>;

const motorbike = (c: MoverCtx) => <g>{shadow(120)}
  <path d="M-96 -40h70" stroke={C.ink} strokeWidth="14" /><path d="M-96 -40h70" stroke={M.silver} strokeWidth="7" />
  <Wheel x={-70} r={34} d={c.d} /><Wheel x={76} r={34} d={c.d} />
  {ink2('M76 -34L52 -96l-16 -6', M.silverDark, 6)}
  <path d="M-84 -62C-50 -86 -4 -92 30 -84L60 -98 72 -78 46 -58C20 -42 -40 -42 -84 -62Z" fill={c.colour ?? M.black} /><path d="M-84 -66C-60 -80 -30 -84 -14 -82l-4 12C-40 -70 -60 -68 -84 -62Z" fill={M.seat} strokeWidth="3" />
  {lamp(58, -100, X.lit, 10)}
  {c.state !== 'empty' && <g>
    {ink2('M-22 -84L8 -52L2 -30', M.trouser, 13)}<path d="M-6 -28h24" stroke={M.hoof} strokeWidth="10" />
    <path d="M-34 -82C-38 -128 -12 -150 12 -146L26 -128C14 -116 6 -100 2 -82Z" fill={M.blackShade} />{ink2('M8 -134L44 -104', M.blackShade, 11)}
    <circle cx={10} cy={-164} r="21" fill={M.white} /><path d="M14 -172h16q4 8 0 16h-16Z" fill={X.glassDark} strokeWidth="2.5" />
  </g>}
</g>;

function motorcade(c: MoverCtx) {
  const sub = (k: string, x: number, node: (s: MoverCtx) => React.ReactNode, rider = false) => <g key={k} transform={`translate(${x} 0)`}>{node({...c, id: c.id + k, rider: rider ? c.rider : undefined, colour: undefined})}</g>;
  return <g>
    {sub('s', -610, (s) => sedan({...s, colour: M.black}))}
    {sub('l', -190, limo, true)}
    {sub('f', 240, (s) => sedan(s, 'flag'))}
    {sub('a', 540, motorbike)}{sub('b', 760, motorbike)}
  </g>;
}

const TRAM = 'M-240 -30V-150q0 -14 14 -14h452q14 0 14 14v120Z';
const tram = (c: MoverCtx) => <g>{shadow(250)}
  <path d="M-30 -164l34 -44 34 44M-14 -208h70" fill="none" strokeWidth="5" />
  {[-176, -136, 136, 176].map((x) => <Wheel key={x} x={x} r={15} d={c.d} />)}
  <path d={TRAM} fill={c.colour ?? X.cream} /><Shade id={c.id + 'tr'} d={TRAM} y={-58} top={-162} />
  <g clipPath={`url(#${c.id}tr)`} stroke="none"><rect x={-240} y={-84} width={480} height={54} fill={X.red} /></g>
  {row(7).map((i) => <path key={i} d={`M${-222 + i * 64} -140h48v50h-48Z`} fill={X.glass} strokeWidth="3" />)}
  <path d="M-64 -146h38v112h-38ZM64 -146h38v112h-38Z" fill={X.glassDark} strokeWidth="3" /><path d="M-240 -84H240" strokeWidth="3" />{lamp(228, -70)}<circle cx={226} cy={-150} r="6" fill={X.lit} strokeWidth="2" /><path d={TRAM} fill="none" />
</g>;

function trainSteam(c: MoverCtx) {
  const a = c.d / 36, pin = (x: number): [number, number] => [x + Math.cos(a) * 20, -36 + Math.sin(a) * 20], p1 = pin(-70), p3 = pin(90);
  return <g>{shadow(290)}
    <Puffs x={148} y={-200} t={c.t} n={6} s={0.9} back={c.go * 260} />
    <path d="M-270 -30V-130h130v100Z" fill={M.black} /><path d="M-262 -130q30 -26 60 -8t54 6" fill={M.blackShade} strokeWidth="3" /><path d="M-270 -60h130" stroke={X.red} strokeWidth="5" />
    <path d="M-140 -50h26" strokeWidth="7" />
    <path d="M-40 -64V-140h210q16 0 16 16v60Z" fill={M.black} /><path d="M-36 -124h216" stroke={C.white} strokeWidth="4" opacity=".2" /><path d="M20 -140v76M90 -140v76" stroke={M.brass} strokeWidth="5" />
    <path d="M130 -140v-34h-8v-12h46v12h-8v34Z" fill={M.black} /><path d="M52 -140q0 -26 24 -26t24 26Z" fill={M.brass} />
    <path d="M-120 -64V-178h92v114Z" fill={c.colour ?? X.red} /><path d="M-132 -178h116v-12h-116Z" fill={M.black} /><path d="M-106 -162h44v40h-44Z" fill={X.glass} strokeWidth="3" />
    {c.rider && <g><clipPath id={c.id + 'cab'}><path d="M-106 -162h44v40h-44Z" /></clipPath><g clipPath={`url(#${c.id}cab)`}>{c.rider(-84, -50, 0.3)}</g></g>}
    <path d="M-126 -66h326v12h-326Z" fill={X.red} strokeWidth="3" /><path d="M200 -54l44 46h-44Z" fill={M.blackShade} strokeWidth="3.5" />{lamp(186, -118, X.lit, 12)}
    {[-70, 10, 90].map((x) => <Spoked key={x} x={x} r={36} d={c.d} rim={X.red} n={10} w={6} />)}<Wheel x={164} r={20} d={c.d} /><Wheel x={-240} r={20} d={c.d} /><Wheel x={-174} r={20} d={c.d} />
    {ink2(`M${p1[0]} ${p1[1]}L${p3[0]} ${p3[1]}`, M.silver, 6)}{[p1, pin(10), p3].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="5" fill={M.silverDark} strokeWidth="2" />)}
  </g>;
}

const BULLET = 'M-280 -24V-122q0 -16 16 -16h370C180 -138 244 -98 278 -52q8 14 -8 28Z';
const trainModern = (c: MoverCtx) => <g>{shadow(290)}
  {[-226, -190, 150, 186].map((x) => <Wheel key={x} x={x} r={15} d={c.d} />)}
  <path d={BULLET} fill={c.colour ?? M.white} /><Shade id={c.id + 'bt'} d={BULLET} y={-52} top={-136} />
  <g clipPath={`url(#${c.id}bt)`} stroke="none"><rect x={-290} y={-70} width={600} height={12} fill={X.blue} /></g>
  {row(9).map((i) => <rect key={i} x={-262 + i * 42} y={-112} width="30" height="26" rx="6" fill={X.glassDark} strokeWidth="2.5" />)}
  <path d="M150 -126C186 -120 212 -102 228 -84H160Z" fill={X.glassDark} strokeWidth="3" /><path d="M-90 -132v104M120 -132v104" strokeWidth="2.5" opacity=".4" />{lamp(256, -52, X.lit, 12)}<path d={BULLET} fill="none" />
</g>;

const SUBWAY = 'M-220 -26V-150q0 -10 10 -10h420q10 0 10 10v124Z';
const subway = (c: MoverCtx) => <g>{shadow(226)}
  {[-170, -134, 134, 170].map((x) => <Wheel key={x} x={x} r={15} d={c.d} />)}
  <path d={SUBWAY} fill={c.colour ?? M.silver} /><Shade id={c.id + 'sb'} d={SUBWAY} y={-50} top={-158} />
  <g clipPath={`url(#${c.id}sb)`} stroke="none"><rect x={-220} y={-76} width={440} height={10} fill={X.red} /></g>
  {[-200, -40, 32, 152].map((x) => <rect key={x} x={x} y={-138} width="48" height="44" rx="5" fill={X.glass} strokeWidth="3" />)}
  {[-116, 76].map((x) => <g key={x}><rect x={x} y={-142} width="64" height="112" fill={M.blackShade} strokeWidth="3" />
    {[-1, 1].map((s) => <g key={s} transform={`translate(${s * c.p * 26} 0)`}><rect x={s < 0 ? x : x + 32} y={-142} width="32" height="112" fill={M.silver} strokeWidth="3" /><rect x={(s < 0 ? x : x + 32) + 6} y={-134} width="20" height="40" rx="3" fill={X.glass} strokeWidth="2.5" /></g>)}</g>)}
  {lamp(208, -60, X.lit, 10)}<path d={SUBWAY} fill="none" />
</g>;

const JEEP = 'M-140 -24V-80h76l8 -8h56v8h14l16 -46h8l-10 46h92q12 0 12 12v44Z';
const jeep = (c: MoverCtx) => <g>{shadow(150)}{riderAbove(c, -34, -30, 0.4, -60)}<Wheel x={-142} r={21} d={0} y={-66} />
  <path d={JEEP} fill={c.colour ?? M.olive} /><Shade id={c.id + 'j'} d={JEEP} y={-48} />
  <path d="M-68 -84v58M10 -84v58" strokeWidth="2.5" opacity=".5" /><path d="M-56 -84h44v-18h-44Z" fill={M.oliveDark} strokeWidth="3" /><path d="M60 -70h56" stroke={M.oliveDark} strokeWidth="5" />{lamp(120, -62)}
  <Wheel x={-84} r={28} d={c.d} hub={M.oliveDark} /><Wheel x={88} r={28} d={c.d} hub={M.oliveDark} />
</g>;

const ARMOUR = 'M-164 -40l22 -62h196l64 30 46 12v20Z';
const armouredCar = (c: MoverCtx) => <g>{shadow(170)}
  {ink2('M40 -120h84', M.oliveDark, 8)}<path d="M-52 -102l10 -36h74l14 36Z" fill={c.colour ?? M.olive} /><path d="M-30 -126h30" strokeWidth="4" />
  <path d={ARMOUR} fill={c.colour ?? M.olive} /><Shade id={c.id + 'ac'} d={ARMOUR} y={-62} />
  <path d="M70 -86h30v10h-30ZM-120 -84h60" fill={M.blackShade} strokeWidth="3" /><path d="M-142 -62H164" strokeWidth="2.5" opacity=".5" />{lamp(152, -58, X.lit, 10)}
  {[-104, 0, 104].map((x) => <Wheel key={x} x={x} r={29} d={c.d} hub={M.oliveDark} />)}
</g>;

const tank = (c: MoverCtx) => <g>{shadow(200)}
  <path d="M-172 -4q-28 -28 0 -56h336q32 28 0 56Z" fill={M.blackShade} />
  <path d="M-172 -4q-28 -28 0 -56h336q32 28 0 56Z" fill="none" stroke={M.silverDark} strokeWidth="5" strokeDasharray="6 12" strokeDashoffset={-c.d} />
  {row(6).map((i) => <Wheel key={i} x={-150 + i * 60} r={17} y={-30} d={c.d} hub={M.oliveDark} />)}
  {ink2('M50 -122h206', M.oliveDark, 9)}<path d="M246 -130h16v16h-16Z" fill={M.oliveDark} strokeWidth="3" />
  <path d="M-74 -98l16 -44h128l28 44Z" fill={c.colour ?? M.olive} /><path d="M-30 -142h44v-12h-44Z" fill={M.oliveDark} strokeWidth="3" /><path d="M-50 -142v-50" strokeWidth="3" />
  <path d="M-180 -58l26 -42h292l42 42Z" fill={c.colour ?? M.olive} /><path d="M-170 -62h340" stroke={C.ink} strokeWidth="14" opacity=".15" /><path d="M-120 -86h70M40 -86h50" strokeWidth="3" opacity=".5" />
</g>;

const rickshaw = (c: MoverCtx) => <g>{shadow(150)}
  {riderAbove(c, -56, -34, 0.42, -70)}
  <path d="M-104 -122C-104 -190 4 -190 4 -122Z" fill={X.canvas} /><path d="M-104 -122C-104 -150 4 -150 4 -122" fill="none" strokeWidth="3" opacity=".5" />
  <path d="M-96 -58V-124h20v44h62v22Z" fill={c.colour ?? M.seat} />{ink2('M-14 -66H150l14 -10', M.wood, 7)}<path d="M-4 -58h40" strokeWidth="7" />
  <Spoked x={-44} r={50} d={c.d} rim={M.black} n={12} w={5} />
</g>;

// Animal-drawn: the puller walks in front and the load follows.
const puller = (c: MoverCtx, x: number, kind: 'ox' | 'horse', key = 'x', dy = 0) => <g key={key} transform={`translate(${x} ${dy})`}>{kind === 'ox' ? bovine({...c, rider: undefined, colour: undefined, id: c.id + key}, 'ox', true) : equine({...c, rider: undefined, colour: key === 'y' ? M.horseDark : undefined, id: c.id + key}, 'horse')}</g>;
const cartOx = (c: MoverCtx) => <g>{shadow(260)}{ink2('M-60 -74L246 -196', M.wood, 7)}{puller(c, 140, 'ox')}
  <path d="M-196 -112q20 -40 50 -28t36 -6t44 0l14 34Z" fill={X.canvas} /><path d="M-204 -62v-52h176v52Z" fill={c.colour ?? M.wood} /><path d="M-204 -88h176M-160 -114v52M-116 -114v52M-72 -114v52" strokeWidth="2.5" opacity=".5" />
  {c.rider?.(-60, -70, 0.42)}<Spoked x={-116} r={50} d={c.d} />
</g>;
const chariot = (c: MoverCtx) => <g>{shadow(250)}{puller(c, 150, 'horse', 'y', -6)}{puller(c, 124, 'horse')}{ink2('M-110 -84L150 -150', M.wood, 6)}
  {riderAbove(c, -150, -50, 0.5, -90)}
  <path d="M-196 -52C-200 -128 -160 -140 -108 -132V-52Z" fill={c.colour ?? M.gold} /><path d="M-190 -92h80" stroke={X.red} strokeWidth="8" /><Spoked x={-150} r={46} d={c.d} n={6} />
</g>;
const COACH = 'M-216 -74C-222 -156 -206 -176 -184 -176h150c22 0 32 20 28 102C-50 -44 -170 -44 -216 -74Z';
const stagecoach = (c: MoverCtx) => <g>{shadow(330)}{puller(c, 216, 'horse', 'y', -6)}{puller(c, 190, 'horse')}{ink2('M-6 -70L210 -130', M.wood, 6)}
  <path d="M-196 -176h150l-6 -22h-44v-14h-40v14h-52Z" fill={M.woodDark} strokeWidth="3.5" />
  <path d="M-10 -100h46v-40" fill="none" strokeWidth="7" />{c.rider?.(14, -100, 0.4)}
  <path d={COACH} fill={c.colour ?? X.red} /><Shade id={c.id + 'co'} d={COACH} y={-96} top={-174} />
  <path d="M-150 -160h76v96h-76Z" fill="none" strokeWidth="3" /><path d="M-140 -150h56v40h-56Z" fill={X.glass} strokeWidth="3" /><path d="M-196 -150h30v36h-30ZM-58 -150h30v36h-30Z" fill={X.glass} strokeWidth="3" /><path d="M-212 -96H-8" stroke={M.gold} strokeWidth="4" />
  <Spoked x={-170} r={52} d={c.d} rim={X.yellow} /><Spoked x={-40} r={40} d={c.d} rim={X.yellow} />
</g>;
const wagon = (c: MoverCtx) => <g>{shadow(300)}{ink2('M20 -78L260 -196', M.wood, 7)}{puller(c, 170, 'ox')}
  <path d="M-208 -108C-208 -204 -150 -220 -92 -220C-34 -220 26 -204 26 -108Z" fill={X.canvas} /><path d="M-150 -214C-160 -180 -160 -140 -156 -108M-92 -220v112M-34 -214C-24 -180 -24 -140 -28 -108" fill="none" strokeWidth="3" opacity=".45" /><path d="M26 -108C26 -170 4 -200 -20 -210C-8 -180 -6 -140 -8 -108Z" fill={C.ink} stroke="none" opacity=".15" />
  <path d="M-204 -64v-46h226v46Z" fill={c.colour ?? M.wood} /><path d="M-204 -86h226" strokeWidth="2.5" opacity=".5" />{c.rider?.(4, -104, 0.4)}
  <Spoked x={-150} r={50} d={c.d} /><Spoked x={-24} r={40} d={c.d} />
</g>;
const SLED = 'M-200 -30C-206 -96 -176 -112 -152 -74h96l22 -34q16 -8 16 12v66Z';
const sled = (c: MoverCtx) => <g>{shadow(260)}{ink2('M-18 -60L150 -140', M.woodDark, 4)}{puller(c, 150, 'horse')}
  {riderAbove(c, -112, -30, 0.45, -60)}
  <path d={SLED} fill={c.colour ?? X.red} /><Shade id={c.id + 'sl'} d={SLED} y={-52} /><path d="M-192 -52h170" stroke={M.gold} strokeWidth="4" />
  <path d="M-170 -30v22M-60 -30v22" strokeWidth="6" />{ink2('M-214 -34C-232 -24 -226 -6 -204 -6H-24C0 -6 8 -20 2 -36', M.silver, 6)}
</g>;

// Water: a slow roll and, when under way, foam at the bow.
const afloat = (c: MoverCtx, len: number, node: React.ReactNode) => <g>
  <g transform={`translate(0 ${Math.sin(c.t * 1.2) * 3}) rotate(${Math.sin(c.t * 0.9) * 0.7})`}>{node}</g>
  <path d={`M${-len / 2} 3${row(Math.round(len / 60)).map(() => 'q15 -7 30 0t30 0').join('')}`} fill="none" stroke={C.white} strokeWidth="5" opacity=".7" transform={`translate(${-((c.t * 26) % 60) + 30} 0)`} />
  {c.go > 0 && <g stroke="none" fill={C.white} opacity=".8">{row(4).map((i) => <circle key={i} cx={len / 2 - 20 - i * 16} cy={-2 - Math.abs(Math.sin(c.t * 6 + i)) * 8} r={12 - i * 2} />)}</g>}
</g>;
const hullBand = (id: string, d: string, y: number, colour: string) => <g stroke="none"><clipPath id={id}><path d={d} /></clipPath><rect x={-900} y={y} width={1800} height={200} fill={colour} clipPath={`url(#${id})`} /></g>;
const boxColours = [X.rust, X.blue, X.teal, X.yellow, X.red, M.white];
const CARGO = 'M-320 -72H250l72 -12 -42 86H-292Z';
const shipCargo = (c: MoverCtx) => afloat(c, 640, <g>
  <path d="M-262 -164v-42h36v42Z" fill={c.colour ?? X.red} /><path d="M-262 -196h36" strokeWidth="8" /><path d="M-296 -72v-92h100v92Z" fill={M.white} /><path d="M-286 -150h80" stroke={X.glassDark} strokeWidth="12" /><path d="M-286 -122h80M-286 -98h80" stroke={X.glass} strokeWidth="7" strokeDasharray="12 8" />
  {row(24).map((i) => { const col = i % 8, r = Math.floor(i / 8); return (i * 7) % 11 === 3 && r === 2 ? null : <rect key={i} x={-178 + col * 52} y={-100 - r * 28} width="52" height="28" fill={boxColours[(i * 5 + r) % 6]} strokeWidth="2.5" />; })}
  <path d="M262 -84v-70M262 -154l-24 70" fill="none" strokeWidth="4" />
  <path d={CARGO} fill={M.hull} />{hullBand(c.id + 'cg', CARGO, -24, M.hullRed)}<path d="M-300 -52H290" stroke={M.white} strokeWidth="4" opacity=".8" /><path d={CARGO} fill="none" />
</g>);
const LINER = 'M-330 -62H300l36 -8 -46 72H-300Z';
const shipLiner = (c: MoverCtx) => afloat(c, 660, <g>
  <Puffs x={-90} y={-200} t={c.t} n={5} s={0.8} back={90 + c.go * 160} colour={M.silverDark} />
  {[-110, 10].map((x) => <g key={x}><path d={`M${x - 20} -136l5 -62h34l5 62Z`} fill={c.colour ?? X.red} /><path d={`M${x - 15} -190h34`} stroke={M.black} strokeWidth="12" /></g>)}
  <path d="M-220 -100v-36h380l22 36Z" fill={M.white} /><path d="M-270 -62v-40h500l34 40Z" fill={M.white} />
  <path d="M-200 -118h350" stroke={X.glassDark} strokeWidth="9" strokeDasharray="16 10" /><path d="M-250 -82h470" stroke={X.glass} strokeWidth="9" strokeDasharray="10 12" />
  {[-180, -60, 80].map((x) => <path key={x} d={`M${x} -108h44q0 12 -12 12h-20q-12 0 -12 -12Z`} fill={X.yellow} strokeWidth="2.5" />)}
  <path d="M250 -70v-70M-300 -62v-40" strokeWidth="4" />
  <path d={LINER} fill={M.black} />{hullBand(c.id + 'ln', LINER, -16, M.hullRed)}<path d="M-310 -44H300" stroke={M.white} strokeWidth="4" /><path d="M-290 -30h560" stroke={X.lit} strokeWidth="5" strokeDasharray="5 15" /><path d={LINER} fill="none" />
</g>);
const WARSHIP = 'M-310 -52H236l80 -18 -58 72H-290Z';
const warship = (c: MoverCtx) => afloat(c, 630, <g>
  <path d="M-40 -128v-76M-70 -176h60" strokeWidth="5" /><path d={`M${-40 - Math.cos(c.t * 3) * 26} -206h${Math.cos(c.t * 3) * 52}`} stroke={C.ink} strokeWidth="9" />
  <path d="M-130 -92l6 -44h36l6 44Z" fill={M.navyDark} /><path d="M-90 -92v-38h110v38Z" fill={c.colour ?? M.navy} /><path d="M-76 -116h84" stroke={X.glassDark} strokeWidth="8" /><path d="M-160 -52v-42h236v42Z" fill={c.colour ?? M.navy} />
  {[[130, 1], [-230, -1]].map(([x, s]) => <g key={x} transform={`translate(${x} -52) scale(${s} 1)`}>{ink2('M30 -16h74', M.navyDark, 7)}<path d="M-24 0v-18q0 -10 10 -10h36l14 28Z" fill={c.colour ?? M.navy} /></g>)}
  <path d={WARSHIP} fill={c.colour ?? M.navy} />{hullBand(c.id + 'ws', WARSHIP, -14, M.navyDark)}<path d="M-296 -36H290" strokeWidth="2.5" opacity=".4" /><path d={WARSHIP} fill="none" />
</g>);
function submarine(c: MoverCtx) {
  const scope = <g>{ink2(`M4 -96V${-112 - c.p * 46}h18`, M.silverDark, 6)}</g>;
  if (c.state === 'periscope') return <g><g transform="translate(0 86)">{scope}</g><path d="M26 -2l-70 -22M26 -2l-70 14" stroke={C.white} strokeWidth="5" opacity=".8" /><path d="M-30 3q15 -7 30 0t30 0t30 0" fill="none" stroke={C.white} strokeWidth="5" opacity=".7" /></g>;
  const HULL = 'M-270 -4C-210 -44 190 -48 270 -8L256 6H-254Z';
  return afloat(c, 540, <g>{scope}
    <path d="M-34 -36v-54q0 -8 8 -8h52q10 0 12 8l10 54Z" fill={c.colour ?? M.black} /><path d="M-14 -76h36" stroke={X.glass} strokeWidth="6" /><path d="M-34 -62h-26v8h26" fill={M.black} strokeWidth="3" />
    <path d="M-262 -10l-24 -40h26l26 30Z" fill={M.blackShade} strokeWidth="3.5" />
    <path d={HULL} fill={c.colour ?? M.black} /><path d="M-200 -24C-100 -36 100 -38 220 -22" fill="none" stroke={C.white} strokeWidth="4" opacity=".2" />
  </g>);
}
const canoe = (c: MoverCtx) => afloat(c, 320, <g>{riderAbove(c, -10, -6, 0.44, -24)}
  <path d="M-160 -36C-130 0 130 0 160 -36L148 -38C100 -22 -100 -22 -148 -38Z" fill={c.colour ?? M.wood} /><path d="M-120 -16C-60 -6 60 -6 120 -16" fill="none" strokeWidth="2.5" opacity=".5" />
  {c.rider && ink2(`M30 -120L${56 + Math.sin(c.t * 3) * 26} 10`, M.woodDark, 5)}
</g>);
const rowingBoat = (c: MoverCtx) => { const a = Math.sin(c.t * 2.6) * 0.6; return afloat(c, 320, <g>{riderAbove(c, -16, -8, 0.44, -30)}
  <path d="M-150 -46C-142 0 124 0 156 -46Z" fill={c.colour ?? M.wood} /><path d="M-144 -28C-60 -22 60 -22 144 -30M-140 -12C-60 -8 60 -8 130 -14" fill="none" strokeWidth="2.5" opacity=".5" /><path d="M-150 -46H156" stroke={M.woodDark} strokeWidth="5" />
  {ink2(`M${10 - Math.sin(a) * 50} ${-46 - Math.cos(a) * 50}L${10 + Math.sin(a) * 86} ${-46 + Math.cos(a) * 60}`, M.woodDark, 5)}<circle cx={10} cy={-46} r="5" fill={M.silverDark} strokeWidth="2" />
</g>); };
const STEAMER = 'M-300 -42H280l22 -4 -32 48H-282Z';
const steamShip = (c: MoverCtx) => afloat(c, 620, <g>
  <Puffs x={130} y={-250} t={c.t} n={6} s={0.8} back={80 + c.go * 160} colour={M.silverDark} />
  {[110, 146].map((x) => <g key={x}><path d={`M${x - 10} -158v-84h20v84Z`} fill={M.black} /><path d={`M${x - 16} -242l6 -12 4 8 6 -12 6 12 4 -8 6 12Z`} fill={M.black} strokeWidth="2.5" /></g>)}
  <path d="M160 -158v-34h60v34Z" fill={M.white} /><path d="M152 -192h76l-10 -14h-56Z" fill={X.roofRed} strokeWidth="3" /><path d="M170 -182h40v16h-40Z" fill={X.glass} strokeWidth="2.5" />
  {[-42, -100].map((y) => <g key={y}><path d={`M-200 ${y}v-58h440v58Z`} fill={M.white} /><path d={`M-190 ${y - 44}h420`} stroke={X.glassDark} strokeWidth="14" strokeDasharray="20 16" /><path d={`M-200 ${y - 16}h440`} strokeWidth="2.5" />{row(15).map((i) => <path key={i} d={`M${-190 + i * 30} ${y}v-16`} strokeWidth="2.5" />)}</g>)}
  <path d={STEAMER} fill={c.colour ?? M.white} />{hullBand(c.id + 'st', STEAMER, -14, X.red)}<path d={STEAMER} fill="none" />
  <path d="M-320 -44C-320 -124 -200 -124 -200 -44Z" fill={X.red} /><g transform="translate(-260 -44)"><g transform={`rotate(${c.t * 80})`}>{row(8).map((i) => <path key={i} d={`M0 0L${Math.cos((i / 8) * TAU) * 56} ${Math.sin((i / 8) * TAU) * 56}`} stroke={M.woodDark} strokeWidth="7" />)}<circle r="52" fill="none" stroke={M.woodDark} strokeWidth="6" /></g></g>
  <rect x={-330} y={0} width={140} height={70} fill="none" stroke="none" />
</g>);

// Air: centred on y = 0.
const FUSE = 'M-300 -6C-300 -30 -260 -40 -200 -40H180C240 -40 290 -20 310 4C290 26 240 34 180 34H-220C-270 30 -300 14 -300 -6Z';
function plane(c: MoverCtx, livery: 'airline' | 'state' = 'airline') {
  const tail = c.colour ?? (livery === 'state' ? M.sky : X.blue), gear = c.state === 'gear' || c.state === 'ground';
  return <g transform={`translate(0 ${gear ? 0 : Math.sin(c.t * 1.4) * 4})`}>
    {gear && <g>{[[-40, 62], [240, 60]].map(([x, y]) => <g key={x}><path d={`M${x} 30V${y}`} strokeWidth="7" /><Wheel x={x} r={14} y={y} d={c.d} /></g>)}</g>}
    <path d="M-286 -30L-330 -134h52l74 96Z" fill={tail} /><path d="M-296 -8l-56 -16v18l56 14Z" fill={M.whiteShade} strokeWidth="3.5" />
    <path d={FUSE} fill={M.white} />
    <g stroke="none"><clipPath id={c.id + 'pl'}><path d={FUSE} /></clipPath><rect x={-320} y={8} width={660} height={60} fill={livery === 'state' ? M.sky : C.ink} opacity={livery === 'state' ? 1 : 0.14} clipPath={`url(#${c.id}pl)`} /><rect x={-320} y={4} width={660} height={7} fill={livery === 'state' ? M.gold : tail} clipPath={`url(#${c.id}pl)`} /></g>
    <path d="M-210 -14H214" stroke={X.glassDark} strokeWidth="9" strokeDasharray="9 11" /><path d="M250 -22C270 -18 286 -8 294 0H248Z" fill={X.glassDark} strokeWidth="3" /><path d="M218 -30v40h-18v-40Z" fill="none" strokeWidth="2.5" opacity=".6" /><path d={FUSE} fill="none" />
    <path d="M-66 46h78q12 0 12 13t-12 13h-78Z" fill={M.silver} strokeWidth="3.5" /><path d="M12 46v26" strokeWidth="3" />
    <path d="M-10 18L-140 116h56L92 26Z" fill={M.whiteShade} />
  </g>;
}
const jetFighter = (c: MoverCtx) => <g transform={`translate(0 ${Math.sin(c.t * 1.8) * 3})`}>
  {c.go > 0 && <path d={`M-190 -8L${-250 - Math.sin(c.t * 30) * 16} 2L-190 12Z`} fill={M.amber} strokeWidth="3" />}
  <path d="M-186 -18l-34 -76h42l56 76Z" fill={M.navyDark} />
  <path d="M-200 -8L-170 -22H60C120 -24 172 -10 214 6C172 16 120 20 60 20H-180Z" fill={c.colour ?? M.navy} /><path d="M40 -22C62 -44 112 -40 134 -14Z" fill={X.glass} strokeWidth="3" /><path d="M86 -36v20" strokeWidth="2.5" />
  <path d="M100 14h44l-10 12h-44Z" fill={M.blackShade} strokeWidth="3" /><path d="M-60 8l-84 54h56L60 12Z" fill={M.navyDark} /><path d="M-70 40h70l12 6 -12 6h-70Z" fill={M.white} strokeWidth="2.5" />
</g>;
const prop = (c: MoverCtx, x: number, y: number, r: number) => <g><ellipse cx={x} cy={y} rx={5} ry={r} fill={M.silverDark} stroke="none" opacity=".35" /><path d={`M${x} ${y - r * Math.abs(Math.cos(c.t * 40))}V${y + r * Math.abs(Math.cos(c.t * 40))}`} stroke={C.ink} strokeWidth="5" /></g>;
const bomber = (c: MoverCtx) => <g transform={`translate(0 ${Math.sin(c.t * 1.2) * 4})`} fill={c.colour ?? M.blackShade} stroke={c.colour ?? M.blackShade}>
  <path d="M-266 -18l-34 -96h56l56 86Z" /><path d="M-280 -6l-60 -14v16l60 14Z" />
  <path d="M-280 -4C-270 -26 -200 -32 0 -32H180C232 -32 272 -14 282 2C262 22 222 28 160 28H-200C-250 24 -280 10 -280 -4Z" />
  <path d="M-30 12L-170 92h70L140 22Z" /><path d="M-70 40h90v20h-90ZM-130 70h70v18h-70Z" />
  <path d="M236 -18C254 -14 268 -6 276 2H236Z" fill={X.glass} stroke="none" opacity=".8" />
  {prop(c, 24, 50, 34)}{prop(c, -56, 79, 30)}
</g>;
const HELI = 'M-60 -40C-60 -80 -20 -96 30 -96C90 -96 130 -60 134 -20C136 0 120 16 90 18H-20C-50 16 -60 0 -60 -40Z';
const helicopter = (c: MoverCtx) => { const sp = Math.abs(Math.cos(c.t * 22)); return <g transform={`translate(0 ${Math.sin(c.t * 1.6) * 4})`}>
  <path d="M-40 46H124q14 0 20 -10M-6 18v28M84 18v28" fill="none" strokeWidth="6" />
  <path d="M-54 -52L-256 -42v16L-48 -8Z" fill={c.colour ?? X.blue} /><path d="M-252 -44l-22 -44h24l22 42Z" fill={c.colour ?? X.blue} />
  <ellipse cx={-266} cy={-50} rx="5" ry={36} fill={M.silverDark} stroke="none" opacity=".3" /><path d={`M-266 ${-50 - 34 * sp}V${-50 + 34 * sp}`} strokeWidth="5" />
  <path d={HELI} fill={c.colour ?? X.blue} /><Shade id={c.id + 'he'} d={HELI} y={-14} />
  <path d="M50 -92C98 -88 128 -58 132 -22H50Z" fill={X.glass} strokeWidth="3" /><path d="M-30 -66h56v52h-56Z" fill={X.glassDark} strokeWidth="3" />
  {c.rider && <g><clipPath id={c.id + 'hd'}><path d="M-30 -66h56v52h-56Z" /></clipPath><g clipPath={`url(#${c.id}hd)`}>{c.rider(-2, 62, 0.34)}</g></g>}
  <path d="M-60 -24H134" stroke={M.white} strokeWidth="5" opacity=".8" />
  <path d="M30 -96v-22" strokeWidth="8" /><ellipse cx={30} cy={-120} rx={240} ry={7} fill={M.silverDark} stroke="none" opacity=".25" /><path d={`M${30 - 30 - 210 * sp} -120H${30 + 30 + 210 * sp}`} stroke={C.ink} strokeWidth="6" /><circle cx={30} cy={-120} r="8" fill={M.silver} strokeWidth="3" />
</g>; };
const droneFlying = (c: MoverCtx) => <g transform={`translate(0 ${Math.sin(c.t * 1.5) * 4})`}>
  {prop(c, -156, -2, 26)}<path d="M-138 -10l-36 -52h22l42 46Z" fill={M.silverDark} />
  <path d="M-150 0C-150 -14 -100 -18 60 -18C100 -42 152 -32 172 -6C152 10 100 14 60 12H-120C-140 10 -150 6 -150 0Z" fill={c.colour ?? M.silver} /><path d="M-120 8C-40 12 60 12 150 2" fill="none" strokeWidth="2.5" opacity=".4" />
  <circle cx={122} cy={16} r="12" fill={M.blackShade} strokeWidth="3" /><path d="M-10 -2L-64 66h30L46 2Z" fill={M.silverDark} /><path d="M-30 34h44l8 5 -8 5h-44Z" fill={M.white} strokeWidth="2.5" />
</g>;
// A rocket on its pad. `act` (or state "launch") lights the engine and lifts it out of frame.
const rocket = (c: MoverCtx) => { const lift = c.p * c.p * 900, lit = c.p > 0; return <g>
  {shadow(150)}<path d="M-170 0V-420h44V0M-170 -420h44M-170 -340l44 -80M-170 -260l44 -80M-170 -180l44 -80M-170 -100l44 -80M-170 -20l44 -80M-126 -300h60M-126 -180h60" fill="none" stroke={C.ink} strokeWidth="6" opacity={0.9} />
  <path d="M-90 0v-26h180v26Z" fill={X.concreteShade} />
  {lit && <g stroke="none">{row(8).map((i) => { const k = (c.t * 0.5 + i / 8) % 1, side = i % 2 ? 1 : -1; return <circle key={i} cx={side * (30 + k * 190)} cy={-20 - k * 40} r={26 + k * 46} fill={M.white} opacity={0.85 * (1 - k * 0.7)} />; })}</g>}
  <g transform={`translate(0 ${-26 - lift})`}>
    {lit && <Flame x={0} y={0} s={1.6} t={c.t} />}{lit && <g transform="scale(1 -1)"><Flame x={0} y={0} s={1.5} t={c.t} /></g>}
    <path d="M-34 -80l-48 72h48ZM34 -80l48 72h-48Z" fill={c.colour ?? X.red} /><path d="M-22 -34l-10 30h64l-10 -30Z" fill={M.silverDark} strokeWidth="3.5" />
    <path d="M-34 -34V-350C-34 -400 -10 -440 0 -456C10 -440 34 -400 34 -350V-34Z" fill={M.white} /><path d="M14 -430C28 -400 34 -376 34 -350V-34H14Z" fill={C.ink} stroke="none" opacity=".14" />
    <path d="M-34 -330h68M-34 -150h68" strokeWidth="3" /><path d="M-34 -150h68v20h-68Z" fill={M.black} stroke="none" /><circle cx={0} cy={-270} r="13" fill={X.glass} strokeWidth="3" /><path d="M-30 -396C-20 -424 -8 -444 0 -456C8 -444 20 -424 30 -396Z" fill={c.colour ?? X.red} strokeWidth="3.5" />
  </g>
</g>; };
const ENVELOPE = 'M0 -230C-160 -230 -176 -40 -40 76H40C176 -40 160 -230 0 -230Z';
const balloon = (c: MoverCtx) => <g transform={`translate(${Math.sin(c.t * 0.7) * 6} ${Math.sin(c.t * 1.1) * 6})`}>
  <path d="M-38 76l10 44M38 76l-10 44M-12 76l2 44M12 76l-2 44" strokeWidth="2.5" />
  <path d={ENVELOPE} fill={c.colour ?? X.red} />
  <g stroke="none" fill={X.cream}><clipPath id={c.id + 'ba'}><path d={ENVELOPE} /></clipPath><g clipPath={`url(#${c.id}ba)`}><path d="M0 -230C-70 -200 -84 -20 -24 76H-74C-150 -20 -130 -200 0 -230Z" /><path d="M0 -230C70 -200 84 -20 24 76H74C150 -20 130 -200 0 -230Z" /><path d="M60 -230h140V80h-90C170 -20 150 -180 60 -230Z" fill={C.ink} opacity=".14" /></g></g>
  <path d="M-40 76h80v12h-80Z" fill={M.woodDark} strokeWidth="3" /><path d={ENVELOPE} fill="none" />
  <Flame x={0} y={112} s={0.3} t={c.t} />{c.rider?.(0, 168, 0.3)}
  <path d="M-32 120h64l-7 48h-50Z" fill={M.wood} /><path d="M-30 134h60M-28 148h56" strokeWidth="2.5" opacity=".5" />
</g>;

type Def = MoverDef & {mid?: boolean};
const v = (draw: (c: MoverCtx) => React.ReactNode, w: number, h: number, kind: MoverDef['kind'], sound: string[], mid = false): Def => ({draw, w, h, kind, sound, mid});
export const VEHICLES = {
  sedan: v((c) => sedan(c), 320, 130, 'road', ['engine', 'horn']),
  limousine: v(limo, 440, 130, 'road', ['engine']),
  motorcade: v(motorcade, 1560, 200, 'road', ['engine', 'siren']),
  police_car: v((c) => sedan(c, 'police'), 320, 140, 'road', ['engine', 'siren']),
  ambulance: v((c) => van(c, 'ambulance'), 340, 180, 'road', ['engine', 'siren']),
  fire_truck: v(fireTruck, 440, 180, 'road', ['engine', 'siren', 'horn']),
  taxi: v((c) => sedan(c, 'taxi'), 320, 140, 'road', ['engine', 'horn']),
  van_news: v((c) => van(c, 'news'), 340, 250, 'road', ['engine']),
  truck: v(truck, 480, 200, 'road', ['engine', 'horn']),
  tractor: v(tractor, 280, 210, 'road', ['engine']),
  bicycle: v(bicycle, 230, 140, 'road', ['bell']),
  motorbike: v(motorbike, 250, 200, 'road', ['engine']),
  tram: v(tram, 500, 220, 'rail', ['tram_bell', 'rails']),
  train_steam: v(trainSteam, 580, 260, 'rail', ['steam', 'whistle', 'rails']),
  train_modern: v(trainModern, 580, 150, 'rail', ['rails', 'horn']),
  subway_car: v(subway, 460, 170, 'rail', ['rails', 'doors']),
  jeep: v(jeep, 310, 150, 'road', ['engine']),
  armoured_car: v(armouredCar, 350, 150, 'road', ['engine']),
  tank: v(tank, 460, 200, 'road', ['engine', 'tracks']),
  rickshaw: v(rickshaw, 300, 200, 'road', ['wheels']),
  cart_ox: v(cartOx, 560, 260, 'road', ['hooves', 'wheels']),
  chariot: v(chariot, 560, 340, 'road', ['hooves', 'wheels']),
  stagecoach: v(stagecoach, 720, 340, 'road', ['hooves', 'wheels']),
  wagon: v(wagon, 640, 260, 'road', ['hooves', 'wheels']),
  sled: v(sled, 560, 340, 'road', ['hooves', 'sleigh_bells']),
  ship_cargo: v(shipCargo, 660, 220, 'water', ['ship_horn', 'water']),
  ship_liner: v(shipLiner, 680, 240, 'water', ['ship_horn', 'water']),
  warship: v(warship, 650, 220, 'water', ['ship_horn', 'water']),
  submarine: v(submarine, 560, 170, 'water', ['sonar', 'water']),
  canoe: v(canoe, 330, 200, 'water', ['paddle']),
  rowing_boat: v(rowingBoat, 330, 200, 'water', ['oars']),
  steam_ship: v(steamShip, 660, 280, 'water', ['steam', 'whistle', 'water']),
  passenger_plane: v((c) => plane(c), 680, 260, 'air', ['jet'], true),
  presidential_jet: v((c) => plane(c, 'state'), 680, 260, 'air', ['jet'], true),
  jet_fighter: v(jetFighter, 480, 170, 'air', ['jet_fast'], true),
  bomber: v(bomber, 640, 220, 'air', ['propellers'], true),
  helicopter: v(helicopter, 520, 190, 'air', ['rotor'], true),
  drone_flying: v(droneFlying, 360, 140, 'air', ['drone_buzz'], true),
  rocket_launch: v(rocket, 380, 500, 'air', ['rocket']),
  hot_air_balloon: v(balloon, 340, 410, 'air', ['burner'], true),
} satisfies Record<string, Def>;
