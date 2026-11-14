import {C, EXTERIOR_PALETTE as P} from './theme';
import {Car, Fence, Ground, House, Lamp, Smoke, Tower, Tree, X, row, type Ctx} from './ExteriorKit';
import type {SceneArt} from './ExteriorScenes';

// Country, travel, work and conflict sets. Same rules as ExteriorScenes: generic places, no words on signs,
// walkable ground from y 850 down. War sets show aftermath and objects only, never injury.
const G: React.FC<{children: React.ReactNode}> = ({children}) => <g stroke={C.ink} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">{children}</g>;
const hills = (d: string, fill: string, o = 1) => <path d={d} fill={fill} stroke="none" opacity={o} />;
const tufts = (pts: number[][], fill: string) => pts.map(([x, y], i) => <path key={i} d={`M${x} ${y}l8 -26 8 20 10 -30 8 30 12 -18 -2 24Z`} fill={fill} stroke="none" />);

const farm: SceneArt = {
  back: (c) => { const dry = c.state === 'dry'; const crop = c.snow ? X.snow : dry ? X.sandShade : X.green, crop2 = c.snow ? X.snowShade : dry ? X.dirtDark : X.greenDeep; return <G>
    {hills('M0 690Q400 600 800 660Q1300 590 1920 670V760H0Z', dry ? X.sand : X.greenDark, 0.7)}
    {[1500, 1600, 1730, 1840].map((x, i) => <Tree key={x} x={x} y={690} s={0.7 + (i % 2) * 0.2} kind={dry ? 'bare' : 'round'} tone={i % 2} />)}
    {/* barn with a gambrel roof, silo, farmhouse, wind pump */}
    <path d="M300 700V480H660V700Z" fill={X.barn} /><path d="M580 480h80V700h-80Z" fill={C.ink} stroke="none" opacity=".16" />
    <path d="M280 484L330 380 480 320 630 380 680 484Z" fill={X.roofGrey} /><path d="M480 320L630 380 680 484H600Z" fill={C.ink} stroke="none" opacity=".16" />
    <path d="M400 700V560h160v140Z" fill={X.barnDark} /><path d="M400 560l160 140M560 560L400 700M400 560h160v140h-160Z" fill="none" stroke={X.paint} strokeWidth="6" />
    <path d="M450 470v-50h60v50Z" fill={X.barnDark} strokeWidth="3" /><path d="M300 480H660" stroke={X.paint} strokeWidth="6" />
    <path d="M700 700V400h110V700Z" fill={X.steel} /><path d="M690 402Q755 320 820 402Z" fill={X.steelDark} /><path d="M700 470h110M700 540h110M700 610h110" strokeWidth="3" opacity=".45" /><path d="M780 400h30V700h-30Z" fill={C.ink} stroke="none" opacity=".15" />
    <House x={960} y={700} w={280} wall={X.paint} roof={X.roofRed} night={c.night} seed={1} />
    <path d="M1350 700L1380 450M1430 700L1400 450M1362 620h56M1372 540h36" fill="none" strokeWidth="6" /><g transform={`translate(1390 440) rotate(${c.t * 40})`}>{row(8).map((i) => <path key={i} d="M0 0L-12 -64h24Z" fill={X.steel} strokeWidth="2.5" transform={`rotate(${i * 45})`} />)}</g><circle cx="1390" cy="440" r="9" fill={X.steelDark} />
    <Ground fill={dry ? X.sand : c.snow ? X.snow : X.wheat} />
    {/* crop rows running to the horizon */}
    {row(15).map((i) => <path key={i} d={`M${960 + (i - 7) * 46} 706L${960 + (i - 7) * 330 - 60} 1080h120L${960 + (i - 7) * 46 + 14} 706Z`} fill={i % 2 ? crop : crop2} stroke="none" opacity={dry ? 0.5 : 0.9} />)}
    {dry && row(9).map((i) => <path key={i} d={`M${120 + i * 210} ${840 + (i % 3) * 60}l30 -16 20 22 34 -10M${150 + i * 210} ${824 + (i % 3) * 60}l-8 -26`} fill="none" stroke={X.dirtDark} strokeWidth="3.5" />)}
    <Fence x0={-10} x1={1930} y={760} kind="rail" h={50} />
    {[[1130, 770], [1250, 776]].map(([x, y]) => <g key={x}><ellipse cx={x} cy={y - 26} rx="44" ry="30" fill={dry ? X.sandShade : X.wheat} /><path d={`M${x - 24} ${y - 26}q24 -18 48 0M${x - 30} ${y - 12}q30 -14 60 0`} fill="none" stroke={X.wheatDark} strokeWidth="3" /></g>)}
    <g transform="translate(170 792)"><circle cx="-30" cy="-34" r="36" fill={X.tyre} /><circle cx="-30" cy="-34" r="15" fill={X.yellow} strokeWidth="3" /><circle cx="70" cy="-20" r="22" fill={X.tyre} /><path d="M-60 -60h60v-50h50l10 50h40v34h-160Z" fill={dry ? X.rust : X.greenDark} /><path d="M10 -104h30l6 36h-36Z" fill={X.glass} strokeWidth="3" /><path d="M84 -70v-40" strokeWidth="7" /></g>
  </G>; },
  front: (c) => <G><path d="M1820 1080V800h30v280Z" fill={X.trunk} /><path d="M1700 850h260M1700 940h260" stroke={X.trunk} strokeWidth="16" /><path d="M1700 850h260M1700 940h260" stroke={X.trunkDark} strokeWidth="3" />{tufts([[1730, 1080], [1880, 1076]], c.state === 'dry' ? X.wheatDark : X.greenDeep)}</G>,
};

