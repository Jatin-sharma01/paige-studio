import type {CharacterLook} from '../characters/OriginalCharacter';
import {broadTorsoPath} from './bodyShape';

/** Side-view cloth construction, no front-facing suit decoration. */
export const PeriodClothing=({look}:{look:CharacterLook})=>{
  const tunic=look.garment==='tunic';
  const wide=look.build==='broad';
  const hem=tunic?582:535;
  return <g>
    <path d={wide?broadTorsoPath(tunic?'tunic':'shirt'):`M-26 367Q-44 390 -37 449L${tunic?-48:-38} ${hem}Q-4 ${hem+15} ${tunic?43:38} ${hem-3}L28 421Q26 380 9 367Z`} fill={look.coat}/>
    <path d={`M-30 411Q-19 460 -27 ${hem}L-13 ${hem+5}L-12 448Z`} fill="#292925" opacity={0.12} stroke="none"/>
    <path d="M-12 371Q2 382 14 371L18 380Q3 391-13 380Z" fill={look.shirt} strokeWidth={1.3}/>
    <path d="M16 383L21 405" fill="none" strokeWidth={1.2} opacity={0.45}/>
    <path d={`M-28 ${hem-10}Q0 ${hem+1} 31 ${hem-12}`} fill="none" strokeWidth={1.2} opacity={0.45}/>
    {tunic && <g>
      <path d="M-38 475Q0 482 34 474L35 484Q0 492-39 485Z" fill="#6a4e37" strokeWidth={1.5}/>
      <path d="M25 485L22 536L30 540L33 485" fill="#6a4e37" strokeWidth={1.3}/>
      <path d="M27 477H33V484H27Z" fill="none" stroke="#c1a46c" strokeWidth={1.5}/>
      <path d="M-20 502L-28 562M10 518L19 567" fill="none" opacity={0.25} strokeWidth={1.5}/>
    </g>}
    {look.garment==='apron' && <g>
      <path d="M10 380L18 434L27 441" fill="none" stroke="#5d4934" strokeWidth={5}/>
      {/* Narrow forward apron panel wraps the visible side, rather than a frontal bib. */}
      <path d="M15 426L28 428L37 551Q18 558 3 553L4 471Z" fill="#ae9169" strokeWidth={1.8}/>
      <path d="M7 480L14 454L13 552L4 553Z" fill="#604c36" opacity={0.13} stroke="none"/>
      <path d="M26 438L32 545" fill="none" stroke="#e0c69d" strokeWidth={1} opacity={0.45}/>
      <path d="M-35 474Q-6 482 29 473" fill="none" stroke="#5d4934" strokeWidth={4}/>
      <path d="M14 487L28 485L27 506L13 508Z" fill="none" stroke="#7b6348" strokeWidth={1.2}/>
      <path d="M11 541L30 539" stroke="#d1b68b" strokeWidth={1.3}/>
    </g>}
  </g>;
};
