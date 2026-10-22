import type {CharacterInScene, Eyes, Gesture, Hand, Mouth, Word} from '../schema';
import {lookOf} from './looks';
import {POSE_KEYS, poseOf, type Pose} from './poses';

export type RigState = {
  x: number;
  ground: number;
  scale: number;
  facing: 1 | -1;
  pose: Pose;
  lift: number; // pixels above the ground (walk bob, jumps)
  shiver: number; // horizontal jitter in pixels
  mouth: Mouth;
  mouthOpen: boolean;
  eyes: Eyes;
  hold: Partial<Record<Hand, string>>;
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => (v < 0.5 ? 2 * v * v : 1 - (-2 * v + 2) ** 2 / 2);
const WALK_SPEED = 320; // px per second when a key gives x but no dur
const STRIDE = 150; // px per full walk cycle at scale 1

// Works out the whole rig for one character at time t (seconds into the scene).
// Pure: the same inputs always give the same state.
export const rigAt = (
  c: CharacterInScene,
  t: number,
  ground: number,
  index: number,
  words?: Word[],
): RigState => {
  const look = lookOf(c.look);
  const scale = c.scale ?? 1;
  const keys = [...(c.keys ?? [])].sort((a, b) => a.at - b.at);

  const base = poseOf(c.pose);
  const pose: Pose = {...base};
  let mouth: Mouth = base.mouth ?? 'line';
  let eyes: Eyes = base.eyes ?? 'dot';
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
      const p = ease(clamp01(local / (k.dur ?? 0.25)));
      for (const j of POSE_KEYS) pose[j] += (target[j] - pose[j]) * p;
      mouth = k.mouth ?? target.mouth ?? 'line';
      eyes = k.eyes ?? target.eyes ?? 'dot';
    } else {
      if (k.mouth) mouth = k.mouth;
      if (k.eyes) eyes = k.eyes;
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
    pose.sF += -18 * s;
    pose.sB += 18 * s;
    lift += 5 * Math.abs(Math.cos(ph));
  }

  // Gestures fade in and out over 0.15 s so they never snap on or off.
  let shiver = 0;
  if (gesture && t < gesture.until) {
    const g = t - gesture.since;
    const env = Math.min(1, g / 0.15, (gesture.until - t) / 0.15);
    const wave = (hz: number) => Math.sin(g * Math.PI * 2 * hz);
    if (gesture.name === 'wave') pose.eF += 28 * wave(2.2) * env;
    if (gesture.name === 'nod') pose.head += 7 * ((1 - Math.cos(g * Math.PI * 2 * 1.6)) / 2) * env;
    if (gesture.name === 'bounce') lift += 14 * Math.abs(wave(1.2)) * env;
    if (gesture.name === 'shiver') shiver = 2.5 * wave(9) * env;
    if (gesture.name === 'shake') pose.head += 7 * wave(2.5) * env;
  }

  // Idle life: a slow sway and breath so a still character never looks frozen,
  // which shows most in close-ups. Offset per character so a crowd isn't in sync.
  if (!walking && c.idle !== false) {
    const slow = (hz: number, ph: number) => Math.sin(t * Math.PI * 2 * hz + ph + index * 1.7);
    pose.lean += 1.2 * slow(0.3, 0);
    pose.head += 1.8 * slow(0.23, 1);
    pose.sF += 2.5 * slow(0.3, 2);
    pose.sB -= 2.5 * slow(0.3, 2);
  }

  // Blink every few seconds, offset per character so a crowd doesn't blink together.
  const period = 3.1 + (index % 3) * 0.45;
  if (eyes === 'dot' && (t + index * 1.3) % period < 0.1) eyes = 'closed';

  // Mouth moves while talking. With word timestamps it opens on each word;
  // without, it follows an uneven syllable rhythm (fixed per time, so every
  // render matches) rather than a mechanical on/off beat.
  let mouthOpen = false;
  for (const [a, b] of c.talk ?? []) {
    if (t < a || t > b) continue;
    if (words && words.length) {
      const w = words.find((w) => t >= w.start && t <= w.end);
      mouthOpen = !!w && Math.floor((t - w.start) * 9) % 2 === 0;
    } else {
      const syllable = Math.floor(t * 6.5);
      const r = Math.sin(syllable * 12.9898 + index * 78.233) * 43758.5453;
      mouthOpen = r - Math.floor(r) > 0.38;
    }
    // a small head bob on the beat of speech
    pose.head += 1.5 * Math.sin(t * Math.PI * 2 * 2.1);
  }

  return {x, ground: c.y ?? ground, scale, facing, pose, lift, shiver, mouth, mouthOpen, eyes, hold};
};