const airport: SceneArt = {
  back: (c) => <G>
    {/* terminal and control tower */}
    <path d="M0 700V520Q500 440 1100 520V700Z" fill={X.concrete} /><path d="M40 680V560Q500 492 1060 560V680Z" fill={c.night ? X.lit : X.glass} strokeWidth="3" />{row(13).map((i) => <path key={i} d={`M${80 + i * 78} ${556 - Math.sin((i + 1) / 14 * Math.PI) * 36}V680`} strokeWidth="3" opacity=".5" />)}<path d="M40 620H1060" strokeWidth="3" opacity=".5" />
    <path d="M1240 700V330h60V700Z" fill={X.concrete} /><path d="M1280 330h20V700h-20Z" fill={C.ink} stroke="none" opacity=".15" /><path d="M1200 330l20 -70h100l20 70Z" fill={X.glassDark} /><path d="M1196 330h148v16h-148ZM1216 260h108v-16h-108Z" fill={X.concreteShade} strokeWidth="3" /><path d="M1270 244v-50" strokeWidth="4" /><circle cx="1270" cy="190" r="6" fill={X.red} stroke="none" opacity={0.5 + 0.5 * Math.sin(c.t * 4)} />
    <path d="M1700 700v-140" strokeWidth="6" /><path d={`M1700 562l${70 + Math.sin(c.t * 2) * 6} ${14 + Math.sin(c.t * 3) * 6}l-70 22Z`} fill={X.red} strokeWidth="3" /><path d={`M1722 566l${4} 26M1746 572l2 16`} stroke={X.paint} strokeWidth="6" />
    <Ground fill={c.snow ? X.snowShade : X.asphalt} edge={X.asphaltDark} />
    <path d="M0 880H1920" stroke={X.yellow} strokeWidth="8" /><path d="M300 880Q700 760 1300 760" fill="none" stroke={X.yellow} strokeWidth="6" strokeDasharray="40 24" />
    {/* airliner, side on, with a jet bridge */}
    <ellipse cx="1080" cy="806" rx="520" ry="16" fill={C.ink} stroke="none" opacity=".16" />
    <path d="M1500 640L1620 500h60L1600 660Z" fill={X.blue} /><path d="M1470 690l150 -20 30 16 -160 20Z" fill={X.paint} strokeWidth="3" />
    <path d="M560 700Q560 640 700 636H1520Q1620 640 1650 676Q1600 740 1500 744H700Q590 744 560 700Z" fill={X.paint} /><path d="M700 720H1560Q1520 742 1500 744H700Q620 744 580 722Z" fill={X.blue} stroke="none" />
    <path d="M580 690q20 -34 70 -40l-6 34Z" fill={X.glassDark} strokeWidth="3" />{row(20).map((i) => <rect key={i} x={720 + i * 38} y={670} width="18" height="20" rx="6" fill={c.night ? X.lit : X.glassDark} stroke="none" />)}
    <path d="M900 730L1180 720 1300 800H1160Z" fill={X.concrete} /><path d="M1000 780q-10 -34 40 -34h80q30 4 30 34q0 30 -30 34h-80q-50 0 -40 -34Z" fill={X.steel} /><ellipse cx="1004" cy="780" rx="12" ry="26" fill={X.tyre} strokeWidth="3" />
    <path d="M760 744v40M1340 744v44" strokeWidth="8" /><circle cx="760" cy="792" r="14" fill={X.tyre} strokeWidth="3" /><circle cx="1340" cy="796" r="16" fill={X.tyre} strokeWidth="3" />
    <path d="M420 640H700v60H420Z" fill={X.concreteShade} /><path d="M420 640v-30h60v30M440 700v60" strokeWidth="5" fill={X.concrete} />{row(6).map((i) => <path key={i} d={`M${470 + i * 40} 640v60`} strokeWidth="2.5" opacity=".5" />)}
    {/* baggage train */}
    <g transform="translate(180 850)"><path d="M-70 -18v-34h50v-26h40v60Z" fill={X.yellow} /><circle cx="-44" cy="-14" r="14" fill={X.tyre} strokeWidth="3" /><circle cx="4" cy="-14" r="14" fill={X.tyre} strokeWidth="3" />{[90, 220].map((x) => <g key={x}><path d={`M${x - 50} -22h110v-12h-110ZM${x - 76} -28h26`} fill={X.steel} strokeWidth="3" /><rect x={x - 40} y={-66} width="36" height="32" fill={X.red} strokeWidth="3" /><rect x={x + 2} y={-58} width="44" height="24" fill={X.blue} strokeWidth="3" /><rect x={x - 20} y={-90} width="40" height="24" fill={X.trunk} strokeWidth="3" /><circle cx={x - 30} cy="-12" r="10" fill={X.tyre} strokeWidth="3" /><circle cx={x + 40} cy="-12" r="10" fill={X.tyre} strokeWidth="3" /></g>)}</g>
  </G>,
};

const border: SceneArt = {
  back: (c) => <G>
    {hills('M0 690Q300 560 700 650Q1100 540 1500 640Q1750 580 1920 650V760H0Z', X.dirt, 0.8)}
    {/* watchtower */}
    <path d="M1560 700L1590 470M1700 700L1670 470M1570 620h120M1584 540h92" fill="none" strokeWidth="7" /><path d="M1550 470h160v-90h-160Z" fill={X.khaki} /><path d="M1570 450h120v-40h-120Z" fill={c.night ? X.lit : X.glassDark} strokeWidth="3" /><path d="M1530 380L1630 330 1730 380Z" fill={X.khakiDark} />
    {c.night && <path d="M1580 430L900 880h300Z" fill={X.lit} stroke="none" opacity=".12" />}
    <Ground fill={c.snow ? X.snow : X.dirt} edge={X.dirtDark} />
    <path d="M620 1080L840 706H1080L1300 1080Z" fill={X.asphalt} /><path d="M960 720V1080" stroke={X.line} strokeWidth="8" strokeDasharray="50 40" /><path d="M790 800H1130v14H790Z" fill={X.line} stroke="none" />
    {/* fence with wire, running off both ways */}
    <Fence x0={-10} x1={650} y={760} kind="wire" h={120} /><Fence x0={1270} x1={1930} y={760} kind="wire" h={120} />
    {/* canopy, booths and barrier arms */}
    <path d="M660 560H1260v-34H660Z" fill={X.khaki} /><path d="M660 526L700 490H1220L1260 526Z" fill={X.khakiDark} /><path d="M690 560V760M1230 560V760M960 560V700" strokeWidth="14" stroke={C.ink} /><path d="M690 560V760M1230 560V760M960 560V700" strokeWidth="7" stroke={X.steel} />
    {[790, 1130].map((x) => <circle key={x} cx={x} cy={544} r="11" fill={x < 900 ? X.red : X.green} strokeWidth="3" />)}
    {[[720, 1], [1100, -1]].map(([x, s]) => <g key={x}><path d={`M${x} 770V640h100v130Z`} fill={X.paint} /><path d={`M${x + 12} 700v-44h76v44Z`} fill={c.night ? X.lit : X.glass} strokeWidth="3" /><path d={`M${x - 8} 640h116v-14h-116Z`} fill={X.khakiDark} strokeWidth="3" /><path d={`M${x + (s > 0 ? 100 : 0)} 740h${s * 16}`} strokeWidth="8" /><path d={`M${x + (s > 0 ? 116 : -16)} 742l${s * 130} ${-8 + Math.sin(c.t * 0.8) * 4}`} stroke={C.ink} strokeWidth="13" /><path d={`M${x + (s > 0 ? 116 : -16)} 742l${s * 130} ${-8 + Math.sin(c.t * 0.8) * 4}`} stroke={X.paint} strokeWidth="7" /><path d={`M${x + (s > 0 ? 116 : -16)} 742l${s * 130} ${-8 + Math.sin(c.t * 0.8) * 4}`} stroke={X.red} strokeWidth="7" strokeDasharray="22 22" /></g>)}
    {row(4).map((i) => <g key={i}><path d={`M${520 + i * 290 + (i > 1 ? 10 : 0)} 850l14 -50h20l14 50Z`} fill={X.yellow} strokeWidth="3" /><path d={`M${526 + i * 290 + (i > 1 ? 10 : 0)} 830h36`} stroke={C.ink} strokeWidth="6" /></g>)}
    <Car x={300} y={862} s={1.5} colour={X.khaki} kind="jeep" />
  </G>,
};

