import {useCurrentFrame, useVideoConfig} from 'remotion';

const ink = '#30291c';
const colors = ['#327ca3', '#41905b', '#bd4432', '#d6b23e'];
const ease = (v: number) => {
  const t = Math.max(0, Math.min(1, v));
  return t*t*(3-2*t);
};

const Jar = ({x, y, scale = 1}: {x: number; y: number; scale?: number}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} fill="#b56840" stroke={ink} strokeWidth={3}>
    <path d="M-13-73h26v25q31 15 27 51L0 96-37 7q-8-36 24-55Z"/>
    <path d="M-15-59q-31-11-27 21m57-21q31-11 27 21M-35-10h72M-15-68H9" fill="none" stroke="#774a30" strokeWidth={3}/>
  </g>
);

const GrainBag = ({x, label, growth}: {x: number; label: string; growth: number}) => (
  <g transform={`translate(${x} 748)`} stroke={ink} strokeWidth={3}>
    <ellipse cx={5} cy={237} rx={137} ry={16} fill="#644c2a" opacity={.19} stroke="none"/>
    <path d="M-94 7Q-151 69-114 235H115Q150 75 97 7Z" fill="#c3a76b"/>
    {[40,66,93,120,147,174,201].map(y=><path key={y} d={`M-111 ${y}q115-7 225 0`} stroke="#a58c55" strokeWidth={1.3} opacity={.65} fill="none"/>)}
    {[-90,-61,-32,-3,26,55,84].map(x=><path key={x} d={`M${x} 25v194`} stroke="#a58c55" strokeWidth={1.3} opacity={.65}/>)}
    <ellipse rx={99} ry={23} fill="#8f7645"/>
    <ellipse rx={87} ry={15} fill="#e6c565" strokeWidth={2}/>
    {Array.from({length:13}, (_,i)=><circle key={i} cx={-72+i*12} cy={Math.sin(i*7)*7} r={3} fill="#c59c36" stroke="none"/>)}
    {growth > 0 && <g transform={`scale(1 ${growth})`}>
      {[-72,-51,-25,-3,20,47,68].map((x,i)=><g key={x} stroke="#3d642b" strokeWidth={3}>
        <path d={`M${x} 0q${i%2 ? -14 : 13} -64 ${(i%3-1)*30} ${-120-(i%3)*25}`} fill="none"/>
        <path d={`M${x} -63q-42-15-34-40 28 4 34 40m0-18q39-17 37-38-27 6-37 38`} fill="#66a53a"/>
      </g>)}
    </g>}
    {growth > .8 && <g transform="rotate(-4)">
      <rect x={-86} y={90} width={172} height={66} rx={4} fill="#f1e5bb"/>
      <text x={0} y={135} textAnchor="middle" fontFamily="Comic Sans MS, cursive" fontSize={31} fontWeight="bold" fill={ink} stroke="none">{label}</text>
    </g>}
  </g>
);

