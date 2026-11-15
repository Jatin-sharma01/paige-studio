import {C} from './theme';
import {Flame, ink2, M, Puffs, row, shadow, TAU, X, type MoverCtx, type MoverDef} from './MoverKit';

// Working machines and falling things (T09). `p` runs each one's own action: 0 = closed / down / idle, 1 = open / up / done.
const seeded = (i: number, k: number) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };

const conveyor = (c: MoverCtx) => { const run = (c.t * 90) % 120; return <g>{shadow(250)}
  <path d="M-200 0V-60M-60 0V-60M80 0V-60M210 0V-60" stroke={C.ink} strokeWidth="12" /><path d="M-200 0V-60M-60 0V-60M80 0V-60M210 0V-60" stroke={M.silverDark} strokeWidth="6" />
  <g><clipPath id={c.id + 'cv'}><rect x={-236} y={-260} width={472} height={190} /></clipPath><g clipPath={`url(#${c.id}cv)`}>{row(5).map((i) => { const x = -300 + i * 120 + run; return <g key={i} transform={`translate(${x} -88)`}>
    <path d="M-34 0v-56h68v56Z" fill={M.ox} strokeWidth="3.5" /><path d="M-34 -40h68M-8 -56v16h16v-16" fill="none" strokeWidth="2.5" opacity=".6" /><path d="M14 -56h20v56h-20Z" fill={C.ink} stroke="none" opacity=".14" /></g>; })}</g></g>
  <path d="M-240 -88h480q14 0 14 14t-14 14h-480q-14 0 -14 -14t14 -14Z" fill={M.rubber} /><path d="M-240 -74h480" stroke={M.silverDark} strokeWidth="4" strokeDasharray="8 22" strokeDashoffset={-c.t * 90} />
  {[-240, 240].map((x) => <g key={x} transform={`translate(${x} -74) rotate(${c.t * 200})`}><circle r="11" fill={M.silver} strokeWidth="3" /><path d="M-9 0h18" strokeWidth="3" /></g>)}
</g>; };

const escalator = (c: MoverCtx) => { const run = (c.t * 0.5) % 1; return <g>{shadow(250)}
  <path d="M-240 0h60L140 -200h100v40h-60L-140 40h-100Z" fill={M.silverDark} transform="translate(0 -40)" />
  <g><clipPath id={c.id + 'es'}><path d="M-180 -40L140 -240h100v-60H-180Z" /></clipPath><g clipPath={`url(#${c.id}es)`}>{row(11).map((i) => { const k = i + run, x = -212 + k * 32, y = -40 - k * 20; return <path key={i} d={`M${x} ${y}h32v-20h32`} fill="none" stroke={C.ink} strokeWidth="5" />; })}</g></g>
  <path d="M-236 -100h50L134 -300h106" fill="none" stroke={C.ink} strokeWidth="16" /><path d="M-236 -100h50L134 -300h106" fill="none" stroke={M.black} strokeWidth="9" /><path d="M-236 -100h50L134 -300h106" fill="none" stroke={C.white} strokeWidth="3" strokeDasharray="14 40" strokeDashoffset={-c.t * 60} opacity=".5" />
  <path d="M-226 -94h44L138 -294h92v50h-52L-142 -40h-84Z" fill={X.glass} opacity=".45" strokeWidth="3" />
</g>; };

const elevatorDoors = (c: MoverCtx) => <g>
  <path d="M-130 0V-330h260V0Z" fill={M.silverDark} /><path d="M-104 0V-290h208V0Z" fill={M.blackShade} /><path d="M-104 -40h208V0h-208Z" fill={M.rubber} stroke="none" /><path d="M-60 -290v250M60 -290v250" strokeWidth="2.5" opacity=".3" />
  <g><clipPath id={c.id + 'el'}><rect x={-104} y={-290} width={208} height={290} /></clipPath><g clipPath={`url(#${c.id}el)`}>{[-1, 1].map((s) => <g key={s} transform={`translate(${s * c.p * 98} 0)`}>
    <rect x={s < 0 ? -104 : 0} y={-290} width={104} height={290} fill={M.silver} /><rect x={(s < 0 ? -104 : 0) + 14} y={-272} width={76} height={254} fill="none" strokeWidth="2.5" opacity=".4" /><rect x={s < 0 ? -104 : 0} y={-290} width={20} height={290} fill={C.white} stroke="none" opacity=".25" /></g>)}</g></g>
  <path d="M-104 0V-290h208V0" fill="none" /><path d="M-22 -322h44v-22h-44Z" fill={M.blackShade} strokeWidth="3" /><path d={c.p > 0.5 ? 'M-8 -328l8 -10 8 10Z' : 'M-8 -338l8 10 8 -10Z'} fill={M.amber} stroke="none" />
  <rect x={144} y={-190} width={22} height={44} rx="4" fill={M.silver} strokeWidth="3" /><circle cx={155} cy={-176} r="5" fill={c.p > 0 ? M.amber : M.blackShade} strokeWidth="2" /><circle cx={155} cy={-160} r="5" fill={M.blackShade} strokeWidth="2" />
