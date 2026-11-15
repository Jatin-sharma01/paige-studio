import {CYCLE, STRIDE, pelvisAt,type Point} from './motion';

export type Locomotion={elapsed:number;blend:number;pose?:{x:number;pelvis:number;feet:readonly [Point,Point];shoeAngles:readonly [number,number]}};

export type BodyMotion = {
  t: number;
  walking?: boolean;
  locomotion?: Locomotion;
  reaction?: number;
  lean?:number;
};

/** Shared by artwork and contact solving: never approximate these offsets twice. */
export function bodyAt({t, walking = true, locomotion, reaction = 0, lean=0}: BodyMotion) {
  const gait = locomotion?.elapsed ?? t;
  const blend = locomotion?.blend ?? (walking ? 1 : 0);
  const x = 240 + (locomotion?.pose?.x ?? ((walking || locomotion) ? gait / CYCLE * STRIDE : 0));
  const idleBob = -27 + Math.sin(t * 1.7) * 0.8;
  const bob = locomotion?.pose ? locomotion.pose.pelvis-535 : idleBob * (1 - blend) + (pelvisAt(gait) - 535) * blend;
  return {gait, blend, x, bob, rotation: blend * 1.2 - reaction * 4 + lean};
}
