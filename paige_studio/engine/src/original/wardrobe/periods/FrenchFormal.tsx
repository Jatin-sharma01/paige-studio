import type {CharacterLook} from '../../characters/OriginalCharacter';
import type {Point} from '../../rig/motion';
import {garmentPath} from '../../rig/clothing';

/** Original side-view drawing, referenced to Met costume records (see docs/PERIOD_WARDROBE.md).
 * Long rear skirt, cutaway front, narrow visible waistcoat, and pocket flap. */
export const FrenchFormalCoat=({look}:{look:CharacterLook})=>{
  const broad=look.build==='broad',back=broad?-48:-40,edge=broad?43:34;
  return <g>
    <path d={`M-22 367Q${back} 380 ${back+4} 444L${back-9} 596Q-19 616 13 600L2 523Q24 484 ${edge} 438L${edge-5} 399Q22 376 9 367Z`} fill={look.coat}/>
    <path d={`M${back+6} 420Q${back+13} 491 ${back} 598L-15 605L-9 522Z`} fill="#24242c" opacity={.17} stroke="none"/>
    <path d={`M14 377L25 388L${edge-1} 438L35 493L17 522L12 492L23 435Z`} fill={look.shirt} strokeWidth={1.4}/>
    <path d={`M14 372Q27 389 25 407L${edge-3} 439Q26 479 6 513`} fill="none" stroke="#b9a26e" strokeWidth={2.2}/>
    <path d="M3 365L13 363L22 378L13 391L5 382Z" fill="#e9dfc9" strokeWidth={1.4}/>
    <path d="M-22 494Q-9 493 3 486L5 497Q-11 506-23 503Z" fill={look.coat} strokeWidth={1.5}/>
    <path d="M-18 502q6-11 15-9m-9 6l-3-4m7 1l3-5" fill="none" stroke="#ad9461" strokeWidth={1.3}/>
    <path d={`M${back-5} 590Q-20 607 8 595M-19 527Q-25 566-27 603`} fill="none" stroke="#252e2c" strokeWidth={1.7} opacity={.65}/>
    {[421,439,457,476].map((y,i)=><circle key={y} cx={edge-12-i*2} cy={y} r={2.2} fill="#c4aa67" strokeWidth={.9}/>)}
  </g>;
};

export function breechesCuff(knee:Point,foot:Point) {
  const dx=foot[0]-knee[0],dy=foot[1]-knee[1],length=Math.hypot(dx,dy);
  if(length<25)throw new Error('Breeches need a supported lower-leg pose');
  const at=(distance:number):Point=>[knee[0]+dx*distance/length,knee[1]+dy*distance/length];
  return {cuff:at(22),band:at(15),normal:[-dy/length,dx/length] as Point};
}
const edge=(p:Point,n:Point,w:number)=>[p[0]+n[0]*w,p[1]+n[1]*w].join(',');
export const FrenchFormalLeg=({hip,knee,foot,breadth,fill}:{hip:Point;knee:Point;foot:Point;breadth:number;fill:string})=>{
  const {cuff,band,normal}=breechesCuff(knee,foot),w=17*breadth;
  return <g>
    <polygon points={`${edge(knee,normal,w)} ${edge(foot,normal,12)} ${edge(foot,normal,-12)} ${edge(knee,normal,-w)}`} fill="#e5dbc8"/>
    <path d={garmentPath(hip,knee,cuff,[24*breadth,20*breadth,w],0,7)} fill={fill}/>
    <polygon points={`${edge(band,normal,w)} ${edge(cuff,normal,w)} ${edge(cuff,normal,-w)} ${edge(band,normal,-w)}`} fill="#394044" strokeWidth={1.3}/>
    <circle cx={band[0]-normal[0]*w*.7} cy={band[1]+3} r={2.8} fill="#c0a46b" strokeWidth={1}/>
    <path d={`M${cuff[0]+4} ${cuff[1]+5}L${foot[0]+3} ${foot[1]-12}`} stroke="#a99c86" fill="none" strokeWidth={1.4} opacity={.45}/>
  </g>;
};
