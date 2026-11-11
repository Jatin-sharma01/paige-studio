import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {useId} from 'react';
import {DockWorker, DOCK_ACTOR_X} from '../../characters/DockWorker';

const ease = (v: number) => {
  const t = Math.min(1, Math.max(0, v));
  return t*t*(3-2*t);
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
  const porterRest = DOCK_ACTOR_X.porter + 36;
  const clerkRest = DOCK_ACTOR_X.clerk - 35;
  const porterHand: [number, number] = [porterRest+(cargo-55-porterRest)*porterReach, 585-79*porterReach];
  const clerkHand: [number, number] = [clerkRest+(cargo+45-clerkRest)*clerkReach, 579-73*clerkReach];
  const approach = ease(t/1.6);
  const follow = ease((t-2.45)/2.4);
  const inspect = ease((t-6.1)/1.35);
  const release = ease((t-8)/1.7);
  const camera = t < 1.6 ? [24+60*approach, 13+26*approach, 1536-145*approach]
    : t < 5.8 ? [338+77*follow, 185+22*follow, 940-79*follow]
    : t < 8 ? [672+36*inspect, 409+15*inspect, 352-66*inspect]
    : [115-86*release, 57-40*release, 1350+184*release];
  const view = [...camera, camera[2]*9/16].join(' ');
  return <AbsoluteFill style={{background: '#293938'}}>
    <svg viewBox={view} width="100%" height="100%">
      <defs>
        <linearGradient id={`${id}-sky`} x2="0" y2="1"><stop stopColor="#68aab7"/><stop offset="1" stopColor="#edbf8e"/></linearGradient>
        <linearGradient id={`${id}-wall`} x2="1" y2="1"><stop stopColor="#424850"/><stop offset=".54" stopColor="#ac8159"/><stop offset="1" stopColor="#4d5557"/></linearGradient>
        <linearGradient id={`${id}-floor`} x2="0" y2="1"><stop stopColor="#80684f"/><stop offset="1" stopColor="#34343a"/></linearGradient>
        <radialGradient id={`${id}-lamp`}><stop stopColor="#ffc67a" stopOpacity=".49"/><stop offset="1" stopColor="#ffad5d" stopOpacity="0"/></radialGradient>
        <radialGradient id={`${id}-edge`} cx=".53" cy=".48" r=".72">
          <stop offset=".41" stopColor="#203140" stopOpacity="0"/>
          <stop offset="1" stopColor="#1b2838" stopOpacity=".53"/>
        </radialGradient>
        <linearGradient id={`${id}-window-spill`} x2="1" y2="1">
          <stop stopColor="#a7dad7" stopOpacity=".34"/>
          <stop offset="1" stopColor="#a7dad7" stopOpacity="0"/>
        </linearGradient>
      </defs>
      <rect width={1600} height={900} fill={`url(#${id}-wall)`}/>
      {[90,150,214,280,347,416,488].map(y=><path key={y} d={`M0 ${y}h1600`} stroke="#463b33" strokeWidth={3} opacity={.34}/>)}
      <path d="M81 503V178Q240 35 397 178V503Z" fill="#48372e" stroke="#332921" strokeWidth={11}/>
      <path d="M101 500V188Q240 67 377 188V500Z" fill={`url(#${id}-sky)`}/>
      <path d="M102 363 167 335 205 352 276 306 377 338V496H102Z" fill="#7b8d7b"/>
      <path d="M102 391Q240 382 377 393V500H102Z" fill="#357e89"/>
      <path d="M123 413h76m87 18h75m-210 27h91m11 20h66" stroke="#a8b6a0" strokeWidth={3} opacity={.67}/>
      <path d="M272 408v-128l64 109h-64m-38 18h106l-15 15h-72Z" fill="#c3ac8c" stroke="#665c4d" strokeWidth={2}/>
      <path d="M84 493h315v22H84Z" fill="#593e31"/>
      <path d="M0 566h1600v334H0Z" fill={`url(#${id}-floor)`}/>
      {[592,646,719,814].map(y=><path key={y} d={`M0 ${y}h1600`} stroke="#46382d" opacity={.52} strokeWidth={3}/>)}
      {[0,1,2,3,4,5,6,7].map(i=><path key={i} d={`M${250+i*150} 566 ${-180+i*280} 900`} stroke="#483a31" opacity={.42} strokeWidth={3}/>)}
      <path d="M121 567h246l348 235H363Z" fill={`url(#${id}-window-spill)`}/>
      <path d="M88 500V182Q240 37 391 182V498" stroke="#bd9470" strokeWidth={4} fill="none" opacity={.57}/>
      <path d="M1130 282h352v19h-352Zm0 142h352v19h-352Z" fill="#594334" stroke="#453126" strokeWidth={4}/>
      {[1168,1224,1313,1390].map((x,i)=><path key={x} d={`M${x} ${i%2 ? 345 : 205}q20-12 40 0l-5 76h-30Z`} fill={i%2 ? '#9f7757' : '#7c8270'} stroke="#57473d" strokeWidth={3}/>)}
      <ellipse cx={795} cy={345} rx={400} ry={315} fill={`url(#${id}-lamp)`}/>
      <path d="M795 0v189m-38 40 23-40h30l24 40Z" fill="#d7a35f" stroke="#45362d" strokeWidth={5}/>
      <ellipse cx={796} cy={229} rx={38} ry={9} fill="#f3d899" stroke="#58422c" strokeWidth={3}/>
      <path d="M647 526h320l26 25H619Z" fill="#a27e54" stroke="#49362a" strokeWidth={4}/>
      <path d="M619 551h374v25H619Zm27 25h23v111h-23Zm298 0h22v111h-22Z" fill="#604735" stroke="#44342a" strokeWidth={3}/>
      <Cargo x={cargo} accepted={t>=6.45}/>
      <DockWorker role="porter" hand={porterHand} t={t} reach={porterReach}/>
      <DockWorker role="clerk" hand={clerkHand} t={t} reach={clerkReach}/>
      <rect width={1600} height={900} fill={`url(#${id}-edge)`}/>
      <path d="M0 736h140l37 164H0Zm1600-39h-103l-58 203h161Z" fill="#312c29" opacity={.89}/>
      <path d="M0 0h1600v38H0Z" fill="#46382e" opacity={.84}/>
    </svg>
    <div style={{position:'absolute', top:28, right:36, color:'#fff2d5', background:'#40322b',
      padding:'7px 12px', font:'21px sans-serif'}}>Illustrated dockside study</div>
  </AbsoluteFill>;
};
