import {journeyAt} from './journey';

/** Two depth-separated paths. Leaders depart first, so followers never catch up.
 * Authored traffic choreography, not reactive navigation or obstacle avoidance. */
export function crowdTraffic(t:number) {
  if(!Number.isFinite(t))throw new Error('Crowd time must be finite');
  return Array.from({length:10},(_,id)=>{
    const lane=Math.floor(id/5),column=id%5,facing=lane===0?1:-1;
    const scale=lane===0?.85:1.05,ground=lane===0?920:1030;
    const anchor=(lane===0?150:530)+column*290;
    const delay=lane===0?.1+(4-column)*.22:.5+column*.22;
    const locomotion=journeyAt(Math.max(0,t-delay));
    return {id,lane,column,facing,scale,ground,anchor,delay,locomotion,
      x:anchor+facing*scale*locomotion.pose.x,
      feet:locomotion.pose.feet.map(([x,y])=>[anchor+facing*scale*x,ground+scale*(y-754)] as const)};
  });
}