const Observer = ({excited}: {excited: number}) => <g transform="translate(375 0)" stroke={ink} strokeWidth={3} strokeLinejoin="round">
  <ellipse cx={5} cy={1005} rx={64} ry={10} fill="#78572e" stroke="none" opacity={.15}/>
  <path d="M-15 839l-4 162m65-162 7 162" fill="none" strokeWidth={4}/>
  <ellipse cx={-19} cy={1005} rx={16} ry={6} fill={ink}/><ellipse cx={55} cy={1005} rx={16} ry={6} fill={ink}/>
  <path d="M-44 586Q-49 570-25 562h56q36 6 36 32l4 123H-43Z" fill="#ae7043"/>
  <path d="M-29 604q-8 61 0 98" stroke="#965d36" fill="none" opacity={.6}/>
  <path d="M-50 712 69 712 84 847H-69Z" fill="#eeebda"/>
  <path d="M-22 722l-6 117m43-116 5 117m23-117 17 117" stroke="#8c8976" strokeWidth={1.8}/>
  <path d="M-37 575q48-35 97 0l-44 59q-16 20-29 0Z" fill="#4a84a7"/>
  <path d="M-28 589q34 54 70 0" fill="none" stroke="#dbbc56" strokeWidth={6}/>
  <path d="M-65 457Q-73 393-29 387q91-15 104 43 12 40-2 91-8 40-59 41-69 0-74-49Z" fill="#b88761"/>
  <path d="M56 431q16 52-3 97" stroke="#a06f4c" strokeWidth={10} fill="none"/>
  <ellipse cx={59} cy={475} rx={14} ry={22} fill="#b88761"/><path d="M63 465q-14-6-10 14l6 5" stroke="#865536" fill="none" strokeWidth={2}/>
  <path d="M-45 431l22 3m23-1 24-2" strokeWidth={5}/>
  <ellipse cx={-29} cy={465} rx={4} ry={7} fill={ink}/><ellipse cx={14} cy={465} rx={4} ry={7} fill={ink}/>
  <path d="M-12 468l-29 29h25m17-17 14 5 12-4" fill="none" strokeWidth={2.5}/>
  <path d="M-24 395q24-12 48-1" fill="none" stroke="#dfb187" strokeWidth={3}/>
  {excited > .5 ? <path d="M-20 510q31 13 61-3-7 42-36 34-17-5-25-31Z" fill="#1e1b16"/>
    : <ellipse cx={-5} cy={520} rx={7} ry={11} fill="#201d18"/>}
  <path d={`M-42 596L${-51-105*excited} ${708-286*excited}M65 596L${74+110*excited} ${708-286*excited}`} fill="none" strokeWidth={4}/>
  {excited > .5 && <g transform="translate(194 360)">
    <rect width={64} height={137} fill="#f1e5b4"/>
    <path d="M-6 0h76m-76 137h76" stroke="#dfcb8f" strokeWidth={13} strokeLinecap="round"/>
    <path d="M11 24h42m-42 20h34m-34 20h41m-41 20h32m-32 20h42" stroke="#a89157" strokeWidth={2}/>
  </g>}
</g>;

const GrainKeeper = ({reveal}: {reveal: number}) => <g transform="translate(998 0)" stroke={ink} strokeWidth={3} strokeLinejoin="round">
  <path d="M-10 977l-5 40m54-40 8 40" fill="none" strokeWidth={4}/>
  <ellipse cx={-20} cy={1021} rx={16} ry={6} fill={ink}/><ellipse cx={49} cy={1021} rx={16} ry={6} fill={ink}/>
  <path d="M-44 590Q-15 572 33 590L69 704 132 986q-25 17-76 7H-91q-28-2-35-12l77-277Z" fill="#ecebdb"/>
  <path d="M29 598q23 38 16 96l59 285" stroke="#cfcebe" strokeWidth={13} fill="none"/>
  <path d="M-44 704H63" stroke="#b4b3a3" strokeWidth={5}/>
  <path d="M-38 736-64 976m59-239-5 246m43-244 26 238" fill="none" stroke="#9c9b8b" strokeWidth={1.5}/>
  {reveal < .5 ? <>
    <path d="M-31 596Q-86 610-105 646l-54-17-13 25q100 68 143-18" fill="#ecebdb"/>
    <path d="M43 597q46 11 90 65l-19 25-69-27" fill="#ecebdb"/>
  </> : <>
    <path d="M-38 597-105 577-76 528-99 510q-54 52-61 78-1 14 19 21l90 32Z" fill="#ecebdb"/>
    <path d="M38 599l66-27-31-46 24-19q54 48 63 74 3 14-18 23l-89 36Z" fill="#ecebdb"/>
  </>}
  <path d="M-24 559h31v34q-13 20-29-1Z" fill="#be8954"/>
  <path d="M-77 469q-18-79 52-81 69-15 101 53l2 100q-2 35-63 34h-55q-47-4-43-41Z" fill="#20201b"/>
  <path d="M-66 449q43 16 98-2l13 31 2 69q-15 35-61 25-40-8-43-42Z" fill="#c88d54"/>
  <path d="M-66 449q12-58 65-43 47-11 61 40" fill="#20201b"/>
  <path d="M43 480q22-16 22 10l-14 17" fill="#c88d54"/>
  <circle cx={53} cy={516} r={7} fill="none" stroke="#d6b24d"/>
  <path d="M-51 464l18 7m24-1 20-9" strokeWidth={4}/>
  {reveal < .5 ? <>
    <ellipse cx={-42} cy={489} rx={4} ry={6} fill={ink}/><ellipse cx={0} cy={489} rx={4} ry={6} fill={ink}/>
    <path d="M-32 501q-18 12-2 15m-9 21h32" fill="none" strokeWidth={2.5}/>
  </> : <>
    <ellipse cx={-42} cy={489} rx={14} ry={17} fill="#fffdf4"/><ellipse cx={0} cy={489} rx={14} ry={17} fill="#fffdf4"/>
    <ellipse cx={-42} cy={490} rx={4} ry={7} fill={ink}/><ellipse cx={0} cy={490} rx={4} ry={7} fill={ink}/>
    <ellipse cx={-20} cy={542} rx={10} ry={14} fill="#211d16"/>
    <path d="M-83 519l-13-17m19 12-2-19m-1 23-22-4m164-5 5-19m-2 19 16-15" stroke="#402d1a" fill="none" strokeWidth={3}/>
  </>}
