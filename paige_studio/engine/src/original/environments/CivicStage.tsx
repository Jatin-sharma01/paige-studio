/** Original neutral illustrative sets. No seals, flags, period-specific buildings,
 * or invented historic meeting details. Back walls leave space for factual labels.
 */
export const CivicStage=({setting}:{setting:'civic'|'rally'})=><g>
  <rect width={1920} height={1080} fill={setting==='rally'?'#bbc6c3':'#d9d2c3'}/>
  <path d="M0 0H1920V112H0Z" fill="#e9e3d5"/>
  <path d="M0 110H1920M0 122H1920" stroke="#938b7c" strokeWidth={3}/>
  {[92,1754].map(x=><g key={x}>
    <path d={`M${x} 128h74v706h-74Z`} fill="#b9b1a0" stroke="#948c7d" strokeWidth={3}/>
    <path d={`M${x+12} 145h12v667m25-667h12v667`} fill="none" stroke="#d1c8b6" strokeWidth={7}/>
    <path d={`M${x-13} 128h100v24h-100ZM${x-13} 805h100v30h-100Z`} fill="#e0d7c4" stroke="#948c7d" strokeWidth={2}/>
  </g>)}
  {setting==='rally'?<g fill="#7c9393" stroke="#657a7c" strokeWidth={3}>
    <path d="M235 400H1685V438H235ZM235 510H1685V548H235ZM235 620H1685V658H235ZM235 730H1685V768H235Z"/>
    {[270,1640].map(x=><path key={x} d={`M${x} 380h14v432h-14Z`}/>)}
  </g>:<g stroke="#b2a58d" fill="#ccc1ab" strokeWidth={3}>
    {[250,740,1230].map(x=><path key={x} d={`M${x} 420h430v348h-430Z M${x+14} 434h402v320h-402Z`}/>)}
    <path d="M235 790H1685V814H235Z" fill="#9e8b6d"/>
  </g>}
  <path d="M0 836H1920V1080H0Z" fill="#c0b49e"/>
  <path d="M0 836H1920" stroke="#8d816d" strokeWidth={5}/>
  {[880,957,1060].map(y=><path key={y} d={`M0 ${y}H1920`} stroke="#a89d87" strokeWidth={2}/>)}
  {[0,384,768,1152,1536,1920].map(x=><path key={x} d={`M${960+(x-960)*.55} 836L${x} 1080`} stroke="#aa9f8a" strokeWidth={2}/>)}
</g>;
