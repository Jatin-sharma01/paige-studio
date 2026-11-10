import {CYCLE, STRIDE, type Point} from '../../rig/motion';

export const CART_PUSHER={x:330,y:815,scale:1};
export const CART_RADIUS=50; // Includes the tire's outer stroke edge.
export const CART_AXLES=[205,350];
export const CART_HANDLES={front:[96,510] as Point,back:[84,496] as Point};

/** Constant-speed profile push: begin/end mid-walk, no untested stop blend. */
export function cartAt(t:number) {
  const distance=t/CYCLE*STRIDE;
  const x=CART_PUSHER.x+distance;
  return {distance,x,wheelAngle:distance/CART_RADIUS*180/Math.PI,
    wheelY:CART_PUSHER.y-CART_RADIUS,
    frontWrist:[x+CART_HANDLES.front[0]-10,CART_HANDLES.front[1]] as Point,
    backWrist:[x+CART_HANDLES.back[0]-10,CART_HANDLES.back[1]] as Point,
    reaction:-0.35};
}