const military: SceneArt = {
  back: (c) => <G>
    {hills('M0 690Q500 600 960 660Q1500 590 1920 670V760H0Z', X.dirt, 0.7)}
    {[[120, 420], [600, 380]].map(([x, w], i) => <g key={x}><path d={`M${x} 700V600Q${x + w / 2} ${420 - i * 20} ${x + w} 600V700Z`} fill={X.khaki} /><path d={`M${x + w * 0.2} 700V620Q${x + w / 2} 520 ${x + w * 0.8} 620V700Z`} fill={X.tyre} strokeWidth="3" /><path d={`M${x + w * 0.5} 570V700M${x + w * 0.35} 600V700M${x + w * 0.65} 600V700`} stroke={X.khakiDark} strokeWidth="3" /><path d={`M${x + 20} 580Q${x + w / 2} ${450 - i * 20} ${x + w - 20} 580`} fill="none" stroke={X.khakiDark} strokeWidth="5" /></g>)}
    <path d="M1080 700V560h420v140Z" fill={X.canvas} /><path d="M1060 560L1100 510H1480L1520 560Z" fill={X.khakiDark} />{row(6).map((i) => <rect key={i} x={1110 + i * 66} y={600} width={36} height={40} fill={c.night ? X.lit : X.glassDark} strokeWidth="3" />)}
    <path d="M1590 700v-220" strokeWidth="9" /><g transform={`translate(1590 470) rotate(${Math.sin(c.t * 0.7) * 30})`}><path d="M-70 -30Q0 30 70 -30Q0 -6 -70 -30Z" fill={X.steel} /><path d="M0 -4V-46" strokeWidth="4" /></g>
    <path d="M1720 700L1744 480M1840 700L1816 480M1730 600h100" fill="none" strokeWidth="7" /><path d="M1710 480h140v-80h-140Z" fill={X.khaki} /><path d="M1694 400L1780 356 1866 400Z" fill={X.khakiDark} />
    <Ground fill={c.snow ? X.snow : X.dirt} edge={X.dirtDark} />
    <path d="M0 800H1920V900H0Z" fill={X.asphalt} stroke="none" /><path d="M0 850H1920" stroke={X.line} strokeWidth="6" strokeDasharray="70 50" />
    <circle cx="960" cy="772" r="0" /><ellipse cx="1300" cy="770" rx="120" ry="26" fill={X.asphaltDark} strokeWidth="3" /><path d="M1270 756v28M1330 756v28M1270 770h60" stroke={X.line} strokeWidth="7" />
    <Fence x0={-10} x1={1930} y={760} kind="chain" h={70} />
    <Car x={380} y={880} s={1.4} colour={X.khaki} kind="truck" /><Car x={860} y={880} s={1.4} colour={X.khakiDark} kind="jeep" />
    {[[1560, 860], [1640, 860], [1600, 834]].map(([x, y], i) => <path key={i} d={`M${x - 44} ${y}q0 -26 44 -26q44 0 44 26Z`} fill={X.canvas} strokeWidth="3" />)}
  </G>,
};

const battlefield: SceneArt = {
  back: (c) => <G>
    {hills('M0 680Q300 600 640 650Q1000 580 1400 640Q1700 600 1920 650V760H0Z', X.mud, 0.7)}
    {[300, 1500].map((x, i) => <Smoke key={x} x={x} y={640} t={c.t + i * 2} n={7} s={2} colour={X.rockDark} />)}
    {/* a ruined farm wall */}
    <path d="M1180 700V520l40 -30v-40l50 20 20 -50 60 70v60l70 30V700Z" fill={X.brickDark} /><path d="M1250 620h60v80h-60Z" fill={X.tyre} strokeWidth="3" /><path d="M1200 560h50M1300 540h60M1210 660h30" stroke={C.ink} strokeWidth="2.5" opacity=".5" />
    {[160, 420, 760, 1640, 1820].map((x, i) => <Tree key={x} x={x} y={700 + (i % 2) * 20} s={1 + (i % 3) * 0.3} kind={i % 2 ? 'stump' : 'bare'} />)}
    <Ground fill={c.snow ? X.snow : X.mud} edge={X.mudDark} />
    {[[380, 800, 150], [1050, 780, 110], [1560, 860, 170], [760, 960, 200]].map(([x, y, r], i) => <g key={i}><ellipse cx={x} cy={y} rx={r} ry={r * 0.24} fill={X.mudDark} strokeWidth="3" /><ellipse cx={x + 10} cy={y + 8} rx={r * 0.62} ry={r * 0.12} fill={i % 2 ? X.waterDark : X.tyre} stroke="none" opacity=".6" /><path d={`M${x - r} ${y}q${r * 0.3} ${-r * 0.2} ${r * 0.6} ${-r * 0.16}`} fill="none" stroke={X.dirt} strokeWidth="5" /></g>)}
    {/* wire entanglement */}
    {row(7).map((i) => <g key={i}><path d={`M${90 + i * 290} 790l-26 -90M${90 + i * 290} 790l30 -84`} stroke={X.trunkDark} strokeWidth="8" /></g>)}
    {row(3).map((j) => <path key={j} d={`M0 ${716 + j * 24}${row(24).map(() => 'q20 -22 40 0q20 22 40 0').join('')}`} fill="none" stroke={X.steelDark} strokeWidth="3" strokeDasharray="12 5" />)}
    {/* an abandoned field gun and a helmet */}
    <g transform="translate(1320 880)"><circle cx="0" cy="-40" r="42" fill="none" stroke={C.ink} strokeWidth="14" /><circle cx="0" cy="-40" r="42" fill="none" stroke={X.trunk} strokeWidth="7" />{row(6).map((i) => <path key={i} d="M0 -40V-80" stroke={X.trunkDark} strokeWidth="5" transform={`rotate(${i * 60} 0 -40)`} />)}<path d="M-20 -60L-190 -110l-6 22 170 62Z" fill={X.steelDark} /><path d="M10 -30L120 0" strokeWidth="12" /></g>
    <path d="M560 880q0 -34 44 -34q44 0 44 34Z" fill={X.khakiDark} strokeWidth="3" /><path d="M548 880h100" strokeWidth="6" />
  </G>,
};

