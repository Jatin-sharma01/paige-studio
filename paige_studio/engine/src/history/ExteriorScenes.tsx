import {C, EXTERIOR_PALETTE as P} from './theme';
import {Car, Fence, Ground, House, Lamp, Smoke, Tower, Tree, X, row, type Ctx} from './ExteriorKit';
import {COUNTRY} from './ExteriorCountry';
import {CIVIC} from './ExteriorCivic';

// Bespoke drawings for the exterior sets, one function per set key. Each paints its own ground from y 700 down
// and keeps y 850 to 1080 walkable under all five marks. Generic places, never a real building. No words on
// signs: sign text comes from the beat sheet. `front` is drawn over the actors.
export type SceneArt = {back: (c: Ctx) => React.ReactNode; front?: (c: Ctx) => React.ReactNode};
const G: React.FC<{children: React.ReactNode}> = ({children}) => <g stroke={C.ink} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">{children}</g>;

const street = (top: number, c: Ctx, o: {kerb?: number; lines?: boolean; cross?: number} = {}) => <g>
  <path d={`M0 ${top}H1920V1080H0Z`} fill={X.kerb} stroke="none" />
  <path d={`M0 ${top + (o.kerb ?? 70)}H1920V1080H0Z`} fill={c.snow ? X.snowShade : X.asphalt} />
  <path d={`M0 ${top + (o.kerb ?? 70)}H1920v20H0Z`} fill={C.ink} stroke="none" opacity=".14" />
  {row(13).map((i) => <path key={i} d={`M${i * 160} ${top}v${o.kerb ?? 70}`} stroke={X.concreteShade} strokeWidth="2.5" />)}
  {o.lines !== false && <path d="M0 1010H1920" stroke={X.line} strokeWidth="9" strokeDasharray="120 90" />}
  {o.cross !== undefined && row(9).map((i) => <path key={i} d={`M${o.cross! + i * 62} ${top + (o.kerb ?? 70) + 14}l-30 ${1080 - top - (o.kerb ?? 70)}h44l26 ${-(1080 - top - (o.kerb ?? 70))}Z`} fill={X.line} stroke="none" opacity=".85" />)}
</g>;

const financial: SceneArt = {
  back: (c) => <G>
    {/* far towers closing the street, pale with distance */}
    <g opacity=".6"><Tower x={640} w={150} top={250} fill={X.towerGrey} cols={5} rows={12} night={c.night} seed={1} cap="spire" /><Tower x={1130} w={170} top={200} fill={X.towerBlue} cols={6} rows={13} night={c.night} seed={2} cap="step" /></g>
    {/* the exchange: columns, pediment, steps */}
    <path d="M700 700V470H1220V700Z" fill={X.stoneWarm} /><path d="M676 470L960 380 1244 470Z" fill={X.stoneWarm} /><path d="M740 458L960 400 1180 458Z" fill={X.stoneShade} strokeWidth="3" />
    <path d="M690 470H1230v20H690Z" fill={X.paint} strokeWidth="3" />
    {row(7).map((i) => <g key={i}><path d={`M${722 + i * 76} 490h28v172h-28Z`} fill={X.paint} strokeWidth="3" /><path d={`M${742 + i * 76} 490v172`} stroke={X.stoneShade} strokeWidth="6" /></g>)}
    <path d="M700 520H1220V662H700Z" fill={C.ink} stroke="none" opacity=".1" />
    <path d="M920 662V560h80v102Z" fill={X.door} strokeWidth="3" />
    {row(3).map((i) => <path key={i} d={`M${686 - i * 14} ${662 + i * 14}H${1234 + i * 14}v14H${686 - i * 14}Z`} fill={i % 2 ? X.stoneShade : X.paint} strokeWidth="3" />)}
    <path d="M800 420h320v-34H800Z" fill={X.glassDark} strokeWidth="3" />
    {row(9).map((i) => <rect key={i} x={((i * 44 + c.t * 40) % 300) + 806} y={396} width={26} height={12} fill={i % 3 ? X.lit : X.red} stroke="none" />)}
    {/* near towers, cut by the top of the frame */}
    <Tower x={-40} w={300} top={-40} fill={X.towerDark} glass={X.glass} cols={7} rows={14} night={c.night} seed={3} band />
    <Tower x={270} w={250} top={90} fill={X.towerTan} cols={6} rows={11} night={c.night} seed={4} cap="tank" band />
    <Tower x={520} w={170} top={210} fill={X.brick} glass={X.glassDark} cols={4} rows={9} night={c.night} seed={5} />
    <Tower x={1250} w={190} top={170} fill={X.towerGrey} cols={5} rows={10} night={c.night} seed={6} cap="crown" />
    <Tower x={1440} w={240} top={60} fill={X.towerBlue} glass={X.glassDark} cols={6} rows={12} night={c.night} seed={7} band />
    <Tower x={1680} w={300} top={-40} fill={X.towerTan} cols={7} rows={14} night={c.night} seed={8} band />
    {[150, 560, 1340, 1760].map((x, i) => <g key={x}><path d={`M${x - 70} 640h140l14 28h-168Z`} fill={[X.red, X.teal, X.blue, X.plum][i]} strokeWidth="3" /><path d={`M${x - 60} 668V700M${x + 60} 668V700`} strokeWidth="3" /></g>)}
    {street(700, c)}
    <Smoke x={420} y={780} t={c.t} n={4} s={0.7} />
    <ellipse cx="420" cy="784" rx="34" ry="9" fill={X.asphaltDark} strokeWidth="3" />
    <Lamp x={250} y={770} night={c.night} /><Lamp x={1670} y={770} night={c.night} arm={-1} />
    <Car x={1560} y={850} s={1.5} colour={X.yellow} kind="taxi" flip /><Car x={330} y={846} s={1.45} colour={X.towerDark} />
    <path d="M300 770v-60h36v60Z" fill={X.red} strokeWidth="3" /><path d="M306 730h24" strokeWidth="3" />
  </G>,
};

