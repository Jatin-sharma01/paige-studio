import {C} from './theme';
import {Car, Ground, Lamp, Tree, X, row, type Ctx} from './ExteriorKit';
import type {SceneArt} from './ExteriorScenes';

// Capitol and container port. Generic buildings, not portraits of real ones. Same rules as the other scene files.
const G: React.FC<{children: React.ReactNode}> = ({children}) => <g stroke={C.ink} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">{children}</g>;
const col = (x: number, y0: number, y1: number, w = 26) => <g key={x}><path d={`M${x} ${y0}h${w}V${y1}h${-w}Z`} fill={X.paint} strokeWidth="3" /><path d={`M${x + w * 0.66} ${y0}V${y1}`} stroke={X.stoneShade} strokeWidth={w * 0.26} /><path d={`M${x - 5} ${y0}h${w + 10}M${x - 5} ${y1}h${w + 10}`} strokeWidth="7" stroke={X.paint} /><path d={`M${x - 5} ${y0 - 3.5}h${w + 10}M${x - 5} ${y1 + 3.5}h${w + 10}`} strokeWidth="2.5" /></g>;

const capitol: SceneArt = {
  back: (c) => { const win = (x: number, y: number, h: number, lit: boolean) => <g key={`${x}-${y}`}><rect x={x} y={y} width={40} height={h} fill={lit ? X.lit : X.glassDark} strokeWidth="3" /><path d={`M${x + 20} ${y}v${h}M${x} ${y + h / 2}h40`} stroke={X.paint} strokeWidth="3" /><path d={`M${x - 8} ${y - 12}h56l-28 -16Z`} fill={X.paint} strokeWidth="2.5" /><path d={`M${x - 6} ${y + h}h52`} stroke={X.paint} strokeWidth="7" /></g>; return <G>
    {[40, 180, 1740, 1880].map((x, i) => <Tree key={x} x={x} y={712} s={1.3 + (i % 2) * 0.3} tone={i % 2} />)}
    {/* wings with pilasters and tall windows, end pavilions */}
    <path d="M250 700V440H1670V700Z" fill={X.stoneWarm} /><path d="M230 440H1690v-26H230Z" fill={X.paint} /><path d="M250 414v-22H1670v22" fill={X.stoneWarm} strokeWidth="3" />{row(48).map((i) => <path key={i} d={`M${262 + i * 29.6} 414v-22`} strokeWidth="2.5" opacity=".45" />)}
    <path d="M250 650H1670v50H250Z" fill={X.stoneShade} strokeWidth="3" />
    {row(10).map((i) => { const x = 300 + i * 132 + (i > 4 ? 60 : 0); if (i === 4 || i === 5) return null; return <g key={i}>{win(x, 476, 90, c.night && i % 2 === 0)}{win(x, 590, 50, false)}<path d={`M${x - 34} 440v210h14V440Z`} fill={X.paint} strokeWidth="2.5" /></g>; })}
    {[[190, 330], [1590, 1730]].map(([x0, x1], i) => <g key={i}><path d={`M${x0} 700V420H${x1}V700Z`} fill={X.stoneWarm} /><path d={`M${x1 - 30} 420h30V700h-30Z`} fill={C.ink} stroke="none" opacity=".13" /><path d={`M${x0 - 12} 420H${x1 + 12}L${(x0 + x1) / 2} 360Z`} fill={X.paint} />{col(x0 + 14, 440, 650, 20)}{col(x1 - 34, 440, 650, 20)}{win((x0 + x1) / 2 - 20, 470, 110, c.night)}<path d={`M${x0} 650H${x1}v50H${x0}Z`} fill={X.stoneShade} strokeWidth="3" /></g>)}
    {/* drum and dome */}
    <path d="M780 360V250H1140V360Z" fill={X.stoneWarm} /><path d="M1080 250h60V360h-60Z" fill={C.ink} stroke="none" opacity=".13" />
    {row(11).map((i) => col(796 + i * 31.5, 262, 348, 14))}
    <path d="M764 360H1156v-16H764ZM770 250H1150v-18H770Z" fill={X.paint} strokeWidth="3" />
    <path d="M790 232Q790 70 960 60Q1130 70 1130 232Z" fill={X.paint} /><path d="M1010 64Q1130 84 1130 232H1060Q1066 110 1010 64Z" fill={C.ink} stroke="none" opacity=".13" />
    {[-3, -2, -1, 0, 1, 2, 3].map((k) => <path key={k} d={`M${960 + k * 50} 232Q${960 + k * 46} 110 ${960 + k * 14} 62`} fill="none" stroke={X.stoneShade} strokeWidth="4" />)}
    <path d="M924 62V20h72v42" fill={X.stoneWarm} />{[934, 954, 974].map((x) => <path key={x} d={`M${x} 56V28h10v28Z`} fill={X.glassDark} strokeWidth="2" />)}<path d="M914 20h92l-46 -44Z" fill={X.paint} /><path d="M960 -24v-30" strokeWidth="4" />
    {/* portico */}
    <path d="M690 700V430H1230V700Z" fill={X.stoneWarm} /><path d="M700 470H1220V650H700Z" fill={C.ink} stroke="none" opacity=".2" />
    <path d="M664 432L960 330 1256 432Z" fill={X.paint} /><path d="M724 420L960 348 1196 420Z" fill={X.stoneWarm} strokeWidth="3" /><circle cx="960" cy="392" r="18" fill={X.paint} strokeWidth="3" />
    <path d="M674 432H1246v22H674Z" fill={X.paint} strokeWidth="3" />
    {row(8).map((i) => col(712 + i * 68, 462, 646, 30))}
    <path d="M920 650V540q40 -44 80 0v110Z" fill={X.door} strokeWidth="3" /><path d="M960 510V650" strokeWidth="3" />
    {row(6).map((i) => <path key={i} d={`M${660 - i * 26} ${650 + i * 16}H${1260 + i * 26}v16H${660 - i * 26}Z`} fill={i % 2 ? X.stoneShade : X.paint} strokeWidth="3" />)}
    {/* lawn, long pool, path */}
    <Ground top={746} fill={c.snow ? X.snow : X.green} />
    <path d="M500 746H1420L1700 1080H220Z" fill={c.snow ? X.snowShade : X.sandLight} strokeWidth="3" />
    {/* pool sits clear of the centre mark: its near rim ends at y 870, the mark stands at 900 */}<g transform="translate(0 -30)"><path d="M830 790H1090L1130 900H790Z" fill={c.night ? X.waterDark : X.water} /><path d="M830 790H1090L1130 900H790Z" fill="none" stroke={X.paint} strokeWidth="12" /><path d="M830 790H1090L1130 900H790Z" fill="none" strokeWidth="3" />
    <path d="M880 800h160l8 40H872Z" fill={X.paint} stroke="none" opacity=".35" />{row(4).map((i) => <path key={i} d={`M${850 + i * 60 + Math.sin(c.t * 2 + i) * 8} ${850 + (i % 2) * 20}h40`} stroke={X.waterLight} strokeWidth="4" />)}</g>
    {[[300, 800], [1620, 800]].map(([x, y]) => <g key={x}><path d={`M${x - 150} ${y}h300l40 60h-380Z`} fill={c.snow ? X.snow : X.greenDark} strokeWidth="3" /><path d={`M${x - 100} ${y + 30}q50 -24 100 0q50 24 100 0`} fill="none" stroke={c.snow ? X.snowShade : X.red} strokeWidth="8" /></g>)}
    <Lamp x={560} y={800} night={c.night} h={240} /><Lamp x={1360} y={800} night={c.night} h={240} arm={-1} />
  </G>; },
  front: () => <G><Tree x={-10} y={1110} s={2.4} tone={1} /></G>,
};