</g>;

const revolvingDoor = (c: MoverCtx) => { const a = c.t * 1.4; return <g>{shadow(150)}
  <path d="M-140 0V-300h280V0Z" fill={X.glass} opacity=".4" /><path d="M-150 -300h300v-34h-300Z" fill={M.brass} /><path d="M-140 0V-300M140 0V-300" stroke={M.brass} strokeWidth="12" />
  {row(4).map((i) => { const k = Math.cos(a + (i * TAU) / 4), front = Math.sin(a + (i * TAU) / 4) > 0; return <g key={i} opacity={front ? 1 : 0.45}><path d={`M0 0V-300H${k * 132}V0Z`} fill={X.glass} opacity=".55" strokeWidth="3.5" /><path d={`M${k * 132} 0V-300`} stroke={M.brass} strokeWidth="6" /><path d={`M${k * 70} -150h${k * 30}`} stroke={M.brass} strokeWidth="7" /></g>; })}
  <path d="M0 0V-300" stroke={M.brass} strokeWidth="8" />
</g>; };

const curtain = (c: MoverCtx) => { const open = c.p * 300, fold = (x0: number, w: number, s: number) => <g>{row(8).map((i) => { const x = x0 + (i * w) / 8, sway = Math.sin(c.t * 1.4 + i) * 2; return <path key={i} d={`M${x} -470q${s * (w / 16)} 240 ${sway} 470h${w / 8}q${-sway} -230 0 -470Z`} fill={i % 2 ? M.curtain : M.curtainDark} strokeWidth="3" />; })}</g>;
  return <g>
    <g><clipPath id={c.id + 'cu'}><rect x={-380} y={-480} width={760} height={480} /></clipPath><g clipPath={`url(#${c.id}cu)`}>
      <g transform={`translate(${-open} 0)`}>{fold(-380, 380 - open * 0.55, 1)}</g><g transform={`translate(${open * 0.55} 0)`}>{fold(open * 0.45, 380 - open * 0.55, -1)}</g></g></g>
    <path d={`M-390 -420V-486H390v66${row(13).map((i) => `q-30 44 -60 0`).join('')}Z`} fill={M.curtain} /><path d="M-390 -468H390" stroke={M.gold} strokeWidth="7" />
    {row(13).map((i) => <circle key={i} cx={-360 + i * 60} cy={-398} r="6" fill={M.gold} strokeWidth="2.5" />)}
  </g>; };

const drawbridge = (c: MoverCtx) => { const a = -86 * (1 - c.p); return <g>
  <path d="M-250 0V-330h30v-30h30v30h30v-30h30v30h30V0Z" fill={X.stoneWarm} /><path d="M-130 -330h30V0h-30Z" fill={C.ink} stroke="none" opacity=".14" /><path d="M-216 0V-150q40 -40 80 0V0Z" fill={M.blackShade} />
  <path d="M-230 -220h40M-170 -260h40M-220 -90h30" strokeWidth="2.5" opacity=".4" />
  <g transform={`rotate(${a} -100 -8)`}><path d="M-100 -20h300v20h-300Z" fill={M.wood} />{row(9).map((i) => <path key={i} d={`M${-70 + i * 30} -20v20`} strokeWidth="2.5" opacity=".5" />)}<circle cx={190} cy={-10} r="5" fill={M.silverDark} strokeWidth="2" /></g>
  <path d={`M-100 -210L${-100 + Math.cos((a * Math.PI) / 180) * 290} ${-8 + Math.sin((a * Math.PI) / 180) * 290 - 10}`} stroke={C.ink} strokeWidth="4" strokeDasharray="7 5" />
  <path d="M260 0v-20h90V0Z" fill={X.stoneShade} />
</g>; };

