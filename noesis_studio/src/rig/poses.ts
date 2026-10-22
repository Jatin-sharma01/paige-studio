import type {Eyes, Mouth} from '../schema';

// Joint angles in degrees. Limbs measure from straight down; positive swings
// towards the way the character faces. Elbows and knees are relative to the
// upper limb. "F" is the limb nearer the viewer, "B" the one behind.
export type Pose = {
  lean: number; // torso, positive = forward
  head: number; // head tilt on top of the lean
  sF: number; eF: number; sB: number; eB: number; // shoulders, elbows
  hF: number; kF: number; hB: number; kB: number; // hips, knees
};

export type PoseDef = Pose & {mouth?: Mouth; eyes?: Eyes};

const stand: Pose = {lean: 0, head: 0, sF: 12, eF: 8, sB: -12, eB: 8, hF: 6, kF: -4, hB: -6, kB: -4};
const p = (over: Partial<PoseDef>): PoseDef => ({...stand, ...over});

// The starter library. Add new poses here; scenes refer to them by name.
export const POSES: Record<string, PoseDef> = {
  stand: p({}),
  happy: p({mouth: 'smile'}),
  wave: p({sF: 135, eF: 25, mouth: 'smile'}),
  point: p({sF: 88, eF: 0, head: 4}),
  pointUp: p({sF: 140, eF: 10, head: -10}),
  shrug: p({sF: 35, eF: 110, sB: -35, eB: -110, head: 8, mouth: 'frown'}),
  cheer: p({sF: 140, eF: 10, sB: -140, eB: -10, mouth: 'grin', lean: -4}),
  hipsHands: p({sF: 40, eF: -115, sB: -40, eB: 115, mouth: 'smile'}),
  think: p({sF: 25, eF: 135, sB: 30, eB: 60, head: 10, eyes: 'dot', mouth: 'line'}),
  shocked: p({sF: 125, eF: 30, sB: -125, eB: -30, lean: -8, head: -6, mouth: 'o', eyes: 'wide'}),
  sad: p({lean: 12, head: 22, sF: 4, eF: 4, sB: -4, eB: 4, mouth: 'frown', eyes: 'sad'}),
  angry: p({sF: 60, eF: 70, sB: -60, eB: -70, lean: 6, mouth: 'shout', eyes: 'angry'}),
  present: p({sF: 115, eF: -25, mouth: 'smile'}), // hold something up to show it
  offer: p({sF: 70, eF: 15}), // hand out, palm up: paying, giving, counting
  facepalm: p({sF: 35, eF: 140, head: 18, mouth: 'frown', eyes: 'closed'}),
  bow: p({lean: 45, head: 10, sF: -10, eF: 5, sB: -30, eB: 5}),
  fist: p({sF: 140, eF: 5, mouth: 'shout', eyes: 'angry'}),
  sneaky: p({lean: 18, head: -8, sF: 50, eF: 80, sB: 20, eB: 90, hF: 20, kF: -30, hB: -10, kB: -30, mouth: 'grin'}),
  sit: p({hF: 85, kF: -85, hB: 80, kB: -80, sF: 30, eF: 50}),
  kneel: p({hF: 80, kF: -80, hB: -10, kB: -80, sF: 20, eF: 30, lean: 6}),
};

export const POSE_KEYS = Object.keys(stand) as (keyof Pose)[];

export const poseOf = (name: string | undefined): PoseDef => {
  if (!name) return POSES.stand;
  const def = POSES[name];
  if (!def) throw new Error(`Unknown pose "${name}". Known: ${Object.keys(POSES).join(', ')}`);
  return def;
};