const trench: SceneArt = {
  back: (c) => <G>
    {/* seen from inside the trench: sky and wire above, the far wall, the floor we stand on */}
    {hills('M0 480Q500 430 960 460Q1400 420 1920 470V600H0Z', X.mud, 0.9)}
    {[200, 700, 1300, 1750].map((x, i) => <Tree key={x} x={x} y={470} s={0.9 + (i % 2) * 0.4} kind={i % 2 ? 'bare' : 'stump'} />)}
    <Smoke x={1100} y={440} t={c.t} n={6} s={1.6} colour={X.rockDark} />
    {row(8).map((i) => <path key={i} d={`M${60 + i * 260} 480l-22 -70M${60 + i * 260} 480l26 -66`} stroke={X.trunkDark} strokeWidth="7" />)}
    {row(2).map((j) => <path key={j} d={`M0 ${424 + j * 22}${row(24).map(() => 'q20 -20 40 0q20 20 40 0').join('')}`} fill="none" stroke={X.steelDark} strokeWidth="3" strokeDasharray="12 5" />)}
    <path d="M0 500H1920V790H0Z" fill={X.mudDark} />
    {/* sandbag parapet */}
    {row(3).map((j) => row(15).map((i) => <path key={`${i}${j}`} d={`M${-60 + i * 138 + (j % 2) * 69} ${520 + j * 40}q0 -22 22 -22h94q22 0 22 22q0 20 -22 20h-94q-22 0 -22 -20Z`} fill={(i + j) % 3 ? X.canvas : X.canvasShade} strokeWidth="3" />))}
    {/* timber revetment, a ladder, a dugout */}
    <path d="M0 620H1920V790H0Z" fill={X.trunk} />{row(13).map((i) => <path key={i} d={`M${i * 160} 620V790`} strokeWidth="3" opacity=".6" />)}<path d="M0 676H1920M0 734H1920" stroke={X.trunkDark} strokeWidth="5" />
    {row(7).map((i) => <g key={i}><path d={`M${130 + i * 290} 600V800`} stroke={C.ink} strokeWidth="22" /><path d={`M${130 + i * 290} 600V800`} stroke={X.trunkDark} strokeWidth="14" /></g>)}
    <path d="M1380 790V640h220v150Z" fill={X.tyre} /><path d="M1360 640h260v-26h-260Z" fill={X.trunkDark} /><path d="M1380 660q110 60 220 0" fill={X.canvasShade} strokeWidth="3" />
    {c.night || true ? <g><circle cx="1490" cy="720" r="60" fill={X.lit} stroke="none" opacity={0.14 + 0.04 * Math.sin(c.t * 9)} /><path d="M1478 740h24v-26h-24Z" fill={X.lit} strokeWidth="3" /><path d="M1490 714v-16" strokeWidth="3" /></g> : null}
    <path d="M560 800L600 500M660 800L690 500" stroke={C.ink} strokeWidth="14" /><path d="M560 800L600 500M660 800L690 500" stroke={X.trunk} strokeWidth="7" />{row(6).map((i) => <path key={i} d={`M${566 + i * 6} ${760 - i * 48}l${100 - i * 2} 0`} stroke={X.trunk} strokeWidth="9" />)}
    <path d="M900 640h90v60h-90Z" fill={X.khakiDark} strokeWidth="3" /><path d="M930 640v-22h30v22" fill="none" strokeWidth="5" />
    {/* duckboard floor */}
    <path d="M0 790H1920V1080H0Z" fill={c.snow ? X.snow : X.mud} />
    <path d="M300 1080L620 800H1300L1620 1080Z" fill={X.trunk} />{row(8).map((i) => { const k = (i + 1) / 9, e = k * k; return <path key={i} d={`M${620 - 320 * e} ${800 + 280 * e}H${1300 + 320 * e}`} stroke={X.trunkDark} strokeWidth={4 + e * 5} />; })}
    {[[180, 900], [1720, 940], [1500, 1020]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="110" ry="22" fill={X.waterDark} stroke="none" opacity=".5" />)}
  </G>,
  front: () => <G>{row(2).map((j) => row(3).map((i) => <path key={`${i}${j}`} d={`M${-70 + i * 150 + j * 70} ${1010 + j * 44}q0 -24 24 -24h100q24 0 24 24q0 22 -24 22h-100q-24 0 -24 -22Z`} fill={(i + j) % 2 ? X.canvas : X.canvasShade} />))}<path d="M1760 1080V860h28v220Z" fill={X.trunkDark} /><path d="M1700 900l150 -24M1700 960l150 -24" stroke={X.steelDark} strokeWidth="4" strokeDasharray="12 5" /></G>,
};

