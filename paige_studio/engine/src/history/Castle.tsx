import {useId} from 'react';
import {C, EXTERIOR_PALETTE as P} from './theme';

// The castle set. Generic western European stone castle of the 1200s (not a portrait of a real building):
// a square great tower behind a curtain wall, a twin-drum gatehouse with a raised portcullis, and a lowered
// drawbridge over a wet moat. Viewpoint: standing on the near bank, eye level about y 770, so every round
// course above the eye bows upward. Light from the upper left; right-hand faces are in shade.
// The whole near bank (y 850 and below) is solid ground, so all five actor marks stand on earth.

const K = P.castle;
const EYE = 770;
const row = (n: number) => Array.from({length: n}, (_, i) => i);
const bow = (y: number, w: number) => -(EYE - y) * 0.085 * (w / 240); // how far a round course lifts in the middle
const arc = (x: number, w: number, y: number) => `M${x} ${y} Q${x + w / 2} ${y + 2 * bow(y, w)} ${x + w} ${y}`;

const Loop: React.FC<{x: number; y: number; h?: number; cross?: boolean}> = ({x, y, h = 70, cross}) => (
  <g>
    <path d={`M${x - 7} ${y}h14v${h}h-14Z${cross ? `M${x - 20} ${y + h * 0.36}h40v12h-40Z` : ''}`} fill={K.dark} strokeWidth="3" />
    <path d={`M${x + 7} ${y}l7 5v${h - 5}l-7 0`} fill={K.stoneDeep} stroke="none" opacity=".6" />
  </g>
);

// A round tower: lit left, shaded right, a projecting parapet on corbels, merlons that follow the curve.
function Drum({x, w, top, bottom, loops = [], courses = 5}: {x: number; w: number; top: number; bottom: number; loops?: [number, number, boolean?][]; courses?: number}) {
  const clip = useId();
  const body = `${arc(x, w, top)} V${bottom} Q${x + w / 2} ${bottom + 2 * bow(bottom, w)} ${x} ${bottom}Z`;
  const ringTop = top - 62;
  const ring = `${arc(x - 14, w + 28, ringTop)} V${top} Q${x + w / 2} ${top + 2 * bow(top, w + 28)} ${x - 14} ${top}Z`;
  const n = Math.max(4, Math.round((w + 28) / 54));
  return <g>
    <defs><clipPath id={clip}><path d={body} /><path d={ring} /></clipPath></defs>
    <path d={body} fill={K.stone} />
    <g clipPath={`url(#${clip})`} stroke="none">
      <rect x={x + w * 0.6} y={ringTop - 60} width={w} height={bottom - ringTop + 140} fill={K.stoneShade} />
      <rect x={x + w * 0.86} y={ringTop - 60} width={w} height={bottom - ringTop + 140} fill={K.stoneDark} opacity=".55" />
      <rect x={x - 20} y={ringTop - 60} width={w * 0.13 + 20} height={bottom - ringTop + 140} fill={K.stoneLight} opacity=".7" />
    </g>
    {row(courses).map((i) => {
      const y = top + 54 + i * ((bottom - top - 80) / courses);
      return <g key={i} fill="none" stroke={K.stoneDark} strokeWidth="3" opacity=".42">
        <path d={arc(x + 3, w - 6, y)} strokeDasharray={`${w * (0.22 + (i % 3) * 0.1)} ${w * 0.18} ${w * 0.3} ${w * 0.1}`} strokeDashoffset={i * 61} />
        <path d={`M${x + w * (0.2 + (i * 0.27) % 0.6)} ${y + bow(y, w) * 0.8}v${(bottom - top - 80) / courses - 4}`} />
      </g>;
    })}
    {/* corbels under the parapet */}
    <path d={arc(x - 6, w + 12, top + 12)} fill="none" stroke={K.stoneDeep} strokeWidth="22" strokeDasharray="15 13" strokeLinecap="butt" opacity=".85" />
    <path d={ring} fill={K.stone} />
    <g clipPath={`url(#${clip})`} stroke="none"><rect x={x + w * 0.6} y={ringTop - 4} width={w} height={70} fill={K.stoneShade} /></g>
    <path d={ring} fill="none" />
    {row(n).map((i) => {
      const u = (i + 0.5) / n;
      const cx = x - 14 + (w + 28) * u;
      const y = ringTop + 4 * bow(ringTop, w + 28) * u * (1 - u);
      return <path key={i} d={`M${cx - 17} ${y + 4}v-36h34v36Z`} fill={u > 0.6 ? K.stoneShade : K.stone} />;
    })}
    {loops.map(([lx, ly, cross], i) => <Loop key={i} x={x + lx} y={top + ly} cross={cross} />)}
    <path d={`M${x} ${bottom - 34} Q${x + w / 2} ${bottom - 34 + 2 * bow(bottom, w)} ${x + w} ${bottom - 34} L${x + w + 16} ${bottom + 6} Q${x + w / 2} ${bottom + 10} ${x - 16} ${bottom + 6}Z`} fill={K.stoneDark} />
  </g>;
}

