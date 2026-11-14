import {C, EXTERIOR_PALETTE as P} from './theme';

// Two residences that must read apart at a glance.
// palace: a maintained baroque palace of about 1700 (generic French manner, not a real building): symmetrical
//   front, slate mansard roofs, a domed centre pavilion, horseshoe stair, clipped parterre and a fountain.
// palace_old: a worn town residence of about 1500 (generic central European late Gothic, not a real building):
//   stepped-gable hall, arcaded loggia with a timber gallery, round stair tower, patched plaster, cobbled yard, a well.
// Light from the upper left in both. The gravel court and the cobbled yard are solid ground under all five marks.

const K = P.palace;
const row = (n: number) => Array.from({length: n}, (_, i) => i);

// A tall window: glass, a light frame, a shaded reveal on the left where the wall is thick.
const Win: React.FC<{x: number; y: number; w?: number; h?: number; arch?: boolean; frame?: string; lit?: boolean}> = ({x, y, w = 34, h = 74, arch, frame = K.stoneLight, lit}) => (
  <g>
    <path d={arch ? `M${x} ${y + h}V${y + w / 2}Q${x} ${y} ${x + w / 2} ${y}Q${x + w} ${y} ${x + w} ${y + w / 2}V${y + h}Z` : `M${x} ${y}h${w}v${h}h${-w}Z`} fill={lit ? K.lamp : K.glass} strokeWidth="3" />
    <path d={`M${x} ${y + (arch ? w / 2 : 0)}h7V${y + h}h-7Z`} fill={C.ink} stroke="none" opacity=".22" />
    <path d={`M${x + w / 2} ${y + 4}V${y + h}M${x} ${y + h * 0.45}h${w}`} stroke={frame} strokeWidth="3" />
    <path d={`M${x - 6} ${y + h}h${w + 12}v7h${-w - 12}Z`} fill={frame} strokeWidth="2.5" />
  </g>
);