const refugee: SceneArt = {
  back: (c) => <G>
    {hills('M0 690Q400 620 800 660Q1300 610 1920 670V760H0Z', X.dirt, 0.7)}
    <Smoke x={260} y={650} t={c.t} n={7} s={2.2} colour={X.rockDark} />
    {hills('M120 690v-40l40 -30 30 30v-50l50 -30 40 40v80Z', X.rockDark, 0.6)}
    <Ground fill={c.snow ? X.snow : X.dirt} edge={X.dirtDark} />
    {/* the road and the telegraph poles shrink to one point on the horizon */}
    <path d="M300 1080L930 706h60L1620 1080Z" fill={c.snow ? X.snowShade : X.sandLight} /><path d="M930 706L300 1080M990 706L1620 1080" stroke={X.dirtDark} strokeWidth="4" />
    {row(5).map((i) => { const k = [0.08, 0.2, 0.38, 0.62, 1][i]; const x = 900 - 760 * k, y = 706 + 330 * k, h = 60 + 420 * k; const d = `M${x} ${y}v${-h}M${x - h * 0.13} ${y - h * 0.92}h${h * 0.26}M${x - h * 0.09} ${y - h * 0.8}h${h * 0.18}`; return <g key={i}><path d={d} stroke={C.ink} strokeWidth={4 + k * 12} /><path d={d} stroke={X.trunk} strokeWidth={2 + k * 6} />{i > 0 && <path d={`M${x - h * 0.13} ${y - h * 0.92}Q${x + 60 * k + 40} ${y - h * 0.7} ${900 - 760 * [0.08, 0.2, 0.38, 0.62, 1][i - 1] - (60 + 420 * [0.08, 0.2, 0.38, 0.62, 1][i - 1]) * 0.13} ${706 + 330 * [0.08, 0.2, 0.38, 0.62, 1][i - 1] - (60 + 420 * [0.08, 0.2, 0.38, 0.62, 1][i - 1]) * 0.92}`} fill="none" stroke={C.ink} strokeWidth="2" />}</g>; })}
    {/* a distant column of people and carts, shown as small shapes only */}
    {row(12).map((i) => { const k = 0.05 + i * 0.03; const x = 960 + (i % 2 ? 1 : -1) * (30 + (i % 3) * 16) * k * 2.4, y = 708 + 330 * k; return <g key={i} transform={`translate(${x + Math.sin(c.t + i) * 1.5} ${y})`} stroke="none" fill={X.mudDark} opacity=".85"><circle cy={-22 - k * 60} r={5 + k * 14} /><path d={`M${-5 - k * 12} 0v${-18 - k * 44}h${10 + k * 24}V0Z`} />{i % 5 === 2 && <path d={`M${12 + k * 20} ${-4}h${26 + k * 70}v${-12 - k * 30}h${-26 - k * 70}Z`} />}</g>; })}
    {/* camp */}
    {[[1280, 780, 1], [1470, 800, 1.2], [1680, 790, 1.1]].map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y}) scale(${s})`}><path d="M-80 0L0 -90 80 0Z" fill={i % 2 ? X.canvasShade : X.canvas} /><path d="M0 -90L80 0H30Z" fill={C.ink} stroke="none" opacity=".15" /><path d="M-14 0L0 -50 14 0Z" fill={X.tyre} strokeWidth="3" /><path d="M-80 0l-18 8M80 0l18 8" strokeWidth="3" /></g>)}
    <path d="M1380 830h160" strokeWidth="3" />{[1400, 1440, 1490].map((x, i) => <path key={x} d={`M${x} 830v${36 + i * 6}h24v${-36 - i * 6}`} fill={[X.red, X.paint, X.blue][i]} strokeWidth="2.5" />)}
    {/* things left by the road */}
    <g transform="translate(520 890)"><path d="M-60 0v-46h120v46Z" fill={X.trunk} /><path d="M-60 -24h120M-20 -46v-14h40v14" fill="none" strokeWidth="4" /><ellipse cx="6" cy="4" rx="80" ry="8" fill={C.ink} stroke="none" opacity=".14" /></g>
    <g transform="translate(1160 900) rotate(-8)"><path d="M0 0v-120" strokeWidth="9" /><path d="M-70 -120h140l20 -18 -20 -18h-140Z" fill={X.paint} strokeWidth="3" transform="rotate(14 0 -138)" /></g>
    {tufts([[150, 950], [760, 1010], [1250, 940], [1700, 1000]], X.wheatDark)}
  </G>,
  front: () => <G><g transform="translate(1800 1080)"><circle cx="0" cy="-70" r="84" fill="none" stroke={C.ink} strokeWidth="24" /><circle cx="0" cy="-70" r="84" fill="none" stroke={X.trunk} strokeWidth="14" />{row(8).map((i) => <path key={i} d="M0 -70V-150" stroke={X.trunkDark} strokeWidth="8" transform={`rotate(${i * 45 + 10} 0 -70)`} />)}<path d="M-140 -150h300v-36h-300Z" fill={X.trunk} /><path d="M-100 -186q30 -70 110 -60q70 -20 110 60Z" fill={X.canvas} /></g></G>,
};

const village: SceneArt = {
  back: (c) => <G>
    {hills('M0 690Q500 590 960 650Q1400 580 1920 660V760H0Z', X.greenDark, 0.7)}
    {[60, 880, 1040, 1860].map((x, i) => <Tree key={x} x={x} y={690} s={1 + (i % 2) * 0.3} tone={i % 2} />)}
    {[[160, X.cream, X.wheatDark, 300], [520, X.paint, X.roofRed, 260], [1200, X.towerTan, X.roofBrown, 280], [1540, X.cream, X.wheatDark, 300]].map(([x, wall, roof, w], i) => <House key={x as number} x={x as number} y={720 + (i % 2) * 10} w={w as number} wall={wall as string} roof={roof as string} night={c.night} seed={i} />)}
    <Smoke x={720} y={520} t={c.t} n={5} />
    <Ground top={720} fill={c.snow ? X.snow : X.dirt} edge={X.dirtDark} />
    <path d="M640 1080Q860 860 900 730h120Q1060 860 1280 1080Z" fill={c.snow ? X.snowShade : X.sandLight} stroke="none" opacity=".7" />
    {/* the big tree and the well in the middle of the square */}
    <Tree x={960} y={800} s={2} />
    <path d="M860 806q100 30 200 0v26q-100 30 -200 0Z" fill={X.trunk} strokeWidth="3" /><path d="M880 832v20M1040 832v20" strokeWidth="7" />
    <g transform="translate(1330 840)"><ellipse cx="4" cy="26" rx="90" ry="14" fill={C.ink} stroke="none" opacity=".15" /><path d="M-56 -120V0M56 -120V0" stroke={C.ink} strokeWidth="14" /><path d="M-56 -120V0M56 -120V0" stroke={X.trunk} strokeWidth="7" /><path d="M-84 -120L0 -170 84 -120Z" fill={X.roofRed} /><path d="M-62 -90H62" stroke={X.trunkDark} strokeWidth="8" /><path d="M-70 -26Q0 -44 70 -26V20Q0 36 -70 20Z" fill={X.rockLight} /><ellipse cx="0" cy="-26" rx="70" ry="13" fill={X.tyre} strokeWidth="3" /></g>
    {/* a market stall */}
    <g transform="translate(540 850)"><path d="M-110 0v-130M110 0v-130" strokeWidth="7" /><path d="M-130 -130h260l20 40h-300Z" fill={X.red} />{row(6).map((i) => <path key={i} d={`M${-108 + i * 44} -130l${-8 + i * 3} 40`} stroke={X.paint} strokeWidth="9" opacity=".8" />)}<path d="M-116 -50h232v50h-232Z" fill={X.trunk} /><path d="M-100 -50q14 -22 28 0q14 -22 28 0q14 -22 28 0" fill={X.yellow} strokeWidth="3" /><path d="M10 -50q16 -24 32 0q16 -24 32 0" fill={X.red} strokeWidth="3" /></g>
    <Fence x0={-10} x1={150} y={790} kind="rail" h={46} /><Fence x0={1850} x1={1930} y={790} kind="rail" h={46} />
    {[[780, 880], [840, 892]].map(([x, y], i) => <g key={i} transform={`translate(${x + Math.sin(c.t * 1.3 + i * 2) * 10} ${y})`}><ellipse rx="17" ry="12" fill={i ? X.paint : X.brick} strokeWidth="3" /><circle cx="15" cy="-12" r="7" fill={i ? X.paint : X.brick} strokeWidth="3" /><path d="M-4 12v8M5 12v8" strokeWidth="3" /></g>)}
  </G>,
};

const stadium: SceneArt = {
  back: (c) => { const dot = [X.red, X.blue, X.paint, X.yellow, X.teal, X.plum]; return <G>
    <path d="M0 0H1920V760H0Z" fill={c.night ? '#1f2a40' : X.towerDark} stroke="none" opacity=".35" />
    {/* two tiers of stands curving round, filled with a crowd of dots */}
    {[[150, 430, 0.8], [440, 700, 1]].map(([y0, y1, s], tier) => <g key={tier}>
      <path d={`M-20 ${y0 + 60}Q960 ${y0 - 60} 1940 ${y0 + 60}V${y1 + 40}Q960 ${y1 - 60} -20 ${y1 + 40}Z`} fill={tier ? X.towerGrey : X.towerDark} />
      {row(tier ? 9 : 7).map((r) => row(60).map((i) => { const u = i / 59, x = -10 + u * 1940, bend = 4 * u * (1 - u), y = y0 + 80 - bend * 110 + r * ((y1 - y0 - 40) / (tier ? 9 : 7)); return <circle key={`${r}-${i}`} cx={x + (r % 2) * 16} cy={y + (Math.sin(c.t * 5 + i * 1.7 + r) > 0.7 ? -5 : 0)} r={9 * s} fill={dot[(i * 7 + r * 3) % 6]} stroke="none" opacity=".9" />; }))}
      <path d={`M-20 ${y1 + 40}Q960 ${y1 - 60} 1940 ${y1 + 40}`} fill="none" stroke={X.paint} strokeWidth="12" />
    </g>)}
    {/* floodlights */}
    {[200, 1720].map((x, i) => <g key={x}><path d={`M${x} 200V40`} strokeWidth="10" /><path d={`M${x - 70} 40h140v-70h-140Z`} fill={X.steelDark} />{row(8).map((k) => <circle key={k} cx={x - 52 + (k % 4) * 35} cy={-12 + Math.floor(k / 4) * 32} r="12" fill={X.lit} strokeWidth="2.5" />)}<path d={`M${x - 70} 40L${i ? 900 : 300} 760h${i ? 720 : 720}L${x + 70} 40Z`} fill={X.lit} stroke="none" opacity=".07" /></g>)}
    <Ground top={740} fill={c.snow ? X.snow : X.green} />
    {row(8).map((i) => <path key={i} d={`M${i * 250 - 40} 740l-120 340h220l40 -340Z`} fill={X.greenDark} stroke="none" opacity={i % 2 ? 0.35 : 0} />)}
    {/* stage, truss, blank screen, speaker stacks */}
    <path d="M560 760V700H1360v60Z" fill={X.tyre} /><path d="M560 700L620 660H1300L1360 700Z" fill={X.steelDark} />
    <path d="M620 660V330M1300 660V330M600 330H1320M600 370H1320" fill="none" stroke={C.ink} strokeWidth="12" /><path d="M620 660V330M1300 660V330M600 330H1320M600 370H1320" fill="none" stroke={X.steel} strokeWidth="5" />{row(17).map((i) => <path key={i} d={`M${620 + i * 40} 368l20 -36 20 36`} fill="none" strokeWidth="3" />)}
    <path d="M700 400H1220V640H700Z" fill="#26324a" /><path d="M700 400H900L700 600Z" fill={C.white} stroke="none" opacity=".06" />
    {row(5).map((i) => <g key={i}><path d={`M${680 + i * 140} 370v18l-12 20h24l-12 -20`} fill={X.steelDark} strokeWidth="3" /><path d={`M${668 + i * 140} 408L${610 + i * 150} 660h130L${692 + i * 140} 408Z`} fill={[X.red, X.lit, X.blue, X.lit, X.red][i]} stroke="none" opacity={0.08 + 0.03 * Math.sin(c.t * 2 + i)} /></g>)}
    {[470, 1370].map((x) => <g key={x}><path d={`M${x} 760V560h90v200Z`} fill={X.tyre} />{row(3).map((k) => <circle key={k} cx={x + 45} cy={594 + k * 62} r="22" fill={X.steelDark} strokeWidth="3" />)}</g>)}
    <path d="M900 700v-70h120v70Z" fill={X.trunk} strokeWidth="3" /><path d="M960 630v-30" strokeWidth="4" /><circle cx="960" cy="596" r="7" fill={X.steelDark} />
    <Fence x0={-10} x1={1930} y={830} kind="barrier" h={56} />
  </G>; },
};

const bridge: SceneArt = {
  back: (c) => <G>
    <g opacity=".5">{[1300, 1420, 1520, 1650, 1780].map((x, i) => <path key={x} d={`M${x} 640V${470 + (i % 3) * 50}h${90}V640Z`} fill={X.towerGrey} stroke="none" />)}</g>
    {hills('M0 640Q300 600 520 640H0ZM1200 640Q1560 610 1920 630V660H1200Z', X.greenDark, 0.8)}
    <path d="M0 640H1920V860H0Z" fill={X.water} stroke="none" />
    {/* suspension bridge crossing from the near left to the far right */}
    {[[520, 150, 1], [1280, 330, 0.56]].map(([x, top, s]) => <g key={x}><path d={`M${x - 46 * s} 720V${top}h${30 * s}V720ZM${x + 16 * s} 720V${top}h${30 * s}V720Z`} fill={X.rust} /><path d={`M${x - 46 * s} ${top + 60 * s}h${92 * s}v${30 * s}h${-92 * s}ZM${x - 46 * s} ${top + 260 * s}h${92 * s}v${30 * s}h${-92 * s}Z`} fill={X.rust} strokeWidth="3" /><path d={`M${x + 28 * s} ${top}h${18 * s}V720h${-18 * s}Z`} fill={C.ink} stroke="none" opacity=".2" /><path d={`M${x - 70 * s} 760h${140 * s}v${-50 * s}h${-140 * s}Z`} fill={X.concrete} /></g>)}
    <path d="M-40 420Q260 560 520 160Q900 640 1280 334Q1500 500 1940 520" fill="none" stroke={C.ink} strokeWidth="11" /><path d="M-40 420Q260 560 520 160Q900 640 1280 334Q1500 500 1940 520" fill="none" stroke={X.rust} strokeWidth="5" />
    {row(30).map((i) => { const x = 20 + i * 64; const cab = x < 520 ? 420 + (x + 40) / 560 * 0 + (-260) * ((x + 40) / 560) ** 2 + 140 * ((x + 40) / 560) * (1 - (x + 40) / 560) * 4 * 0.5 : x < 1280 ? 160 + (334 - 160) * ((x - 520) / 760) + 4 * ((x - 520) / 760) * (1 - (x - 520) / 760) * 190 : 334 + (520 - 334) * ((x - 1280) / 660); const deck = 600 - (x / 1920) * 30; return cab < deck ? <path key={i} d={`M${x} ${cab}V${deck}`} stroke={X.rustDark} strokeWidth="3" /> : null; })}
    <path d="M-40 600L1940 568v26L-40 640Z" fill={X.rust} /><path d="M-40 618L1940 584" stroke={X.rustDark} strokeWidth="4" />
    {row(6).map((i) => <rect key={i} x={((i * 330 + c.t * (30 + i * 6)) % 2000) - 40} y={578 - i} width={36 - i * 2} height={16} rx="4" fill={[X.red, X.paint, X.blue, X.yellow, X.steel, X.teal][i]} strokeWidth="2.5" />)}
    {row(16).map((i) => <path key={i} d={`M${((i * 173 + c.t * 16) % 2000) - 40} ${676 + (i % 6) * 30}h${40 + (i % 4) * 20}`} stroke={X.waterLight} strokeWidth="4" opacity=".55" />)}
    <g transform={`translate(${1700 - ((c.t * 18) % 2200)} 780)`}><path d="M-130 0h260l-20 34h-220Z" fill={X.red} /><path d="M-90 0v-30h150v30M-10 -30v-34h40v34" fill={X.paint} strokeWidth="3" /><path d="M-70 -30v-20M-30 -30v-20" strokeWidth="5" /></g>
    {/* near bank: grass, a path, a bench and a lamp */}
    <path d="M0 850Q960 830 1920 850V1080H0Z" fill={c.snow ? X.snow : X.green} /><path d="M0 930Q960 900 1920 930V1010Q960 980 0 1010Z" fill={c.snow ? X.snowShade : X.sandLight} strokeWidth="3" />
    <Fence x0={-10} x1={1930} y={858} kind="rail" h={50} />
    <Lamp x={1520} y={900} night={c.night} arm={-1} />
    <g transform="translate(360 900)"><path d="M-90 -70h180v24h-180ZM-96 -34h192v18h-192Z" fill={X.trunk} strokeWidth="3" /><path d="M-76 -16V0M76 -16V0M-76 -70v36M76 -70v36" strokeWidth="7" /></g>
    <Tree x={120} y={880} s={1.5} tone={1} />
  </G>,
  front: () => <G><Tree x={1900} y={1110} s={2.2} /></G>,
};

const oil: SceneArt = {
  back: (c) => { const jack = (x: number, y: number, s: number, ph: number) => { const a = Math.sin(c.t * 1.6 + ph) * 16; return <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><ellipse cx="0" cy="4" rx="150" ry="12" fill={C.ink} stroke="none" opacity=".15" /><path d="M-30 0L0 -150 30 0M-18 -60h36" fill="none" stroke={C.ink} strokeWidth="14" /><path d="M-30 0L0 -150 30 0M-18 -60h36" fill="none" stroke={X.steelDark} strokeWidth="7" /><g transform={`rotate(${a} 0 -150)`}><path d="M-150 -160H110v22H-150Z" fill={X.red} /><path d="M-150 -176q-40 26 0 70Z" fill={X.red} /><path d="M100 -170v40h40v-40Z" fill={X.tyre} strokeWidth="3" /></g><path d={`M${-150 * Math.cos(a * Math.PI / 180) - 14} ${-150 - 150 * Math.sin(a * Math.PI / 180) + 30}V-10`} strokeWidth="5" /><path d="M-176 0v-22h36v22Z" fill={X.steel} strokeWidth="3" /><path d="M70 0v-56h70v56Z" fill={X.blue} strokeWidth="3" /></g>; }; return <G>
    {hills('M0 690Q400 620 900 660Q1400 600 1920 670V760H0Z', X.sandShade, 0.7)}
    {/* derrick, tanks, flare */}
    <path d="M1180 700L1250 250h40L1360 700" fill="none" strokeWidth="9" />{row(6).map((i) => <path key={i} d={`M${1192 + i * 11} ${630 - i * 70}h${156 - i * 22}l${-146 + i * 22} 70`} fill="none" strokeWidth="5" />)}<path d="M1240 250h60v-30h-60Z" fill={X.steelDark} />
    {[[1440, 150], [1610, 130]].map(([x, w], i) => <g key={x}><path d={`M${x} 700V580h${w}V700Z`} fill={i ? X.paint : X.steel} /><ellipse cx={x + w / 2} cy={580} rx={w / 2} ry="16" fill={i ? X.concrete : X.steelDark} strokeWidth="3" /><path d={`M${x + w * 0.74} 584h${w * 0.26}V700h${-w * 0.26}Z`} fill={C.ink} stroke="none" opacity=".15" /><path d={`M${x + 14} 596V700`} strokeWidth="4" /></g>)}
    <path d="M1800 700V380" stroke={C.ink} strokeWidth="14" /><path d="M1800 700V380" stroke={X.steel} strokeWidth="7" /><circle cx="1800" cy="340" r={70 + Math.sin(c.t * 9) * 6} fill={X.lit} stroke="none" opacity=".2" /><path d={`M1778 380Q1764 330 ${1800 + Math.sin(c.t * 8) * 8} ${270 + Math.sin(c.t * 11) * 8}Q1836 330 1822 380Z`} fill={X.yellow} strokeWidth="3" /><path d={`M1790 380Q1786 350 ${1800 + Math.sin(c.t * 8) * 4} 318Q1814 350 1810 380Z`} fill={X.paint} stroke="none" />
    <Smoke x={1800} y={250} t={c.t} n={5} s={1.2} colour={X.rockDark} />
    <Ground fill={c.snow ? X.snow : X.sand} edge={X.sandShade} />
    {hills('M0 760Q500 730 960 770Q1400 740 1920 780V830Q1400 790 960 820Q500 780 0 810Z', X.sandLight, 0.6)}
    <path d="M0 800H1180" stroke={C.ink} strokeWidth="16" /><path d="M0 800H1180" stroke={X.steel} strokeWidth="9" />{row(6).map((i) => <path key={i} d={`M${100 + i * 190} 788v24`} strokeWidth="5" />)}<path d="M1180 800V700" stroke={C.ink} strokeWidth="16" /><path d="M1180 800V700" stroke={X.steel} strokeWidth="9" /><circle cx="640" cy="800" r="16" fill={X.red} strokeWidth="3" />
    {jack(420, 760, 0.7, 0)}{jack(900, 772, 0.9, 2)}
    <Car x={1520} y={862} s={1.5} colour={X.paint} kind="pickup" flip />
    {[[200, 900], [1100, 960], [1760, 930]].map(([x, y], i) => <path key={i} d={`M${x - 60} ${y}q30 -20 60 -6q40 -18 70 6Z`} fill={X.sandShade} stroke="none" />)}
  </G>; },
};

const mine: SceneArt = {
  back: (c) => <G>
    {hills('M0 700L300 360 520 480 760 250 1040 520 1300 400 1920 660V760H0Z', X.rock)}
    {hills('M760 250L1040 520 900 560 820 420ZM300 360L520 480 420 560ZM1300 400L1920 660H1600Z', X.rockDark, 0.6)}
    <path d="M330 420l40 30 50 -14M800 320l30 50 60 10M1340 450l60 20 40 40" fill="none" strokeWidth="3" opacity=".5" />
    {/* headframe with its winding wheel */}
    <path d="M1380 700V330h110V700M1380 330L1210 700M1380 450h110M1380 570h110M1380 450l110 120M1490 450l-110 120" fill="none" stroke={C.ink} strokeWidth="13" /><path d="M1380 700V330h110V700M1380 330L1210 700M1380 450h110M1380 570h110M1380 450l110 120M1490 450l-110 120" fill="none" stroke={X.steelDark} strokeWidth="6" />
    <g transform={`rotate(${c.t * 50} 1435 300)`}><circle cx="1435" cy="300" r="50" fill="none" stroke={C.ink} strokeWidth="12" /><circle cx="1435" cy="300" r="50" fill="none" stroke={X.rust} strokeWidth="5" />{row(4).map((i) => <path key={i} d="M1435 250V350" stroke={X.rust} strokeWidth="5" transform={`rotate(${i * 45} 1435 300)`} />)}</g>
    <path d="M1470 270L1700 700" strokeWidth="3" /><path d="M1620 700V560h220v140Z" fill={X.brick} /><path d="M1600 560L1640 510H1840L1870 560Z" fill={X.roofGrey} /><rect x={1660} y={600} width={50} height={46} fill={c.night ? X.lit : X.glassDark} strokeWidth="3" />
    {/* spoil heaps */}
    {hills('M40 720Q200 520 380 720Z', X.rockDark)}{hills('M210 720Q300 610 400 720Z', X.tyre, 0.5)}
    <Ground fill={c.snow ? X.snow : X.dirt} edge={X.dirtDark} />
    {/* timbered portal in the hillside */}
    <path d="M620 740L700 500H1020L1100 740Z" fill={X.rockDark} /><path d="M740 740V560h240v180Z" fill={X.tyre} />
    <path d="M740 740V560M980 740V560M720 560H1000" stroke={C.ink} strokeWidth="30" /><path d="M740 740V560M980 740V560M720 560H1000" stroke={X.trunk} strokeWidth="20" /><path d="M740 600v100M980 610v90M780 560h160" stroke={X.trunkDark} strokeWidth="3" />
    <circle cx="860" cy="596" r={40 + Math.sin(c.t * 8) * 3} fill={X.lit} stroke="none" opacity=".16" /><path d="M850 610h20v-22h-20Z" fill={X.lit} strokeWidth="3" /><path d="M860 588v-22" strokeWidth="3" />
    {/* rails and an ore cart */}
    <path d="M800 740L560 1080M920 740L1160 1080" stroke={C.ink} strokeWidth="12" /><path d="M800 740L560 1080M920 740L1160 1080" stroke={X.steel} strokeWidth="5" />{row(8).map((i) => { const k = (i + 1) / 9, e = k * k; return <path key={i} d={`M${790 - 250 * e} ${740 + 340 * e}H${930 + 250 * e}`} stroke={X.trunkDark} strokeWidth={5 + e * 8} />; })}
    <g transform="translate(1180 860)"><ellipse cx="0" cy="4" rx="110" ry="10" fill={C.ink} stroke="none" opacity=".16" /><path d="M-90 -40L-70 -110H70L90 -40Z" fill={X.rust} /><path d="M-70 -110q20 -40 60 -30q30 -30 60 -4q30 4 20 34Z" fill={X.rockDark} /><path d="M-84 -66h168" strokeWidth="3" opacity=".5" /><circle cx="-50" cy="-22" r="22" fill={X.tyre} /><circle cx="50" cy="-22" r="22" fill={X.tyre} /></g>
    {[[360, 880], [1560, 920], [240, 990]].map(([x, y], i) => <path key={i} d={`M${x - 50} ${y}l20 -34 30 -8 34 20 16 22Z`} fill={i % 2 ? X.rock : X.rockDark} strokeWidth="3" />)}
  </G>,
};

const desert: SceneArt = {
  back: (c) => <G>
    {/* far mesas */}
    {hills('M100 640V520h60v-40h220v50h80v110ZM1300 640V480h90v-60h260v80h70v140Z', X.sandShade, 0.7)}
    {hills('M380 480v50h80v110h-60V540h-60ZM1650 420v80h70v140h-50V520h-60Z', X.rustDark, 0.3)}
    <path d="M160 560h280M1390 520h300M1390 580h320" stroke={X.rust} strokeWidth="4" opacity=".4" />
    {/* dunes, each with a lit face and a shaded slip face */}
    {hills('M0 700Q300 560 640 660Q900 580 1240 650Q1560 570 1920 660V800H0Z', X.sandLight)}
    {hills('M640 660Q900 580 1240 650Q1000 640 820 720ZM1240 650Q1560 570 1920 660Q1700 650 1500 730Z', X.sandShade, 0.8)}
    <Ground top={760} fill={c.snow ? X.snow : X.sand} />
    {hills('M0 780Q420 700 900 800Q1300 720 1920 800V900Q1300 800 900 880Q420 790 0 860Z', X.sandLight)}
    {hills('M900 800Q1300 720 1920 800Q1500 790 1200 860Z', X.sandShade, 0.7)}
    {row(9).map((i) => <path key={i} d={`M${60 + i * 220} ${900 + (i % 3) * 50}q40 -14 80 0q40 14 80 0`} fill="none" stroke={X.sandShade} strokeWidth="4" opacity=".7" />)}
    {/* an oasis far off, and a caravan on the ridge */}
    <ellipse cx="420" cy="700" rx="110" ry="10" fill={X.water} strokeWidth="3" />{[340, 400, 480].map((x, i) => <Tree key={x} x={x} y={698} s={0.5 + i * 0.08} kind="palm" tone={i % 2} />)}
    {row(5).map((i) => <g key={i} transform={`translate(${1180 + i * 70 + ((c.t * 4) % 70)} ${716 - i * 4})`} stroke="none" fill={X.rustDark} opacity=".8"><path d="M-20 0v-22q0 -12 14 -12q4 -12 14 0q12 0 12 12v22h-6v-16h-28v16Z" /><path d="M18 -30v-16l8 -4v10" /></g>)}
    {/* rocks, dry brush, a signless post */}
    {[[300, 900], [1730, 940]].map(([x, y], i) => <g key={i}><path d={`M${x - 90} ${y}l20 -70 60 -30 70 30 30 70Z`} fill={X.rust} /><path d={`M${x + 10} ${y - 100}l70 30 30 70h-60Z`} fill={C.ink} stroke="none" opacity=".18" /><path d={`M${x - 50} ${y - 40}l40 -10 20 30`} fill="none" strokeWidth="3" opacity=".5" /></g>)}
    {[[700, 940], [1100, 1000], [1750, 900]].map(([x, y], i) => <path key={i} d={`M${x} ${y}l-22 -40M${x} ${y}l-6 -50M${x} ${y}l14 -44M${x} ${y}l30 -30`} stroke={X.wheatDark} strokeWidth="5" />)}
    {row(3).map((i) => <path key={i} d={`M${(1020 + i * 80 + c.t * 20) % 2000} ${300 + i * 40}q10 -12 20 0q10 -12 20 0`} fill="none" strokeWidth="3" />)}
  </G>,
  front: () => <G><path d="M-20 1080l20 -120 70 -50 90 40 40 130Z" fill={X.rust} /><path d="M70 910l90 40 40 130h-80Z" fill={C.ink} stroke="none" opacity=".18" /></G>,
};

const mountains: SceneArt = {
  back: (c) => <G>
    {/* three ranges, nearer ones darker, snow on the lit side */}
    {hills('M0 640L260 330 480 520 760 180 1060 500 1340 300 1640 520 1920 380V760H0Z', X.snowShade)}
    {hills('M760 180L900 330 820 380 740 320 660 400 620 350ZM1340 300L1450 380 1380 420 1300 380 1240 420ZM260 330L360 420 290 440 230 420 170 450Z', X.snow)}
    {hills('M760 180L1060 500 900 520 860 360ZM1340 300L1640 520 1480 540 1420 400ZM260 330L480 520 380 540Z', X.towerDark, 0.3)}
    <path d="M0 640L260 330 480 520 760 180 1060 500 1340 300 1640 520 1920 380" fill="none" />
    {hills('M0 700L200 560 420 660 700 520 980 680 1260 560 1560 680 1920 580V780H0Z', X.rockDark, 0.75)}
    {row(26).map((i) => <Tree key={i} x={20 + i * 76} y={716 + (i % 3) * 10} s={0.5 + (i % 4) * 0.08} kind="pine" tone={i % 2} />)}
    <Ground top={720} fill={X.snow} />
    {/* frozen lake, cabin with smoke */}
    <ellipse cx="620" cy="800" rx="420" ry="46" fill={X.waterLight} strokeWidth="3" /><path d="M360 790l120 16M640 776l160 30M520 820l90 -12" stroke={C.white} strokeWidth="4" opacity=".8" />
    <g transform="translate(1380 800)"><ellipse cx="0" cy="6" rx="190" ry="14" fill={X.snowShade} stroke="none" /><path d="M-150 0V-110H150V0Z" fill={X.trunk} />{row(5).map((i) => <path key={i} d={`M-150 ${-22 - i * 22}H150`} stroke={X.trunkDark} strokeWidth="4" />)}<path d="M-180 -106L0 -210 180 -106Z" fill={X.snow} /><path d="M0 -210L180 -106H110Z" fill={X.snowShade} stroke="none" /><path d="M70 -150v-60h36v80Z" fill={X.rock} /><path d="M-30 0v-70h56v70Z" fill={X.door} strokeWidth="3" /><rect x={-120} y={-80} width={56} height={44} fill={X.lit} strokeWidth="3" /><rect x={64} y={-80} width={56} height={44} fill={X.lit} strokeWidth="3" /><circle cx="-92" cy="-58" r="60" fill={X.lit} stroke="none" opacity=".12" /></g>
    <Smoke x={1468} y={586} t={c.t} n={5} />
    {/* drifts and tracks in the snow */}
    {hills('M0 860Q400 820 900 870Q1400 830 1920 880V940Q1400 880 900 920Q400 870 0 910Z', X.snowShade, 0.7)}
    {row(12).map((i) => <ellipse key={i} cx={760 + i * 44} cy={960 + Math.sin(i) * 8 + i * 4} rx="12" ry="6" fill={X.snowShade} stroke="none" />)}
    {row(40).map((i) => <circle key={i} cx={(i * 211 + Math.sin(c.t + i) * 20) % 1920} cy={(i * 97 + c.t * 60) % 700} r={2 + (i % 3)} fill={C.white} stroke="none" opacity=".8" />)}
  </G>,
  front: () => <G><Tree x={90} y={1120} s={2.6} kind="pine" /><Tree x={1840} y={1130} s={3} kind="pine" tone={1} /></G>,
};

export const COUNTRY: Record<string, SceneArt> = {
  farm_field: farm, airport_apron: airport, border_crossing: border, military_base: military, battlefield_open: battlefield,
  trench_line: trench, refugee_road: refugee, village_square: village, rally_stadium: stadium, bridge, oil_field: oil,
  mine_entrance: mine, desert, mountains_snow: mountains,
};