// A straight run of battlements: merlons on a wall-walk band.
const Battlement: React.FC<{x0: number; x1: number; y: number; fill: string; m?: number; g?: number; h?: number}> = ({x0, x1, y, fill, m = 34, g = 24, h = 34}) => {
  let d = `M${x0} ${y + 16}V${y - h}`;
  for (let x = x0; x < x1 - 4; x += m + g) d += `H${Math.min(x + m, x1)}V${y - h * 0.4}H${Math.min(x + m + g, x1)}V${y - h}`;
  return <path d={`${d}H${x1}V${y + 16}Z`} fill={fill} />;
};

const Torch: React.FC<{x: number; y: number; t: number; seed: number}> = ({x, y, t, seed}) => {
  const f = Math.sin(t * 11 + seed) * 3;
  return <g>
    <circle cx={x} cy={y - 22} r={46 + f} fill={K.flame} opacity=".16" stroke="none" />
    <path d={`M${x - 4} ${y + 30}L${x - 7} ${y}h14l-3 30Z`} fill={K.timberDark} strokeWidth="3" />
    <path d={`M${x - 16} ${y + 26}h20`} stroke={K.iron} strokeWidth="6" />
    <path d={`M${x - 10} ${y}Q${x - 16} ${y - 22} ${x + f * 0.6} ${y - 44 - f}Q${x + 15} ${y - 20} ${x + 10} ${y}Z`} fill={K.flame} strokeWidth="3" />
    <path d={`M${x - 4} ${y - 2}Q${x - 6} ${y - 14} ${x + f * 0.3} ${y - 24}Q${x + 6} ${y - 12} ${x + 4} ${y - 2}Z`} fill={K.flameCore} stroke="none" />
  </g>;
};

