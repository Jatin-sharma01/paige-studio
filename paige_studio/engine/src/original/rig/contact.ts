import type {Point} from './motion';
// Inverse of translate(root) scale(scale*facing,scale) translate(-240,-754)
// followed by the character's torso translation and hip-centred rotation.
// Does not handle arbitrary rotations/nonuniform scales on ancestor SVG groups.
export function contactWrist(point:Point, rootX:number, rootY:number, scale:number, facing:1|-1, bob:number, rotation=0, travelX=0):Point {
  const x=(point[0]-rootX)/scale/facing-travelX;
  const y=(point[1]-rootY)/scale+754-bob-535;
  const angle=rotation*Math.PI/180;
  return [Math.cos(angle)*x+Math.sin(angle)*y,-Math.sin(angle)*x+Math.cos(angle)*y+535];
}
