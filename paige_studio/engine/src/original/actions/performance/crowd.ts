import {accentAt,type Point} from '../../rig/motion';

/** Fixed original18-person ensemble. Sorted back-to-front for real occlusion.
 * This is standing gathering behaviour, not crowd walking/avoidance or a rally
 * reconstruction. Each actor owns one deterministic clock and planted soles.
 */
export function crowdBlocking() {
  return Array.from({length:18},(_,i)=>{
    const row=Math.floor(i/6),column=i%6,scale=.65+row*.2;
    return {id:i,row,x:150+column*320+(row===1?85:row===2?-65:0),ground:850+row*90,scale,facing:(column<3?1:-1) as 1|-1};
  });
}
export function crowdPerformance(t:number,id:number) {
  const period=9+id%4,offset=(id*1.73)%period,phase=((t+offset)%period+period)%period;
  const accent=accentAt(phase,1.4,.65);
  const mode=id%5===0?'signal':id%3===0?'explain':'listen';
  const frontHandTarget:Point|undefined=mode==='signal'?[12+accent*12,505-accent*225]:undefined;
  return {gesture:mode==='explain'?accent*.6:0,frontHandTarget,headPitch:Math.sin(t*.65+id)*1.6,headTurn:mode==='listen'?accent*.18:0,expression:'neutral' as const};
}
