import {useId} from 'react';

export const DOCK_ACTOR_X = {porter: 620, clerk: 972} as const;

const clothes = {
  porter: {
    skin: '#b98259', skinLight: '#d29b70', skinShade: '#85523d', hair: '#3e2923',
    coat: '#216e69', light: '#56918a', shade: '#184b50', cuff: '#c4af77',
    hat: '#263e4d', hatLight: '#536877', trouser: '#504536',
  },
  clerk: {
    skin: '#dfab80', skinLight: '#f0c39b', skinShade: '#a56954', hair: '#58372c',
    coat: '#9c3e36', light: '#c66d52', shade: '#63343c', cuff: '#e1bb87',
    hat: '#67393e', hatLight: '#9b5d52', trouser: '#414951',
  },
};

type WorkerProps = {
  role: keyof typeof clothes;
  hand: [number, number];
  reach: number;
  t: number;
};

/** Profile actor with a shoulder-rooted sleeve and a world-anchored hand. */
export const DockWorker = ({role, hand, reach, t}: WorkerProps) => {
  const id = useId();
  const porter = role === 'porter';
  const p = clothes[role];
  const x = DOCK_ACTOR_X[role];
  const direction = porter ? 1 : -1;
  const shoulder = 20 + reach*13;
  const wristX = (hand[0]-x)*direction;
  const wristY = hand[1]-683;
  const elbowX = shoulder+(wristX-shoulder)*.47-13;
  const elbowY = -140+(wristY+140)*.39+16;
  const angle = Math.atan2(wristY-elbowY, wristX-elbowX)*180/Math.PI;
  const profile = porter
    ? 'M-31-266Q-17-285 9-281L26-270 34-248 45-240 33-231 29-214Q15-202-3-211L-23-228Q-33-241-31-266Z'
    : 'M-26-270Q-5-286 19-277L31-260 34-244 44-239 33-231 32-221 19-209 0-214-21-232Z';
  const blinkPhase = (t + (porter ? .7 : 1.6)) % 3.4;
  const eye = blinkPhase < .105 ? .9 : 3.4;

  return <g transform={`translate(${x} 683) scale(${direction} 1)`}
    stroke="#302821" strokeWidth={2.8} strokeLinejoin="round">
    <defs>
      <linearGradient id={`${id}-cloth`} x2="1" y2=".25">
        <stop stopColor={p.shade}/>
        <stop offset=".46" stopColor={p.coat}/>
        <stop offset="1" stopColor={p.light}/>
      </linearGradient>
    </defs>
    <ellipse cy={4} rx={65} ry={10} fill="#1d2429" opacity={.36} stroke="none"/>
    <path d="M-32-103H5L2-57-10-8H-38L-34-50Z" fill={p.trouser}/>
    <path d="M3-103H36L37-61 45-10H13L6-52Z" fill={p.trouser}/>
    <path d="M-24-73l-3 44m49-45 9 40" stroke="#b9a58a" opacity={.34} fill="none" strokeWidth={2}/>
    <path d="M-37-14h25l9 10v7h-42v-8Zm50 0h29L55-4v7H12Z" fill="#372d2c"/>
    <path d="M-43-1h39m17 0h40" stroke="#9b7a62" strokeWidth={1.5}/>
    <path d={`M-32-192Q-19-209 1-213Q${shoulder} -209 ${shoulder+16} -192
      L39-154 37-127 47-96Q12-77-45-95L-40-139Z`} fill={`url(#${id}-cloth)`}/>
    {porter ? <>
      <path d="M-22-201-3-201 15-146 31-143 36-102Q7-92-23-99L-27-140 1-147Z" fill="#bf9b60"/>
      <path d="M-15-136h34l4 17q-17 8-36 0Z" fill="#a27c49" strokeWidth={1.7}/>
      <path d="M-25-104q26 5 58-2m-50-23h36" stroke="#e4c38b" strokeWidth={1.5} fill="none"/>
    </> : <>
      <path d="M-24-200-7-211 21-198 9-174Z" fill="#e0bf8d"/>
      <path d="M-25-198-20-164-2-172-11-153 3-110M17-192l-6 18" stroke={p.shade} fill="none"/>
      <path d="M-40-111q34 10 82 1m-79 10q30 7 78-1" stroke={p.cuff} strokeWidth={2} fill="none"/>
      {[122,139,155].map(y=><circle key={y} cx={9} cy={-y} r={2.6} fill={p.cuff} strokeWidth={1}/>)}
    </>}
    <g transform={`translate(${reach*9} 0) rotate(${reach*5} 0 -212)`}>
      <path d="M-12-225h31v25l-30 4Z" fill={p.skinShade}/>
      <path d={profile} fill={p.skin}/>
      <path d="M-19-252Q-5-260 4-252L3-243-3-235-8-215-20-228Z" fill={p.hair} stroke="none" opacity={.8}/>
      <path d="M-9-247q-12-5-13 6t12 9" fill={p.skin} stroke={p.skinShade} strokeWidth={2}/>
      <path d="M13-257q12-5 19 2" fill="none" stroke={p.hair} strokeWidth={2.6} strokeLinecap="round"/>
      <ellipse cx={26} cy={-249} rx={3.3} ry={eye} fill="#332b27" stroke="none"/>
      <path d="M31-239l5 1m-13 11q6 2 10-1" fill="none" stroke={p.skinShade} strokeWidth={2.2} strokeLinecap="round"/>
      <path d="M13-263q11 0 13 8m-8 13 8 2" fill="none" stroke={p.skinLight} strokeWidth={2.6} opacity={.62} strokeLinecap="round"/>
      {porter
        ? <><path d="M-33-264q-6-19 14-27 26-11 49 8l9 17-20 2-36 5Z" fill={p.hat}/>
          <path d="M-31-263q29-9 61-6l11 5-9 7-45 1Z" fill={p.hatLight}/></>
        : <><path d="M-29-269-24-287 1-298 24-288 35-268l-43 1-17 7Z" fill={p.hat}/>
          <path d="M-28-269q28-9 60-4l4 6q-25-2-54 7Z" fill={p.hatLight}/></>}
    </g>
    <path d={`M${shoulder-12} -189Q${shoulder+8} -202 ${shoulder+22} -178
      Q${elbowX+20} ${elbowY-15} ${wristX} ${wristY-9}
      L${wristX} ${wristY+10}Q${elbowX+3} ${elbowY+20} ${shoulder-12} -152Z`}
      fill={`url(#${id}-cloth)`}/>
    <path d={`M${shoulder+5} -180Q${elbowX-2} ${elbowY+4} ${wristX-11} ${wristY+4}`}
      stroke={p.light} strokeWidth={2} opacity={.8} fill="none"/>
    <g transform={`translate(${wristX} ${wristY}) rotate(${angle})`}>
      <path d="M-11-10h13v20h-13Z" fill={p.cuff} strokeWidth={2}/>
      <path d="M1-7q7-6 12-2l4 4v10l-5 5-11-3Z" fill={p.skin} strokeWidth={2}/>
      <path d="M8-4l6 2m-5 3 5 2" fill="none" stroke={p.skinShade} strokeWidth={1.3} strokeLinecap="round"/>
    </g>
  </g>;
};
