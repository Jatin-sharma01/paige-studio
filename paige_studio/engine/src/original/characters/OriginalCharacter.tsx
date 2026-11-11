import type {ReactNode} from 'react';
import {OriginalHead} from './OriginalHead';
import {ProfileCoat} from '../wardrobe/ProfileCoat';
import {PeriodClothing} from '../wardrobe/PeriodClothing';
import {FrenchFormalCoat,FrenchFormalLeg} from '../wardrobe/periods/FrenchFormal';
import {SleeveDetails} from '../wardrobe/SleeveDetails';
import {sleeveCapDepth} from '../wardrobe/bodyShape';
import type {Garment, Headwear, Footwear} from '../wardrobe/wardrobe';
import {bodyAt,type Locomotion} from '../rig/posture';
import {armReach, sleevePath, trouserPath} from '../rig/clothing';
import {CYCLE, footAt, kneeAt, shoeAngle, type Point} from '../rig/motion';

const ink = '#302b31';
export type CharacterLook = {coat: string; shirt: string; trousers: string; skin: string; hair: string; bun: boolean; build: 'tailored' | 'broad' | 'longcoat'; glasses?: boolean; beard?: boolean; bald?: boolean; garment?:Garment; headwear?:Headwear; footwear?:Footwear;lapelPin?:boolean; tie?:string};
export const ORIGINAL_CAST: CharacterLook[] = [
  {coat: '#795764', shirt: '#c69b4c', trousers: '#535562', skin: '#c79273', hair: '#352e2b', bun: true, build: 'tailored'},
  {coat: '#325e60', shirt: '#d8c5a1', trousers: '#454950', skin: '#936247', hair: '#292727', bun: false, build: 'broad'},
  {coat: '#9c7952', shirt: '#e4d7bd', trousers: '#4f5c63', skin: '#d9ad8f', hair: '#a49b91', bun: false, build: 'longcoat'},
  {coat: '#4d5d77', shirt: '#c8c4b2', trousers: '#3d424c', skin: '#b67c59', hair: '#332b29', bun: false, build: 'broad', glasses: true, beard: true},
  {coat: '#8d584b', shirt: '#ddd0b3', trousers: '#474d43', skin: '#e0b998', hair: '#8f8980', bun: false, build: 'tailored', glasses: true, bald: true},
  {coat: '#586b55', shirt: '#d3a261', trousers: '#504244', skin: '#78503f', hair: '#252321', bun: true, build: 'longcoat'},
];
// Closed tapered garment segments: filled shapes, not line limbs.
function segment(a: Point, b: Point, wa: number, wb: number) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d;
  return `${a[0] + nx * wa},${a[1] + ny * wa} ${b[0] + nx * wb},${b[1] + ny * wb} ${b[0] - nx * wb},${b[1] - ny * wb} ${a[0] - nx * wa},${a[1] - ny * wa}`;
}
export const OriginalCharacter = ({t, look = ORIGINAL_CAST[0], walking = true, locomotion, gesture = 0, headTurn = 0, headPitch = 0, expression = 'neutral', reaction = 0, bodyLean = 0, mouthOpen = 0, frontHandTarget, hideFrontHand = false, frontHandOpacity = 1, frontHandAttachment, frontHandAngle = 0, backHandTarget, backHandAttachment, backHandAngle = 0}: {t: number; look?: CharacterLook; walking?: boolean; locomotion?: Locomotion; gesture?: number; headTurn?: number; headPitch?:number; expression?: 'neutral' | 'concerned' | 'pleasant'; reaction?: number; bodyLean?:number; mouthOpen?:number; frontHandTarget?: Point; hideFrontHand?: boolean; frontHandOpacity?: number; frontHandAttachment?:ReactNode; frontHandAngle?:number; backHandTarget?:Point;backHandAttachment?:ReactNode;backHandAngle?:number}) => {
  const {gait, blend, x, bob, rotation} = bodyAt({t, walking, locomotion, reaction,lean:bodyLean});
  const hip: Point = [x, 535 + bob];
  const swing = Math.sin(gait / CYCLE * Math.PI * 2) * blend + 0.12 * Math.sin(t * 1.3) * (1 - blend);
  const breadth = look.build === 'broad' ? 1.25 : look.build === 'longcoat' ? 0.9 : 1;
  const leg = (offset: number, fill: string) => {
    const moving = footAt(gait, offset);
    const standingX = x + (offset ? -18 : 22);
    const explicitFoot=locomotion?.pose?.feet[offset?1:0];
    const f: Point = explicitFoot ? [240+explicitFoot[0],explicitFoot[1]] : [standingX * (1 - blend) + (moving[0] + 240) * blend, 740 * (1 - blend) + moving[1] * blend];
    const k = kneeAt(hip, f);
    const shinLength=Math.hypot(k[0]-f[0],k[1]-f[1]);
    const bootTop:Point=[f[0]+(k[0]-f[0])/shinLength*52,f[1]+(k[1]-f[1])/shinLength*52];
    return <g fill={fill} stroke={ink} strokeWidth={2.5} strokeLinejoin="round">
      {look.garment==='courtcoat1780'?<FrenchFormalLeg hip={hip} knee={k} foot={f} breadth={breadth} fill={fill}/>:
        <><path d={trouserPath(hip,k,f,breadth)}/><path d={`M${k[0]-7*breadth} ${k[1]+4}l${11*breadth} 3`} fill="none" strokeWidth={1.2} opacity={0.3}/></>}
      {look.footwear==='boot' && <polygon points={segment(f,bootTop,15,17)} fill="#5b4939"/>}
      <g transform={`rotate(${locomotion?.pose?.shoeAngles[offset?1:0] ?? shoeAngle(gait, offset) * blend},${f[0]},${f[1]})`}>
        <path d={`M${f[0]-15},${f[1]-9} Q${f[0]+10},${f[1]-12} ${f[0]+20},${f[1]-1} L${f[0]+39},${f[1]+4} Q${f[0]+44},${f[1]+14} ${f[0]+27},${f[1]+14} L${f[0]-17},${f[1]+14}Z`} fill={look.footwear==='buckle-shoe'?'#312e2c':'#473a32'} />
        {look.footwear==='buckle-shoe' && <rect x={f[0]+5} y={f[1]-5} width={13} height={9} rx={1.5} fill="none" stroke="#c5b79c" strokeWidth={2.7}/>}
        <path d={`M${f[0]-15},${f[1]+10} L${f[0]+35},${f[1]+10}`} stroke="#b69b7b" strokeWidth={2} />
      </g>
    </g>;
  };
  const arm = (sign: number, fill: string) => {
    const shoulder: Point = [-2, 386];
    const accent = sign === 1 ? gesture : 0;
    const explicit = sign === 1 ? frontHandTarget : backHandTarget;
    const attachment=sign===1?frontHandAttachment:backHandAttachment;
    const attachmentAngle=sign===1?frontHandAngle:backHandAngle;
    // Forearm lags the shoulder slightly; gait and gestures use different arcs.
    const lag = Math.sin(gait / CYCLE * Math.PI * 2 - 0.35) * blend;
    const restingElbow: Point = [sign * swing * 25, 454];
    const target: Point = [sign * lag * 43 + 12 + accent * 70, 505 - accent * 100 + Math.abs(lag)*7];
    const reached=armReach(shoulder,explicit ?? target);
    const solveBlend=explicit ? 1 : accent;
    const elbow:Point=[restingElbow[0]*(1-solveBlend)+reached.elbow[0]*solveBlend,restingElbow[1]*(1-solveBlend)+reached.elbow[1]*solveBlend];
    const hand=reached.wrist;
    const capDepth=sleeveCapDepth(look.build);
    return <g stroke={ink} strokeWidth={2.5} fill={fill} strokeLinejoin="round">
      <path d={sleevePath(shoulder,elbow,hand,capDepth)}/>
      <SleeveDetails shoulder={shoulder} elbow={elbow} wrist={hand} look={look} capDepth={capDepth}/>
      {attachment && <g opacity={sign===1?frontHandOpacity:1} transform={`translate(${hand[0]},${hand[1]}) rotate(${attachmentAngle})`}>{attachment}</g>}
      {!attachment && !(sign===1 && hideFrontHand) && <g opacity={sign === 1 ? frontHandOpacity : 1} transform={`rotate(${Math.atan2(hand[1]-elbow[1],hand[0]-elbow[0])*180/Math.PI-90},${hand[0]},${hand[1]})`}>
      <path d={`M${hand[0]-9},${hand[1]-3} L${hand[0]+8},${hand[1]-3} Q${hand[0]+13},${hand[1]+4} ${hand[0]+11},${hand[1]+12} L${hand[0]+14},${hand[1]+23} Q${hand[0]+8},${hand[1]+34} ${hand[0]-1},${hand[1]+28} L${hand[0]-9},${hand[1]+13}Z`} fill={look.skin} />
      <path d={`M${hand[0]+5},${hand[1]+8}l-3,10m1,4l3,5`} fill="none" stroke="#80533f" strokeWidth={1.5} />
      </g>}
    </g>;
  };
  return <g>
    {leg(0.5, look.trousers)}{leg(0, look.trousers)}
    <g transform={`translate(${x},${bob}) rotate(${rotation},0,535)`} stroke={ink} strokeWidth={2.5} strokeLinejoin="round">
      {arm(-1, look.coat)}
      {!look.garment || look.garment==='coat'?<ProfileCoat look={look}/>:look.garment==='courtcoat1780'?<FrenchFormalCoat look={look}/>:<PeriodClothing look={look}/>}
      <path d="M-10 348L-13 372Q0 386 14 371L12 344" fill={look.skin} />
      <g transform={`rotate(${headPitch+Math.sin(t * 0.9) * (1 - blend) * 2},0,350)`}>
      <OriginalHead look={look} t={t} turn={headTurn} expression={expression} mouthOpen={mouthOpen}/>
      </g>
      {arm(1, look.coat)}
    </g>
  </g>;
};
