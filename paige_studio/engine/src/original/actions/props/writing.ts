import type {Point} from '../../rig/motion';
import {smooth} from '../locomotion/queue';
import {rotateToolPoint} from '../../rig/geometry';

export type WritingStyle='note'|'mark';
export const WRITER={x:680,y:820,scale:1.1};
export const PEN_TIP:Point=[36,26];
export const WRITING_STROKES=[{start:1.2,end:2.5},{start:3.15,end:4.35}];
const mix=(a:Point,b:Point,p:number):Point=>[a[0]+(b[0]-a[0])*p,a[1]+(b[1]-a[1])*p];

/** Generic illustrative marks only, never a named person's handwriting. */
export function inkPoint(style:WritingStyle,stroke:number,p:number):Point {
  if(style==='mark') return stroke===0?[770+44*p,520+3*Math.sin(4*Math.PI*p)*Math.sin(Math.PI*p)]:[775+37*p,527+1.8*p];
  return [770+(stroke?44:36)*p,(stroke?525:515)+(stroke?1.5:1.8)*Math.sin((stroke?8:6)*Math.PI*p)];
}
export function inkProgress(t:number,stroke:number) {
  const s=WRITING_STROKES[stroke];
  return smooth((t-s.start)/(s.end-s.start));
}
export function inkPoints(t:number,style:WritingStyle,stroke:number):Point[] {
  if(t<WRITING_STROKES[stroke].start) return [];
  const progress=inkProgress(t,stroke),points:Point[]=[];
  for(let i=0;i/100<progress;i++) points.push(inkPoint(style,stroke,i/100));
  points.push(inkPoint(style,stroke,progress));
  return points;
}
export function writingAt(t:number,style:WritingStyle='note') {
  const rest:Point=[765,460];
  let nib:Point;
  if(t<1.2) nib=mix(rest,inkPoint(style,0,0),smooth((t-0.35)/0.85));
  else if(t<=2.5) nib=inkPoint(style,0,inkProgress(t,0));
  else if(t<3.15) {
    const p=(t-2.5)/0.65;
    nib=mix(inkPoint(style,0,1),inkPoint(style,1,0),smooth(p));
    nib[1]-=18*Math.sin(Math.PI*p)**2;
  } else if(t<=4.35) nib=inkPoint(style,1,inkProgress(t,1));
  else nib=mix(inkPoint(style,1,1),rest,smooth((t-4.35)/1));
  const engaged=smooth((t-0.6)/0.6)*(1-smooth((t-4.35)/0.75));
  const angle=-45*(1-engaged)+2*Math.sin(t*2.2)*engaged;
  const offset=rotateToolPoint(PEN_TIP,angle);
  return {nib,angle,wrist:[nib[0]-offset[0]*WRITER.scale,nib[1]-offset[1]*WRITER.scale] as Point,
    reaction:-0.2*engaged,headPitch:8*engaged,
    drawing:WRITING_STROKES.some(s=>t>=s.start && t<=s.end)};
}
