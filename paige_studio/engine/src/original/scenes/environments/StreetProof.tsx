import {useCurrentFrame, useVideoConfig} from 'remotion';
import {OriginalCharacter, ORIGINAL_CAST} from '../../characters/OriginalCharacter';
import {doorOpen, queueStep, smooth} from '../../actions/locomotion/queue';

// Original vector environment and cast staging. Fictional illustrative setting.
export const StreetProof = () => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const people = Array.from({length: 8}, (_, i) => ({x: 300 + i * 79, y: 680 + (i % 3) * 7, scale: 0.47 + (i % 3) * 0.015, look: ORIGINAL_CAST[i % ORIGINAL_CAST.length], phase: i * 0.71}));
  const opening = doorOpen(t);
  return <svg viewBox="0 0 1280 900" width="100%" height="100%">
    <defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stopColor="#aebfc9"/><stop offset="1" stopColor="#ecdfc8"/></linearGradient>
      <linearGradient id="glass" x2="1" y2="1"><stop stopColor="#293e4a"/><stop offset="1" stopColor="#6b8589"/></linearGradient>
      <clipPath id="entry-opening"><rect x={970} y={305} width={85} height={310}/></clipPath>
    </defs>
    <rect width={1280} height={900} fill="url(#sky)"/>
    <g fill="#83939a" stroke="#6b7d85" strokeWidth={3}>
      <path d="M0 240L180 210L260 250V650H0Z"/><path d="M0 230L180 195L270 245L260 265L180 230L0 260Z"/>
      {[35,100,165,225].map(x => <g key={x}>{[300,390,480].map(y => <rect key={y} x={x} y={y} width={33} height={60} fill="#526976"/>)}</g>)}
    </g>
    <path d="M220 95H1280V675H220Z" fill="#ae7962" stroke="#65544b" strokeWidth={6}/>
    {Array.from({length: 18}, (_,i) => <path key={i} d={`M220 ${130+i*29}H1280`} stroke="#976b58" strokeWidth={2}/>)}
    <path d="M205 95H1280V129H205ZM205 618H1280V675H205Z" fill="#cbbda4" stroke="#766b5e" strokeWidth={4}/>
    {[280,520,760,1160].map(x => <g key={x}><rect x={x} y={150} width={28} height={470} fill="#cfbea2"/><path d={`M${x-8} 150h44v25h-44M${x-8} 585h44v33h-44`} fill="#ded1b7" stroke="#81715f" strokeWidth={3}/></g>)}
    {[340,580].map(x => <g key={x} stroke="#5d5147" strokeWidth={7}>
      <path d={`M${x} 540V275Q${x+70} 180 ${x+140} 275V540Z`} fill="url(#glass)"/>
      <path d={`M${x+70} 240V540M${x} 360h140M${x} 460h140`}/>
      <path d={`M${x+10} 300l110-35M${x+10} 315l110-35`} stroke="#c1cebf" strokeWidth={3} opacity={0.4}/>
    </g>)}
    <rect x={835} y={287} width={265} height={330} fill="#273b3e" stroke="#655343" strokeWidth={10}/>
    <rect x={855} y={305} width={105} height={310} fill="#574b3d" stroke="#bd9f65" strokeWidth={4}/>
    <path d="M860 330h90v155h-90Z" fill="url(#glass)"/>
    <path d="M943 520v35" stroke="#d0b173" strokeWidth={6}/>
    <g transform={`translate(1075,0) scale(${1 - opening * 0.82},1) translate(-1075,0)`}>
      <rect x={970} y={305} width={105} height={310} fill="#574b3d" stroke="#bd9f65" strokeWidth={4}/>
      <path d="M975 330h90v155h-90Z" fill="url(#glass)"/>
      <path d="M985 520v35" stroke="#d0b173" strokeWidth={6}/>
    </g>
    <rect x={817} y={198} width={300} height={65} fill="#d4c6aa" stroke="#897760" strokeWidth={4}/>
    <text x={967} y={243} textAnchor="middle" fontFamily="Georgia" fontSize={32} fill="#49433d">CITY BANK</text>
    <path d="M0 675H1280V900H0Z" fill="#b9b2a4"/>
    {[720,780,850].map(y => <path key={y} d={`M0 ${y}H1280`} stroke="#a29c91" strokeWidth={2}/>)}
    {[0,180,360,540,720,900,1080,1260].map(x => <path key={x} d={`M${x} 675L${x-170} 900`} stroke="#a29c91" strokeWidth={2}/>)}
    {people.map((p,i) => {
      const front = i === people.length - 1;
      const entering = front ? smooth((t - 3.4) / 1.2) : 0;
      // The first person approaches the right opening. At its threshold the
      // doorway clips the body, so the figure can pass behind the facade.
      const lift = entering * 74;
      const step = queueStep(t,i,people.length,front ? 2 : 1);
      const figure = <g transform={`translate(${p.x},${p.y - lift}) scale(${p.scale}) translate(-240,-754)`}>
        <ellipse cx={240 + step.distance} cy={755} rx={60} ry={10} opacity={0.12}/>
        <OriginalCharacter t={t+p.phase} walking={false} locomotion={step} look={p.look}
          headTurn={i % 3 === 1 && t < 2.2 ? Math.sin(Math.PI * Math.min(1,t / 2.2)) * 0.85 : 0}
          expression={i % 3 === 1 ? 'concerned' : 'neutral'}
          gesture={t < 1.8 && i % 3 === 1 ? Math.sin(Math.PI * Math.min(1,t / 1.8)) * 0.65 : 0}/>
      </g>;
      return <g key={i} clipPath={front && t > 4.6 ? 'url(#entry-opening)' : undefined}>{figure}</g>;
    })}
    <g transform="translate(-220,120) scale(0.9)"><OriginalCharacter t={t} look={ORIGINAL_CAST[0]}/></g>
    <g fill="#364447" stroke="#27383c" strokeWidth={4}>
      <path d="M90 720V292h10v428Z"/><path d="M72 292h45l-6-60H78Z" fill="#e4c482"/><path d="M65 229h58l-27-25Z"/>
      <path d="M0 838H1280v15H0Z"/>
      {[45,255,465,675,885,1095].map(x => <rect key={x} x={x} y={825} width={14} height={75}/>)}
    </g>
  </svg>;
};
