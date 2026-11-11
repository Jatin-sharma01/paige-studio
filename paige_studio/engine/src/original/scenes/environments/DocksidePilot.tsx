import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {useId} from 'react';

const ease = (v: number) => {
  const t = Math.min(1, Math.max(0, v));
  return t*t*(3-2*t);
};

const palette = {
  porter: {skin: '#a86e50', shade: '#764631', coat: '#315d58', trim: '#78948a', cap: '#253b39'},
  clerk: {skin: '#d6a37d', shade: '#925e47', coat: '#853e34', trim: '#b67454', cap: '#55342d'},
};

const DockWorker = ({role, hand, t}: {role: keyof typeof palette; hand: [number, number]; t: number}) => {
  const porter = role === 'porter';
  const p = palette[role];
  const direction = porter ? 1 : -1;
  const x = porter ? 620 : 972;
  const wrist = [(hand[0]-x)*direction, hand[1]-683];
  const glance = porter ? ease((t-2.1)/.6) : ease((t-4.2)/.5);
  const elbowX = 39 + wrist[0]*.44;
  const elbowY = -123 + (wrist[1]+150)*.52;
  return <g transform={`translate(${x} 683) scale(${direction} 1)`} stroke="#302722" strokeWidth={3} strokeLinejoin="round">
    <ellipse cy={3} rx={68} ry={10} fill="#282a28" opacity={.27} stroke="none"/>
    <path d="M-32-99h61L35-18 51-7v8H15L3-62-6-11 10-5v7h-48l4-24Z" fill="#3a3431"/>
    <path d="M-39-191Q-28-207-5-211L28-203Q48-184 47-159L39-115 43-90Q8-75-48-93L-41-144Z" fill={p.coat}/>
    <path d="M-38-188q-12 54-6 91l22 7 5-98Z" fill="#1f2424" opacity={.27} stroke="none"/>
    <path d="M-38-109q41 9 77 0M-35-102q33 8 68 2" stroke={p.trim} fill="none" strokeWidth={4}/>
    {porter ? <path d="M-25-201 18-193l21 88-64 8 5-48Z" fill="#aa885e" strokeWidth={2}/>
      : <path d="M-13-209 15-197 2-168-27-197Zm8 38-5 62" fill="#d8b889" strokeWidth={2}/>}
    <g transform={`rotate(${glance*5} 0 -210)`}>
      <path d="M-12-225h32v25l-32 4Z" fill={p.shade}/>
      <path d={porter ? 'M-28-267Q-11-289 24-271L37-248 47-240 35-232 34-217Q10-204-14-225L-29-243Z'
        : 'M-27-274Q-4-293 26-274L32-252 43-245 33-237 30-220Q13-206-8-218L-25-238Z'} fill={p.skin}/>
      {porter ? <path d="M-34-260q-8-17 9-29 31-16 59 9l4 17-18-1-43 8Z" fill={p.cap}/>
        : <path d="M-32-262l7-24 29-11 26 17 7 13-38-1-13 16-15 3Z" fill={p.cap}/>}
      <path d="M23-249h6m-7 19 8-1" strokeWidth={2.5} strokeLinecap="round"/>
      <path d="M-16-243q9-6 11 3" fill="none" stroke={p.shade} strokeWidth={2}/>
    </g>
    <path d={`M19-184Q38-186 48-174L${elbowX+12} ${elbowY-12} ${wrist[0]} ${wrist[1]-8}l-1 16L${elbowX-6} ${elbowY+11}Q28-140 13-157Z`} fill={p.coat}/>
    <path d={`M${wrist[0]-8} ${wrist[1]-8}l13-2 9 5-1 11-13 2-8-6Z`} fill={p.skin} strokeWidth={2}/>
  </g>;
};

const Cargo = ({x, accepted}: {x: number; accepted: boolean}) => <g transform={`translate(${x} 470)`} stroke="#46372d" strokeWidth={3} strokeLinejoin="round">
  <ellipse cx={0} cy={64} rx={69} ry={7} fill="#32261c" stroke="none" opacity={.32}/>
  <path d="M-55 0 45 0 63-16H-38Z" fill="#c5a677"/>
  <path d="M45 0 63-16v57L45 58Z" fill="#73553e"/>
  <path d="M-55 0H45V58H-55Z" fill="#a68053"/>
  <path d="M-55 18H45M-55 39H45M-46 5l81 47m0-47-81 47" stroke="#6d5039" strokeWidth={2}/>
  <path d="M-31 12H22V47H-31Z" fill="#f1d8a6" strokeWidth={2}/>
  <path d="M-23 21H13m-36 9h19" stroke="#8b684b" strokeWidth={2}/>
  {accepted && <path d="M2 33l6 6 12-15" stroke="#376451" strokeWidth={4} fill="none"/>}
</g>;