const skyline = (forceNight: boolean): SceneArt => ({
  back: (c0) => { const c = {...c0, night: c0.night || forceNight}; const sh = [[150, 130, 430, X.towerGrey, 'flat'], [290, 120, 330, X.towerBlue, 'spire'], [420, 170, 390, X.towerTan, 'step'], [600, 110, 250, X.towerDark, 'crown'], [720, 190, 340, X.towerGrey, 'slant'], [920, 130, 180, X.towerBlue, 'spire'], [1060, 160, 300, X.brick, 'tank'], [1230, 140, 240, X.towerTan, 'step'], [1380, 200, 370, X.towerDark, 'flat'], [1590, 120, 300, X.towerGrey, 'crown'], [1720, 160, 420, X.towerBlue, 'flat']] as const; return <G>
    <g opacity=".45">{[80, 520, 860, 1320, 1560].map((x, i) => <path key={x} d={`M${x} 640V${400 + (i % 3) * 50}h${90 + i * 10}V640Z`} fill={X.towerGrey} stroke="none" />)}</g>
    {sh.map(([x, w, top, fill, cap], i) => <Tower key={x} x={x} w={w} top={top} base={640} fill={fill} cols={Math.round(w / 32)} rows={Math.round((640 - top) / 34)} night={c.night} seed={i + 11} cap={cap} glass={i % 2 ? X.glassDark : X.glass} />)}
    {c.night && [[350, 210], [665, 162], [985, 62]].map(([x, y], i) => <circle key={x} cx={x} cy={y} r="5" fill={X.red} stroke="none" opacity={0.5 + 0.5 * Math.sin(c.t * 3 + i)} />)}
    <path d="M0 640H1920v18H0Z" fill={X.concreteShade} strokeWidth="3" />{[40, 400, 820, 1500].map((x) => <Tree key={x} x={x} y={640} s={0.45} tone={1} />)}
    {/* river */}
    <path d="M0 658H1920V860H0Z" fill={c.night ? X.waterDark : X.water} stroke="none" />
    {sh.map(([x, w, top], i) => <path key={x} d={`M${x} 658h${w}v${(640 - top) * 0.34}h${-w}Z`} fill={c.night ? X.glassDark : X.waterDark} stroke="none" opacity=".35" />)}
    {row(16).map((i) => <path key={i} d={`M${((i * 173 + c.t * 16) % 2000) - 40} ${676 + (i % 6) * 28}h${40 + (i % 4) * 20}`} stroke={X.waterLight} strokeWidth="4" opacity=".55" />)}
    <g transform={`translate(${((c.t * 22) % 2300) - 200} 742)`}><path d="M-110 0h220l-24 30h-176Z" fill={X.paint} /><path d="M-70 0v-30h130v30M-40 -30v-22h60v22" fill={X.paint} strokeWidth="3" />{row(5).map((i) => <rect key={i} x={-60 + i * 24} y={-22} width="14" height="12" fill={c.night ? X.lit : X.glassDark} stroke="none" />)}<path d="M-110 12h220" stroke={X.red} strokeWidth="5" /></g>
    {/* promenade the actors stand on */}
    <path d="M0 850H1920V1080H0Z" fill={c.snow ? X.snow : X.concrete} /><path d="M0 850H1920v16H0Z" fill={C.ink} stroke="none" opacity=".14" />
    {row(11).map((i) => <path key={i} d={`M${960 + (i - 5) * 150} 866L${960 + (i - 5) * 330} 1080`} stroke={X.concreteShade} strokeWidth="3" />)}<path d="M0 940H1920M0 1030H1920" stroke={X.concreteShade} strokeWidth="3" />
    <Fence x0={-10} x1={1930} y={856} kind="barrier" h={70} />
    <Lamp x={330} y={856} h={260} night={c.night} /><Lamp x={1590} y={856} h={260} night={c.night} arm={-1} />
  </G>; },
  front: () => <G><path d="M-20 1080V960h260v-26h40v26h60v120Z" fill={X.trunk} /><path d="M-20 992h360M-20 1030h360" stroke={X.trunkDark} strokeWidth="5" /><path d="M0 934V820h30v114Z" fill={X.steelDark} strokeWidth="3" /></G>,
});