const barrierArm = (c: MoverCtx) => <g>{shadow(60, -150)}
  <path d="M-180 0v-110h50V0Z" fill={X.yellow} /><path d="M-144 -110h14V0h-14Z" fill={C.ink} stroke="none" opacity=".15" /><circle cx={-155} cy={-128} r="9" fill={c.p > 0.5 ? M.green : M.lightRed} strokeWidth="3" />
  <g transform={`rotate(${-80 * c.p} -155 -92)`}><path d="M-196 -92h30" strokeWidth="16" /><path d="M-166 -102H200v20H-166Z" fill={M.white} /><g stroke="none" fill={M.lightRed}>{row(6).map((i) => <path key={i} d={`M${-150 + i * 60} -102h30l-10 20h-30Z`} />)}</g><path d="M-166 -102H200v20H-166Z" fill="none" /></g>
  <path d="M190 0v-84M178 -84h24" strokeWidth="6" opacity={c.p > 0.3 ? 1 : 1} />
</g>;

const windmill = (c: MoverCtx) => <g>{shadow(110)}
  <path d="M-80 0L-50 -300h100L80 0Z" fill={X.cream} /><path d="M20 -300h30L80 0H40Z" fill={C.ink} stroke="none" opacity=".14" /><path d="M-58 -300L0 -372 58 -300Z" fill={X.roofBrown} />
  <path d="M-18 0v-64q18 -20 36 0V0Z" fill={X.door} strokeWidth="3" /><rect x={-14} y={-190} width="28" height="36" fill={X.glass} strokeWidth="3" /><path d="M-70 -110h140M-62 -210h124" strokeWidth="2.5" opacity=".35" />
  <g transform={`translate(0 -310) rotate(${c.t * 26})`}>{row(4).map((i) => <g key={i} transform={`rotate(${i * 90})`}><path d="M0 0V-250" strokeWidth="7" /><path d="M6 -70h58v-176h-58Z" fill={X.canvas} strokeWidth="3" /><path d="M6 -114h58M6 -158h58M6 -202h58M35 -70v-176" strokeWidth="2" opacity=".45" /></g>)}<circle r="12" fill={M.woodDark} strokeWidth="3" /></g>
</g>;

const crane = (c: MoverCtx) => { const tx = 60 + (Math.sin(c.t * 0.5) * 0.5 + 0.5) * 220, drop = 120 + (Math.sin(c.t * 0.8) * 0.5 + 0.5) * 120; return <g>{shadow(120)}
  <path d="M-60 0h120v-20h-120Z" fill={X.concreteShade} />
  <path d={`M-22 -20V-520M22 -20V-520${row(10).map((i) => `M-22 ${-20 - i * 50}L22 ${-70 - i * 50}M22 ${-20 - i * 50}L-22 ${-70 - i * 50}`).join('')}`} fill="none" stroke={C.ink} strokeWidth="8" />
  <path d={`M-22 -20V-520M22 -20V-520${row(10).map((i) => `M-22 ${-20 - i * 50}L22 ${-70 - i * 50}M22 ${-20 - i * 50}L-22 ${-70 - i * 50}`).join('')}`} fill="none" stroke={X.yellow} strokeWidth="4" />
  <path d="M-170 -520H340M-170 -550H330M0 -610L-170 -550M0 -610L330 -550M0 -610V-520" fill="none" stroke={C.ink} strokeWidth="8" /><path d="M-170 -520H340M-170 -550H330M0 -610L-170 -550M0 -610L330 -550M0 -610V-520" fill="none" stroke={X.yellow} strokeWidth="4" />
  <path d="M-170 -556h60v60h-60Z" fill={X.concreteShade} /><path d="M-30 -520h60v-50h-60Z" fill={X.yellow} /><path d="M-20 -560h36v24h-36Z" fill={X.glass} strokeWidth="3" />
  <path d={`M${tx - 16} -520h32v14h-32Z`} fill={M.blackShade} strokeWidth="3" /><path d={`M${tx} -506v${drop}`} strokeWidth="3" />
  <g transform={`translate(${tx} ${-506 + drop})`}><path d="M0 0l-34 30M0 0l34 30" strokeWidth="3" /><path d="M-40 30h80v44h-80Z" fill={X.rust} strokeWidth="3.5" /><path d="M-20 30v44M0 30v44M20 30v44" strokeWidth="2.5" opacity=".5" /></g>
</g>; };

