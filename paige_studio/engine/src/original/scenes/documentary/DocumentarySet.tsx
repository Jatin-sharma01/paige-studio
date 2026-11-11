import {useId} from 'react';
import type {OriginalStageSetting} from '../../../schema';
import {CivicStage} from '../../environments/CivicStage';

export const OfficeChair=({front=false}:{front?:boolean})=>front?<g stroke="#765c45" strokeWidth={3}>
  <path d="M205 643h86l-6 12h-81Z" fill="#ab8755"/>
  <path d="M201 606q-11-1-11 12v118h9l8-110h81q12-4 7-13l-10-7Z" fill="#c4a26b"/>
</g>:<g stroke="#765c45" strokeWidth={3} strokeLinejoin="round">
  <path d="M204 640l-14 100h-10l8-106m82 7 9 96h8l-1-102" fill="#8a684a"/>
  <path d="M192 646l-26-130q-4-20 17-24 21-4 28 18l25 111 56 9-3 21Z" fill="#ba955e"/>
  <path d="M195 621q-6-9 5-12l78 3q16 2 15 15l-2 13h-88Z" fill="#e0c18b"/>
  <path d="M182 515q4-11 13-6l25 112m-11 12h74" fill="none" stroke="#efd29f" strokeWidth={2} opacity={.72}/>
</g>;

const Corridor=()=> <>
  <defs>
    <linearGradient id="wing-floor" x2="0" y2="1"><stop stopColor="#788f87"/><stop offset="1" stopColor="#233d45"/></linearGradient>
    <linearGradient id="wing-wall" x1="0" x2="1" y1="0" y2=".8"><stop stopColor="#ead8ac"/><stop offset=".62" stopColor="#b4ad8d"/><stop offset="1" stopColor="#797f6d"/></linearGradient>
    <linearGradient id="wing-glass" x2="0" y2="1"><stop stopColor="#8daeb2"/><stop offset=".48" stopColor="#d2dfcf"/><stop offset="1" stopColor="#f4dcaa"/></linearGradient>
  </defs>
  <rect width={1920} height={1080} fill="#c1c0ac"/>
  <path d="M0 0H1920L1340 325H960Z" fill="#536569"/>
  <path d="M0 1080H1920L1340 666H960Z" fill="url(#wing-floor)"/>
  <path d="M1920 0 1340 325V666l580 414Z" fill="url(#wing-wall)"/>
  <path d="M0 0l960 325v341L0 1080Z" fill="#94aaa5"/>
  <path d="M960 325h380v341H960Z" fill="#657774"/>
  <path d="M1064 666V384h147v282Z" fill="#384f55" stroke="#c4baa2" strokeWidth={7}/>
  <path d="M1101 666V429h74v237Z" fill="#d1af77"/>
  {[100,420,648,807].map((x,i)=>{
    const top=64+i*75, height=790-i*142, width=220-i*46;
    return <g key={x}>
      <path d={`M${x} ${top+46}q${width/2} -106 ${width} 0v${height-46}l-${width} ${height*.24}Z`} fill="url(#wing-glass)" stroke="#4b6869" strokeWidth={12-i*2}/>
      <path d={`M${x+width/2} ${top}v${height*.99}M${x} ${top+height*.56}l${width} -18`} stroke="#738b84" strokeWidth={8-i}/>
      <path d={`M${x} ${top+height}l${width} -42 596 230H${x+240}Z`} fill="#f1d7a5" opacity={.22}/>
    </g>;
  })}
  {[1390,1492,1630,1808].map((x,i)=><path key={x} d={`M${x} ${295-i*83}h${15+i*5}v${420+i*155}h-${15+i*5}Z`} fill="#9d9f8d"/>)}
  {[740,820,916,1030].map(y=><path key={y} d={`M${960-(y-666)*2.33} ${y}H${1340+(y-666)*1.4}`} stroke="#334b4c" opacity={.45} strokeWidth={2}/>)}
  <path d="M1340 655l580 375m-580-413 580 333m-580-374 580 295" fill="none" stroke="#686951" strokeWidth={3} opacity={.4}/>
  <path d="M1023 672h224l365 408H430Z" fill="#894b48" opacity={.8}/>
  <path d="m1050 680-555 400m732-400 304 400" stroke="#c49774" strokeWidth={6} opacity={.75}/>
  <path d="m1060 671 187 1 152 167-274-56Z" fill="#eec483" opacity={.25}/>
  <path d="M0 1077h1920" stroke="#223638" strokeWidth={6}/>
