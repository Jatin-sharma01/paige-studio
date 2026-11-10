import {useId} from 'react';
import {rotateXZ,turnInPlace} from '../actions/locomotion/turnInPlace';
import {sleevePath,trouserPath} from '../rig/clothing';
import {kneeAt,type Point} from '../rig/motion';
import {SleeveDetails} from '../wardrobe/SleeveDetails';
import type {CharacterLook} from './OriginalCharacter';

const INK='#302b31';
const unit=(p:number)=>Math.max(0,Math.min(1,p));

/** Separate direction art for a stationary modern-clothing turn. World foot
 * placement drives the legs; front opening and rear seams are view-dependent. */
export const TurningCharacter=({look,t}:{look:CharacterLook;t:number})=>{
  const clip='turn-head-'+useId().replaceAll(':','');
  if(look.garment && look.garment!=='coat')throw new Error('Body turn currently supports modern coat artwork');
  const a=turnInPlace(t),{sin,cos,yaw}=a;
  const width=look.build==='broad'?61:look.build==='longcoat'?47:52;
  const depth=look.build==='broad'?38:32;
  const w=Math.hypot(width*cos,depth*sin),hem=look.build==='longcoat'?608:542;
  // Shift from one front aperture to the narrow side edge. Do not draw a
  // second patch of shirt over the three-quarter front lapels.
  const front=unit((cos-.12)*1.8),back=unit(-cos*1.5),profile=sin*(1-unit(cos*2.4))*unit((cos+.55)*2.4);
  const frontX=sin*depth*.73,backX=-sin*depth*.78;
  const capDepth=look.build==='broad'?30:26;
  const jacket=`M${-w*.38} 367 Q${-w*.9} 367 ${-w} 397 Q${-w*.96} 437 ${-w*.82} 462 L${-w*.97} ${hem} Q0 ${hem+16} ${w*.98} ${hem-2} L${w*.81} 459 Q${w*1.05} 418 ${w} 396 Q${w*.82} 370 ${w*.34} 367Z`;
  const arms=([-1,1] as const).map(side=>{
    const p=rotateXZ(side*(width-12),0,yaw);
    const shoulder:Point=[p.x,388+p.z*.08];
    const elbow:Point=[p.x+side*8*cos+sin*6,456+p.z*.08];
    const wrist:Point=[p.x+side*10*cos+sin*10,514+p.z*.08];
    return {side,z:p.z,art:<g key={side}>
      <path d={sleevePath(shoulder,elbow,wrist,capDepth)} fill={look.coat}/>
      <SleeveDetails shoulder={shoulder} elbow={elbow} wrist={wrist} look={look} capDepth={capDepth}/>
      <path transform={`translate(${wrist[0]},${wrist[1]})`} d="M-9 -4L8 -4Q12 5 10 11L12 21Q8 31 0 27L-9 14Z" fill={look.skin}/>
    </g>};
  }).sort((x,y)=>x.z-y.z);
  const hw=Math.hypot(37*cos,31*sin),nose=sin*9*unit((cos+.48)*3);
  const chinX=sin*13*unit((cos+.8)*1.5),hairBack=unit((-cos+.03)*1.3),capY=292+hairBack*48;
  const head=`M${-hw} 304 Q${-hw*1.14} 264 -5 259 Q${hw*.92} 254 ${hw} 290 L${hw-1} 309 L${hw+nose} 321 L${hw-2} 327 Q${hw*.66} 353 ${chinX} 360 Q${-hw*.77} 356 ${-hw*.94} 324Z`;
  const earX=-hw+9+sin*5;
  return <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
    {a.feet.slice().sort((f,g)=>f.z-g.z).map(f=>{
      const hip=rotateXZ(f.side*24,0,yaw),h:Point=[a.shift+hip.x,a.pelvis+hip.z*.17],ankle:Point=[f.x,f.ankle];
      const bent=kneeAt(h,ankle),mid:Point=[(h[0]+ankle[0])/2,(h[1]+ankle[1])/2];
      const k:Point=[mid[0]+(bent[0]-mid[0])*sin,mid[1]+(bent[1]-mid[1])*sin];
      const toe=26*Math.sin(f.orientation),x=f.x,y=f.ankle;
      return <g key={f.side}>
        <ellipse cx={x+toe*.25} cy={f.ground+1} rx={25+toe*.2} ry={5} opacity={.12*(1-f.lift/30)} stroke="none" fill={INK}/>
        <path d={trouserPath(h,k,ankle,look.build==='broad'?1.15:1)} fill={look.trousers}/>
        <path d={`M${x-15} ${y-9} Q${x+6} ${y-12} ${x+13} ${y-2} L${x+18+toe} ${y+5} Q${x+22+toe} ${y+14} ${x+10+toe} ${y+14} L${x-17} ${y+14}Z`} fill="#463830"/>
        <path d={`M${x-14} ${y+10}H${x+14+toe}`} stroke="#ad9275" strokeWidth={1.6}/>
      </g>;
    })}
    <g transform={`translate(${a.shift},0)`}>
      {arms[0].art}
      <path d={jacket} fill={look.coat}/>
      <path d={`M${-w*.82} 414Q${-w*.62} 479 ${-w*.82} ${hem-2}L${-w*.34} ${hem+2}Q${-w*.43} 483 ${-w*.49} 420Z`} fill="#241e2b" opacity={.14} stroke="none"/>
      <path d="M-13 349L-14 369Q0 383 15 369L14 349Z" fill={look.skin}/>
      <g transform={`translate(${frontX},0) scale(${Math.max(.01,cos)},1)`} opacity={front}>
        <path d="M-16 370L15 370L0 425Z" fill={look.shirt}/>
        <path d="M-18 366L-28 388L-17 398L-24 408L0 445L-13 394ZM17 366L27 387L16 397L23 408L0 445L12 394Z" fill={look.coat}/>
        <path d={`M0 445V${hem-6}`} fill="none" strokeWidth={1.6}/>
        {[459,488].map(y=><circle key={y} cx={4} cy={y} r={2.8} fill="#a68a6f" strokeWidth={1}/>)}
        <path d="M-33 487L-19 484M19 484L34 487" stroke="#dacdbd" strokeWidth={1.2} opacity={.5}/>
      </g>
      <g opacity={profile}>
        <path d={`M${w*.5} 369L${w*.8} 384L${w*.8} 403L${w*.57} 388Z`} fill={look.shirt} strokeWidth={1.4}/>
        <path d={`M${w*.78} 405L${w*.77} ${hem-7}`} fill="none" strokeWidth={1.5}/>
        <path d="M-22 487L-7 483L-6 489L-21 493Z" fill={look.coat} strokeWidth={1.3}/>
      </g>
      <g opacity={back} fill="none" strokeWidth={1.65}>
        <path d={`M${backX-15} 370Q${backX} 383 ${backX+15} 370M${backX} 383Q${backX-4} 455 ${backX} ${hem-9}`}/>
        <path d={`M${backX-8} ${hem+2}L${backX} ${hem-21}`}/>
      </g>
      <path d={`M${-w*.8} ${hem-5}Q0 ${hem+9} ${w*.79} ${hem-7}`} fill="none" stroke="#e7d6c2" opacity={.25} strokeWidth={1.2}/>
      <g>
        <defs><clipPath id={clip}><path d={head}/></clipPath></defs>
        {look.bun && <ellipse cx={-sin*38} cy={307} rx={18} ry={20} fill={look.hair}/>}
        <path d={head} fill={look.skin}/>
        <g clipPath={`url(#${clip})`}>
          {!look.bald && <path d={`M${-hw-5} 309V246H${hw+5}V${capY}Q${sin*15} ${capY-14} ${-hw*.32} ${capY+7}L${-hw-4} ${capY+13}Z`} fill={look.hair}/>}
          {look.bald && <path d={`M${-hw-3} 292Q${-hw*.65} 307 ${-hw*.52} 334Q0 ${334+hairBack*16} ${hw*.83} 332L${hw+2} ${310+hairBack*8}V361H${-hw-2}Z`} fill={look.hair} opacity={unit(.2+hairBack*1.4)}/>}
          {[-1,1].map(side=>{
            const eye=rotateXZ(side*13,27,yaw),opacity=unit((eye.z+4)/8),x=eye.x;
            return <g key={side} opacity={opacity}>
              <path d={`M${x-6} 301Q${x} 298 ${x+5} 301`} fill="none" strokeWidth={1.6}/>
              <ellipse cx={x} cy={310} rx={2.6} ry={t%4.2>4.02?.55:3.2} fill={INK} stroke="none"/>
              {look.glasses && <rect x={x-8} y={303} width={16} height={13} rx={3.5} fill="none" stroke="#665649" strokeWidth={1.7}/>}
            </g>;
          })}
          {look.glasses && <path d={`M${sin*27-5*cos} 308H${sin*27+5*cos}`} stroke="#665649" opacity={front} strokeWidth={1.5}/>}
          <path d={`M${sin*26-2} 312l-2 12h5`} fill="none" stroke="#8f5946" opacity={front} strokeWidth={1.4}/>
          {look.beard && <path d={`M${sin*17-18} 331Q${sin*17} 342 ${sin*17+19} 330L${sin*17+14} 354Q${sin*17} 364 ${sin*17-14} 352Z`} fill={look.hair} stroke="none" opacity={unit((cos+.45)*2.5)}/>}
          <path d={`M${sin*22-6} 342Q${sin*22} 345 ${sin*22+7} 341`} fill="none" stroke={look.beard?look.skin:INK} strokeWidth={1.6} opacity={unit((cos+.42)*2.5)}/>
        </g>
        <ellipse cx={earX} cy={320} rx={6.4} ry={10} fill={look.skin} opacity={.45+sin*.55}/>
        <ellipse cx={hw-5} cy={320} rx={6.4} ry={10} fill={look.skin} opacity={unit(1-sin*1.6)}/>
        <path d={`M${earX-2} 317q5-3 5 5`} fill="none" stroke="#8f5946" strokeWidth={1.3} opacity={sin}/>
        {look.bun && <ellipse cx={-sin*24} cy={315} rx={17} ry={19} fill={look.hair} opacity={back}/>}
      </g>
      {arms[1].art}
    </g>
  </g>;
};