export function PalaceArchitecture({t, night = false, snow = false}: {t: number; night?: boolean; snow?: boolean}) {
  const jet = (k: number) => 6 * Math.sin(t * 5 + k);
  const block = (x0: number, x1: number, top: number, fill = K.stone) => <path d={`M${x0} ${top}H${x1}V700H${x0}Z`} fill={fill} />;
  const mansard = (x0: number, x1: number, eave: number, h: number) => <>
    <path d={`M${x0 - 10} ${eave}L${x0 + 24} ${eave - h}H${x1 - 24}L${x1 + 10} ${eave}Z`} fill={K.roof} />
    <path d={`M${x1 - 70} ${eave - h}H${x1 - 24}L${x1 + 10} ${eave}H${x1 - 50}Z`} fill={K.roofDark} stroke="none" />
    <path d={`M${x0 + 24} ${eave - h}H${x1 - 24}`} stroke={K.gold} strokeWidth="5" />
  </>;
  const dormer = (x: number, y: number) => <g key={x}><path d={`M${x - 20} ${y}V${y - 34}Q${x} ${y - 56} ${x + 20} ${y - 34}V${y}Z`} fill={K.stoneLight} strokeWidth="3" /><ellipse cx={x} cy={y - 26} rx="10" ry="13" fill={K.glass} strokeWidth="2.5" /></g>;
  return <g stroke={C.ink} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
    {/* park behind: clipped trees in two soft rows */}
    <path d="M0 690Q480 640 960 664Q1440 640 1920 690V800H0Z" fill={snow ? P.town.snow : P.land.lawn[0]} stroke="none" />
    {row(15).map((i) => <g key={i} stroke="none" opacity=".8"><rect x={30 + i * 130} y={620} width="8" height="60" fill={K.hedgeDark} /><ellipse cx={34 + i * 130} cy={600} rx="44" ry="52" fill={i % 2 ? K.hedge : K.hedgeDark} /></g>)}

    {/* wings */}
    {block(250, 1670, 436)}
    {mansard(250, 1670, 436, 74)}
    {[330, 430, 530, 1390, 1490, 1590].map((x) => dormer(x, 420))}
    <path d="M250 436H1670v18H250ZM250 566H1670v12H250Z" fill={K.stoneLight} strokeWidth="3" />
    <path d="M250 640H1670v60H250Z" fill={K.stoneShade} strokeWidth="3" />
    {row(11).map((i) => <path key={i} d={`M${270 + i * 130} 640v60M${335 + i * 130} 670h65`} stroke={K.stoneDeep} strokeWidth="2.5" opacity=".5" />)}
    {[330, 410, 490, 570, 1316, 1396, 1476, 1556].map((x) => <g key={x}><Win x={x} y={472} lit={night && x % 3 === 0} /><Win x={x} y={590} h={46} arch /></g>)}
    {/* end pavilions, a little taller, with their own roofs */}
    {[[150, 300], [1620, 1770]].map(([x0, x1], i) => <g key={i}>
      {block(x0, x1, 400)}
      <path d={`M${x1 - 26} 400H${x1}V700H${x1 - 26}Z`} fill={K.stoneShade} stroke="none" />
      <path d={`M${x0 - 10} 400L${x0 + 40} 290H${x1 - 40}L${x1 + 10} 400Z`} fill={K.roof} /><path d={`M${x1 - 78} 290H${x1 - 40}L${x1 + 10} 400H${x1 - 44}Z`} fill={K.roofDark} stroke="none" />
      <path d={`M${x0 + 40} 290H${x1 - 40}`} stroke={K.gold} strokeWidth="5" />{dormer((x0 + x1) / 2, 384)}
      <path d={`M${x0} 400H${x1}v18H${x0}ZM${x0} 640H${x1}v60H${x0}Z`} fill={K.stoneLight} strokeWidth="3" />
      <Win x={x0 + 26} y={452} w={36} h={96} /><Win x={x1 - 62} y={452} w={36} h={96} /><Win x={(x0 + x1) / 2 - 22} y={572} w={44} h={60} arch />
      <path d={`M${x0 + 12} 420V640M${x1 - 12} 420V640`} stroke={K.stoneShade} strokeWidth="8" />
    </g>)}

    {/* centre pavilion: pilasters, pediment, square dome with a lantern and flag */}
    {block(780, 1140, 370)}
    <path d="M1108 370H1140V700H1108Z" fill={K.stoneShade} stroke="none" />
    <path d="M800 372Q800 190 960 176Q1120 190 1120 372Z" fill={K.roof} /><path d="M1010 180Q1120 200 1120 372H1050Q1056 240 1010 180Z" fill={K.roofDark} stroke="none" />
    <path d="M860 372Q864 240 930 180M960 372V176M1060 372Q1056 240 990 180" fill="none" stroke={K.gold} strokeWidth="4" />
    <ellipse cx="960" cy="300" rx="26" ry="32" fill={K.glass} strokeWidth="3" /><path d="M934 300h52M960 268v64" stroke={K.stoneLight} strokeWidth="3" />
    <path d="M930 178V136h60v42Z" fill={K.stoneLight} /><path d="M924 136Q960 96 996 136Z" fill={K.gold} /><path d="M960 104V40" stroke={K.iron} strokeWidth="5" />
    <path d={`M960 42Q${990 + jet(0)} ${34 + jet(1) * 0.4} ${1024 + jet(1)} ${46 + jet(2) * 0.4}L${1024 + jet(1)} ${76 + jet(2) * 0.4}Q${990 + jet(0)} ${64 + jet(1) * 0.4} 960 74Z`} fill={K.flag} strokeWidth="3" />
    <path d="M762 372H1158v22H762Z" fill={K.stoneLight} />
    <path d="M790 372L960 318 1130 372Z" fill={K.stone} /><circle cx="960" cy="352" r="13" fill={K.gold} strokeWidth="3" />
    {[800, 868, 1036, 1104].map((x) => <g key={x}><path d={`M${x} 396h20v244h-20Z`} fill={K.stoneLight} strokeWidth="3" /><path d={`M${x - 5} 396h30v12h-30ZM${x - 5} 628h30v12h-30Z`} fill={K.stoneLight} strokeWidth="2.5" /></g>)}
    <Win x={826} y={430} w={36} h={110} lit={night} /><Win x={1058} y={430} w={36} h={110} lit={night} />
    <Win x={920} y={420} w={80} h={130} arch lit={night} />
    <path d="M896 552H1024v14H896Z" fill={K.stoneLight} />{row(9).map((i) => <path key={i} d={`M${904 + i * 14} 566v20`} stroke={K.stoneLight} strokeWidth="5" />)}<path d="M892 586H1028v9H892Z" fill={K.stoneLight} strokeWidth="3" />
    <path d="M780 640H1140v60H780Z" fill={K.stoneShade} strokeWidth="3" />
    <path d="M918 700V628Q960 590 1002 628V700Z" fill={K.door} /><path d="M960 604V700" stroke={K.doorDark} strokeWidth="4" /><circle cx="950" cy="660" r="4" fill={K.gold} stroke="none" /><circle cx="970" cy="660" r="4" fill={K.gold} stroke="none" />
    <Win x={826} y={600} w={36} h={40} arch /><Win x={1058} y={600} w={36} h={40} arch />

    {/* horseshoe stair down to the court */}
    <path d="M900 700H1020V716H900Z" fill={K.stoneLight} />
    {[-1, 1].map((s) => <g key={s} transform={`translate(960 0) scale(${s} 1)`}>
      <path d="M-60 716Q-190 716 -214 796H-150Q-140 752 -60 748Z" fill={K.stone} />
      {row(6).map((i) => <path key={i} d={`M${-70 - i * 22} ${718 + i * 3}Q${-80 - i * 22} ${734 + i * 8} ${-66 - i * 15} ${750 + i * 8}`} fill="none" stroke={K.stoneShade} strokeWidth="3" />)}
      <path d="M-60 696Q-206 694 -232 796" fill="none" stroke={C.ink} strokeWidth="13" /><path d="M-60 696Q-206 694 -232 796" fill="none" stroke={K.stoneLight} strokeWidth="7" />
      <path d="M-246 796h30v-34q-15 -16 -30 0Z" fill={K.stoneLight} strokeWidth="3" /><circle cx="-231" cy="748" r="11" fill={K.gold} strokeWidth="3" />
    </g>)}
    <path d="M900 716H1020V796H900Z" fill={K.stoneShade} /><path d="M930 796V752Q960 726 990 752V796Z" fill={K.doorDark} strokeWidth="3" />

    {/* gravel court and parterre */}
    <path d="M0 760Q480 742 960 752Q1440 742 1920 760V1080H0Z" fill={snow ? P.town.snow : K.gravel} />
    <path d="M0 760Q480 742 960 752Q1440 742 1920 760V786Q1440 766 960 776Q480 766 0 786Z" fill={snow ? P.town.snowShade : K.gravelShade} stroke="none" />
    {[[90, 640], [1280, 1830]].map(([x0, x1], i) => <g key={i}>
      <path d={`M${x0} 792H${x1}L${x1 + (i ? 60 : 20)} 852H${x0 - (i ? 20 : 60)}Z`} fill={snow ? P.town.snowShade : K.hedge} />
      <path d={`M${x0 + 36} 806H${x1 - 36}L${x1 - 16 + (i ? 30 : 0)} 838H${x0 + 16 - (i ? 0 : 30)}Z`} fill={snow ? P.town.snow : P.land.lawn[0]} strokeWidth="3" />
      <path d={`M${(x0 + x1) / 2 - 90} 822q45 -22 90 0q45 22 90 0`} fill="none" stroke={K.flower} strokeWidth="8" />
      {[x0 + 6, x1 - 6].map((x) => <g key={x}><path d={`M${x} 800l-26 -92q26 -34 52 0Z`} fill={K.hedgeDark} /><path d={`M${x - 10} 730q10 -12 20 0M${x - 14} 760q14 -10 28 0`} fill="none" stroke={K.hedge} strokeWidth="3" /><path d={`M${x - 20} 800h40l-6 22h-28Z`} fill={K.stoneLight} strokeWidth="3" /></g>)}
    </g>)}
    {/* fountain */}
    <ellipse cx="960" cy="842" rx="150" ry="30" fill={K.stoneLight} /><ellipse cx="960" cy="838" rx="128" ry="21" fill={K.water} strokeWidth="3" />
    <path d="M944 838V806Q960 794 976 806V838" fill={K.stone} strokeWidth="3" /><ellipse cx="960" cy="804" rx="44" ry="9" fill={K.stoneLight} strokeWidth="3" />
    {[-1, 0, 1].map((s) => <path key={s} d={`M960 800Q${960 + s * 30} ${742 + jet(s)} ${960 + s * 66} ${836}`} fill="none" stroke={C.white} strokeWidth="5" opacity=".85" />)}
    {row(4).map((i) => <ellipse key={i} cx={880 + i * 54} cy={838 + (i % 2) * 5} rx={12 + 4 * Math.sin(t * 3 + i)} ry="3" fill="none" stroke={C.white} strokeWidth="2.5" opacity=".7" />)}
    {row(12).map((i) => <path key={i} d={`M${120 + i * 150} ${900 + (i % 4) * 44}h${26 + (i % 3) * 14}`} stroke={K.gravelShade} strokeWidth="4" />)}
  </g>;
}

