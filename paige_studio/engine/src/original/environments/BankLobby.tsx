import {useId, type ReactNode} from 'react';

const ink='#4e4942';

/** Original fictional banking hall. SVG layers keep background activity behind
 * the counter and main action in front. Contains no historical reconstruction.
 */
export const BankLobby=({activity,children}:{activity?:ReactNode;children:ReactNode})=>{
  const id=useId().replace(/:/g,'');
  const glass=`${id}-glass`, floor=`${id}-floor`;
  return <g>
    <defs>
      <linearGradient id={glass} x2="0" y2="1"><stop stopColor="#7b9a9d"/><stop offset="1" stopColor="#c6d0bc"/></linearGradient>
      <linearGradient id={floor} x2="0" y2="1"><stop stopColor="#b9b3a0"/><stop offset="1" stopColor="#d2c7b0"/></linearGradient>
    </defs>
    <rect width={1600} height={900} fill="#d9cdb6"/>
    <path d="M0 0H1600V70H0Z" fill="#bbb29e"/>
    <path d="M0 61H1600V77H0Z" fill="#eee2c8" stroke="#aca38e" strokeWidth={2}/>
    <path d="M0 405H1600V580H0Z" fill="#9b8366"/>
    <path d="M0 406H1600V423H0ZM0 556H1600V580H0Z" fill="#786550"/>
    {Array.from({length:16},(_,i)=><path key={i} d={`M${i*104+12} 435h78v110h-78Z`} fill="none" stroke="#887258" strokeWidth={2}/>)}
    {/* Tall glazed windows and stone reveals; reflections stay in the glass. */}
    {[104,326].map(x=><g key={x} stroke={ink} strokeLinejoin="round">
      <path d={`M${x-15} 392V176Q${x+88} 60 ${x+191} 176V392Z`} fill="#c6b99c" stroke="#ae9f83" strokeWidth={3}/>
      <path d={`M${x} 385V181Q${x+88} 86 ${x+176} 181V385Z`} fill={`url(#${glass})`} strokeWidth={5}/>
      <path d={`M${x+88} 137V385M${x} 229h176M${x} 312h176`} fill="none" strokeWidth={5}/>
      <path d={`M${x+13} 262l58-50M${x+105} 348l52-45`} fill="none" stroke="#eee9cc" strokeWidth={4} opacity={0.35}/>
      <path d={`M${x-12} 385h200v18h-200Z`} fill="#ded1b7" stroke="#a7987f" strokeWidth={2}/>
    </g>)}
    {[49,554,1050,1560].map(x=><g key={x}>
      <path d={`M${x} 80h34v484h-34Z`} fill="#c9bca1"/>
      <path d={`M${x+24} 83h10v478h-10Z`} fill="#b7a98e"/>
      <path d={`M${x-8} 80h50v20h-50ZM${x-8} 541h50v24h-50Z`} fill="#e4d6ba" stroke="#afa087" strokeWidth={2}/>
    </g>)}
    {/* Quiet central wall makes the document exchange easy to read. */}
    <rect x={660} y={112} width={280} height={70} rx={3} fill="#6a7569" stroke="#a58b5d" strokeWidth={4}/>
    <text x={800} y={155} textAnchor="middle" fontFamily="Georgia" fontSize={27} letterSpacing={3} fill="#eee3c7">BANKING HALL</text>
    <g transform="translate(800,239)" stroke={ink}>
      <circle r={37} fill="#b29b75" strokeWidth={4}/><circle r={30} fill="#e9dfc5" strokeWidth={1.5}/>
      {[0,1,2,3,4,5,6,7,8,9,10,11].map(i=><path key={i} d="M0-25V-21" transform={`rotate(${i*30})`} strokeWidth={2}/>)}
      <path d="M-10-12L0 0L14-8" fill="none" strokeWidth={3} strokeLinecap="round"/><circle r={2.5} fill={ink}/>
    </g>
    <rect x={1111} y={120} width={385} height={94} fill="#cec2a7" stroke="#b6a78c" strokeWidth={3}/>
    <text x={1303} y={157} textAnchor="middle" fontFamily="Georgia" fontSize={22} fill="#5f594b">CUSTOMER SERVICES</text>
    <path d="M1160 177H1446M1200 189H1406" stroke="#b5a68a" strokeWidth={2}/>
    {/* Ground plane and restrained window light before actors and shadows. */}
    <path d="M0 580H1600V900H0Z" fill={`url(#${floor})`}/>
    <path d="M91 580H454L865 900H235Z" fill="#eee5c6" opacity={0.25}/>
    {[622,687,775,889].map(y=><path key={y} d={`M0 ${y}H1600`} stroke="#aba38e" strokeWidth={1.5}/>)}
    {Array.from({length:17},(_,i)=>{
      const x=-480+i*160;
      return <path key={i} d={`M${800+(x-800)*0.16} 580L${x} 900`} stroke="#aba38e" strokeWidth={1.5}/>;
    })}
    {activity}
    {/* Counter is in front of tellers: bodies occlude without per-frame masks. */}
    <g stroke="#5a4c3b" strokeLinejoin="round">
      <path d="M1080 451H1553L1600 476V622H1080Z" fill="#85694b" strokeWidth={3}/>
      <path d="M1097 487H1535V591H1097Z" fill="#997b55" strokeWidth={2}/>
      {[1107,1253,1399].map(x=><path key={x} d={`M${x} 500h120v78h-120Z`} fill="none" stroke="#b08f63" strokeWidth={2}/>)}
      <path d="M1070 445H1555L1600 466V483H1070Z" fill="#bca984" strokeWidth={3}/>
      <path d="M1075 450H1549" stroke="#e0cba1" strokeWidth={2}/>
      {[1190,1420].map(x=><g key={x}>
        <path d={`M${x-32} 442l7-45h51l7 45Z`} fill="#4c5b58" strokeWidth={2}/>
        <path d={`M${x-15} 441h30v5h-30Z`} fill="#35433f" strokeWidth={1}/>
        <path d={`M${x-31} 472h62v22h-62Z`} fill="#d0bd95" strokeWidth={1.5}/>
        <text x={x} y={488} textAnchor="middle" fontFamily="sans-serif" fontSize={12} fill="#514c41" stroke="none">ACCOUNTS</text>
      </g>)}
    </g>
    {/* Fixed main stage. Everything in children belongs in front of the counter. */}
    {children}
    {/* Foreground edges frame the action and give genuine depth occlusion. */}
    <g fill="#414f45" stroke="#354239" strokeWidth={2.5}>
      <path d="M82 775Q19 624 63 509Q111 605 82 775ZM90 777Q97 579 159 537Q173 668 90 777ZM82 782Q-11 719-21 635Q85 658 82 782ZM94 788Q146 657 208 650Q182 757 94 788Z"/>
      <path d="M42 779H131L120 875H54Z" fill="#9b7050" stroke="#614b3c"/>
      <path d="M39 777H134V795H39Z" fill="#b08a64" stroke="#614b3c"/>
      <path d="M61 805l8 55M111 805l-7 55" stroke="#c19c75"/>
    </g>
    <g stroke="#4c463f" strokeWidth={4} strokeLinejoin="round">
      <path d="M1438 718L1600 684V804L1442 836Z" fill="#6d7770"/>
      <path d="M1401 824L1600 782V835L1401 880Z" fill="#778179"/>
      <path d="M1420 876V900M1580 841V900M1450 829V753" fill="none"/>
      <path d="M1404 824L1596 784" stroke="#939d91" strokeWidth={3}/>
    </g>
  </g>;
};