const suburb: SceneArt = {
  back: (c) => <G>
    {[120, 700, 1260, 1800].map((x, i) => <Tree key={x} x={x} y={690} s={0.9 + (i % 2) * 0.25} tone={i % 2} />)}
    <path d="M0 700H1920V790H0Z" fill={c.snow ? X.snow : X.green} stroke="none" />
    <House x={170} y={720} w={380} wall={X.cream} roof={X.roofGrey} night={c.night} seed={0} garage />
    <House x={780} y={716} w={340} wall={X.towerBlue} roof={X.roofBrown} night={c.night} seed={1} />
    <House x={1340} y={720} w={400} wall={X.paint} roof={X.roofRed} night={c.night} seed={2} garage />
    {[[430, 550], [1610, 1740]].map(([a, b]) => <path key={a} d={`M${a} 720H${b}L${b + 60} 800H${a - 30}Z`} fill={X.concrete} strokeWidth="3" />)}
    <Car x={500} y={784} s={1.25} colour={X.red} /><Car x={1680} y={786} s={1.25} colour={X.steel} kind="pickup" flip />
    <Fence x0={0} x1={160} y={770} /><Fence x0={600} x1={770} y={770} /><Fence x0={1130} x1={1320} y={770} />
    {[690, 1220].map((x) => <g key={x}><path d={`M${x} 790v-46`} strokeWidth="6" /><path d={`M${x - 20} 744h40v-22q-20 -14 -40 0Z`} fill={X.blue} strokeWidth="3" /><path d={`M${x + 20} 736h12v-12`} stroke={X.red} strokeWidth="4" fill="none" /></g>)}
    {/* sprinkler */}
    {row(7).map((i) => { const a = Math.sin(c.t * 1.6) * 0.5 - 1.57 + (i - 3) * 0.05; return <circle key={i} cx={960 + Math.cos(a) * (30 + i * 13)} cy={776 + Math.sin(a) * (30 + i * 13)} r="3.5" fill={C.white} stroke="none" opacity=".8" />; })}
    {street(790, c, {kerb: 60})}
    <path d="M0 790H1920" strokeWidth="4" />
    <Lamp x={930} y={850} night={c.night} />
    {[300, 1500].map((x) => <g key={x}><path d={`M${x - 26} 850l6 -62h40l6 62Z`} fill={X.greenDeep} strokeWidth="3" /><path d={`M${x - 24} 792h48`} strokeWidth="8" stroke={X.greenDark} /></g>)}
  </G>,
  front: () => <G><Tree x={1880} y={1100} s={2.3} /><path d="M-10 1080V900h70v180Z" fill={X.paint} /><path d="M-10 880l34 -40 36 40Z" fill={X.paint} /></G>,
};

const mainStreet: SceneArt = {
  back: (c) => { const shops = [[60, 250, 410, X.brick, X.red], [310, 210, 450, X.cream, X.teal], [520, 260, 390, X.towerTan, X.yellow], [1160, 240, 420, X.brickDark, X.blue], [1400, 220, 380, X.paint, X.plum], [1620, 260, 430, X.brick, X.greenDark]] as const; return <G>
    {/* water tower and town hall with a clock */}
    <path d="M1010 330l-26 150M1090 330l26 150M1050 330v150" strokeWidth="6" /><path d="M970 230h160v100Q1050 352 970 330Z" fill={X.steel} /><path d="M960 232Q1050 180 1140 232Z" fill={X.steelDark} /><path d="M1100 232h30v100q-14 6 -30 8Z" fill={C.ink} stroke="none" opacity=".15" />
    <path d="M800 700V420h330V700Z" fill={X.stoneWarm} /><path d="M1070 420h60V700h-60Z" fill={C.ink} stroke="none" opacity=".13" /><path d="M780 420L965 330 1150 420Z" fill={X.roofGrey} />
    <path d="M925 330V250h80v80" fill={X.stoneWarm} /><path d="M915 250L965 190 1015 250Z" fill={X.roofGrey} /><circle cx="965" cy="292" r="26" fill={X.paint} strokeWidth="3" /><path d={`M965 292L965 274M965 292l${14 * Math.cos(c.t * 0.2)} ${14 * Math.sin(c.t * 0.2)}`} strokeWidth="3" />
    {row(4).map((i) => <g key={i}><path d={`M${836 + i * 74} 560V470q20 -26 40 0v90Z`} fill={c.night && i % 2 ? X.lit : X.glassDark} strokeWidth="3" /></g>)}
    <path d="M930 700V600q35 -40 70 0v100Z" fill={X.door} strokeWidth="3" /><path d="M900 700h130v-10H900Z" fill={X.paint} strokeWidth="2.5" />
    {shops.map(([x, w, top, wall, awn], i) => <g key={x}>
      <path d={`M${x} 700V${top}h${w}V700Z`} fill={wall} /><path d={`M${x + w - 34} ${top}h34V700h-34Z`} fill={C.ink} stroke="none" opacity=".14" />
      <path d={`M${x - 8} ${top}h${w + 16}v-18h${-w - 16}Z`} fill={X.paint} strokeWidth="3" />{i % 2 === 0 && <path d={`M${x + w * 0.3} ${top - 18}v-26h${w * 0.4}v26`} fill={wall} strokeWidth="3" />}
      {row(3).map((j) => <g key={j}><rect x={x + 24 + j * (w - 48) / 3 + 8} y={top + 34} width={(w - 48) / 3 - 16} height={62} fill={c.night && (i + j) % 2 ? X.lit : X.glassDark} strokeWidth="3" /><path d={`M${x + 24 + j * (w - 48) / 3 + 2} ${top + 96}h${(w - 48) / 3 - 4}`} stroke={X.paint} strokeWidth="6" /></g>)}
      <path d={`M${x + 16} 570h${w - 32}v-44h${-w + 32}Z`} fill={X.paint} strokeWidth="3" /><path d={`M${x + 40} 548h${w - 80}`} stroke={X.concreteShade} strokeWidth="6" />
      <path d={`M${x + 18} 690V596h${w * 0.56}v94Z`} fill={c.night ? X.lit : X.glass} strokeWidth="3" /><path d={`M${x + 18} 640h${w * 0.56}`} strokeWidth="2.5" opacity=".5" />
      <path d={`M${x + w * 0.68} 700V600h${w * 0.2}v100Z`} fill={X.door} strokeWidth="3" />
      <path d={`M${x + 6} 578h${w - 12}l22 44H${x - 16}Z`} fill={awn} />{row(Math.round(w / 44)).map((j) => <path key={j} d={`M${x + 6 + (j + 0.5) * (w - 12) / Math.round(w / 44)} 578l${(j - w / 88) * 4} 44`} stroke={X.paint} strokeWidth="7" opacity=".7" />)}
    </g>)}
    {street(700, c, {kerb: 80})}
    {row(8).map((i) => <path key={i} d={`M${130 + i * 230} 800l-60 110`} stroke={X.line} strokeWidth="7" />)}
    <Lamp x={560} y={780} night={c.night} /><Lamp x={1380} y={780} night={c.night} arm={-1} />
    {[560, 1380].map((x, i) => <path key={x} d={`M${x + (i ? -6 : 6)} 600h${i ? -44 : 44}v80l${i ? 22 : -22} -14l${i ? 22 : -22} 14Z`} fill={i ? X.blue : X.red} strokeWidth="3" />)}
    <Car x={250} y={862} s={1.5} colour={X.barn} kind="pickup" /><Car x={1660} y={862} s={1.5} colour={X.cream} flip />
    <path d="M700 780v-40h60v40ZM1180 780v-40h60v40Z" fill={X.trunk} strokeWidth="3" />{[730, 1210].map((x) => <path key={x} d={`M${x - 34} 742q34 -50 68 0Z`} fill={X.red} strokeWidth="3" />)}
  </G>; },
};