export function CastleArchitecture({t, night = false, snow = false}: {t: number; night?: boolean; snow?: boolean}) {
  const wave = (k: number) => Math.sin(t * 2.4 + k) * 9;
  return <g stroke={C.ink} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
    {/* far country, low contrast */}
    <path d="M0 668Q210 610 430 650Q640 600 900 648Q1200 596 1500 646Q1730 606 1920 640V800H0Z" fill={K.forest} stroke="none" opacity=".55" />
    {row(16).map((i) => <path key={i} d={`M${40 + i * 127} ${650 - (i % 3) * 9}l14 -34 14 34Z`} fill={K.forest} stroke="none" opacity=".7" />)}
    <path d="M0 700Q480 668 960 690Q1440 668 1920 700V800H0Z" fill={snow ? P.town.snow : P.land.lawn[0]} stroke="none" />
    {/* rock the castle stands on */}
    <path d="M70 770Q190 700 420 706H1640Q1790 712 1870 770Z" fill={K.rock} />
    <path d="M150 768l70 -44 60 20 44 -30M1590 720l70 20 50 -12 60 36" fill="none" stroke={K.stoneDeep} strokeWidth="3" opacity=".5" />

    {/* great tower (keep): lit front, shaded right side, corner turrets */}
    <path d="M1004 140L1104 118V560H1004Z" fill={K.stoneShade} />
    <path d="M724 140H1004V560H724Z" fill={K.stone} />
    <path d="M724 140h34v420h-34ZM970 140h34v420h-34Z" fill={K.stoneLight} strokeWidth="3" />
    <path d="M724 300H1004" stroke={K.stoneDark} strokeWidth="6" />
    <Battlement x0={716} x1={1012} y={140} fill={K.stone} m={30} g={22} h={32} />
    <path d="M1012 156V108l22 -5v14l18 -4v-14l22 -5v14l18 -4v-14l14 -3v50Z" fill={K.stoneShade} />
    {[[700, 0], [984, 0]].map(([x], i) => <g key={i}>
      <path d={`M${x} 150V58h56v92Z`} fill={i ? K.stoneShade : K.stoneLight} />
      <path d={`M${x - 6} 62V28h18v14h14V28h18v14h12V28h6v34Z`} fill={K.stone} />
      <Loop x={x + 28} y={84} h={36} />
    </g>)}
    <path d="M818 196h44Q866 170 840 160Q814 170 818 196v64h44v-64" fill={K.dark} strokeWidth="3.5" />
    <path d="M906 196h44Q954 170 928 160Q902 170 906 196v64h44v-64" fill={K.dark} strokeWidth="3.5" />
    <path d="M806 264h152" stroke={K.stoneLight} strokeWidth="9" />
    <Loop x={800} y={350} h={64} /><Loop x={930} y={350} h={64} /><Loop x={866} y={430} h={56} />
    <Loop x={1054} y={210} h={56} /><Loop x={1054} y={350} h={60} />
    <path d="M740 210h40m-22 20h34M890 310h44M748 470h46m120 -34h40M770 520h36" stroke={K.stoneDark} strokeWidth="3" opacity=".45" />
    {/* banner on the keep */}
    <path d="M868 108V-12" stroke={K.timberDark} strokeWidth="7" />
    <path d={`M868 -8Q${920 + wave(0)} ${-22 + wave(1) * 0.5} ${968 + wave(1)} ${-2 + wave(2) * 0.6}L${1004 + wave(2)} ${22 + wave(3) * 0.6}L${966 + wave(1)} ${44 + wave(2) * 0.5}Q${920 + wave(0)} ${30 + wave(1) * 0.4} 868 46Z`} fill={K.banner} />
    <path d={`M868 14Q${920 + wave(0)} ${0 + wave(1) * 0.5} ${984 + wave(1)} ${20 + wave(2) * 0.6}`} fill="none" stroke={K.gold} strokeWidth="7" />

    {/* rear wall and the far tower, smaller with distance */}
    <path d="M1300 452L1600 470V722H1300Z" fill={K.stoneShade} />
    <Battlement x0={1300} x1={1604} y={456} fill={K.stoneShade} m={26} g={18} h={26} />
    <path d="M1340 520h40m60 46h36m-110 60h44m96 -30h30" stroke={K.stoneDeep} strokeWidth="3" opacity=".4" />
    <Drum x={1560} w={150} top={420} bottom={736} courses={4} loops={[[62, 60, true], [62, 190]]} />
    {/* a roof inside the walls: the hall */}
    <path d="M1130 452L1210 380H1470L1420 452Z" fill={K.roof} />
    <path d="M1210 380H1470L1420 452" fill="none" />
    <path d="M1236 380l-34 72M1300 380l-34 72M1364 380l-34 72M1428 380l-34 72" stroke={K.roofDark} strokeWidth="3" />
    <path d="M1380 380v-46h30v46" fill={K.stoneShade} />
    {row(4).map((i) => <circle key={i} cx={1396 + i * 7 + Math.sin(t * 0.8 + i) * 6} cy={318 - i * 26 - ((t * 14) % 26)} r={10 + i * 5} fill={P.weather.cloud} stroke="none" opacity={0.5 - i * 0.1} />)}

    {/* left curtain wall with its wall-walk, running from the near tower to the gatehouse */}
    <path d="M400 446H850V742H400Z" fill={K.stone} />
    <path d="M400 446H850V470H400Z" fill={K.stoneLight} stroke="none" />
    <Battlement x0={400} x1={850} y={446} fill={K.stone} />
    <path d="M400 478H850" stroke={K.stoneDark} strokeWidth="5" opacity=".6" />
    <path d="M470 530h62m-30 0v34m120 16h70m-36 0v36m-180 22h56m220 -70h52m-30 0v34M520 680h64m150 -8h60m-250 -100h40" fill="none" stroke={K.stoneDark} strokeWidth="3" opacity=".45" />
    <Loop x={560} y={548} h={60} cross /><Loop x={740} y={548} h={60} cross />
    {/* ivy on the wall */}
    <path d="M610 742Q596 690 618 650Q604 610 632 586Q660 610 650 652Q676 694 664 742Z" fill={K.ivy} strokeWidth="3" />
    <path d="M622 700q10 -14 22 -4M618 660q12 -12 24 0M628 622q8 -10 16 0" fill="none" stroke={K.forest} strokeWidth="3" />
    <path d="M400 708H850L862 748H388Z" fill={K.stoneDark} />

    {/* near corner tower, the biggest thing on the left */}
    <Drum x={150} w={290} top={318} bottom={748} courses={6} loops={[[110, 70, true], [110, 250], [215, 150]]} />
    <path d="M196 748Q170 700 188 652Q176 620 200 604Q226 630 214 664Q236 706 226 748Z" fill={K.ivy} strokeWidth="3" />

    {/* gatehouse: two drum towers and the gate block between them */}
    <path d="M950 388H1196V744H950Z" fill={K.stone} />
    <path d="M950 388H1196V416H950Z" fill={K.stoneLight} stroke="none" />
    <Battlement x0={944} x1={1202} y={388} fill={K.stone} m={32} g={22} h={34} />
    <path d="M950 424H1196" stroke={K.stoneDark} strokeWidth="5" opacity=".6" />
    {/* the gate passage: dark, with the lit courtyard seen through it */}
    <path d="M992 744V584Q1073 470 1154 584V744Z" fill={K.dark} />
    <path d="M1030 744V640Q1073 592 1116 640V744Z" fill={night ? P.sky.night[1] : P.sky.day[1]} stroke="none" />
    <path d="M1030 744V690h86v54Z" fill={night ? K.stoneDark : K.stoneLight} stroke="none" />
    <path d="M1044 690v-30h20v30M1084 744v-34q10 -12 20 0v34" fill={K.stoneShade} stroke={K.stoneDark} strokeWidth="2.5" />
    <path d="M1030 744V640Q1073 592 1116 640V744" fill="none" stroke={K.stoneDeep} strokeWidth="5" />
    {/* raised portcullis: only its iron feet show under the arch */}
    {row(7).map((i) => { const x = 1010 + i * 21; const top = 584 - Math.sin(((x - 992) / 162) * Math.PI) * 54; return <path key={i} d={`M${x} ${top}V602l-6 12h12l-6 -12`} fill={K.iron} stroke={K.iron} strokeWidth="6" />; })}
    <path d="M1000 574H1146" stroke={K.iron} strokeWidth="7" />
    <path d="M992 744V584Q1073 470 1154 584V744" fill="none" stroke={K.stoneLight} strokeWidth="20" />
    <path d="M992 744V584Q1073 470 1154 584V744" fill="none" strokeWidth="4" transform="translate(0 0)" />
    {row(9).map((i) => { const a = Math.PI * (0.14 + i * 0.09); return <path key={i} d={`M${1073 - Math.cos(a) * 74} ${596 - Math.sin(a) * 84}L${1073 - Math.cos(a) * 96} ${590 - Math.sin(a) * 108}`} stroke={K.stoneDark} strokeWidth="3" opacity=".7" />; })}
    {/* chain slots, shield and loops over the gate */}
    <path d="M1004 470h18v40h-18ZM1124 470h18v40h-18Z" fill={K.dark} strokeWidth="3" />
    <path d="M1048 436h50v36Q1073 506 1048 472Z" fill={K.banner} />
    <path d="M1073 438v58M1050 458h46" stroke={K.gold} strokeWidth="6" />
    <Drum x={820} w={150} top={352} bottom={748} courses={5} loops={[[58, 70, true], [58, 230]]} />
    <Drum x={1176} w={150} top={352} bottom={748} courses={5} loops={[[58, 70, true], [58, 230]]} />
    <Torch x={978} y={610} t={t} seed={0} />
    <Torch x={1168} y={610} t={t} seed={2} />

    {/* moat */}
    <path d="M0 800Q300 742 560 748H1500Q1760 746 1920 790V900H0Z" fill={P.land.water[1]} stroke="none" />
    <path d="M190 752h220l-20 96h-180ZM836 752h120l-10 84h-100ZM1190 752h120l-10 84h-100ZM1574 742h124l-12 70h-100Z" fill={K.waterDeep} stroke="none" opacity=".5" />
    <path d="M430 752h390l-6 44h-378Z" fill={K.waterDeep} stroke="none" opacity=".3" />
    {row(14).map((i) => <path key={i} d={`M${((i * 173 + t * 14) % 2000) - 60} ${770 + (i % 5) * 19}h${40 + (i % 4) * 22}`} stroke={P.land.water[2]} strokeWidth="4" opacity=".55" />)}
    {[[300, 826], [640, 806], [1420, 812], [1700, 832]].map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y} rx="22" ry="8" fill={K.ivy} strokeWidth="2.5" /><path d={`M${x} ${y}l16 -6`} stroke={K.forest} strokeWidth="2.5" /></g>)}

    {/* drawbridge: timber deck lowered from the gate to the near bank, hung on two chains */}
    <path d="M1000 744H1146L1262 866H906Z" fill={K.timber} />
    {row(8).map((i) => { const k = (i + 1) / 9; const e = k * k * 0.55 + k * 0.45; return <path key={i} d={`M${1000 - 94 * e} ${744 + 122 * e}H${1146 + 116 * e}`} stroke={K.timberDark} strokeWidth={2.5 + e * 2} />; })}
    <path d="M1000 744L906 866M1146 744L1262 866" stroke={K.timberDark} strokeWidth="12" />
    <path d="M1000 744L906 866M1146 744L1262 866" stroke={K.timberLight} strokeWidth="4" />
    <path d="M906 866H1262v16H906Z" fill={K.timberDark} />
    {[916, 1010, 1160, 1250].map((x) => <circle key={x} cx={x} cy={874} r="4" fill={K.iron} stroke="none" />)}
    <path d="M1013 492L922 858M1133 492L1246 858" fill="none" stroke={K.iron} strokeWidth="8" strokeDasharray="12 7" strokeLinecap="butt" />
    <circle cx={922} cy={858} r="9" fill="none" stroke={K.iron} strokeWidth="5" /><circle cx={1246} cy={858} r="9" fill="none" stroke={K.iron} strokeWidth="5" />

    {/* near bank: the ground everyone stands on, with the road up to the bridge */}
    <path d="M0 872Q470 846 906 866H1262Q1560 850 1920 876V1080H0Z" fill={snow ? P.town.snow : P.land.earth[0]} />
    <path d="M0 872Q470 846 906 866H1262Q1560 850 1920 876V900Q1560 874 1262 890H906Q470 870 0 896Z" fill={snow ? P.town.snowShade : P.land.lawn[1]} stroke="none" />
    <path d="M906 880H1262L1540 1080H600Z" fill={snow ? P.town.snowShade : P.land.sand[0]} stroke="none" />
    <path d="M950 900Q880 990 780 1080M1216 900Q1300 990 1400 1080" fill="none" stroke={P.land.earth[1]} strokeWidth="7" opacity=".45" strokeDasharray="60 26" />
    {[[250, 960], [470, 1010], [700, 940], [1500, 950], [1320, 1030], [1640, 1000], [120, 1040]].map(([x, y], i) => <g key={i}>
      <path d={`M${x} ${y}l8 -26 8 20 10 -30 8 30 12 -18 -2 24Z`} fill={i % 2 ? P.land.lawn[0] : P.land.lawn[1]} stroke="none" />
      <ellipse cx={x + 70} cy={y + 8} rx="16" ry="7" fill={K.rock} strokeWidth="2.5" />
    </g>)}
    {/* reeds at the water's edge */}
    {[[60, 874], [540, 862], [1420, 868], [1840, 876]].map(([x, y], i) => <g key={i} transform={`rotate(${Math.sin(t * 1.5 + i) * 3} ${x} ${y})`}>
      <path d={`M${x} ${y}q-6 -40 -18 -66M${x + 12} ${y}q2 -46 -2 -84M${x + 24} ${y}q8 -36 22 -60`} fill="none" stroke={K.forest} strokeWidth="5" />
      <path d={`M${x + 6} ${y - 86}v-26M${x + 44} ${y - 62}l6 -22`} stroke={K.timberDark} strokeWidth="10" />
    </g>)}
  </g>;
}

