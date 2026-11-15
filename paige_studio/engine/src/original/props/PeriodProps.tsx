export type PeriodPropKind='crate'|'barrel'|'sack'|'handcart'|'hammer'|'shovel';

/** Original generic set dressing. Anchor is bottom-centre; tools are NOT yet
 * hand-contact actions. Caller owns placement, scale, layering and shadows.
 */
export const PeriodProp=({kind}:{kind:PeriodPropKind})=><g stroke="#514739" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round">
  {kind==='crate' && <g>
    <path d="M-51-76L35-87L54-69V0H-51Z" fill="#a28052"/>
    <path d="M-51-76L-32-63H54M-32-63V0M-32-43H54M-32-22H54M-51-50L-32-43M-51-26L-32-22" fill="none"/>
    <path d="M-29-59L50-4M50-59L-29-4" stroke="#c4a36d" strokeWidth={7}/>
    <path d="M-26-57L48-5" stroke="#6c5437" strokeWidth={1}/>
  </g>}
  {kind==='barrel' && <g>
    <path d="M-35-108Q-55-54-35-4Q0 5 35-4Q55-54 35-108Z" fill="#a17a4d"/>
    <path d="M-17-109Q-28-55-17-3M4-109V0M23-109Q34-55 23-3" fill="none" stroke="#735836" strokeWidth={1.5}/>
    <ellipse cy={-108} rx={35} ry={10} fill="#bc9969"/>
    <path d="M-42-85Q0-76 42-85V-75Q0-67-42-75ZM-43-34Q0-25 43-34L40-24Q0-15-40-24Z" fill="#69665a" strokeWidth={1.5}/>
  </g>}
  {kind==='sack' && <g>
    <path d="M-10-100L-16-114L10-117L5-101Q34-76 38-23Q41 0 4 0Q-42 0-37-27Q-33-75-10-100Z" fill="#b5a17a"/>
    <path d="M-12-100H8M-19-76Q-8-65-17-42M17-65Q7-37 24-15M-24-10Q0-4 24-9" fill="none" stroke="#897655" strokeWidth={1.5}/>
  </g>}
  {kind==='handcart' && <g>
    <path d="M-83-78H64L78-21H-70Z" fill="#9c7c51"/>
    <path d="M-73-62H67M-70-45H71M-60-77L-48-24M40-77L53-24" fill="none"/>
    <path d="M-67-19L119-48M116-48L139-52" stroke="#655039" strokeWidth={7}/>
    {[-40,52].map(x=><g key={x}><circle cx={x} cy={-5} r={26} fill="#a78c60" strokeWidth={5}/>
      <path d={`M${x-22}-5H${x+22}M${x}-27V17M${x-16}-21L${x+16} 11M${x-16} 11L${x+16}-21`} fill="none" strokeWidth={2}/>
      <circle cx={x} cy={-5} r={5} fill="#5b5142"/>
    </g>)}
  </g>}
  {kind==='hammer' && <g>
    <path d="M-6-91H6L8-4Q0 3-8-4Z" fill="#9b784b"/>
    <path d="M-26-109H25V-86H-26Z" fill="#6b6d63"/>
    <path d="M-22-104H17" stroke="#979b8b" strokeWidth={2}/>
  </g>}
  {kind==='shovel' && <g>
    <path d="M-4-147H4V-46H-4Z" fill="#a18155"/>
    <path d="M-14-168H14V-148Q0-136-14-148Z" fill="#a18155"/>
    <path d="M-8-162H8V-152Q0-145-8-152Z" fill="#d1c4a8" strokeWidth={1.5}/>
    <path d="M-23-55H23L26-18Q17-2 0 0Q-17-2-26-18Z" fill="#74776a"/>
    <path d="M0-49V-8" stroke="#999c8c" strokeWidth={2}/>
  </g>}
</g>;