const pumpjack = (c: MoverCtx) => { const a = Math.sin(c.t * 1.6) * 14; return <g>{shadow(170)}
  <path d="M-170 0h300v-14h-300Z" fill={X.concreteShade} /><path d="M-30 -14L10 -190L50 -14" fill="none" stroke={C.ink} strokeWidth="14" /><path d="M-30 -14L10 -190L50 -14" fill="none" stroke={X.rust} strokeWidth="8" />
  <path d="M-150 -14v-70h70v70Z" fill={M.blackShade} /><g transform={`translate(-115 -84) rotate(${c.t * 92})`}><path d="M0 0h46" strokeWidth="14" /><circle cx={46} cy={0} r="10" fill={X.rustDark} strokeWidth="3" /><circle r="16" fill={M.silverDark} strokeWidth="3" /></g>
  <g transform={`rotate(${a} 10 -190)`}><path d="M-150 -200h300v20h-300Z" fill={X.rust} /><path d="M150 -226q46 30 0 82Z" fill={X.rustDark} /><path d="M-140 -180v40" strokeWidth="5" /></g>
  <path d={`M168 ${-170 + a * 2.6}V-14`} strokeWidth="5" /><path d="M150 -14v-36h36v36Z" fill={M.silverDark} strokeWidth="3.5" /><circle cx={10} cy={-190} r="9" fill={M.silver} strokeWidth="3" />
</g>; };

// A plain flag on a pole: the colour comes from the beat sheet, never a national design (flags.tsx does those).
const flagPole = (c: MoverCtx) => { const w = (k: number) => Math.sin(c.t * 3 + k) * 10; return <g>{shadow(40)}
  {ink2('M0 0V-420', M.silver, 7)}<circle cx={0} cy={-426} r="10" fill={M.gold} strokeWidth="3" /><path d="M-22 0h44l-6 -16h-32Z" fill={M.silverDark} strokeWidth="3" />
  <path d={`M4 -410C60 ${-424 + w(0)} 110 ${-396 + w(1)} 190 ${-410 + w(2)}V${-290 + w(2)}C110 ${-276 + w(1)} 60 ${-304 + w(0)} 4 -290Z`} fill={c.colour ?? M.comb} />
  <path d={`M100 ${-404 + w(1) * 0.8}V${-284 + w(1) * 0.8}`} stroke={C.ink} strokeWidth="10" opacity=".12" />
</g>; };

const wallClock = (c: MoverCtx) => <g transform="translate(0 -150)">
  <circle r="140" fill={M.woodDark} /><circle r="118" fill={M.paper} strokeWidth="3" /><path d="M60 -100A118 118 0 0 1 60 100A150 150 0 0 0 60 -100Z" fill={C.ink} stroke="none" opacity=".08" />
  {row(12).map((i) => <path key={i} d="M0 -104v18" strokeWidth={i % 3 ? 4 : 8} transform={`rotate(${i * 30})`} />)}
  <path d="M0 10V-64" strokeWidth="11" transform={`rotate(${c.t * 4 + 300})`} /><path d="M0 14V-98" strokeWidth="7" transform={`rotate(${c.t * 48})`} /><path d="M0 20V-102" stroke={M.lightRed} strokeWidth="3" transform={`rotate(${Math.floor(c.t * 4) * 6})`} /><circle r="8" fill={M.blackShade} strokeWidth="2.5" />
</g>;

// Falling things fill a 560 x 640 column centred on (0, 0) and loop for ever.
const fall = (c: MoverCtx, n: number, item: (i: number, spin: number) => React.ReactNode, flutter: number, speed = 0.28) => <g>{row(n).map((i) => {
  const k = (c.t * (speed + seeded(i, 1) * 0.12) + seeded(i, 2)) % 1, x = (seeded(i, 3) - 0.5) * 520 + Math.sin(c.t * 2 + i * 1.9) * flutter, spin = c.t * (1.5 + seeded(i, 4) * 2) + i;
  return <g key={i} transform={`translate(${x} ${-340 + k * 680}) rotate(${Math.sin(spin) * 40 * (flutter ? 1 : 0.2)})`} opacity={Math.min(1, k * 8, (1 - k) * 8)}>{item(i, spin)}</g>;
})}</g>;
const fallingBills = (c: MoverCtx) => fall(c, 16, (i, spin) => <g transform={`scale(1 ${0.35 + Math.abs(Math.cos(spin)) * 0.65})`}><rect x={-34} y={-17} width="68" height="34" rx="3" fill={i % 3 ? M.bill : M.billDark} strokeWidth="3" /><ellipse rx="11" ry="11" fill={M.paper} strokeWidth="2" opacity=".8" /><path d="M-28 -11v22M28 -11v22" strokeWidth="2" opacity=".5" /></g>, 34);
const fallingCoins = (c: MoverCtx) => fall(c, 18, (i, spin) => <g transform={`scale(${0.25 + Math.abs(Math.cos(spin * 2)) * 0.75} 1)`}><circle r="19" fill={M.coin} strokeWidth="3" /><circle r="12" fill="none" stroke={M.coinDark} strokeWidth="3" /><path d="M-8 -12q10 -6 16 0" fill="none" stroke={C.white} strokeWidth="3" opacity=".6" /></g>, 0, 0.5);
const fallingPaper = (c: MoverCtx) => fall(c, 14, (i, spin) => <g transform={`scale(1 ${0.3 + Math.abs(Math.cos(spin)) * 0.7})`}><path d="M-24 -32h36l12 12v52h-48Z" fill={M.paper} strokeWidth="3" /><path d="M12 -32v12h12" fill={M.paperShade} strokeWidth="2.5" /><path d="M-14 -10h28M-14 2h28M-14 14h18" strokeWidth="2.5" opacity=".4" /></g>, 44, 0.2);
const tapeColours = [M.paper, M.comb, M.lightBlue, M.coin, M.bill];
const tickerTape = (c: MoverCtx) => fall(c, 34, (i, spin) => i % 3 === 0
  ? <path d={`M0 -40q${Math.sin(spin) * 16} 20 0 40t0 40`} fill="none" stroke={tapeColours[i % 5]} strokeWidth="7" />
  : <rect x={-8} y={-5} width="16" height="10" fill={tapeColours[i % 5]} strokeWidth="2" transform={`scale(1 ${Math.cos(spin * 2)})`} />, 30, 0.22);