const factory: SceneArt = {
  back: (c) => { const open = c.state !== 'closed'; const brick = open ? X.brick : X.brickDark; return <G>
    {[[1240, 150], [1370, 210]].map(([x, top], i) => <g key={x}><path d={`M${x} 520L${x + 12} ${top}h46L${x + 70} 520Z`} fill={brick} /><path d={`M${x + 46} ${top}h12L${x + 70} 520H${x + 52}Z`} fill={C.ink} stroke="none" opacity=".18" /><path d={`M${x + 8} ${top + 26}h54M${x + 6} ${top + 60}h58`} stroke={X.paint} strokeWidth="6" opacity={open ? 1 : 0.5} />{open && <Smoke x={x + 35} y={top - 10} t={c.t + i} n={6} s={1.3} colour={i ? P.weather.cloud : X.concreteShade} />}</g>)}
    <path d="M180 700V470l150 -90v90l150 -90v90l150 -90v90l150 -90v90H1500V700Z" fill={brick} />
    {row(4).map((i) => <path key={i} d={`M${180 + i * 150} 470l150 -90v90Z`} fill={open ? X.glass : X.glassDark} strokeWidth="3" />)}
    <path d="M1380 470h120V700h-120Z" fill={C.ink} stroke="none" opacity=".15" />
    <path d="M170 470H1510v16H170Z" fill={X.concreteShade} strokeWidth="3" />
    {row(9).map((i) => { const broken = !open && i % 3 === 1; return <g key={i}><rect x={220 + i * 132} y={520} width={84} height={74} fill={open && (c.night || i % 2) ? X.lit : X.glassDark} strokeWidth="3" /><path d={`M${262 + i * 132} 520v74M${220 + i * 132} 557h84`} stroke={brick} strokeWidth="4" />{broken && <path d={`M${236 + i * 132} 594l14 -38 16 14 10 -30 18 54Z`} fill={C.ink} stroke="none" opacity=".7" />}</g>; })}
    <path d="M800 700V610h240v90Z" fill={open ? X.steelDark : X.rustDark} /><path d="M800 632h240M800 654h240M800 676h240" strokeWidth="2.5" opacity=".5" />
    {!open && <><path d="M830 560h180v-40H830Z" fill={X.paint} strokeWidth="3" transform="rotate(-5 920 540)" /><path d="M850 532l140 16M850 548l140 -16" stroke={X.red} strokeWidth="5" transform="rotate(-5 920 540)" /></>}
    <path d="M1540 700V540h130V700Z" fill={X.steel} /><path d="M1530 540Q1605 500 1680 540Z" fill={X.steelDark} /><path d="M1560 700V560M1650 700V560" strokeWidth="3" opacity=".5" /><path d="M1540 600h130" stroke={open ? X.steelDark : X.rust} strokeWidth="8" />
    <Ground fill={c.snow ? X.snow : X.asphalt} edge={X.asphaltDark} />
    <path d="M700 1080L860 716H980L1140 1080Z" fill={X.asphaltDark} stroke="none" opacity=".5" />
    <Fence x0={-10} x1={760} y={790} kind="chain" h={100} /><Fence x0={1080} x1={1930} y={790} kind="chain" h={100} />
    <path d="M150 1080L330 810M1770 1080L1590 810" stroke={X.line} strokeWidth="6" strokeDasharray="60 40" opacity=".7" />
    {row(5).map((i) => <path key={i} d={`M${200 + i * 96} 810l-36 70`} stroke={X.line} strokeWidth="5" opacity=".7" />)}
    <g transform="translate(1500 830)"><path d="M-70 0h140v-12h-140ZM-60 -12v-10h120v10" fill={X.trunk} strokeWidth="3" />{open && <><rect x={-56} y={-72} width={52} height={50} fill={X.canvas} strokeWidth="3" /><rect x={4} y={-62} width={52} height={40} fill={X.canvasShade} strokeWidth="3" /><rect x={-30} y={-112} width={56} height={40} fill={X.canvas} strokeWidth="3" /></>}</g>
    <path d="M1180 790v-70h60l-6 70Z" fill={open ? X.blue : X.rustDark} strokeWidth="3" /><path d="M1176 720h68" strokeWidth="6" />
    {open ? <><Car x={1280} y={880} s={1.5} colour={X.blue} kind="truck" /><Car x={330} y={852} s={1.3} colour={X.red} /><Car x={520} y={852} s={1.3} colour={X.cream} kind="pickup" /></> : <>
      <Fence x0={760} x1={1080} y={790} kind="chain" h={100} /><path d="M900 730q20 -22 40 0v24h-40Z" fill={X.yellow} strokeWidth="3" /><path d="M880 742h80" stroke={X.steelDark} strokeWidth="6" strokeDasharray="9 5" />
      {[240, 620, 1300, 1700].map((x) => <path key={x} d={`M${x} 800l8 -34 8 24 10 -40 8 36 10 -22 -2 36Z`} fill={X.greenDark} strokeWidth="2.5" />)}
      <path d="M1400 830l60 -10 50 14 -30 16 -70 -4Z" fill={X.rust} strokeWidth="3" />
    </>}
  </G>; },
  front: (c) => <G><path d="M1700 1080V820h14v260Z" fill={X.steelDark} /><path d="M1620 820h180v130h-180Z" fill={c.state === 'closed' ? X.rust : X.yellow} /><path d="M1640 850h140M1640 880h140M1640 910h90" stroke={C.ink} strokeWidth="6" opacity=".35" /></G>,
};

