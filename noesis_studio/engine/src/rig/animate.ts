import {lookOf, POSE_KEYS, poseOf, type Pose} from '../library';
import type {Brows, CharacterInScene, Eyes, Gesture, Hand, Mouth, Word} from '../schema';

export type RigState = {
  x: number;
  ground: number;
  scale: number;
  facing: 1 | -1;
  pose: Pose;
  lift: number; // pixels above the ground (walk bob, jumps)
  shiver: number; // horizontal jitter in pixels
  mouth: Mouth;
  mouthOpen: number; // 0 closed to 1 wide open, while talking
  eyes: Eyes;
  brows: Brows;
  hold: Partial<Record<Hand, string>>;
};

// How loud the narration is at a time (seconds into the scene), 0 to 1.
export type Voice = (t: number) => number;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - (-2 * v + 2) ** 3 / 2); // ease in-out cubic
// Eases in and out, then overshoots by a few percent and settles, so limbs
// arrive with a little weight instead of stopping dead.
const settle = (v: number) => {
  const p = smooth(v);
  return p + Math.sin(Math.PI * clamp01(v * 1.25 - 0.25)) * 0.045 * (1 - v);
};
const hash = (n: number) => {
  const r = Math.sin(n * 12.9898) * 43758.5453;
  return r - Math.floor(r);
};
const WALK_SPEED = 320; // px per second when a key gives x but no dur
const STRIDE = 150; // px per full walk cycle at scale 1

export const talkRanges = (c: Pick<CharacterInScene, 'talk'>, dur: number): [number, number][] =>
  c.talk === true ? [[0, dur]] : Array.isArray(c.talk) ? c.talk : [];