</>;

const MeetingRoom=()=> <>
  <defs>
    <linearGradient id="office-wall" x2="0" y2="1"><stop stopColor="#f0dfb8"/><stop offset=".55" stopColor="#d4bea0"/><stop offset="1" stopColor="#98856e"/></linearGradient>
    <linearGradient id="office-wood" x2="0" y2="1"><stop stopColor="#ae8761"/><stop offset="1" stopColor="#634a3e"/></linearGradient>
    <linearGradient id="office-window" x2="0" y2="1"><stop stopColor="#658d9d"/><stop offset="1" stopColor="#c7d3b4"/></linearGradient>
    <linearGradient id="office-drape" x2="1" y2=".25"><stop stopColor="#74533e"/><stop offset=".45" stopColor="#c3935d"/><stop offset="1" stopColor="#866142"/></linearGradient>
  </defs>
  <rect width={1920} height={1080} fill="url(#office-wall)"/>
  <path d="M0 62H1920v27H0Zm0 675h1920v37H0Z" fill="#a99073"/>
  {[100,1485].map(x=><g key={x} transform={`translate(${x},130)`}>
    <path d="M0 0h335v590H0Z" fill="url(#office-window)" stroke="#c1ad8e" strokeWidth={16}/>
    <path d="M0 460Q120 385 335 470v120H0Z" fill="#8a9a7a"/>
    <path d="M168 0v586M0 193h335M0 393h335" stroke="#e4d8bd" strokeWidth={13}/>
    <path d="M-25 -12h72q28 248-20 526L4 590H-36Zm382 0h-72q-28 248 20 526l23 76h40Z" fill="url(#office-drape)" stroke="#72513a" strokeWidth={3}/>
  </g>)}
  <path d="M464 167h121v450H464Zm871 0h121v450h-121Z" fill="none" stroke="#a99271" strokeWidth={4} opacity={.65}/>
  <path d="M476 181h96v423h-96Zm871 0h96v423h-96Z" fill="none" stroke="#f2dfb7" strokeWidth={2} opacity={.5}/>
  <path d="M529 737V427h864v310" fill="#d1c0a1" stroke="#ad9a7c" strokeWidth={10}/>
  <path d="M666 737V460h588v277" fill="#bab09c" stroke="#ad9a7c" strokeWidth={7}/>
  <path d="M620 420h680v37H620Z" fill="#e6d5b8" stroke="#ad9a7c" strokeWidth={4}/>
  <path d="M795 737V619q0-88 165-88t165 88v118Z" fill="#565356" stroke="#8f806a" strokeWidth={12}/>
  <path d="M838 734v-94q0-54 122-54t122 54v94Z" fill="#47474a"/>
  <path d="M0 774h1920v306H0Z" fill="url(#office-wood)"/>
  {[820,886,962,1048].map(y=><path key={y} d={`M0 ${y}H1920`} stroke="#4e3931" strokeWidth={2} opacity={.35}/>)}
  <path d="M240 720 350 720 718 1080H365Z M1550 720h96l-97 360h-351Z" fill="#edd6ab" opacity={.21}/>
  <path d="M615 814h691l518 266H96Z" fill="#678487" stroke="#c9ac78" strokeWidth={8}/>
  <path d="M658 831h602l429 234H228Z" fill="none" stroke="#a4aa95" strokeWidth={4}/>
  <path d="M932 948l28-24 28 24-28 24Z M692 950l24-20 24 20-24 20Z M1180 950l24-20 24 20-24 20Z" fill="#a4aa95" opacity={.65}/>
  <path d="M678 849h562l323 188H357Z" fill="none" stroke="#bdaf85" strokeWidth={2} opacity={.55}/>
</>;