const protest: SceneArt = {
  back: (c) => <G>
    <g opacity=".7"><Tower x={40} w={300} top={300} fill={X.towerTan} cols={7} rows={9} night={c.night} seed={21} band /><Tower x={1580} w={320} top={270} fill={X.towerGrey} cols={8} rows={10} night={c.night} seed={22} band /></g>
    {/* ministry: long colonnade */}
    <path d="M360 700V430H1560V700Z" fill={X.stoneWarm} /><path d="M1470 430h90V700h-90Z" fill={C.ink} stroke="none" opacity=".13" />
    <path d="M340 430H1580v-30H340Z" fill={X.paint} /><path d="M700 400L960 320 1220 400Z" fill={X.stoneWarm} /><circle cx="960" cy="372" r="16" fill={X.stoneShade} strokeWidth="3" />
    <path d="M400 470H1520V660H400Z" fill={C.ink} stroke="none" opacity=".12" />
    {row(15).map((i) => <g key={i}><path d={`M${412 + i * 78} 440h26v220h-26Z`} fill={X.paint} strokeWidth="3" /><path d={`M${430 + i * 78} 440v220`} stroke={X.stoneShade} strokeWidth="6" /></g>)}
    {row(14).map((i) => <rect key={i} x={452 + i * 78} y={500} width={34} height={90} fill={c.night && i % 3 ? X.lit : X.glassDark} strokeWidth="3" />)}
    <path d="M340 660H1580v40H340Z" fill={X.stoneShade} strokeWidth="3" />
    {/* paved square with a monument */}
    <Ground fill={c.snow ? X.snow : X.concrete} edge={X.concreteShade} />
    {row(13).map((i) => <path key={i} d={`M${960 + (i - 6) * 90} 726L${960 + (i - 6) * 330} 1080`} stroke={X.concreteShade} strokeWidth="3" />)}{[770, 840, 940, 1040].map((y) => <path key={y} d={`M0 ${y}H1920`} stroke={X.concreteShade} strokeWidth="3" />)}
    <ellipse cx="960" cy="800" rx="230" ry="40" fill={X.kerb} /><path d="M860 800V760h200v40M900 760V720h120v40" fill={X.stoneWarm} /><path d="M930 720L946 420h28L990 720Z" fill={X.paint} /><path d="M964 420h10L990 720H972Z" fill={C.ink} stroke="none" opacity=".15" /><path d="M938 420h44l-22 -44Z" fill={X.yellow} strokeWidth="3" />
    <path d="M900 780h120" stroke={X.stoneShade} strokeWidth="8" />
    <Fence x0={60} x1={660} y={840} kind="barrier" h={66} /><Fence x0={1260} x1={1860} y={840} kind="barrier" h={66} />
    <Lamp x={300} y={770} night={c.night} h={250} /><Lamp x={1620} y={770} night={c.night} h={250} arm={-1} />
    {[520, 1400].map((x) => <Tree key={x} x={x} y={736} s={0.7} />)}
  </G>,
  front: () => <G><path d="M-20 1080l30 -110h300l30 110Z" fill={X.steel} /><path d="M40 1080V880h250v90" fill="none" stroke={X.steelDark} strokeWidth="12" /><path d="M90 884v90M140 884v90M190 884v90M240 884v90" stroke={X.steelDark} strokeWidth="7" /></G>,
};