const smokeColumn = (c: MoverCtx) => <g>
  <g stroke="none">{row(14).map((i) => { const k = (c.t * 0.16 + i / 14) % 1, r = 30 + k * 110; return <circle key={i} cx={k * k * 150 + Math.sin(c.t * 0.8 + i * 2.4) * (10 + k * 26)} cy={-20 - k * 560} r={r} fill={i % 2 ? M.rubber : M.blackShade} opacity={0.9 - k * 0.6} />; })}</g>
  <Flame x={-16} y={0} s={0.7} t={c.t} /><Flame x={22} y={0} s={0.5} t={c.t} seed={3} />
</g>;
const fire = (c: MoverCtx) => <g>{shadow(120)}
  <Puffs x={0} y={-160} t={c.t} n={5} s={1.1} colour={M.rubber} />
  <ellipse cx={0} cy={-30} rx="170" ry="120" fill={M.amber} stroke="none" opacity=".16" />
  <Flame x={-70} y={0} s={1.1} t={c.t} seed={1} /><Flame x={64} y={0} s={1.3} t={c.t} seed={4} /><Flame x={0} y={0} s={1.9} t={c.t} /><Flame x={-30} y={4} s={0.9} t={c.t} seed={7} /><Flame x={34} y={4} s={0.8} t={c.t} seed={9} />
  <g stroke="none" fill={M.flame}>{row(7).map((i) => { const k = (c.t * 0.5 + i / 7) % 1; return <circle key={i} cx={(seeded(i, 5) - 0.5) * 200 + Math.sin(c.t * 3 + i) * 10} cy={-80 - k * 260} r={4 * (1 - k) + 1} opacity={1 - k} />; })}</g>
  <path d="M-110 4l90 -22M110 4l-100 -20" stroke={C.ink} strokeWidth="18" /><path d="M-110 4l90 -22M110 4l-100 -20" stroke={M.woodDark} strokeWidth="11" />
</g>;

const th = (draw: (c: MoverCtx) => React.ReactNode, w: number, h: number, sound: string[], mid = false): MoverDef => ({draw, w, h, kind: 'thing', sound, mid});
export const THINGS = {
  conveyor: th(conveyor, 540, 190, ['conveyor']),
  escalator: th(escalator, 520, 360, ['escalator']),
  elevator_doors: th(elevatorDoors, 360, 360, ['elevator_ding', 'doors']),
  revolving_door: th(revolvingDoor, 330, 350, ['door_swish']),
  curtain: th(curtain, 800, 500, ['curtain']),
  drawbridge: th(drawbridge, 640, 380, ['chain', 'wood_thud']),
  barrier_arm: th(barrierArm, 440, 400, ['barrier']),
  windmill: th(windmill, 540, 580, ['creak', 'wind']),
  crane: th(crane, 560, 630, ['crane_motor']),
  pumpjack: th(pumpjack, 400, 260, ['pump']),
  flag_pole: th(flagPole, 260, 450, ['flag_flap']),
  wall_clock: th(wallClock, 300, 300, ['tick']),
  ticker_tape: th(tickerTape, 560, 680, ['cheer'], true),
  falling_coins: th(fallingCoins, 560, 680, ['coins'], true),
  falling_bills: th(fallingBills, 560, 680, ['paper_flutter'], true),
  falling_paper: th(fallingPaper, 560, 680, ['paper_flutter'], true),
  smoke_column: th(smokeColumn, 420, 640, ['fire_low']),
  fire: th(fire, 360, 420, ['fire']),
} satisfies Record<string, MoverDef>;
