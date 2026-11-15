export type HeadLook = {skin: string; hair: string; bun: boolean; glasses?: boolean; beard?: boolean; bald?: boolean; headwear?:'none'|'cloth-cap'};
const ink = '#302b31';
const lerp = (a: number, b: number, p: number) => a + (b-a) * p;

// Newly drawn profile to three-quarter head. The body remains in profile;
// this is an attention turn, not a whole-character direction change.
export const OriginalHead = ({look, t, turn = 0, expression = 'neutral',mouthOpen=0}:
  {look: HeadLook; t: number; turn?: number; expression?: 'neutral' | 'concerned' | 'pleasant';mouthOpen?:number}) => {
  const p = Math.max(0, Math.min(1, turn));
  const blink = t % 4.1 > 3.93;
  const nose = lerp(39, 24, p);
  const eye = lerp(22, 15, p);
  const brow = expression === 'concerned' ? -4 : expression === 'pleasant' ? 2 : 0;
  const jaw=Math.max(0,Math.min(1,mouthOpen));
  return <g stroke={ink} strokeWidth={2.5} strokeLinejoin="round">
    <path d={`M-27 283Q-10 258 20 275Q${lerp(35,38,p)} 287 ${lerp(28,32,p)} 309L${nose} 322L${lerp(29,22,p)} 327Q${lerp(29,30,p)} 353 ${lerp(13,5,p)} 360L${lerp(-9,-18,p)} 353Q-25 337 -27 309Z`} fill={look.skin}/>
    <path d={look.bald ? 'M-28 319Q-39 300 -25 284L-14 294L-14 320Z' : `M-28 319Q-47 285 -22 267Q5 249 24 272L${lerp(30,35,p)} 289Q4 279 -7 298L-14 320Z`} fill={look.hair}/>
    <ellipse cx={-16} cy={319} rx={8} ry={12} fill={look.skin}/>
    <path d="M-18 315q7-4 6 7" fill="none" stroke="#80533f" strokeWidth={1.5}/>
    <path d={`M${eye-9} ${300+brow}L${eye+3} 302`} fill="none"/>
    {jaw>.07?<ellipse cx={lerp(22,12,p)} cy={342} rx={5+jaw*.7} ry={1+5*jaw} fill="#51313a" strokeWidth={1.2}/>:<path d={expression === 'pleasant' ? `M${lerp(17,2,p)} 339Q${lerp(23,12,p)} 347 ${lerp(28,22,p)} 338` : expression === 'concerned' ? `M${lerp(17,2,p)} 344Q${lerp(23,12,p)} 338 ${lerp(28,22,p)} 343` : `M${lerp(17,2,p)} 341Q${lerp(23,12,p)} 344 ${lerp(28,22,p)} 340`} fill="none" strokeWidth={1.8}/>}
    <ellipse cx={eye} cy={311} rx={3} ry={blink ? 0.7 : 3.7} fill={ink} stroke="none"/>
    <g opacity={p}>
      <path d="M10 313l-3 13h7" fill="none" stroke="#80533f" strokeWidth={1.5}/>
      <path d={`M-12 ${302-brow}L-2 300`} fill="none"/>
      <ellipse cx={-5} cy={311} rx={2.7} ry={blink ? 0.7 : 3.5} fill={ink} stroke="none"/>
    </g>
    {look.glasses && <g fill="none" stroke="#554c40" strokeWidth={2}>
      <rect x={eye-10} y={304} width={19} height={15} rx={4}/>
      <path d={`M${eye-10} 307L-13 305`}/>
      <g opacity={p}><rect x={-15} y={304} width={17} height={15} rx={4}/><path d={`M2 308L${eye-10} 308`}/></g>
    </g>}
    {look.beard && <path d={`M-9 333Q7 347 ${lerp(29,25,p)} 329L27 348Q10 368-9 350Z`} fill={look.hair} stroke="none"/>}
    {look.beard && <path d={expression === 'concerned' ? `M${lerp(17,2,p)} 344q7-6 13 0` : `M${lerp(17,2,p)} 340q7 5 13-1`} fill="none" stroke={look.skin} strokeWidth={2}/>}
    {look.bun && <path d="M-28 291Q-59 283 -59 307Q-60 330 -38 331" fill={look.hair}/>}
    {look.headwear==='cloth-cap' && <g>
      <path d="M-34 290Q-39 266-16 259Q12 253 30 278L31 287Z" fill="#6b6555"/>
      <path d="M-34 285Q2 279 31 282L43 289L13 294L-33 295Z" fill="#504d42" strokeWidth={1.7}/>
      <path d="M-13 262Q-3 271-2 283" fill="none" stroke="#8c8470" strokeWidth={1.3}/>
    </g>}
  </g>;
};
