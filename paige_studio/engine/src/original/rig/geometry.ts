import type {Point} from './motion';
export function rotateToolPoint(point:Point,angle:number):Point {
  const a=angle*Math.PI/180;
  return [Math.cos(a)*point[0]-Math.sin(a)*point[1],Math.sin(a)*point[0]+Math.cos(a)*point[1]];
}
