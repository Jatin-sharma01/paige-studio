import type {Point} from './motion';
const unit = (a: Point,b: Point): Point => {
  const d=Math.hypot(b[0]-a[0],b[1]-a[1]) || 1;
  return [(b[0]-a[0])/d,(b[1]-a[1])/d];
};
// One closed silhouette around both sleeve segments. A single exterior outline
// avoids the cracks and internal polygon edges of separate upper/forearm pieces.
export function garmentPath(shoulder: Point, elbow: Point, wrist: Point, widths:readonly [number,number,number],capDepth=0,round=0) {
  const u=unit(shoulder,elbow), v=unit(elbow,wrist);
  const n: Point=[-u[1],u[0]], m: Point=[-v[1],v[0]];
  const p=(a:Point,normal:Point,width:number):Point=>[a[0]+normal[0]*width,a[1]+normal[1]*width];
  const s0=p(shoulder,n,widths[0]), s1=p(shoulder,n,-widths[0]);
  const divisor=Math.max(0.25,1+n[0]*m[0]+n[1]*m[1]);
  const corner:Point=[(n[0]+m[0])/divisor,(n[1]+m[1])/divisor];
  const magnitude=Math.hypot(...corner);
  if(magnitude>2.2) {corner[0]*=2.2/magnitude; corner[1]*=2.2/magnitude;}
  const e0=p(elbow,corner,widths[1]), e1=p(elbow,corner,-widths[1]);
  const w0=p(wrist,m,widths[2]), w1=p(wrist,m,-widths[2]);
  const cap:Point=[shoulder[0]-u[0]*capDepth,shoulder[1]-u[1]*capDepth];
  if(round) {
    const before=(sign:number):Point=>[elbow[0]-u[0]*round+n[0]*widths[1]*sign,elbow[1]-u[1]*round+n[1]*widths[1]*sign];
    const after=(sign:number):Point=>[elbow[0]+v[0]*round+m[0]*widths[1]*sign,elbow[1]+v[1]*round+m[1]*widths[1]*sign];
    return `M${s0} L${before(1)} Q${e0} ${after(1)} L${w0} L${w1} L${after(-1)} Q${e1} ${before(-1)} L${s1} Q${cap} ${s0}Z`;
  }
  return `M${s0} L${e0} L${w0} L${w1} L${e1} L${s1} Q${cap} ${s0}Z`;
}
export const sleevePath=(shoulder:Point,elbow:Point,wrist:Point,capDepth=0)=>garmentPath(shoulder,elbow,wrist,[22,17,11],capDepth);
export const trouserPath=(hip:Point,knee:Point,ankle:Point,breadth=1)=>{
  const u=unit(hip,knee),v=unit(knee,ankle);
  // Cloth rounds a deeply flexed knee. Keep the approved standing/walk outline.
  const round=u[0]*v[0]+u[1]*v[1]<.45?22*breadth:0;
  return garmentPath(hip,knee,ankle,[25*breadth,20*breadth,13*breadth],0,round);
};
export function armReach(shoulder: Point, target: Point): {elbow:Point; wrist:Point} {
  const upper=70, lower=67;
  const u=unit(shoulder,target);
  const distance=Math.min(upper+lower-1,Math.max(Math.abs(upper-lower)+1,Math.hypot(target[0]-shoulder[0],target[1]-shoulder[1])));
  const wrist:Point=[shoulder[0]+u[0]*distance,shoulder[1]+u[1]*distance];
  const a=(upper*upper-lower*lower+distance*distance)/(2*distance);
  const h=Math.sqrt(Math.max(0,upper*upper-a*a));
  const elbow:Point=[shoulder[0]+u[0]*a-u[1]*h,shoulder[1]+u[1]*a+u[0]*h];
  return {elbow,wrist};
}