export const DocksidePilot = () => {
  const t = useCurrentFrame()/useVideoConfig().fps;
  const id = useId();
  const cargo = 712 + 122*ease((t-2.7)/2);
  const porterReach = ease((t-1.5)/1.2)*(1-ease((t-4.7)/.6));
  const clerkReach = ease((t-3.55)/1.15)*(1-ease((t-5.6)/.7));
  const porterHand: [number, number] = [656+(cargo-55-656)*porterReach, 585+(506-585)*porterReach];
  const clerkHand: [number, number] = [937+(cargo+45-937)*clerkReach, 579+(506-579)*clerkReach];
  const view = t < 1.6 || t >= 8 ? '0 0 1600 900' : t < 5.8 ? '335 180 930 523.125' : '651 409 370 208.125';
  return <AbsoluteFill style={{background: '#293938'}}>
    <svg viewBox={view} width="100%" height="100%">
      <defs>
        <linearGradient id={`${id}-sky`} x2="0" y2="1"><stop stopColor="#83a9a4"/><stop offset="1" stopColor="#e0bb89"/></linearGradient>
        <linearGradient id={`${id}-wall`} x2="1" y2="1"><stop stopColor="#5d4840"/><stop offset=".54" stopColor="#ac8864"/><stop offset="1" stopColor="#675549"/></linearGradient>
        <linearGradient id={`${id}-floor`} x2="0" y2="1"><stop stopColor="#8f755b"/><stop offset="1" stopColor="#4a4038"/></linearGradient>
        <radialGradient id={`${id}-lamp`}><stop stopColor="#ffc67a" stopOpacity=".49"/><stop offset="1" stopColor="#ffad5d" stopOpacity="0"/></radialGradient>
      </defs>
      <rect width={1600} height={900} fill={`url(#${id}-wall)`}/>
      {[90,150,214,280,347,416,488].map(y=><path key={y} d={`M0 ${y}h1600`} stroke="#463b33" strokeWidth={3} opacity={.34}/>)}
      <path d="M81 503V178Q240 35 397 178V503Z" fill="#48372e" stroke="#332921" strokeWidth={11}/>
      <path d="M101 500V188Q240 67 377 188V500Z" fill={`url(#${id}-sky)`}/>
      <path d="M102 363 167 335 205 352 276 306 377 338V496H102Z" fill="#7b8d7b"/>
      <path d="M102 391Q240 382 377 393V500H102Z" fill="#527a76"/>
      <path d="M123 413h76m87 18h75m-210 27h91m11 20h66" stroke="#a8b6a0" strokeWidth={3} opacity={.67}/>
      <path d="M272 408v-128l64 109h-64m-38 18h106l-15 15h-72Z" fill="#c3ac8c" stroke="#665c4d" strokeWidth={2}/>
      <path d="M84 493h315v22H84Z" fill="#593e31"/>
      <path d="M0 566h1600v334H0Z" fill={`url(#${id}-floor)`}/>
      {[592,646,719,814].map(y=><path key={y} d={`M0 ${y}h1600`} stroke="#46382d" opacity={.52} strokeWidth={3}/>)}
      {[0,1,2,3,4,5,6,7].map(i=><path key={i} d={`M${250+i*150} 566 ${-180+i*280} 900`} stroke="#483a31" opacity={.42} strokeWidth={3}/>)}
      <path d="M1130 282h352v19h-352Zm0 142h352v19h-352Z" fill="#594334" stroke="#453126" strokeWidth={4}/>
      {[1168,1224,1313,1390].map((x,i)=><path key={x} d={`M${x} ${i%2 ? 345 : 205}q20-12 40 0l-5 76h-30Z`} fill={i%2 ? '#9f7757' : '#7c8270'} stroke="#57473d" strokeWidth={3}/>)}
      <ellipse cx={795} cy={345} rx={400} ry={315} fill={`url(#${id}-lamp)`}/>
      <path d="M795 0v189m-38 40 23-40h30l24 40Z" fill="#d7a35f" stroke="#45362d" strokeWidth={5}/>
      <ellipse cx={796} cy={229} rx={38} ry={9} fill="#f3d899" stroke="#58422c" strokeWidth={3}/>
      <path d="M647 526h320l26 25H619Z" fill="#a27e54" stroke="#49362a" strokeWidth={4}/>
      <path d="M619 551h374v25H619Zm27 25h23v111h-23Zm298 0h22v111h-22Z" fill="#604735" stroke="#44342a" strokeWidth={3}/>
      <Cargo x={cargo} accepted={t>=6.45}/>
      <DockWorker role="porter" hand={porterHand} t={t}/>
      <DockWorker role="clerk" hand={clerkHand} t={t}/>
      <path d="M0 736h140l37 164H0Zm1600-39h-103l-58 203h161Z" fill="#312c29" opacity={.89}/>
      <path d="M0 0h1600v38H0Z" fill="#46382e" opacity={.84}/>
    </svg>
    <div style={{position:'absolute', top:28, right:36, color:'#fff2d5', background:'#40322b',
      padding:'7px 12px', font:'21px sans-serif'}}>Illustrated dockside study</div>
  </AbsoluteFill>;
};
