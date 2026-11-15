export type DocumentKind='folder'|'paper';
/** Original generic document prop; contains no historical text or evidence. */
export const DocumentProp=({kind}:{kind:DocumentKind}) => kind==='folder' ? <g stroke="#514234" strokeWidth={2} strokeLinejoin="round">
  <path d="M-53-37H-16L-7-44H23L28-37H53V35H-53Z" fill="#b79357"/>
  <path d="M-46-32H44V27H-46Z" fill="#eee6d4"/>
  <path d="M-53-25Q0-21 53-25V35H-53Z" fill="#c7a46a"/>
  <path d="M-48 29H48" stroke="#e0c28e" strokeWidth={1}/>
  <path d="M-34-13H-10M-34-8H-19" stroke="#7e6847" strokeWidth={1.2}/>
</g> : <g stroke="#615c55" strokeWidth={1.8} strokeLinejoin="round">
  <path d="M-53-36H39L53-22V35H-53Z" fill="#f4efdf"/>
  <path d="M39-36V-22H53" fill="#d8d0bd"/>
  <path d="M-35-18H12M-35-6H32M-35 4H28M-35 14H6" stroke="#aba393" strokeWidth={2}/>
</g>;