const motorcade: SceneArt = {
  back: (c) => { const x = ((c.t * 30) % 300); return <G>
    <Tower x={-20} w={330} top={300} fill={X.towerTan} cols={8} rows={9} night={c.night} seed={31} band /><Tower x={310} w={260} top={360} fill={X.brick} glass={X.glassDark} cols={6} rows={7} night={c.night} seed={32} cap="tank" />
    <Tower x={570} w={360} top={250} fill={X.stoneWarm} glass={X.glassDark} cols={9} rows={10} night={c.night} seed={33} cap="step" band /><Tower x={930} w={280} top={340} fill={X.towerGrey} cols={7} rows={8} night={c.night} seed={34} />
    <Tower x={1210} w={330} top={280} fill={X.towerBlue} glass={X.glassDark} cols={8} rows={9} night={c.night} seed={35} band /><Tower x={1540} w={400} top={330} fill={X.cream} cols={9} rows={8} night={c.night} seed={36} cap="crown" />
    {[200, 760, 1340, 1800].map((x0) => <Tree key={x0} x={x0} y={706} s={0.8} tone={1} />)}
    {street(700, c, {kerb: 40})}
    {/* bunting across the avenue */}
    <path d="M0 470Q960 600 1920 470" fill="none" strokeWidth="3" />{row(24).map((i) => { const u = (i + 0.5) / 24, bx = u * 1920, by = 470 + 130 * 4 * u * (1 - u) * 0.5; return <path key={i} d={`M${bx - 16} ${by}h32l-16 ${34 + Math.sin(c.t * 3 + i) * 4}Z`} fill={[X.red, X.paint, X.blue, X.yellow][i % 4]} strokeWidth="2.5" />; })}
    {/* the motorcade rolling past behind the barriers */}
    <g transform={`translate(${x - 150} 0)`}>
      <Car x={420} y={836} s={1.3} colour="#2c2d33" kind="jeep" /><Car x={860} y={838} s={1.3} colour="#23242a" kind="limo" /><Car x={1320} y={838} s={1.3} colour="#23242a" kind="limo" /><Car x={1760} y={836} s={1.3} colour="#2c2d33" kind="jeep" />
      {[1030, 1490].map((fx) => <g key={fx}><path d={`M${fx} 776v-40`} strokeWidth="3" /><path d={`M${fx} 736h26v16h-26Z`} fill={X.paint} strokeWidth="2.5" /></g>)}
      <g transform="translate(120 838) scale(1.3)"><circle cx="-34" cy="-16" r="17" fill={X.tyre} strokeWidth="3" /><circle cx="36" cy="-16" r="17" fill={X.tyre} strokeWidth="3" /><path d="M-34 -16L-10 -50h30l16 34M-14 -50l-6 -22h20" fill="none" strokeWidth="7" /><path d="M-20 -52h40v14h-40Z" fill={X.paint} strokeWidth="3" /><circle cx="26" cy="-74" r="7" fill={Math.sin(c.t * 9) > 0 ? X.blue : X.red} strokeWidth="2.5" /></g>
    </g>
    <Fence x0={-10} x1={1930} y={880} kind="barrier" h={62} />
    <Lamp x={420} y={742} night={c.night} h={250} /><Lamp x={1500} y={742} night={c.night} h={250} arm={-1} />
  </G>; },
};