// Works out the whole rig for one character at time t (seconds into the scene).
// Pure: the same inputs always give the same state.
export const rigAt = (
  c: CharacterInScene,
  t: number,
  ground: number,
  index: number,
  opts: {dur?: number; words?: Word[]; voice?: Voice} = {},
): RigState => {
  const look = lookOf(c.look);
  const scale = c.scale ?? 1.5; // owner, 23 Oct 2026: bigger than the first 1.0 (asked twice)
  const keys = [...(c.keys ?? [])].sort((a, b) => a.at - b.at);

  const base = poseOf(c.pose);
  const pose: Pose = {...base};
  let mouth: Mouth = base.mouth ?? 'line';
  let eyes: Eyes = base.eyes ?? 'dot';
  let brows: Brows = base.brows ?? 'none';
  let facing: 1 | -1 = c.facing ?? 1;
  let x = c.x;
  let walking = false;
  let walkDist = 0;
  let gesture: {name: Gesture; since: number; until: number} | null = null;
  let lift = 0;
  const hold: Partial<Record<Hand, string>> = {...look.hold, ...c.hold};

  for (const k of keys) {
    if (k.at > t) break;
    const local = t - k.at;
    if (k.pose) {
      const target = poseOf(k.pose);
      const p = settle(clamp01(local / (k.dur ?? 0.4)));
      for (const j of POSE_KEYS) pose[j] += (target[j] - pose[j]) * p;
      // the face changes a little before the body arrives, as people do
      if (local >= Math.min(0.12, (k.dur ?? 0.4) / 2)) {
        mouth = k.mouth ?? target.mouth ?? 'line';
        eyes = k.eyes ?? target.eyes ?? 'dot';
        brows = k.brows ?? target.brows ?? 'none';
      }
    } else {
      if (k.mouth) mouth = k.mouth;
      if (k.eyes) eyes = k.eyes;
      if (k.brows) brows = k.brows;
    }
    if (k.facing) facing = k.facing;
    if (k.hold) {
      for (const h of ['front', 'back'] as Hand[]) {
        if (h in k.hold) {
          const v = k.hold[h];
          if (v) hold[h] = v;
          else delete hold[h];
        }
      }
    }
    if (k.x !== undefined) {
      const dx = k.x - x;
      const dur = k.dur ?? Math.abs(dx) / WALK_SPEED;
      const p = dur > 0 ? clamp01(local / dur) : 1;
      if (!k.facing && dx !== 0) facing = dx > 0 ? 1 : -1;
      walkDist += Math.abs(dx) * p;
      x += dx * p;
      if (p < 1) walking = true;
    }
    if (k.gesture) {
      gesture = k.gesture === 'none' ? null : {name: k.gesture, since: k.at, until: k.dur ? k.at + k.dur : Infinity};
    }
    if (k.jump) {
      const dur = k.dur ?? 0.5;
      if (local < dur) lift += k.jump * Math.sin(Math.PI * (local / dur));
    }
  }

  // Walk cycle, phased by distance so the feet don't slide.
  if (walking) {
    const ph = (walkDist / (STRIDE * scale)) * Math.PI * 2;
    const s = Math.sin(ph);
    pose.hF = 26 * s;
    pose.hB = -26 * s;
    pose.kF = -(8 + 30 * Math.max(0, Math.cos(ph)));
    pose.kB = -(8 + 30 * Math.max(0, -Math.cos(ph)));
    pose.sF += -16 * s;
    pose.sB += 16 * s;
    lift += 5 * Math.abs(Math.cos(ph));
  }

  // Gestures fade in and out over 0.2 s so they never snap on or off. All of
  // them are small on purpose.
  let shiver = 0;
  if (gesture && t < gesture.until) {
    const g = t - gesture.since;
    const env = smooth(clamp01(Math.min(g / 0.2, (gesture.until - t) / 0.2)));
    const wave = (hz: number) => Math.sin(g * Math.PI * 2 * hz);
    if (gesture.name === 'wave') pose.eF += 24 * wave(2) * env;
    if (gesture.name === 'nod') pose.head += 6 * ((1 - Math.cos(g * Math.PI * 2 * 1.4)) / 2) * env;
    if (gesture.name === 'shake') pose.head += 5 * wave(2) * env;
    if (gesture.name === 'tilt') pose.head += 9 * env;
    if (gesture.name === 'beat') pose.eF += 9 * Math.max(0, wave(2.2)) * env;
    if (gesture.name === 'bounce') lift += 12 * Math.abs(wave(1.2)) * env;
    if (gesture.name === 'tremble') shiver = 1.2 * wave(8) * env;
  }

  // Talking. The mouth follows the loudness of the narration when there is
  // audio, else the word timings, else a soft syllable rhythm.
  let mouthOpen = 0;
  let talking = false;
  for (const [a, b] of talkRanges(c, opts.dur ?? Infinity)) {
    if (t < a || t > b) continue;
    talking = true;
    if (opts.voice) mouthOpen = opts.voice(t);
    else if (opts.words?.length) {
      const w = opts.words.find((w) => t >= w.start && t <= w.end);
      if (w) {
        const len = Math.max(0.12, w.end - w.start);
        const syl = Math.max(1, Math.round(len / 0.18)); // about one opening per syllable
        mouthOpen = 0.35 + 0.5 * Math.sin(Math.PI * (((t - w.start) / len) * syl % 1));
      }
    } else {
      const s = Math.floor(t * 5);
      const within = t * 5 - s;
      mouthOpen = hash(s + index * 31) > 0.3 ? Math.sin(Math.PI * within) * (0.45 + 0.4 * hash(s * 7 + 3)) : 0;
    }
  }

  // Idle life: breathing and a slow drift of the head, offset per character
  // so a crowd isn't in sync. Arms stay almost still.
  if (!walking && c.idle !== false) {
    const slow = (hz: number, ph: number) => Math.sin(t * Math.PI * 2 * hz + ph + index * 1.7);
    pose.lean += 0.6 * slow(0.25, 0);
    pose.head += 1.6 * slow(0.13, 1) + 0.8 * slow(0.21, 4);
    pose.sF += 0.8 * slow(0.25, 2);
    pose.sB -= 0.8 * slow(0.25, 2);
    // while speaking the head lifts a touch on loud syllables, like a real speaker
    if (talking) pose.head -= 2.2 * mouthOpen;
  }

  // Blink at uneven intervals of 2 to 5.5 s, offset per character.
  if (eyes === 'dot' || eyes === 'sad') {
    let blink = 0.8 + hash(index * 13 + 1) * 2;
    for (let n = 0; blink + 0.14 <= t && n < 2000; n++) blink += 2 + hash(n * 3.1 + index * 17) * 3.5;
    if (t >= blink) eyes = 'closed';
  }

  return {x, ground: c.y ?? ground, scale, facing, pose, lift, shiver, mouth, mouthOpen, eyes, brows, hold};
};
