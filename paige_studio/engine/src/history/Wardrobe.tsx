import {useId} from 'react';
import type {RigAccessory, RigGarment} from './Cast';
import {C, RIG} from './theme';

// Tailored clothing for the recipe rig. Each garment is its own drawing (cut, collar, fastening, pockets, hem)
// so a judge, a banker and a builder read apart by silhouette before colour. Flat fills, two tones per cloth,
// key light from the left. Coordinates are the rig's torso space: neck near y -268, hip near y -175.
// The chin covers everything above about y -250, so the identifying detail sits below that line.

const hex = (c: string) => {
  const m = /^#([0-9a-f]{6})$/i.exec(c);
  if (!m) return [128, 128, 128];
  const n = parseInt(m[1], 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};
const mix = (a: string, b: string, k: number) => {
  const x = hex(a), y = hex(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('');
};
export const darker = (c: string, k = 0.2) => mix(c, C.ink, k);
export const lighter = (c: string, k = 0.25) => mix(c, '#ffffff', k);
const light = (c: string) => { const [r, g, b] = hex(c); return (r * 0.3 + g * 0.59 + b * 0.11) / 255; };

const ink = {stroke: C.ink, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
const LINEN = RIG.costume.linen;

// The cloth outline of each garment. Suits and uniforms are widest at the shoulder and straight at the hem,
// coats and robes hang, the dress has a waist.
export const garmentBody: Record<RigGarment, string> = {
  shirt: 'M-53 -263 Q-30 -274 0 -274 Q30 -274 53 -263 L51 -116 Q0 -109 -51 -116Z',
  suit_jacket: 'M-58 -262 Q-32 -275 0 -275 Q32 -275 58 -262 L53 -160 L51 -112 Q0 -105 -51 -112 L-53 -160Z',
  long_coat: 'M-57 -263 Q-30 -276 0 -276 Q30 -276 57 -263 L55 -170 L66 -70 Q0 -58 -66 -70 L-55 -170Z',
  robe: 'M-52 -264 Q0 -280 52 -264 Q58 -160 80 -52 Q0 -35 -80 -52 Q-58 -160 -52 -264Z',
  uniform: 'M-59 -260 L-42 -272 H42 L59 -260 L53 -114 Q0 -107 -53 -114Z',
  dress: 'M-42 -266 Q0 -279 42 -266 L36 -202 Q62 -134 82 -76 Q0 -54 -82 -76 Q-62 -134 -36 -202Z',
  apron: 'M-52 -263 Q0 -276 52 -263 L50 -116 Q0 -109 -50 -116Z',
  armour: 'M-54 -262 Q0 -280 54 -262 L48 -176 L56 -114 Q0 -102 -56 -114 L-48 -176Z',
  overalls: 'M-53 -263 Q0 -276 53 -263 L58 -112 Q0 -105 -58 -112Z',
  hoodie: 'M-57 -260 Q0 -277 57 -260 L59 -112 Q0 -105 -59 -112Z',
  lab_coat: 'M-55 -263 Q-30 -276 0 -276 Q30 -276 55 -263 L63 -74 Q30 -66 7 -70 L0 -94 L-7 -70 Q-30 -66 -63 -74Z',
  vest: 'M-52 -263 Q0 -276 52 -263 L50 -116 Q0 -109 -50 -116Z',
};

// What the sleeve is made of: a waistcoat, an apron and overalls show the shirt underneath.
export const sleeveOf = (garment: RigGarment, colour: string) => {
  const under = garment === 'vest' || garment === 'overalls' || garment === 'apron';
  return {
    colour: under ? underShirt(colour) : colour,
    cuff: garment === 'suit_jacket' || garment === 'long_coat' ? LINEN : garment === 'uniform' || garment === 'robe' ? 'trim' : garment === 'hoodie' ? darker(colour, 0.16) : garment === 'armour' ? darker(colour, 0.25) : undefined,
    wide: garment === 'robe',
  };
};
const underShirt = (colour: string) => (light(colour) > 0.8 ? RIG.costume.steel : LINEN);

// A tie that never matches the jacket: the recipe's trim when it names one, else a fixed pick by cloth colour.
const tieColour = (colour: string, trim?: string) => {
  if (trim) return trim;
  const picks = [RIG.costume.red, RIG.costume.gold, RIG.costume.night, RIG.costume.moss, RIG.costume.plum].filter((p) => p !== colour);
  return picks[hex(colour).reduce((a, b) => a + b, 0) % picks.length];
};

const Tie: React.FC<{colour: string; bow?: boolean}> = ({colour, bow}) =>
  bow ? (
    <>
      <path d="M-22 -258 L-3 -249 L-22 -238Z M22 -258 L3 -249 L22 -238Z" fill={colour} strokeWidth={3} {...ink} />
      <rect x={-5} y={-254} width={10} height={11} rx={3} fill={darker(colour, 0.2)} strokeWidth={3} {...ink} />
    </>
  ) : (
    <>
      <path d="M-5 -252 L-9 -220 L0 -207 L9 -220 L5 -252Z" fill={colour} strokeWidth={3} {...ink} />
      <path d="M-7 -264 H7 L5 -251 H-5Z" fill={darker(colour, 0.18)} strokeWidth={3} {...ink} />
      <path d="M-3 -244 L-5 -224" fill="none" stroke={lighter(colour, 0.4)} strokeWidth={2.5} strokeLinecap="round" />
    </>
  );

const Buttons: React.FC<{x: number; ys: number[]; fill: string; r?: number}> = ({x, ys, fill, r = 3.6}) => (
  <>{ys.map((y) => <circle key={y} cx={x} cy={y} r={r} fill={fill} stroke={C.ink} strokeWidth={1.6} />)}</>
);

type Props = {garment: RigGarment; colour: string; trim: string; trimSet: boolean; accessories: RigAccessory[]; skin: string};

export const Garment: React.FC<Props> = ({garment, colour, trim, trimSet, accessories, skin}) => {
  const clip = useId();
  const body = garmentBody[garment];
  const dark = darker(colour, 0.2);
  const deep = darker(colour, 0.42);
  const pale = lighter(colour, 0.28);
  const seam = {fill: 'none', stroke: deep, strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const has = (a: RigAccessory) => accessories.includes(a);
  const neck = has('bow_tie') ? <Tie colour={tieColour(colour, trimSet ? trim : undefined)} bow /> : has('tie') ? <Tie colour={tieColour(colour, trimSet ? trim : undefined)} /> : null;
  const under = underShirt(colour);
  // base cloth, with the shaded side clipped to the garment's own outline
  const cloth = (fill: string) => (
    <>
      <defs><clipPath id={clip}><path d={body} /></clipPath></defs>
      <path d={body} fill={fill} strokeWidth={5} {...ink} />
      <path d="M26 -290 H110 V-20 H38 Q30 -150 26 -290Z" fill={C.ink} opacity={0.13} clipPath={`url(#${clip})`} />
    </>
  );
  const shirtFront = (fill: string) => <path d="M-19 -274 L0 -208 L19 -274Z" fill={fill} strokeWidth={3.5} {...ink} />;
  const lapels = (fill: string, to = -202) => (
    <path d={`M-19 -274 L-36 -262 L-28 -240 L-34 -234 L-2 ${to} L0 -212Z M19 -274 L36 -262 L28 -240 L34 -234 L2 ${to} L0 -212Z`} fill={fill} strokeWidth={3.5} {...ink} />
  );
  switch (garment) {
    case 'suit_jacket':
      return <>
        {cloth(colour)}
        {shirtFront(LINEN)}
        {neck}
        {lapels(dark)}
        <path d="M1 -202 Q5 -160 3 -108" {...seam} />
        <Buttons x={-4} ys={[-184, -162]} fill={deep} />
        <path d="M24 -226 H40 M-42 -152 H-20 M22 -152 H44" {...seam} />
        <path d="M26 -226 L30 -233 L34 -227 L38 -232 L39 -226Z" fill={LINEN} strokeWidth={2} {...ink} />
      </>;
    case 'shirt':
      return <>
        {cloth(colour)}
        <path d="M-51 -132 Q0 -124 51 -132 L51 -116 Q0 -109 -51 -116Z" fill={mix(C.ink, colour, 0.22)} strokeWidth={4} {...ink} />
        <rect x={-8} y={-131} width={16} height={12} rx={2} fill={RIG.costume.gold} strokeWidth={2.5} {...ink} />
        <path d="M0 -246 V-128" {...seam} />
        <Buttons x={0} ys={[-228, -202, -176, -150]} fill={pale} r={3.2} />
        {has('tie') || has('bow_tie') ? neck : null}
        <path d="M-22 -272 L0 -246 L-25 -240Z M22 -272 L0 -246 L25 -240Z" fill={pale} strokeWidth={3.5} {...ink} />
        <path d="M17 -226 H39 V-204 Q28 -198 17 -204Z" fill={colour} stroke={deep} strokeWidth={3} strokeLinejoin="round" />
      </>;
    case 'long_coat':
      return <>
        {cloth(colour)}
        {shirtFront(has('scarf') ? trim : LINEN)}
        {neck}
        {lapels(dark, -196)}
        <path d="M2 -196 Q14 -130 12 -64" {...seam} />
        <path d="M-56 -176 Q0 -166 56 -176 L57 -160 Q0 -150 -57 -160Z" fill={dark} strokeWidth={3.5} {...ink} />
        <rect x={-2} y={-176} width={20} height={17} rx={3} fill={trimSet ? trim : RIG.costume.gold} strokeWidth={3} {...ink} />
        <Buttons x={-16} ys={[-212, -192, -136, -112]} fill={deep} />
        <Buttons x={28} ys={[-212, -192, -136, -112]} fill={deep} />
        <path d="M-52 -128 L-36 -124 M36 -124 L52 -128" {...seam} />
      </>;
    case 'robe':
      return <>
        {cloth(colour)}
        <path d="M-34 -214 Q-48 -130 -58 -52 M34 -214 Q48 -130 58 -52 M-20 -150 Q-26 -96 -30 -46 M22 -150 Q28 -96 32 -46" {...seam} opacity={0.75} />
        <path d="M-9 -232 H9 L11 -42 Q0 -39 -11 -42Z" fill={trim} strokeWidth={3.5} {...ink} />
        <path d="M-46 -268 Q0 -282 46 -268 Q38 -234 0 -224 Q-38 -234 -46 -268Z" fill={trim} strokeWidth={4} {...ink} />
        <path d="M-34 -256 Q0 -238 34 -256" fill="none" stroke={darker(trim, 0.3)} strokeWidth={3} strokeLinecap="round" />
        <path d="M-74 -70 Q0 -52 74 -70" fill="none" stroke={trim} strokeWidth={7} strokeLinecap="round" />
        <Buttons x={0} ys={[-200, -168, -136]} fill={darker(trim, 0.35)} r={3} />
      </>;
    case 'uniform':
      return <>
        {cloth(colour)}
        <path d="M-20 -272 L0 -250 L20 -272 L26 -258 L0 -238 L-26 -258Z" fill={dark} strokeWidth={3.5} {...ink} />
        <path d="M0 -238 V-112" {...seam} />
        <Buttons x={0} ys={[-222, -198, -174]} fill={trim} r={4} />
        {[-1, 1].map((s) => <g key={s} transform={`scale(${s} 1)`}>
          <path d="M40 -271 L60 -259 L56 -250 L36 -262Z" fill={trim} strokeWidth={3} {...ink} />
          <path d="M16 -226 H40 V-200 H16Z" fill={colour} stroke={deep} strokeWidth={3} strokeLinejoin="round" />
          <path d="M16 -226 H40 L28 -216Z" fill={dark} stroke={deep} strokeWidth={3} strokeLinejoin="round" />
        </g>)}
        <path d="M-55 -158 Q0 -150 55 -158 L54 -142 Q0 -134 -54 -142Z" fill={mix(C.ink, colour, 0.25)} strokeWidth={3.5} {...ink} />
        <rect x={-10} y={-156} width={20} height={16} rx={3} fill={trim} strokeWidth={3} {...ink} />
      </>;
    case 'dress':
      return <>
        {cloth(colour)}
        <path d="M-22 -272 Q0 -238 22 -272" fill={skin} strokeWidth={3.5} {...ink} />
        <path d="M-22 -192 Q-36 -134 -44 -84 M0 -190 V-78 M22 -192 Q36 -134 44 -84" {...seam} opacity={0.7} />
        <path d="M-37 -210 Q0 -200 37 -210 L36 -194 Q0 -184 -36 -194Z" fill={trim} strokeWidth={3.5} {...ink} />
        <path d="M-76 -90 Q0 -68 76 -90" fill="none" stroke={trim} strokeWidth={6} strokeLinecap="round" />
        <path d="M-30 -240 Q-32 -222 -30 -212" fill="none" stroke={pale} strokeWidth={4} strokeLinecap="round" />
      </>;
    case 'apron':
      return <>
        {cloth(under)}
        <path d="M-22 -272 L0 -248 L-25 -242Z M22 -272 L0 -248 L25 -242Z" fill={lighter(under, 0.4)} strokeWidth={3} {...ink} />
        <path d="M-28 -238 L-38 -268 M28 -238 L38 -268" fill="none" stroke={C.ink} strokeWidth={11} />
        <path d="M-28 -238 L-38 -268 M28 -238 L38 -268" fill="none" stroke={colour} strokeWidth={6} />
        <path d="M-30 -240 H30 L34 -206 L50 -110 Q0 -101 -50 -110 L-34 -206Z" fill={colour} strokeWidth={4.5} {...ink} />
        <path d="M-35 -204 H35" fill="none" stroke={darker(colour, 0.3)} strokeWidth={6} />
        <path d="M-24 -180 H24 V-152 Q0 -142 -24 -152Z" fill={colour} stroke={darker(colour, 0.4)} strokeWidth={3} strokeLinejoin="round" />
        <path d="M0 -180 V-146" fill="none" stroke={darker(colour, 0.4)} strokeWidth={2.5} />
        <path d="M20 -234 Q24 -220 22 -208" fill="none" stroke={trim} strokeWidth={4} strokeLinecap="round" />
      </>;
    case 'armour':
      return <>
        {cloth(trimSet ? trim : RIG.costume.night)}
        <path d="M-48 -176 Q0 -160 48 -176 L54 -116 Q0 -104 -54 -116Z" fill={dark} strokeWidth={4} {...ink} />
        <path d="M-50 -156 Q0 -142 50 -156 M-52 -136 Q0 -122 52 -136" fill="none" stroke={C.ink} strokeWidth={3} opacity={0.55} />
        <path d="M-52 -262 Q0 -280 52 -262 L48 -180 Q0 -160 -48 -180Z" fill={colour} strokeWidth={4.5} {...ink} />
        <path d="M0 -272 V-168 M-46 -214 Q0 -196 46 -214" fill="none" stroke={deep} strokeWidth={3} opacity={0.6} />
        <path d="M-30 -268 Q0 -246 30 -268 L26 -254 Q0 -236 -26 -254Z" fill={pale} strokeWidth={3.5} {...ink} />
        <path d="M-36 -252 Q-40 -224 -38 -200" fill="none" stroke="#ffffff" strokeWidth={6} strokeLinecap="round" opacity={0.6} />
        <Buttons x={-40} ys={[-186]} fill={pale} r={3} />
        <Buttons x={40} ys={[-186]} fill={pale} r={3} />
      </>;
    case 'overalls':
      return <>
        {cloth(under)}
        <path d="M-22 -272 L0 -250 L-24 -244Z M22 -272 L0 -250 L24 -244Z" fill={lighter(under, 0.4)} strokeWidth={3} {...ink} />
        <path d="M-28 -232 L-38 -268 M28 -232 L38 -268" fill="none" stroke={C.ink} strokeWidth={15} />
        <path d="M-28 -232 L-38 -268 M28 -232 L38 -268" fill="none" stroke={colour} strokeWidth={10} />
        <path d="M-31 -236 H31 V-192 L54 -186 L58 -112 Q0 -105 -58 -112 L-54 -186 L-31 -192Z" fill={colour} strokeWidth={4.5} {...ink} />
        <Buttons x={-27} ys={[-229]} fill={RIG.costume.gold} r={4.5} />
        <Buttons x={27} ys={[-229]} fill={RIG.costume.gold} r={4.5} />
        <path d="M-17 -218 H17 V-196 Q0 -190 -17 -196Z" fill={colour} stroke={deep} strokeWidth={3} strokeLinejoin="round" />
        <path d="M0 -170 V-110 M-52 -164 Q-40 -150 -36 -132 M52 -164 Q40 -150 36 -132" {...seam} />
        <Buttons x={-48} ys={[-172]} fill={RIG.costume.gold} r={3} />
        <Buttons x={48} ys={[-172]} fill={RIG.costume.gold} r={3} />
      </>;
    case 'hoodie':
      return <>
        {cloth(colour)}
        <path d="M-58 -128 Q0 -120 58 -128 L59 -112 Q0 -105 -59 -112Z" fill={dark} strokeWidth={3.5} {...ink} />
        <path d="M-44 -124 V-112 M-22 -122 V-109 M0 -121 V-107 M22 -122 V-109 M44 -124 V-112" fill="none" stroke={deep} strokeWidth={2.5} />
        <path d="M-36 -146 Q-34 -180 -20 -182 H20 Q34 -180 36 -146Z" fill={colour} stroke={deep} strokeWidth={3} strokeLinejoin="round" />
        <path d="M-34 -268 Q0 -232 34 -268 L40 -254 Q0 -212 -40 -254Z" fill={dark} strokeWidth={4} {...ink} />
        <path d="M-10 -238 L-13 -204 M10 -238 L13 -204" fill="none" stroke={LINEN} strokeWidth={4} strokeLinecap="round" />
        <Buttons x={-13} ys={[-202]} fill={LINEN} r={3.4} />
        <Buttons x={13} ys={[-202]} fill={LINEN} r={3.4} />
      </>;
    case 'lab_coat':
      return <>
        {cloth(colour)}
        {shirtFront(trimSet ? trim : RIG.costume.blue)}
        {neck}
        {lapels(lighter(colour, 0.5), -198)}
        <path d="M1 -198 L0 -94" {...seam} stroke={darker(colour, 0.3)} />
        <Buttons x={-6} ys={[-178, -150, -122]} fill={darker(colour, 0.2)} r={3.2} />
        <path d="M18 -228 H40 V-204 H18Z M-46 -140 H-20 V-106 H-46Z M22 -140 H48 V-106 H22Z" fill="none" stroke={darker(colour, 0.32)} strokeWidth={3} strokeLinejoin="round" />
        <path d="M24 -236 V-224" stroke={RIG.costume.red} strokeWidth={4} strokeLinecap="round" />
        <path d="M32 -236 V-224" stroke={RIG.costume.night} strokeWidth={4} strokeLinecap="round" />
      </>;
    case 'vest':
      return <>
        {cloth(under)}
        <path d="M-51 -132 Q0 -124 51 -132 L50 -116 Q0 -109 -50 -116Z" fill={mix(C.ink, colour, 0.3)} strokeWidth={4} {...ink} />
        {neck}
        <path d="M-22 -272 L0 -248 L-25 -242Z M22 -272 L0 -248 L25 -242Z" fill={lighter(under, 0.4)} strokeWidth={3} {...ink} />
        <path d="M-40 -268 L-24 -262 L0 -214 L24 -262 L40 -268 L44 -138 L16 -120 L0 -132 L-16 -120 L-44 -138Z" fill={colour} strokeWidth={4.5} {...ink} />
        <path d="M0 -214 V-132" {...seam} />
        <Buttons x={0} ys={[-196, -174, -152]} fill={deep} r={3.2} />
        <path d="M-36 -164 H-16 M16 -164 H36" {...seam} />
      </>;
  }
};

// Things worn on top of the clothing. A tie or bow tie is part of the collar, so the garment draws it.
export const Accessories: React.FC<{items: RigAccessory[]; trim: string; garment: RigGarment}> = ({items, trim, garment}) => {
  const tieDrawn = true; // every garment with a collar places the tie itself
  return <>{items.map((item) => {
    switch (item) {
      case 'tie': case 'bow_tie':
        return tieDrawn && garment !== 'robe' && garment !== 'dress' && garment !== 'hoodie' && garment !== 'armour' && garment !== 'uniform' && garment !== 'overalls' && garment !== 'apron' ? null : <Tie key={item} colour={trim} bow={item === 'bow_tie'} />;
      case 'scarf':
        return <g key={item}>
          <path d="M-46 -270 Q0 -246 46 -270 L44 -250 Q0 -226 -44 -250Z" fill={trim} strokeWidth={3.5} {...ink} />
          <path d="M14 -240 L34 -244 L40 -190 L30 -194 L22 -186Z" fill={trim} strokeWidth={3.5} {...ink} />
          <path d="M-26 -252 Q0 -238 26 -252 M26 -214 L36 -216" fill="none" stroke={darker(trim, 0.3)} strokeWidth={2.5} strokeLinecap="round" />
        </g>;
      case 'lanyard':
        return <g key={item}>
          <path d="M-24 -266 L2 -206 L26 -266" fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
          <path d="M-24 -266 L2 -206 L26 -266" fill="none" stroke={trim} strokeWidth={3.5} strokeLinejoin="round" />
          <rect x={-10} y={-206} width={24} height={30} rx={3} fill={C.white} strokeWidth={3} {...ink} />
          <rect x={-5} y={-200} width={9} height={10} fill={RIG.costume.night} />
          <path d="M-5 -185 H9 M-5 -181 H5" stroke={C.ink} strokeWidth={1.8} opacity={0.6} />
        </g>;
      case 'medal_bar':
        return <g key={item}>
          {[0, 1, 2].map((i) => <g key={i}>
            <rect x={16 + i * 9} y={-240} width={8} height={10} fill={[RIG.costume.red, RIG.costume.gold, RIG.costume.blue][i]} stroke={C.ink} strokeWidth={1.6} />
            <circle cx={20 + i * 9} cy={-224} r={4} fill={RIG.costume.gold} stroke={C.ink} strokeWidth={1.6} />
          </g>)}
        </g>;
      case 'sash':
        return <g key={item}>
          <path d="M-52 -262 L-30 -272 L56 -150 L54 -122Z" fill={trim} strokeWidth={3.5} {...ink} />
          <path d="M-44 -262 L55 -132" fill="none" stroke={darker(trim, 0.28)} strokeWidth={3} />
          <circle cx={46} cy={-140} r={8} fill={RIG.costume.gold} stroke={C.ink} strokeWidth={2.5} />
        </g>;
      case 'name_badge':
        return <g key={item}>
          <rect x={17} y={-238} width={26} height={17} rx={2.5} fill={C.white} strokeWidth={2.5} {...ink} />
          <rect x={17} y={-238} width={26} height={6} fill={trim === LINEN ? RIG.costume.red : RIG.costume.night} />
          <path d="M21 -227 H38" stroke={C.ink} strokeWidth={2} opacity={0.6} />
        </g>;
      case 'earpiece':
        return <path key={item} d="M-30 -262 q-14 14 -4 30 q8 10 -2 22" fill="none" stroke={LINEN} strokeWidth={3} strokeLinecap="round" strokeDasharray="5 4" />;
      case 'watch':
        return null; // drawn on the wrist by the arm
    }
  })}</>;
};

// A proper shoe instead of a blob: flat sole, raised toe, a highlight.
export const Shoe: React.FC<{x: number; y?: number; colour?: string}> = ({x, y = 0, colour = '#3b2d27'}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-11 -1 V-11 Q-10 -15 -3 -14 Q6 -13 13 -11 Q25 -9 25 -1Z" fill={colour} strokeWidth={3.5} {...ink} />
    <path d="M3 -10 Q12 -9 18 -6" fill="none" stroke="#ffffff" strokeWidth={2.2} strokeLinecap="round" opacity={0.35} />
  </g>
);