</g>;

export const GrainRoomStudy = ({screenAt = .87, revealAt = 4.15}: {screenAt?: number; revealAt?: number} = {}) => {
  const t = useCurrentFrame()/useVideoConfig().fps;
  const reveal = ease((t-revealAt-.3)/.3);
  const firstPuff = ease((t-screenAt)/.13)*(1-ease((t-screenAt-.17)/.48));
  const puff = Math.max(firstPuff, ease((t-revealAt)/.15)*(1-ease((t-revealAt-.35)/.4)));
  const screen = ease((t-screenAt-.13)/.25)*(1-reveal);
  const push = ease((t-revealAt-.05)/1.1);
  return <svg viewBox={`${43*push} ${24.2*push} ${1920-86*push} ${1080-48.4*push}`} width="100%" height="100%">
    <rect width={1920} height={1080} fill="#c3a16f"/>
    {Array.from({length:21}, (_,i)=><g key={i} stroke="#ac895a" opacity={.62} strokeWidth={2}>
      <path d={`M0 ${252+i*26}h1920`}/>
      {Array.from({length:18},(_,j)=><path key={j} d={`M${j*112+(i%2)*56} ${252+i*26}v26`}/>)}
    </g>)}
    <path d="M0 784H1920V1080H0Z" fill="#b68c5b" stroke={ink} strokeWidth={3}/>
    {Array.from({length:65}, (_,i)=><ellipse key={i} cx={(i*173)%1920} cy={815+(i*47)%253} rx={4+i%7} ry={2+i%3} fill="#9d7849" opacity={.56}/>)}
    <path d="M0 0h1920v48H0Z" fill="#896b46"/><path d="M0 49h1920v35H0Z" fill="#c3a172" stroke={ink} strokeWidth={2}/>
    <path d="M0 85h1920v18H0Z" fill="#377b9e" stroke={ink} strokeWidth={2}/>
    <path d="M0 104h1920v117H0Z" fill="#e9d8a8"/>
    {[0,1].map(row=>Array.from({length:30},(_,i)=><g key={`${row}-${i}`} transform={`translate(${15+i*65} ${135+row*52})`} stroke={colors[(i+row)%4]} fill="none" strokeWidth={3}>
      {i%6===0 ? <path d="M-16 2l5-10 5 10 5-10 5 10 5-10 5 10m-30 9 5-10 5 10 5-10 5 10 5-10 5 10"/>
        : i%6===1 ? <><circle r={13} fill={colors[(i+row)%4]} stroke={ink} strokeWidth={1.5}/><circle r={3} fill={ink} stroke="none"/></>
        : i%6===2 ? <path d="M-15 9q15-29 30 0Z" fill={colors[(i+row)%4]} stroke={ink} strokeWidth={1.5}/>
        : i%6===3 ? <path d="M0 20v-23m-12 2h24M0-3c-9 0-7-18 0-18s9 18 0 18Z"/>
        : i%6===4 ? <><path d="M-20 2q18-21 41 0-18 11-37 2m13 2 4 10-9 3" stroke={ink}/><circle r={5} fill={colors[(i+row)%4]}/></>
        : <path d="M-16 5H17V-1H-4v-9h-12Z" fill={colors[(i+row)%4]} stroke={ink} strokeWidth={1.5}/>}
    </g>))}
    <path d="M0 222h1920v16H0Z" fill="#bd3b2b" stroke={ink} strokeWidth={2}/>
    <path d="M1450 263h368v521h-368Z" fill="#9d7d50" stroke={ink} strokeWidth={4}/>
    <path d="M1481 294h306v490h-306Z" fill="#a1ccdc" stroke={ink} strokeWidth={3}/>
    <path d="M1483 622q151-16 303-4v164h-303Z" fill="#e5c98b"/>
    <g transform="translate(1653 400)" stroke={ink} strokeWidth={2}>
      <path d="M-11 1h15l31 301-24 1Z" fill="#b89d6c"/>
      {[52,84,116,148,180,212,244,276].map(y=><path key={y} d={`M${-8+y/14} ${y}l20-3`} fill="none"/>)}
      {[-1,1].map(side=><g key={side} transform={`scale(${side} 1)`} fill="#6d8f3e">
        <path d="M0 0Q40-98 74-57L40-63 19-16 76-44 115-14 63-31Z"/>
        <path d="M0 0Q46-53 135 59L77-4 56-8Z"/>
      </g>)}
      <circle r={9} fill="#7e673a"/>
    </g>
    <path d="M90 467h533v24H90Z" fill="#805d3b" stroke={ink} strokeWidth={3}/>
    {[141,224,505,581].map((x,i)=><g key={x} transform={`translate(${x} 434)`} fill={i%2 ? '#aa6042' : '#c5a737'} stroke={ink} strokeWidth={2.5}>
      <path d="M-19-28h38v9q28 20 13 43-5 9-32 9t-32-10q-15-25 13-42Z"/>
      <path d="M-21-16h42m-41 23q21 9 41 0" fill="none" opacity={.45}/>
    </g>)}
    <Jar x={100} y={804} scale={.85}/><Jar x={1857} y={827} scale={.82}/>
    <ellipse cx={1000} cy={976} rx={530} ry={78} fill="#dfc77e" stroke={ink} strokeWidth={3}/>
    <GrainBag x={752} label="WHEAT" growth={reveal}/><GrainBag x={1245} label="BARLEY" growth={reveal}/>
    <Observer excited={reveal}/>
    <GrainKeeper reveal={reveal}/>
    {reveal < .65 && <g transform="rotate(58 867 637)"><Jar x={867} y={637} scale={.78}/></g>}
    {screen > 0 && <g stroke={ink} strokeWidth={4} fill="#c2a85e" opacity={screen}>
      <path d="M806 668q195 19 390 0v336q-196 41-390 0Z"/>
      {Array.from({length:25},(_,i)=><path key={i} d={`M${815+i*15} 678v321`} stroke="#aa8e48" strokeWidth={1.5}/>)}
      <path d="M936 676v343m128-343v343M807 722q196 17 388-3m-388 234q196 25 388-2" fill="none" stroke="#725731"/>
    </g>}
    {puff > 0 && <g opacity={puff} fill="#f7f5ed" stroke="#aca99e" strokeWidth={1.5}>
      {Array.from({length:19},(_,i)=><circle key={i} cx={1000+Math.sin(i*5)*130} cy={742+Math.cos(i*3)*155} r={26+(i%4)*10}/>)}
    </g>}
    {[0,1].map(side=><g key={side} transform={side ? 'translate(1920 0) scale(-1 1)' : undefined} fill="#332e1c">
      {[0,1,2,3,4,5].map(i=><path key={i} d={`M${i*25-15} 1083q9-106 ${49+i*3} ${-177+i*12}q11 1-4 50l-29 ${127-i*12}Z`}/>)}
    </g>)}
  </svg>;
};