const boxes = [X.red, X.blue, X.teal, X.yellow, X.rust, X.plum, X.steel];
const crate = (x: number, y: number, i: number, w = 150, h = 62) => <g key={`${x}-${y}`}><rect x={x} y={y} width={w} height={h} fill={boxes[i % 7]} strokeWidth="3" />{row(Math.round(w / 15) - 1).map((k) => <path key={k} d={`M${x + 15 + k * 15} ${y + 7}v${h - 14}`} stroke={C.ink} strokeWidth="2" opacity=".28" />)}</g>;

const port: SceneArt = {
  back: (c) => { const trolley = 1090 + Math.sin(c.t * 0.5) * 140; const drop = 330 + (Math.sin(c.t * 0.7) + 1) * 60; return <G>
    {/* far shore: cranes and tanks, pale */}
    <g opacity=".45" stroke="none" fill={X.towerDark}>{[120, 420, 1560].map((x) => <path key={x} d={`M${x} 640v-150h16v60h150v14h-150v76ZM${x + 150} 550l-60 -70 -74 10v8l70 -4 50 60Z`} />)}<path d="M700 640v-60q40 -20 80 0v60ZM800 640v-50q40 -20 80 0v50Z" /></g>
    <path d="M0 640H1920V880H0Z" fill={c.night ? X.waterDark : X.water} stroke="none" />
    {row(16).map((i) => <path key={i} d={`M${((i * 173 + c.t * 16) % 2000) - 40} ${660 + (i % 6) * 30}h${40 + (i % 4) * 20}`} stroke={X.waterLight} strokeWidth="4" opacity=".55" />)}
    {/* container ship */}
    <path d="M330 790Q300 730 260 700H1500L1470 800Q900 830 330 790Z" fill={X.towerDark} /><path d="M270 708H1498l-6 26H296Z" fill={X.red} stroke="none" /><path d="M330 790Q900 826 1470 800" fill="none" stroke={X.rustDark} strokeWidth="12" />
    <path d="M1260 700V540h170v160Z" fill={X.paint} /><path d="M1390 540h40V700h-40Z" fill={C.ink} stroke="none" opacity=".13" /><path d="M1244 540h202v-30H1260Z" fill={X.paint} />{row(2).map((j) => row(5).map((i) => <rect key={`${i}${j}`} x={1274 + i * 30} y={560 + j * 46} width="20" height="22" fill={c.night ? X.lit : X.glassDark} stroke="none" />))}
    <path d="M1330 510v-60h44v60" fill={X.red} strokeWidth="3" /><path d="M1330 470h44" strokeWidth="6" /><path d="M1296 510v-90M1280 440h32" strokeWidth="4" />
    {row(3).map((j) => row(6 - (j === 2 ? 2 : 0)).map((i) => crate(360 + i * 146 + (j === 2 ? 146 : 0), 638 - j * 62, i * 3 + j * 2, 146)))}
    <path d="M300 700L250 620M250 620v-30" strokeWidth="5" />
    {/* gantry crane on the quay */}
    <path d="M900 880V230M1280 880V230M900 420L1280 560M1280 420L900 560M900 620H1280" fill="none" stroke={C.ink} strokeWidth="24" /><path d="M900 880V230M1280 880V230M900 420L1280 560M1280 420L900 560M900 620H1280" fill="none" stroke={X.yellow} strokeWidth="15" />
    <path d="M560 230H1560v36H560Z" fill={X.yellow} /><path d="M560 248H1560" strokeWidth="2.5" opacity=".4" />{row(19).map((i) => <path key={i} d={`M${590 + i * 52} 266l26 -36 26 36`} fill="none" strokeWidth="3" opacity=".5" />)}
    <path d="M1090 230L1090 110 560 232M1090 110L1560 232" fill="none" stroke={C.ink} strokeWidth="9" /><path d="M1090 230L1090 110 560 232M1090 110L1560 232" fill="none" stroke={X.steelDark} strokeWidth="4" />
    <path d="M1300 266h110v70h-110Z" fill={X.paint} /><rect x={1312} y={278} width={60} height={34} fill={c.night ? X.lit : X.glass} strokeWidth="3" /><circle cx="1090" cy="104" r="7" fill={X.red} stroke="none" opacity={0.5 + 0.5 * Math.sin(c.t * 4)} />
    <path d={`M${trolley - 40} 266h80v26h-80Z`} fill={X.steelDark} strokeWidth="3" /><path d={`M${trolley - 26} 292V${drop}M${trolley + 26} 292V${drop}`} strokeWidth="3" /><path d={`M${trolley - 76} ${drop}h152v12h-152Z`} fill={X.steelDark} strokeWidth="3" /><g transform={`translate(${trolley - 75} ${drop + 12})`}>{crate(0, 0, 2)}</g>
    {/* quay */}
    <path d="M0 850H1920V1080H0Z" fill={c.snow ? X.snow : X.concrete} /><path d="M0 850H1920v22H0Z" fill={X.yellow} strokeWidth="3" />{row(32).map((i) => <path key={i} d={`M${i * 62} 872l22 -22h22l-22 22Z`} fill={C.ink} stroke="none" opacity=".7" />)}
    <path d="M0 950H1920M0 1030H1920" stroke={X.concreteShade} strokeWidth="3" />{row(11).map((i) => <path key={i} d={`M${960 + (i - 5) * 170} 872L${960 + (i - 5) * 330} 1080`} stroke={X.concreteShade} strokeWidth="3" />)}
    <path d="M860 880h80v-18h-80ZM1240 880h80v-18h-80Z" fill={X.steelDark} strokeWidth="3" />
    {[300, 700, 1500].map((x) => <g key={x}><ellipse cx={x + 4} cy={874} rx="34" ry="8" fill={C.ink} stroke="none" opacity=".16" /><path d={`M${x - 16} 872v-30q-12 -6 -12 -16h56q0 10 -12 16v30Z`} fill={X.tyre} /><path d={`M${x} 836Q${x - 60} 800 ${x - 90} 760`} fill="none" stroke={X.canvas} strokeWidth="6" /></g>)}
    {/* stacks on the quay and a reach stacker */}
    {row(3).map((j) => row(2).map((i) => crate(-40 + i * 152, 790 - j * 62, i + j * 3 + 1)))}
    {row(2).map((j) => crate(1700 + j * 20, 790 - j * 62, j + 4, 220))}
    <g transform="translate(540 850)"><ellipse cx="0" cy="4" rx="150" ry="10" fill={C.ink} stroke="none" opacity=".16" /><path d="M-110 -30h200v-50h-60l-20 -50h-70v50h-50Z" fill={X.red} /><path d="M-52 -124h44l14 40h-58Z" fill={X.glass} strokeWidth="3" /><path d="M-40 -90L150 -210" stroke={C.ink} strokeWidth="22" /><path d="M-40 -90L150 -210" stroke={X.yellow} strokeWidth="13" /><path d="M150 -210v60M100 -150h100" strokeWidth="6" /><circle cx="-70" cy="-22" r="26" fill={X.tyre} /><circle cx="50" cy="-22" r="26" fill={X.tyre} /><circle cx="-70" cy="-22" r="9" fill={X.steel} stroke="none" /><circle cx="50" cy="-22" r="9" fill={X.steel} stroke="none" /></g>
    <Car x={1560} y={900} s={1.4} colour={X.paint} kind="truck" flip />
    {row(3).map((i) => <path key={i} d={`M${(400 + i * 90 + c.t * 30) % 2000} ${180 + i * 30 + Math.sin(c.t * 2 + i) * 10}q10 -12 20 0q10 -12 20 0`} fill="none" strokeWidth="3" stroke={X.paint} />)}
  </G>; },
};

export const CIVIC: Record<string, SceneArt> = {capitol_dome: capitol, port_docks: port};