// Front layer for the palace: gate piers and gilt railings cut by both edges, over the actors.
export function PalaceForeground() {
  return <g stroke={C.ink} strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round">
    {[0, 1].map((i) => <g key={i} transform={i ? 'translate(1920 0) scale(-1 1)' : undefined}>
      {row(4).map((j) => <g key={j}><path d={`M${150 + j * 46} 1080V760`} stroke={K.iron} strokeWidth="9" /><path d={`M${150 + j * 46} 760l-9 -22 9 -26 9 26Z`} fill={K.gold} strokeWidth="3" /></g>)}
      <path d="M120 800H330M120 1010H330" stroke={K.iron} strokeWidth="9" /><path d="M150 904q23 -40 46 0q23 40 46 0q23 -40 46 0" fill="none" stroke={K.iron} strokeWidth="6" />
      <path d="M-10 1080V690H120V1080Z" fill={i ? K.stoneShade : K.stone} /><path d="M-10 760H120M-10 840H120M-10 920H120M-10 1000H120" stroke={K.stoneDeep} strokeWidth="3" opacity=".5" />
      <path d="M-24 690H134V664H-24Z" fill={K.stoneLight} /><path d="M24 664Q10 620 40 600H70Q100 620 86 664Z" fill={K.stoneLight} /><path d="M34 600Q55 570 76 600Z" fill={K.gold} strokeWidth="3" />
    </g>)}
  </g>;
}

