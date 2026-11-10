import {useId,type ReactNode} from 'react';
import {PeriodProp} from '../props/PeriodProps';

export type HistoricalSettingKind='market'|'workshop';
/** Broad original history-inspired set studies. No date/place authenticity is
 * implied. Main stage is 1600x900, same as BankLobby for action reuse.
 */
export const HistoricalSetting=({kind,activity,children,foreground=true}:{kind:HistoricalSettingKind;activity?:ReactNode;children:ReactNode;foreground?:boolean})=>{
  const market=kind==='market';
  const awning=useId().replace(/:/g,'')+'-awning';
  return <g strokeLinejoin="round">
    <defs><clipPath id={awning}><path d="M1060 328L1130 257H1480L1550 328Z"/></clipPath></defs>
    <rect width={1600} height={900} fill={market?'#bec6b3':'#c8b89b'}/>
    {market?<g stroke="#665642" strokeWidth={3}>
      <path d="M-30 180L228 73L554 155V599H-30Z" fill="#c2b290"/>
      <path d="M-38 182L228 63L572 151L556 179L230 105L-38 213Z" fill="#7c6850"/>
      <path d="M555 0H1630V610H555Z" fill="#d3c2a0"/>
      <path d="M570 93H1600M589 0V595M1025 0V595M1560 0V595" fill="none" stroke="#8a7151" strokeWidth={15}/>
      <path d="M20 226H513M66 205V591M267 204V591M473 202V591" fill="none" stroke="#8b7252" strokeWidth={10}/>
      {[112,335].map(x=><g key={x}>
        <rect x={x} y={250} width={88} height={105} fill="#665d4b"/>
        <path d={`M${x+44} 250V355M${x} 302h88`} stroke="#b0966c" strokeWidth={5}/>
        <path d={`M${x-8} 359h104v12h-104Z`} fill="#a68d65"/>
      </g>)}
      <path d="M345 590V449Q393 390 441 449V590Z" fill="#655641"/>
      <path d="M356 450V588M374 431V588M394 425V588M414 432V588M433 450V588" fill="none" stroke="#8b7350" strokeWidth={2}/>
      <path d="M419 503V530" stroke="#b5a17d" strokeWidth={4}/>
      {[35,75,115,155].map(y=><path key={y} d={`M600 ${y+345}H1003`} stroke="#c7b493" strokeWidth={2}/>)}
    </g>:<g stroke="#736047" strokeWidth={3}>
      <rect x={0} y={70} width={1600} height={535} fill="#cbb998"/>
      <path d="M0 70H1600V115H0Z" fill="#796348"/>
      {[65,560,1050,1535].map(x=><path key={x} d={`M${x} 85h28v520h-28Z`} fill="#8c7352"/>)}
      <path d="M103 167H468V433H103Z" fill="#8c9b8d"/>
      <path d="M104 169H468V433H104ZM285 170V431M105 299H466" fill="none" stroke="#9d825c" strokeWidth={12}/>
      <path d="M124 201l104-21M312 400l128-43" fill="none" stroke="#e2d6b7" strokeWidth={4} opacity={0.45}/>
      <path d="M95 434H479V452H95Z" fill="#a58b65"/>
      <path d="M1112 203H1510V225H1112Z" fill="#8f7350"/>
      <path d="M1120 337H1515V355H1120Z" fill="#907450"/>
      <g transform="translate(1171,320) scale(.64)"><PeriodProp kind="hammer"/></g>
      <g transform="translate(1286,327) scale(.64)"><PeriodProp kind="shovel"/></g>
      <path d="M1376 244L1490 249L1484 294L1373 288Z" fill="#777a6b"/>
      <path d="M1390 253h82l-6 13h-74Z" fill="#cbb998" strokeWidth={2}/>
      <path d="M1381 287l6 6 6-6 6 7 6-6 6 7 6-6 6 6 6-6 6 7 6-6 6 7 6-6 6 7 6-6" fill="none" strokeWidth={1.5}/>
      <path d="M1140 140H1260V199H1140Z" fill="#a18458"/>
      <path d="M1150 153H1250M1150 169H1250M1150 185H1250" stroke="#c4a474" strokeWidth={2}/>
    </g>}
    <path d="M0 590H1600V900H0Z" fill={market?'#b7ac92':'#aa9270'}/>
    {[633,699,784,891].map((y,i)=><path key={y} d={`M0 ${y}H1600`} stroke={market?'#a39980':'#95805f'} strokeWidth={2}/>)}
    {Array.from({length:12},(_,i)=><path key={i} d={`M${420+i*65} 590L${-640+i*250} 900`} stroke={market?'#a39980':'#95805f'} strokeWidth={2}/>)}
    {activity}
    {market?<g stroke="#65523c" strokeWidth={3}>
      <path d="M1092 322V610M1514 322V610" strokeWidth={9}/>
      <path d="M1060 328L1130 257H1480L1550 328Z" fill="#8b6250"/>
      <g clipPath={`url(#${awning})`}>{[1080,1180,1280,1380,1480].map(x=><path key={x} d={`M${x} 328l60-71h48l-35 71Z`} fill="#c2aa7e" stroke="none"/>)}</g>
      <path d="M1060 327H1550V349Q1525 363 1500 349Q1475 363 1450 349Q1425 363 1400 349Q1375 363 1350 349Q1325 363 1300 349Q1275 363 1250 349Q1225 363 1200 349Q1175 363 1150 349Q1125 363 1100 349Q1080 363 1060 349Z" fill="#977356"/>
      <path d="M1080 480H1530V614H1080Z" fill="#94754f"/>
      {[1110,1180,1250,1320,1390,1460].map(x=><path key={x} d={`M${x} 489v116`} stroke="#755d40" strokeWidth={2}/>)}
      <path d="M1068 473H1544V490H1068Z" fill="#b99a6b"/>
      <g transform="translate(1170,471) scale(.55)"><PeriodProp kind="sack"/></g>
      <g transform="translate(1440,471) scale(.6)"><PeriodProp kind="crate"/></g>
    </g>:<g stroke="#5e4e37" strokeWidth={3}>
      <path d="M1090 458H1540V498H1090Z" fill="#98764d"/>
      <path d="M1110 497H1136V624H1110ZM1490 497H1517V624H1490Z" fill="#796040"/>
      <path d="M1110 570H1517V593H1110Z" fill="#8b6e47"/>
      <path d="M1075 447H1555V464H1075Z" fill="#b29260"/>
      <path d="M1363 438H1407V482H1392V467H1363Z" fill="#727263"/>
      <path d="M1407 456h42M1438 445v26" fill="none" stroke="#575c51" strokeWidth={5}/>
      <g transform="translate(1180,446) rotate(78) scale(.5)"><PeriodProp kind="hammer"/></g>
    </g>}
    {children}
    {foreground && <g>
      <g transform="translate(105,843)"><PeriodProp kind="barrel"/></g>
      <g transform="translate(185,869) scale(.9)"><PeriodProp kind="sack"/></g>
      <g transform="translate(1450,840) scale(1.05)"><PeriodProp kind={market?'handcart':'crate'}/></g>
    </g>}
  </g>;
};
