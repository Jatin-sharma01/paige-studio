/** Own lightweight-looking wooden crate; dimensions shared with carry contact rig. */
export const CarriedCrate=()=> <g stroke="#514333" strokeWidth={2} strokeLinejoin="round">
  <path d="M0 0L17-12H88L71 0Z" fill="#c7af7b"/>
  <path d="M71 0L88-12V59L71 72Z" fill="#93774f"/>
  <path d="M0 0H71V72H0Z" fill="#bfa16b"/>
  <path d="M0 24H71M0 48H71M71 24L88 11M71 48L88 35" fill="none" opacity={.6}/>
  <path d="M2 2L69 70M69 2L2 70" fill="none" stroke="#d5bc86" strokeWidth={8}/>
  <path d="M2 2L69 70M69 2L2 70" fill="none" strokeWidth={1}/>
  <path d="M12 10H32M41 61H58M76 5L84-1M76 53L84 47" fill="none" stroke="#6c5639" strokeWidth={1} opacity={.55}/>
  {[4,67].flatMap(x=>[5,67].map(y=><circle key={`${x}-${y}`} cx={x} cy={y} r={1.4} fill="#514333" stroke="none"/>))}
</g>;