export function OldPalaceArchitecture({t, snow = false}: {t: number; snow?: boolean}) {
  const O = P.oldPalace;
  const tiles = (x0: number, x1: number, y0: number, y1: number, n: number) => row(n).map((i) => <path key={i} d={`M${x0 + (i * 53) % (x1 - x0 - 30)} ${y0 + ((i * 37) % (y1 - y0 - 10))}q10 9 20 0`} fill="none" stroke={O.tileDark} strokeWidth="3" opacity=".7" />);
  const patch = (d: string) => <><path d={d} fill={O.brick} strokeWidth="3" /><path d={d} fill="none" stroke={O.brickDark} strokeWidth="2" strokeDasharray="16 6" transform="translate(0 9)" opacity=".7" /></>;
  return <g stroke={C.ink} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
    <path d="M0 700Q480 670 960 690Q1440 670 1920 700V800H0Z" fill={snow ? P.town.snow : P.land.lawn[1]} stroke="none" opacity=".7" />
    {/* neighbours' roofs behind, low contrast */}
    <path d="M0 690V560l90 -70 90 70v-40l110 -80 110 80V690ZM1560 690V540l100 -80 100 80v-30l80 -60 80 60V690Z" fill={O.plasterShade} stroke="none" opacity=".55" />

    {/* great hall with a stepped gable, the oldest part */}
    <path d="M250 716V330h36v-44h36v-44h36v-44h36v-44h92v44h36v44h36v44h36v44h36V716Z" fill={O.plaster} />
    <path d="M610 330h60V716h-60Z" fill={O.plasterShade} stroke="none" />
    {patch('M270 600q40 -30 80 -8q30 34 4 70q-50 22 -84 -10Z')}{patch('M540 380q34 -16 60 6q10 40 -20 56q-40 4 -40 -62Z')}
    <path d="M300 430h70M520 520h60M330 690h90M460 250h50" stroke={O.plasterShade} strokeWidth="3" />
    <path d="M436 214q24 -40 48 0v54h-48Z" fill={O.dark} strokeWidth="3" /><path d="M460 196v72M436 236h48" stroke={O.timber} strokeWidth="3" />
    {[320, 430, 540].map((x, i) => <g key={x}><path d={`M${x} 470V400q22 -34 44 0v70Z`} fill={O.dark} strokeWidth="3" /><path d={`M${x + 22} 380v90M${x} 430h44`} stroke={O.stoneTrim} strokeWidth="3" /><path d={`M${x - 8} 470h60v9h-60Z`} fill={O.stoneTrim} strokeWidth="2.5" />{i === 1 && <path d={`M${x - 20} 396h18v70h-18Z`} fill={O.shutter} strokeWidth="3" transform={`rotate(-6 ${x - 11} 396)`} />}</g>)}
    <path d="M400 716V610q46 -56 92 0V716Z" fill={O.timber} /><path d="M446 578V716M408 640h76M408 680h76" stroke={O.timberDark} strokeWidth="4" /><circle cx="470" cy="662" r="6" fill={O.iron} stroke="none" />
    <path d="M250 716V560l-34 20V716Z" fill={O.stone} /><path d="M216 580l34 -20M222 640h24M220 690h26" stroke={O.stoneDark} strokeWidth="3" />

    {/* loggia: stone arches below, a sagging timber gallery above, tiled roof */}
    <path d="M670 716V430H1260V716Z" fill={O.plasterShade} />
    <path d="M650 438L700 330H1250L1286 438Z" fill={O.tile} /><path d="M1200 330H1250L1286 438H1226Z" fill={O.tileDark} stroke="none" />
    {tiles(690, 1250, 345, 430, 26)}
    <path d="M700 330Q980 344 1250 330" fill="none" strokeWidth="6" stroke={O.tileDark} />
    <path d="M820 330v-70h44v72" fill={O.brick} />{row(4).map((i) => <circle key={i} cx={842 + i * 8 + Math.sin(t * 0.7 + i) * 7} cy={240 - i * 30 - ((t * 12) % 30)} r={11 + i * 6} fill={P.weather.cloud} stroke="none" opacity={0.5 - i * 0.1} />)}
    <path d="M670 438H1260V560H670Z" fill={O.dark} />
    <path d="M670 438H1260v14H670Z" fill={O.timber} strokeWidth="3" />
    {row(8).map((i) => <g key={i}><path d={`M${690 + i * 78} 452V556`} stroke={C.ink} strokeWidth="13" /><path d={`M${690 + i * 78} 452V556`} stroke={O.timber} strokeWidth="7" /><path d={`M${690 + i * 78} 476l-22 -24M${690 + i * 78} 476l22 -24`} stroke={O.timberDark} strokeWidth="5" /></g>)}
    <path d="M664 528Q960 544 1266 528V566Q960 580 664 566Z" fill={O.timber} />{row(22).map((i) => <path key={i} d={`M${684 + i * 27} ${531 + Math.sin(i / 21 * Math.PI) * 9}v30`} stroke={O.timberDark} strokeWidth="4" />)}
    <path d="M900 566q8 30 0 60l22 4q6 -34 0 -64Z" fill={O.cloth} strokeWidth="3" />
    <path d="M670 580H1260V716H670Z" fill={O.stone} />
    {row(4).map((i) => <g key={i}><path d={`M${700 + i * 142} 716V650q50 -62 100 0V716Z`} fill={O.dark} strokeWidth="3.5" /><path d={`M${700 + i * 142} 650q50 -62 100 0`} fill="none" stroke={O.stoneTrim} strokeWidth="9" />{i < 3 && <path d={`M${812 + i * 142} 640v76`} stroke={O.stoneDark} strokeWidth="3" />}</g>)}
    {patch('M1150 596q40 -12 70 8q6 30 -24 38q-44 4 -46 -46Z')}
    <path d="M690 600h40M870 596h30M1010 604h36" stroke={O.stoneDark} strokeWidth="3" />

    {/* round stair tower with a shingled cone, leaning a touch */}
    <g transform="rotate(1.2 1380 716)">
      <path d="M1290 716V300Q1380 282 1470 300V716Z" fill={O.plaster} /><path d="M1410 292Q1444 294 1470 300V716H1410Z" fill={O.plasterShade} stroke="none" />
      <path d="M1268 306L1380 96L1492 306Q1380 284 1268 306Z" fill={O.tile} /><path d="M1380 96L1492 306Q1450 296 1420 292Z" fill={O.tileDark} stroke="none" />
      {tiles(1310, 1460, 180, 290, 12)}
      <path d="M1380 96V52" stroke={O.iron} strokeWidth="5" /><path d={`M1380 56l${34 + Math.sin(t * 2) * 5} 10l-34 12Z`} fill={O.cloth} strokeWidth="3" />
      {[[1330, 380], [1366, 470], [1402, 560]].map(([x, y]) => <g key={x}><path d={`M${x} ${y + 60}V${y + 16}q14 -22 28 0v44Z`} fill={O.dark} strokeWidth="3" /><path d={`M${x - 6} ${y + 60}h40v8h-40Z`} fill={O.stoneTrim} strokeWidth="2.5" /></g>)}
      <path d="M1300 420h50M1420 640h40M1300 690h60" stroke={O.plasterShade} strokeWidth="3" />
      <path d="M1340 716V640q30 -36 60 0v76Z" fill={O.timber} strokeWidth="3.5" />
    </g>
    {patch('M1296 600q30 -22 56 0q4 30 -18 40q-36 0 -38 -40Z')}
    {/* ivy and a lean-to at the right */}
    <path d="M1470 716V560l190 30V716Z" fill={O.stone} /><path d="M1456 560l210 34v22l-210 -34Z" fill={O.tile} /><path d="M1540 716V640h60v76Z" fill={O.dark} strokeWidth="3" />
    <path d="M250 716Q232 640 262 590Q244 540 280 520Q310 552 296 600Q322 660 306 716Z" fill={O.ivy} strokeWidth="3" />

    {/* cobbled yard */}
    <path d="M0 740Q480 716 960 724Q1440 716 1920 740V1080H0Z" fill={snow ? P.town.snow : O.cobble} />
    <path d="M0 740Q480 716 960 724Q1440 716 1920 740V764Q1440 740 960 748Q480 740 0 764Z" fill={C.ink} stroke="none" opacity=".12" />
    {row(60).map((i) => { const y = 780 + ((i * 113 + i * i * 7) % 290); const s = 0.6 + (y - 780) / 500; return <ellipse key={i} cx={(i * 733 + i * i * 97) % 1920} cy={y} rx={20 * s} ry={8 * s} fill={i % 3 ? O.cobbleDark : O.cobbleLight} stroke={O.cobbleDark} strokeWidth="2" opacity=".8" />; })}
    <path d="M700 1080Q760 900 720 760M1180 1080Q1240 900 1300 760" fill="none" stroke={O.cobbleDark} strokeWidth="5" opacity=".5" strokeDasharray="50 30" />
    {/* the well */}
    <g transform="translate(1660 830)">
      <ellipse cx="6" cy="34" rx="110" ry="16" fill={C.ink} opacity=".16" stroke="none" />
      <path d="M-70 -150V0M70 -150V0" stroke={C.ink} strokeWidth="15" /><path d="M-70 -150V0M70 -150V0" stroke={O.timber} strokeWidth="8" />
      <path d="M-104 -150L0 -214 104 -150Z" fill={O.tile} /><path d="M-78 -112H78" stroke={O.timberDark} strokeWidth="9" /><path d="M0 -112V-50" stroke={O.rope} strokeWidth="4" /><path d="M-16 -50h32l-5 28h-22Z" fill={O.timber} strokeWidth="3" />
      <path d="M-88 -30Q0 -52 88 -30V26Q0 44 -88 26Z" fill={O.stone} /><ellipse cx="0" cy="-30" rx="88" ry="16" fill={O.dark} strokeWidth="3.5" /><path d="M-60 0h36M10 6h40M-20 22h30" stroke={O.stoneDark} strokeWidth="3" />
    </g>
    {/* hens for a little life */}
    {[[560, 800], [620, 812]].map(([x, y], i) => <g key={i} transform={`translate(${x + Math.sin(t * 1.3 + i * 2) * 10} ${y + Math.abs(Math.sin(t * 6 + i)) * -3})`}><ellipse rx="17" ry="12" fill={i ? O.cobbleLight : O.brick} strokeWidth="3" /><circle cx="15" cy="-12" r="7" fill={i ? O.cobbleLight : O.brick} strokeWidth="3" /><path d="M21 -12l8 3 -8 3M11 -19l3 -6 3 6" fill={O.cloth} strokeWidth="2" /><path d="M-4 12v8M5 12v8" strokeWidth="3" /></g>)}
  </g>;
}

