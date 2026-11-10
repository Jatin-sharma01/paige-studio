import type {CharacterLook} from './OriginalCharacter';
// Original rear-view artwork. This view is drawn independently from the profile
// so limbs can overlap correctly during walking into depth.
export const RearCharacter = ({t, look, turn = 1}: {t: number; look: CharacterLook; turn?: number}) => {
  const p = Math.max(0, Math.min(1, turn));
  const phase = t / 1.2 * Math.PI * 2;
  const step = Math.sin(phase);
  const bob = Math.cos(phase * 2) * 2;
  const width = look.build === 'broad' ? 53 : look.build === 'longcoat' ? 38 : 43;
  const hem = look.build === 'longcoat' ? 592 : 530;
  return <g stroke="#302b31" strokeWidth={2.5} strokeLinejoin="round">
    {[-1,1].map(side => {
      const lift = Math.max(0, step * side) * 27;
      return <g key={side} transform={`translate(${side * 20},${-lift})`}>
        <path d={`M-18 ${508+lift}L16 ${508+lift}L18 650L12 737L-13 737L-22 644Z`} fill={look.trousers}/>
        <path d="M-13 728Q0 723 12 729L17 749Q0 757-17 749Z" fill="#473a32"/>
        <path d="M-15 746H15" stroke="#b69b7b" strokeWidth={2}/>
      </g>;
    })}
    <g transform={`translate(0,${bob})`}>
      {[-1,1].map(side => <g key={side} transform={`rotate(${side * step * 5},${side*width},382)`}>
        <path d={`M${side*(width-10)} 373Q${side*(width+24)} 389 ${side*(width+22)} 443L${side*(width+17)} 512L${side*(width-3)} 513L${side*(width-4)} 443L${side*(width-23)} 393Z`} fill={look.coat}/>
        <path d={`M${side*(width-3)} 510L${side*(width+16)} 510L${side*(width+18)} 531Q${side*(width+9)} 548 ${side*(width-3)} 531Z`} fill={look.skin}/>
      </g>)}
      <path d={`M${-width} 375Q0 356 ${width} 375L${width+4} 450L${width+12} ${hem}Q0 ${hem+14} ${-width-12} ${hem}L${-width-4} 450Z`} fill={look.coat}/>
      <path d={`M0 385V${hem-8}M${-width+9} 395Q0 408 ${width-9} 395`} fill="none" stroke="#51444a" strokeWidth={1.8}/>
      <path d={`M-25 372L-15 357H15L25 372L0 391Z`} fill={look.coat}/>
      <path d="M-15 350V368Q0 376 15 368V350Z" fill={look.skin}/>
      <path d={`M-31 292Q-38 262 -8 258Q30 254 35 286L${35 + (1-p)*8} 325Q29 356 0 360Q-28 353-31 325Z`} fill={look.skin}/>
      <path d={look.bald ? 'M-31 292Q-36 314-23 341L-14 331L-17 293ZM31 292L17 293L14 331L23 341Q36 314 31 292Z' : 'M-31 293Q-38 262-8 258Q30 254 35 286L30 336Q0 347-27 334Z'} fill={look.hair}/>
      {look.bun && <ellipse cx={-10+(1-p)*-18} cy={322} rx={22} ry={20} fill={look.hair}/>}
      <path d="M-33 306Q-42 300-39 318Q-37 328-30 323M34 306Q43 300 40 318Q38 328 31 323" fill={look.skin}/>
      <g opacity={1-p}><path d="M34 306l10 11-10 4" fill={look.skin}/><path d="M31 301l5 1" strokeWidth={3}/></g>
    </g>
  </g>;
};