// Foreground, drawn over the actors: a hay cart cut by the right edge and a mooring post on the left.
export function CastleForeground() {
  return <g stroke={C.ink} strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round">
    <path d="M1700 842Q1760 760 1850 772Q1900 760 1960 800V930H1700Z" fill={K.hay} />
    <path d="M1730 838q20 -40 60 -44M1800 850q30 -50 80 -52M1766 800l-16 -24M1850 790l10 -26" fill="none" stroke={K.gold} strokeWidth="4" opacity=".8" />
    <path d="M1672 846H1960V962H1690Z" fill={K.timber} />
    <path d="M1672 846H1960M1684 904H1960M1760 848V960M1860 848V960" stroke={K.timberDark} strokeWidth="6" />
    <path d="M1672 880L1540 930" stroke={K.timberDark} strokeWidth="14" /><path d="M1672 880L1540 930" stroke={K.timberLight} strokeWidth="4" />
    <circle cx={1800} cy={990} r="92" fill="none" stroke={C.ink} strokeWidth="26" /><circle cx={1800} cy={990} r="92" fill="none" stroke={K.timber} strokeWidth="16" />
    {row(8).map((i) => <path key={i} d={`M1800 990L${1800 + Math.cos(i * Math.PI / 4 + 0.3) * 84} ${990 + Math.sin(i * Math.PI / 4 + 0.3) * 84}`} stroke={K.timberDark} strokeWidth="9" />)}
    <circle cx={1800} cy={990} r="20" fill={K.iron} />
    <path d="M52 1080V878q0 -18 22 -18t22 18V1080Z" fill={K.timber} />
    <path d="M52 900h44M52 918h44" stroke={K.iron} strokeWidth="7" />
    <path d="M62 940v110M84 950v80" stroke={K.timberDark} strokeWidth="3" opacity=".7" />
    <path d="M96 908Q170 960 150 1080" fill="none" stroke={K.rope} strokeWidth="9" />
    <path d="M0 1080l22 -78 20 50 24 -92 20 76 30 -40 -8 84Z" fill={P.land.lawn[1]} strokeWidth="3" />
  </g>;
}