const embassy: SceneArt = {
  back: (c) => <G>
    {[90, 330, 1560, 1830].map((x, i) => <Tree key={x} x={x} y={640} s={1.2 + (i % 2) * 0.3} tone={i % 2} />)}
    {/* the chancery behind the wall */}
    <path d="M520 700V330H1400V700Z" fill={X.paint} /><path d="M1320 330h80V700h-80Z" fill={C.ink} stroke="none" opacity=".12" /><path d="M500 330H1420v-24H500Z" fill={X.stoneShade} />
    <path d="M840 306V250h240v56" fill={X.paint} /><path d="M826 250h268v-16H826Z" fill={X.stoneShade} strokeWidth="3" />
    {row(8).map((i) => row(2).map((j) => <g key={`${i}${j}`}><rect x={560 + i * 104} y={370 + j * 120} width={54} height={84} fill={c.night && (i + j) % 3 ? X.lit : X.glassDark} strokeWidth="3" /><path d={`M${552 + i * 104} ${454 + j * 120}h70`} stroke={X.stoneShade} strokeWidth="6" /></g>))}
    <path d="M900 700V600h120v100Z" fill={X.door} strokeWidth="3" /><path d="M880 600h160l-20 -30H900Z" fill={X.stoneShade} strokeWidth="3" /><circle cx="960" cy="530" r="30" fill={X.yellow} strokeWidth="3" /><circle cx="960" cy="530" r="18" fill="none" strokeWidth="2.5" opacity=".5" />
    {[1060, 1200].map((x) => <g key={x}><path d={`M${x} 250v-40`} strokeWidth="4" /><path d={`M${x - 30} 210q30 -22 60 0Z`} fill={X.steel} strokeWidth="3" /></g>)}
    {/* perimeter wall with spiked railings, guard house, sliding gate */}
    <Ground fill={c.snow ? X.snow : X.kerb} />
    <path d="M0 800V640H760V800ZM1160 800V640H1920V800Z" fill={X.stoneWarm} /><path d="M0 640H760v-18H0ZM1160 640H1920v-18H1160Z" fill={X.paint} strokeWidth="3" />
    {row(26).map((i) => { const x = i < 13 ? 24 + i * 58 : 1184 + (i - 13) * 58; return <g key={i}><path d={`M${x} 622v-66`} stroke={X.tyre} strokeWidth="6" /><path d={`M${x - 7} 560l7 -18 7 18Z`} fill={X.tyre} stroke="none" /></g>; })}
    <path d="M0 580H760M1160 580H1920" stroke={X.tyre} strokeWidth="5" />
    {row(6).map((i) => <path key={i} d={`M${120 + i * 130} 700h70M${1280 + i * 120} 740h60`} stroke={X.stoneShade} strokeWidth="3" />)}
    {[760, 1160].map((x, i) => <g key={x}><path d={`M${x - (i ? 0 : 46)} 800V590h46V800Z`} fill={X.paint} /><path d={`M${x - (i ? 8 : 54)} 590h62v-20h-62Z`} fill={X.stoneShade} strokeWidth="3" /><circle cx={x + (i ? 23 : -23)} cy={552} r="16" fill={c.night ? X.lit : X.paint} strokeWidth="3" /></g>)}
    <path d="M760 800V650H1160V800Z" fill="none" stroke={X.tyre} strokeWidth="8" />{row(15).map((i) => <path key={i} d={`M${786 + i * 26} 650v150`} stroke={X.tyre} strokeWidth="5" />)}<path d="M760 720H1160" stroke={X.tyre} strokeWidth="6" /><rect x={920} y={690} width={80} height={60} fill={X.yellow} strokeWidth="3" />
    <path d="M520 800V660h150v140Z" fill={X.concrete} /><path d="M506 660h178l-12 -26H518Z" fill={X.roofGrey} /><rect x={544} y={690} width={64} height={56} fill={c.night ? X.lit : X.glass} strokeWidth="3" /><path d="M624 800V700h34v100Z" fill={X.door} strokeWidth="3" />
    <path d="M1250 640v-70h30" fill="none" strokeWidth="6" /><path d="M1276 558h40v24h-40Z" fill={X.steelDark} strokeWidth="3" /><circle cx="1316" cy="570" r="5" fill={Math.sin(c.t * 4) > 0 ? X.red : X.tyre} stroke="none" />
    {street(800, c, {kerb: 50, lines: false})}
    {row(9).map((i) => <g key={i}><path d={`M${330 + i * 158} 850v-44q14 -12 28 0v44Z`} fill={X.steelDark} strokeWidth="3" /><path d={`M${330 + i * 158} 822h28`} stroke={X.yellow} strokeWidth="6" /></g>)}
  </G>,
};

