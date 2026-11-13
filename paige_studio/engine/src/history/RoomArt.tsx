import {useId} from 'react';
import {C,RIG} from './theme';
import {Prop,PROPS} from './props';
import {ROOMS,type RoomSet} from './roomRecipes';
const p=RIG.costume;
function piece(n:string,a:string,t:number){
 const box=(x:number,y:number,w:number,h:number,fill:string,r=3)=><rect x={x} y={y} width={w} height={h} rx={r} fill={fill}/>;
 const line=(d:string,c:string=C.ink,w=4)=><path d={d} fill="none" stroke={c} strokeWidth={w}/>;
 const shape=(d:string,c:string)=><path d={d} fill={c}/>;
 const circle=(x:number,y:number,r:number,c:string)=><circle cx={x} cy={y} r={r} fill={c}/>;
 const many=(count:number,fn:(i:number)=>React.ReactNode)=>Array.from({length:count},(_,i)=><g key={i}>{fn(i)}</g>);
 if(!['window','desk','chair','monitor','flag','plant','clock','camera','bed','bench','sofa'].includes(n)&&Object.hasOwn(PROPS,n))return <Prop name={n}/>;
 switch(n){
 case 'window':return <>{box(-144,-129,288,245,p.blue,18)}{shape('M-136 60 Q-80 5 -15 48 Q40 -3 136 45V106H-136Z',p.moss)}{line('M0 -125V111 M-140 -18H140',p.linen,10)}{box(-156,116,312,14,p.linen)}</>;
 case 'flag':return <>{line('M0 -334V0',C.wood,9)}{shape(`M4 -328 Q58 ${-355+8*Math.sin(t*2)} 118 -310 L105 -139 Q60 -171 4 -143Z`,a)}{circle(0,-337,9,p.gold)}{box(-28,-5,56,9,C.wood)}</>;
 case 'ovalrug':return <>{<ellipse rx={345} ry={79} fill={a}/>}<ellipse rx={313} ry={62} fill="none" stroke={p.gold} strokeWidth={7}/>{shape('M-32 0L0 -23 32 0 0 23Z',p.gold)}</>;
 case 'chair':return <>{box(-52,-159,104,119,a,17)}{box(-57,-51,114,22,a)}{line('M-45 -30V0 M45 -30V0',C.wood,10)}</>;
 case 'desk':case 'conference':case 'arcdesk':return <>{shape(n==='conference'?'M-217 -94 L-151 -153 H152 L217 -94Z':n==='arcdesk'?'M-230 -100 Q0 -165 230 -100 L209 -79 Q0 -117 -209 -79Z':'M-180 -97 L-156 -123H156L180 -97Z',p.brown)}{shape(n==='arcdesk'?'M-230 -100 Q0 -139 230 -100 L214 0 Q0 -27 -214 0Z':n==='conference'?'M-217 -94H217L210 -78H-210Z':'M-178 -97H178V0H-178Z',C.wood)}{n==='conference'?line('M-167 -78V0 M167 -78V0',C.wood,17):line('M-135 -73V-17H-17V-73Z M17 -73V-17H135V-73Z',p.brown,3)}</>;
 case 'bench':case 'booth':case 'sofa':return <>{box(-180,-145,360,102,a,19)}{box(-186,-63,372,47,a,12)}{line('M-145 -16V0 M145 -16V0',C.wood,12)}{line('M-150 -91H150',p.linen,3)}{n==='booth'&&<>{box(-130,-85,260,15,p.linen)}{line('M0 -70V0',p.steel,12)}</>}</>;
 case 'gallery':case 'jury':case 'rail':return <>{box(-215,-75,430,16,p.brown)}{many(11,i=>box(-206+i*40,-59,11,86,C.wood))}{box(-220,24,440,14,p.brown)}</>;
 case 'panel':case 'chalkboard':case 'board':return <>{box(-221,-110,442,220,C.wood)}{box(-210,-99,420,198,n==='chalkboard'?C.green:n==='board'?p.linen:a)}{n==='board'&&many(5,i=>box(-150+i*60,-35+(i%2)*42,35,27,i%2?a:p.gold))}{n==='chalkboard'&&line('M-170 38L-104 -32 -46 38Z M22 -20H136 M22 7H101',p.linen,5)}</>;
 case 'curtain':return <>{box(-310,-143,620,286,a)}{many(14,i=>line(`M${-300+i*45} -138q18 136 1 273`,C.ink,3))}</>;
 case 'monitor':case 'ticker':case 'departures':return <>{box(-160,-85,320,170,C.ink,9)}{box(-147,-72,294,144,p.night)}{n==='monitor'?<>{shape('M-144 57L-81 17 -41 29 19 -32 71 -4 145 -59V68H-144Z',a)}{line('M-124 -49H-52',p.linen,6)}</>:many(12,i=>box(-131+i%6*46,-45+Math.floor(i/6)*49,32,11,i%3?p.moss:p.gold))}{circle(139,77,3,Math.sin(t*2)>0?p.gold:p.red)}</>;
 case 'clock':return <>{circle(0,0,65,p.linen)}{many(12,i=><g transform={`rotate(${i*30})`}>{line('M0 -55V-47')}</g>)}{line('M-21 -20L0 0 25 -32')}{<g transform={`rotate(${t*6})`}>{line('M0 5V-41',p.red,2)}</g>}</>;
 case 'camera':return <>{box(-72,-207,144,82,p.night,8)}{shape('M72 -184L108 -201V-140L72 -151Z',C.ink)}{circle(-45,-211,8,p.red)}{line('M0 -124V-90L-65 0 M0 -90L61 0 M0 -90V0',C.ink,10)}</>;
 case 'spot':case 'pendant':return <>{line('M0 -180V-40')}{shape('M-52 0L-25 -48H25L52 0Z',a)}{box(-50,0,100,9,p.gold)}</>;
 case 'column':return <>{box(-45,-394,90,374,p.linen)}{line('M-25 -365V-35 M0 -365V-35 M25 -365V-35',p.brown,3)}{box(-65,-412,130,23,p.linen)}{box(-66,-23,132,23,p.linen)}</>;
 case 'deposit':case 'cupboards':return <>{box(-202,-144,404,288,p.steel)}{many(16,i=><>{box(-196+(i%4)*98,-137+Math.floor(i/4)*67,93,62,n==='deposit'?p.steel:p.linen)}{line(`M${-160+i%4*98} ${-117+Math.floor(i/4)*67}h20`)}</>)}</>;
 case 'bars':return <>{box(-120,-164,240,328,p.night)}{many(7,i=>line(`M${-108+i*36} -160V160`,p.steel,9))}</>;
 case 'bed':return <>{box(-155,-56,310,42,p.steel)}{box(-160,-88,320,39,p.linen,12)}{box(-151,-110,77,28,C.white,10)}{box(-45,-88,190,39,a)}{line('M-142 -13V8 M142 -13V8',C.ink,8)}</>;
 case 'iv':return <>{line('M-38 -253H0V0M-38 0H38',C.ink,7)}{box(-58,-250,42,70,p.blue,10)}{line('M-36 -181Q-48 -110 -90 -69',p.teal)}</>;
 case 'sink':case 'stove':case 'machine':return <>{box(-114,-123,228,123,n==='stove'?p.linen:p.steel)}{box(-85,-92,170,61,p.night)}{many(3,i=>circle(-67+i*65,-105,6,p.gold))}{line('M-75 -17H75',C.ink,3)}</>;
 case 'conveyor':return <>{box(-310,-60,620,72,p.night,32)}{many(14,i=>circle(-278+i*42,-24,15,p.steel))}{line('M-250 11V65 M250 11V65',C.ink,14)}</>;
 case 'barrier':return <>{line('M-166 -95Q0 -18 166 -95',a,12)}{[-166,166].map(x=><g key={x}>{line(`M${x} -100V0`,p.steel,9)}{circle(x,-102,11,p.gold)}</g>)}</>;
 case 'plant':return <>{shape('M-75 -70H75L54 12H-54Z',C.wood)}{many(7,i=><g transform={`rotate(${(i-3)*20} 0 -72)`}>{shape('M0 -69Q-68 -136 -9 -211Q24 -166 0 -69Z',p.moss)}</g>)}</>;
 case 'banner':return shape('M-133 -65H133V65L0 97 -133 65Z',a);
 case 'boxes':return <>{box(-75,-35,150,27,p.linen)}{box(-83,-8,156,29,p.red)}</>;
 default:return null;
 }
}
function manyPanels(){return Array.from({length:10},(_,i)=><rect key={i} x={279+i*138} y={449} width={112} height={135} fill="none" stroke={p.brown} strokeWidth={5}/>)}
export function RoomBack({set,t}:{set:RoomSet;t:number}){
 const tileId=useId();
 const tiled=['hospital_ward','bank_vault','prison_cell','factory_floor','diner','kitchen_table','airport_lounge','central_bank_hall','bank_lobby'].includes(set.kind);
 const panelled=['courtroom','supreme_bench','senate_floor','hearing_room','legislature_chamber','parliament_benches','cabinet_room'].includes(set.kind);
 const studio=['debate_stage','tv_studio','trading_floor','newsroom','war_room'].includes(set.kind);
 const r=ROOMS[set.kind],night=set.light==='night'||set.state?.lightsOff,accent=set.state?.banner?p.red:r.accent;
 return <g stroke={C.ink} strokeWidth={4} strokeLinejoin="round">
 <rect width={1920} height={1080} fill={r.wall}/><path d="M0 0L265 108H1655L1920 0Z" fill={p.linen}/><path d="M0 0L265 108V610L0 780Z" fill={r.wall}/><path d="M1655 108L1920 0V780L1655 610Z" fill={r.wall}/>
 <path d="M0 780L265 610H1655L1920 780V1080H0Z" fill={tiled?p.steel:studio?p.night:p.brown}/>
 {[-1000,-460,60,530,1010,1490,1970,2460,2950].map(x=><path key={x} d={`M${960+(x-960)*.22} 610 L${x} 1080`} fill="none" stroke={C.wood} strokeWidth={2}/>)}
 {tiled&&[648,704,788,913,1060].map(y=><path key={y} d={`M0 ${y} H1920`} stroke={p.linen} opacity={.65} strokeWidth={3}/>)}
 {set.kind==='diner'&&<><defs><pattern id={tileId} width={120} height={54} patternUnits="userSpaceOnUse" patternTransform="skewX(-22)"><rect width={120} height={54} fill={p.linen}/><path d="M0 0h60v27H0zM60 27h60v27H60z" fill={p.night}/></pattern></defs><path d="M0 780L265 610H1655L1920 780V1080H0Z" fill={`url(#${tileId})`}/></>}
 {panelled&&<g><rect x={265} y={426} width={1390} height={184} fill={C.wood}/>{manyPanels()}</g>}
 {studio&&<g stroke={C.ink} strokeWidth={8}><path d="M255 150H1665 M255 195H1665"/>{Array.from({length:15},(_,i)=><path key={i} d={`M${265+i*90} 191l45 -40 45 40`} fill="none"/>)}</g>}
 {set.kind==='oval_office'&&<><path d="M0 168 Q960 -68 1920 168 L1920 190 Q960 -40 0 190Z" fill={p.gold}/><path d="M265 600Q960 659 1655 600" fill="none" stroke={C.wood} strokeWidth={10}/></>}
 <path d="M265 552H1655 M265 565H1655" fill="none" stroke={accent} strokeWidth={6}/>
 <g transform="translate(1710 345) skewY(20)"><rect width={117} height={300} fill={set.state?.doorOpen?C.chapterBg:p.brown}/><path d={set.state?.doorOpen?'M0 0L38 30V312L0 300Z':'M8 8H110V293H8Z'} fill={C.wood}/><circle cx={set.state?.doorOpen?26:92} cy={155} r={6} fill={p.gold}/></g>
 {r.items.map(([n,x,y,s],i)=><g key={i} transform={`translate(${x} ${y}) scale(${s})`}>{piece(n,accent,t)}</g>)}
 {set.state?.papers&&<g transform="translate(1090 720) scale(.5 .18)"><Prop name="indictment_papers"/></g>}
 <path d="M250 110L420 110L990 875L568 881Z" fill={p.linen} stroke="none" opacity={night?.035:.095+.012*Math.sin(t*.65)}/>
 <g stroke="none" fill={p.linen}>{[0,1,2,3,4].map(i=><circle key={i} cx={377+i*79+9*Math.sin(t+i)} cy={280+i*93+6*Math.cos(t*.8+i)} r={3} opacity={.4}/>)}</g>
 {(night||set.light==='evening')&&<rect width={1920} height={1080} fill={night?p.night:p.gold} opacity={night?.45:.18} stroke="none"/>}
 </g>;
}
export function RoomFront({set}:{set:RoomSet}){const r=ROOMS[set.kind];return <g stroke={C.ink} strokeWidth={4} transform="translate(5 1090) scale(1.55)">{piece(r.front,r.accent,0)}</g>}