// Front layer for the old palace: barrels and a handcart handle at the left, a broken gate post at the right.
export function OldPalaceForeground() {
  const O = P.oldPalace;
  return <g stroke={C.ink} strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round">
    {[[70, 1080, 1.25], [210, 1090, 1]].map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-62 0Q-84 -100 -62 -200H62Q84 -100 62 0Z" fill={O.timber} /><path d="M20 -200H62Q84 -100 62 0H24Q40 -100 20 -200Z" fill={C.ink} stroke="none" opacity=".16" />
      <path d="M-70 -150H70M-74 -56H74" stroke={O.iron} strokeWidth="9" /><path d="M-26 -198Q-36 -100 -26 -2M20 -198Q30 -100 20 -2" fill="none" stroke={O.timberDark} strokeWidth="3" />
      <ellipse cx="0" cy="-200" rx="62" ry="13" fill={O.timberDark} />
    </g>)}
    <path d="M1790 1080V760q0 -20 60 -30l80 10V1080Z" fill={O.stone} /><path d="M1790 840h130M1790 930h130M1850 760v80M1820 840v90M1880 930v90" stroke={O.stoneDark} strokeWidth="3" opacity=".6" />
    <path d="M1776 1080Q1760 960 1800 900Q1784 840 1818 800Q1850 850 1836 910Q1866 990 1850 1080Z" fill={O.ivy} strokeWidth="3" />
  </g>;
}
