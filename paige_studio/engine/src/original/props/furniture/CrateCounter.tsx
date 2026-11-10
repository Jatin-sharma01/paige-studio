/** Front tabletop y499 matches the fixed crate contact stage. */
export const CrateCounter=()=> <g stroke="#584532" strokeWidth={2.5} strokeLinejoin="round">
  <path d="M645 508H668V815H645ZM863 508H886V815H863Z" fill="#8c6e48"/>
  <path d="M668 728H863V748H668Z" fill="#a48554"/>
  <path d="M630 499L649 486H920L901 499Z" fill="#ceb081"/>
  <path d="M901 499L920 486V503L901 516Z" fill="#94734c"/>
  <path d="M630 499H901V516H630Z" fill="#b18d5c"/>
  <path d="M634 502H896M671 494H873" fill="none" stroke="#e0c496" strokeWidth={1.3}/>
  <path d="M654 520V797M873 520V797" fill="none" stroke="#b69764" strokeWidth={2}/>
  {[650,881].map(x=><circle key={x} cx={x} cy={508} r={2} fill="#665039" stroke="none"/>)}
</g>;