const ElectionNight=({t}:{t:number})=> <>
  <defs><linearGradient id="rally-sky" x2="0" y2="1"><stop stopColor="#142837"/><stop offset="1" stopColor="#517677"/></linearGradient></defs>
  <rect width={1920} height={1080} fill="url(#rally-sky)"/>
  {Array.from({length:23},(_,i)=>{
    const x=i*88, y=270+(i*73)%230;
    return <g key={i}>
      <path d={`M${x} 620V${y}h${58+(i*13)%46}v${620-y}Z`} fill={i%2?'#263e4a':'#203746'}/>
      {Array.from({length:5},(_,j)=><path key={j} d={`M${x+14+(j%2)*30} ${y+25+j*27}h11v8h-11Z`} fill="#eed6a5" opacity={.32+.36*Math.sin(i*3+j)**2}/>)}
    </g>;
  })}
  <path d="M0 637q380-60 660-41 440 46 744-18 370-60 516 30v472H0Z" fill="#21383e"/>
  {[238,1578].map((x,i)=><g key={x}>
    <path d={`M${x} 410 860 1080H${i?1520:460}Z`} fill="#eacb92" opacity={.1+.05*Math.sin(t+i)**2}/>
    <path d={`M${x} 410v318`} stroke="#152d3a" strokeWidth={9}/>
    <circle cx={x} cy={410} r={11} fill="#f5d899"/>
  </g>)}
  {Array.from({length:52},(_,i)=>{
    const row=Math.floor(i/18), x=(i%18)*115+(row%2)*47, y=627+row*62+(i*71)%36;
    return <g key={i} transform={`translate(${x},${y+Math.sin(t*1.8+i)*4})`} fill={['#314a52','#48616a','#3c5159','#3b6264'][i%4]}>
      <path d="M-42 143v-63q3-39 42-44 39 5 42 44v63Z"/>
      <path d="M-23 14q0-28 23-29 24 1 24 29L18 39q-18 17-36 0Z"/>
    </g>;
  })}
  <path d="M0 984q285-44 537-20 457 25 707-12 390-40 676 28v100H0Z" fill="#243f42"/>
</>;

const Workshop=()=>{
  const id=useId();
  return <>
    <defs>
      <linearGradient id={`${id}-wall`} x2="1" y2=".7"><stop stopColor="#bfa788"/><stop offset="1" stopColor="#655b52"/></linearGradient>
      <linearGradient id={`${id}-floor`} x2="0" y2="1"><stop stopColor="#7a644d"/><stop offset="1" stopColor="#403b36"/></linearGradient>
      <linearGradient id={`${id}-window`} x2="0" y2="1"><stop stopColor="#97b3bb"/><stop offset="1" stopColor="#efe0b1"/></linearGradient>
    </defs>
    <rect width={1920} height={760} fill={`url(#${id}-wall)`}/>
    <path d="M0 0h165v760H0zM1660 0h260v760h-260z" fill="#5f5146" opacity={.6}/>
    <rect y={748} width={1920} height={332} fill={`url(#${id}-floor)`}/>
    <path d="M0 752h1920M0 834h1920M0 957h1920M146 1080l444-332M612 1080l189-332M1320 1080l-147-332M1820 1080l-432-332" stroke="#312d2d" opacity={.42} strokeWidth={4}/>
    <path d="M304 598V248q0-116 156-116t156 116v350z" fill={`url(#${id}-window)`} stroke="#514845" strokeWidth={19}/>
    <path d="M460 133v465M310 364h300" fill="none" stroke="#675c50" strokeWidth={9}/>
    <path d="M304 598h312l720 406H760Z" fill="#ffde9e" opacity={.15}/>
    <path d="M1230 350h330v23h-330zM1230 538h330v23h-330z" fill="#624c3d"/>
    {[1252,1340,1450].map((x,i)=><g key={x} transform={`translate(${x} ${328-(i%2)*18})`}>
      <rect x={0} y={-29} width={68-i*10} height={49+i*18} rx={4} fill={['#705c49','#a48b65','#747c67'][i]} stroke="#55483c" strokeWidth={4}/>
      <path d="M5 -18h43" stroke="#dcc094" opacity={.5} strokeWidth={3}/>
    </g>)}
    <path d="M1248 535l13-119h46l16 119m38 0 7-82h42l11 82m38 0 9-106h40l12 106" fill="#a6906d" stroke="#65513f" strokeWidth={5}/>
  </>;
};

export function DocumentarySet({setting,t}:{setting:Exclude<OriginalStageSetting,'dunes'>;t:number}) {
  if(setting==='west-wing') return <Corridor/>;
  if(setting==='meeting-room') return <MeetingRoom/>;
  if(setting==='election-night') return <ElectionNight t={t}/>;
  if(setting==='workshop') return <Workshop/>;
  return <CivicStage setting={setting}/>;
}