// A generic gothic-revival legislature on a paved square: long front broken by turrets, a square centre tower,
// a tall clock tower at one end. Not a portrait of a real parliament.
const parliament: SceneArt = {
  back: (c) => { const pointed = (x: number, y: number, w: number, h: number, lit: boolean) => <g key={`${x}${y}`}><path d={`M${x} ${y + h}V${y + w * 0.7}Q${x} ${y + w * 0.1} ${x + w / 2} ${y}Q${x + w} ${y + w * 0.1} ${x + w} ${y + w * 0.7}V${y + h}Z`} fill={lit ? X.lit : X.glassDark} strokeWidth="3" /><path d={`M${x + w / 2} ${y + 6}V${y + h}M${x} ${y + h * 0.55}h${w}`} stroke={X.paint} strokeWidth="3" /></g>; return <G>
    {[60, 1820].map((x, i) => <Tree key={x} x={x} y={720} s={1.5} tone={i} />)}
    {/* long front */}
    <path d="M150 720V440H1520V720Z" fill={X.stoneWarm} /><path d="M130 444L170 372H1500L1540 444Z" fill={X.roofGrey} /><path d="M170 372H1500" stroke={X.yellow} strokeWidth="5" />
    {row(11).map((i) => <path key={i} d={`M${230 + i * 120} 372l-20 72`} stroke={C.ink} strokeWidth="2.5" opacity=".35" />)}
    <path d="M150 440H1520v18H150ZM150 600H1520v12H150Z" fill={X.paint} strokeWidth="3" /><path d="M150 680H1520v40H150Z" fill={X.stoneShade} strokeWidth="3" />
    {row(6).map((b) => row(2).map((k) => <g key={`${b}${k}`}>{pointed(196 + b * 226 + k * 84, 478, 56, 110, c.night && (b + k) % 2 === 0)}{pointed(204 + b * 226 + k * 84, 626, 40, 50, false)}</g>))}
    {row(7).map((i) => { const x = 140 + i * 226; return <g key={i}><path d={`M${x} 720V380h44V720Z`} fill={X.paint} /><path d={`M${x + 30} 380h14V720h-14Z`} fill={C.ink} stroke="none" opacity=".14" /><path d={`M${x - 6} 380h56l-28 -70Z`} fill={X.roofGrey} /><path d={`M${x + 22} 310v-22`} strokeWidth="4" /><circle cx={x + 22} cy={284} r="5" fill={X.yellow} strokeWidth="2" /><path d={`M${x + 12} 430h20v60h-20Z`} fill={X.glassDark} strokeWidth="2.5" /><path d={`M${x} 520h44M${x} 610h44`} strokeWidth="3" opacity=".4" /></g>; })}
    {/* centre tower */}
    <path d="M720 440V230H920V440Z" fill={X.stoneWarm} /><path d="M870 230h50V440h-50Z" fill={C.ink} stroke="none" opacity=".14" /><path d="M700 232L820 120 940 232Z" fill={X.roofGrey} /><path d="M820 120L940 232H880Z" fill={C.ink} stroke="none" opacity=".18" /><path d="M820 120V60" strokeWidth="5" />
    {pointed(760, 270, 50, 130, c.night)}{pointed(830, 270, 50, 130, false)}
    {[716, 904].map((x) => <path key={x} d={`M${x} 232v-50l10 -24 10 24v50Z`} fill={X.paint} strokeWidth="3" />)}
    <path d="M760 720V620q60 -70 120 0v100Z" fill={X.door} /><path d="M820 580V720" strokeWidth="4" /><path d="M760 620q60 -70 120 0" fill="none" stroke={X.paint} strokeWidth="10" />
    {/* clock tower */}
    <path d="M1560 720V150H1700V720Z" fill={X.stoneWarm} /><path d="M1664 150h36V720h-36Z" fill={C.ink} stroke="none" opacity=".15" />
    {[1590, 1630, 1670].map((x) => <path key={x} d={`M${x} 330V700`} strokeWidth="3" opacity=".4" />)}{row(4).map((j) => pointed(1606, 350 + j * 90, 46, 64, c.night && j === 1))}
    <path d="M1546 330H1714v-22H1546ZM1546 190H1714v-22H1546Z" fill={X.paint} strokeWidth="3" /><circle cx="1630" cy="250" r="50" fill={X.paint} /><circle cx="1630" cy="250" r="40" fill={c.night ? X.lit : X.paint} strokeWidth="3" />{row(12).map((i) => <path key={i} d="M1630 216v8" strokeWidth="3" transform={`rotate(${i * 30} 1630 250)`} />)}<path d={`M1630 250l${22 * Math.cos(c.t * 0.1 - 1)} ${22 * Math.sin(c.t * 0.1 - 1)}M1630 250V220`} strokeWidth="4.5" />
    <path d="M1546 170L1580 90H1680L1714 170Z" fill={X.roofGrey} /><path d="M1580 90L1630 -30 1680 90Z" fill={X.roofGrey} /><path d="M1630 -30L1680 90H1650Z" fill={C.ink} stroke="none" opacity=".18" /><path d="M1596 130h20v30h-20ZM1644 130h20v30h-20Z" fill={X.yellow} strokeWidth="2.5" />
    {[1550, 1710].map((x) => <path key={x} d={`M${x - 8} 170v-40l8 -22 8 22v40Z`} fill={X.paint} strokeWidth="3" />)}
    {/* the square */}
    <Ground top={720} fill={c.snow ? X.snow : X.concrete} edge={X.concreteShade} />
    {row(13).map((i) => <path key={i} d={`M${960 + (i - 6) * 100} 740L${960 + (i - 6) * 330} 1080`} stroke={X.concreteShade} strokeWidth="3" />)}{[790, 860, 950, 1040].map((y) => <path key={y} d={`M0 ${y}H1920`} stroke={X.concreteShade} strokeWidth="3" />)}
    {row(40).map((i) => <g key={i}><path d={`M${20 + i * 48} 760v-62`} stroke={X.tyre} strokeWidth="5" /><path d={`M${14 + i * 48} 700l6 -16 6 16Z`} fill={X.yellow} stroke="none" /></g>)}<path d="M0 716H1920M0 752H1920" stroke={X.tyre} strokeWidth="5" />
    <g transform="translate(1180 850)"><ellipse cx="6" cy="6" rx="130" ry="16" fill={C.ink} stroke="none" opacity=".15" /><path d="M-100 0h200v-30h-200ZM-70 -30h140v-90h-140Z" fill={X.stoneShade} /><path d="M30 -120h40v90h-40Z" fill={C.ink} stroke="none" opacity=".15" /><path d="M-84 -120h168v-16h-168Z" fill={X.paint} strokeWidth="3" /><path d="M-30 -136v-70q0 -24 30 -24q30 0 30 24v70Z" fill={X.steelDark} /><circle cx="0" cy="-248" r="20" fill={X.steelDark} /><path d="M30 -190l36 -30" strokeWidth="9" stroke={X.steelDark} /><path d="M-40 -70h80" strokeWidth="6" stroke={X.paint} /></g>
    <Lamp x={380} y={800} h={250} night={c.night} /><Lamp x={1500} y={800} h={250} night={c.night} arm={-1} />
  </G>; },
};

export const SCENES: Record<string, SceneArt> = {
  financial_district: financial, skyline_day: skyline(false), skyline_night: skyline(true), suburb_street: suburb,
  main_street_small_town: mainStreet, rust_belt_factory: factory, protest_square: protest, motorcade_road: motorcade, embassy_gate: embassy, parliament_square: parliament,
  ...COUNTRY, ...CIVIC,
};
