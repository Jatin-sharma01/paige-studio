import {CYCLE,STRIDE,type Point} from '../../rig/motion';
import {smooth,travelProgress} from './queue';

/** Four deliberate steps. Feet move only during their scheduled swing, with
 * a short double-support interval. Root acceleration never blends planted feet.
 */
export function journeyAt(t:number) {
  const feet:[Point,Point]=[[22,740],[-18,740]],shoeAngles:[number,number]=[0,0];
  for(let step=0;step<4;step++) {
    const index=step%2===0?1:0,start=.75+step*.6;
    if(t<start) continue;
    const from=feet[index][0],to=97+step*75,p=Math.min(1,(t-start)/.48);
    feet[index]=[from+(to-from)*smooth(p),740-36*Math.sin(Math.PI*p)**2];
    shoeAngles[index]=-22*Math.sin(Math.PI*p)**2;
  }
  const distance=282.5*travelProgress((t-.65)/2.5);
  const pelvis=Math.max(...feet.map(([x,y])=>y-Math.sqrt(232**2-(x-distance)**2)));
  const blend=smooth((t-.65)/.35)*(1-smooth((t-2.8)/.35));
  return {elapsed:distance/STRIDE*CYCLE,blend,pose:{x:distance,pelvis,feet,shoeAngles}};
}
