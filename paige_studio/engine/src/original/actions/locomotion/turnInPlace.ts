import {smooth} from './queue';

export const rotateXZ=(x:number,z:number,yaw:number)=>({x:Math.cos(yaw)*x+Math.sin(yaw)*z,z:-Math.sin(yaw)*x+Math.cos(yaw)*z});
const DEPTH=.17,STEPS=[[.55,1.3],[1.42,2.17],[2.7,3.45],[3.57,4.32]] as const;

/** Four alternating steps through a half turn, with a readable profile hold.
 * Each world foot and its orientation stay fixed outside its own swing. */
export function turnInPlace(t:number) {
  if(!Number.isFinite(t))throw new Error('Turn time must be finite');
  const half=Math.PI/2;
  const yaw=half*(smooth((t-.55)/1.62)+smooth((t-2.7)/1.62));
  const feet=([-1,1] as const).map((side,index)=>{
    let orientation=0,lift=0;
    for(let step=index;step<4;step+=2){
      const [a,b]=STEPS[step],p=Math.max(0,Math.min(1,(t-a)/(b-a)));
      orientation+=half*smooth(p);
      lift+=22*Math.sin(Math.PI*p)**2;
    }
    const anchor=rotateXZ(side*37,side*15,orientation);
    return {side,...anchor,orientation,lift,ankle:740+anchor.z*DEPTH-lift,ground:754+anchor.z*DEPTH};
  });
  const shift=feet.reduce((x,f)=>x+f.x*.12,0)+feet.reduce((x,f,i)=>x+feet[1-i].x*(f.lift/22)*.14,0);
  const supportPelvis=Math.max(...feet.map(f=>{
    const hip=rotateXZ(f.side*24,0,yaw),dx=shift+hip.x-f.x;
    return f.ankle-hip.z*DEPTH-Math.sqrt(232**2-dx**2);
  }));
  return {yaw,cos:Math.cos(yaw),sin:Math.sin(yaw),feet,shift,pelvis:Math.max(507,supportPelvis)+Math.max(...feet.map(f=>f.lift))*.12};
}
