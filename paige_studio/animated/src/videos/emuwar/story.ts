// Timeline of The Emu War (Short 11). Shots, camera moves and the emus' behaviour find their moments by the spoken word (words.ts).
// Camera follows the Short 5, 6, 9 and 10 settings (owner, 4 to 6 Nov 2026): slow glides of 56 to 64 frames, small drift, orbit and sway, plum shadows, warm light.
import type { Light } from "./lights";
import { WORDS } from "./words";
import type { Beat } from "../autocam";

export const FPS = 30;
export const D0 = 0; // ground height (build.ts expects it)
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

/** frame of the nth time this word is spoken. A missing word stops the render. */
export const at = (word: string, nth = 1) => {
  let n = 0;
  for (const [w, s] of WORDS) if (w === word && ++n === nth) return Math.round(s * FPS);
  throw new Error(`word not in the voice: ${word} #${nth}`);
};
/** frame of the word spoken just before `next` (its nth appearance) */
export const prev = (next: string, nth = 1) => {
  let n = 0;
  for (let i = 1; i < WORDS.length; i++) if (WORDS[i][0] === next && ++n === nth) return Math.round(WORDS[i - 1][1] * FPS);
  throw new Error(`word not in the voice: ${next} #${nth}`);
};
export const TOTAL = Math.round((WORDS[WORDS.length - 1][2] + 0.3) * FPS);

export type SetName = "field";
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName };
const cuts: [number, Light, SetName][] = [
  [0, "day", "field"], // The Australian army sent machine guns against a flock of birds ... walked away
  [at("it's"), "day", "field"], // It's November 1932 in Western Australia. Veteran farmers ... crushed the price
  [at("then"), "day", "field"], // Then a reported twenty thousand emus arrive
  [prev("defence"), "day", "field"], // The defence minister sends Major Meredith, two Lewis guns ... rounds
  [at("on"), "golden", "field"], // On day one, they find fifty emus. They fire. About a dozen fall
  [at("two", 2), "day", "field"], // Two days later ... an ambush at a dam. The gun jams ... The rest scatter
  [at("by"), "golden", "field"], // By November eighth ... called back ... Estimates run from fifty to 500
  [at("you"), "day", "field"], // You see, a machine gun needs a crowd standing still ... one hand
  [prev("army", 2), "golden", "field"], // The army tried once more, then left
  [at("farmers", 2), "golden", "field"], // Farmers with plain rifles and a bounty did better ... fifty-seven thousand
];
export const SHOTS: ShotDef[] = cuts.map(([a, light, set], i) => ({ id: i + 1, a, b: cuts[i + 1]?.[0] ?? TOTAL, light, set }));
export const FLASH_AT = -100;
export const XFADE: Record<number, number> = Object.fromEntries(SHOTS.slice(1).map((s) => [s.id, 10]));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- the emus ----------------
export const EMU_N = 72;
export type EmuState = { vis: boolean; x: number; z: number; yaw: number; speed: number; lie: number; neck: number };
/** where each emu is, which way it faces, how fast it moves and whether it is lying down, for the shot being drawn (the picture of what the script says) */
export const emuAt = (id: number, i: number, f: number): EmuState => {
  const S = SHOTS[id - 1], a = S.a, r1 = hh(i, 1), r2 = hh(i, 2), r3 = hh(i, 3), n = f - a;
  const st: EmuState = { vis: false, x: 0, z: 0, yaw: 0, speed: 0, lie: 0, neck: 1 };
  const away = Math.PI * 0;      // facing +z, away from the camera
  const toward = Math.PI;        // facing -z, toward the camera
  const run = (angle: number, v: number, t0: number) => { // runs from where it stood, along angle, from frame t0
    const k = Math.max(0, f - t0);
    st.x += Math.sin(angle) * v * k; st.z += Math.cos(angle) * v * k; st.yaw = angle; st.speed = k > 0 ? 1.8 : st.speed;
  };
  if (id === 1) { // a flock walking away across the field
    if (i < 30) { st.vis = true; st.x = -14 + 28 * r1; st.z = 7 + 14 * r2 + 0.05 * f; st.yaw = away; st.speed = 0.7; }
  } else if (id === 2) { // a few at the edge of the farm
    if (i < 8) { st.vis = true; st.x = -34 + 68 * r1; st.z = 70 + 30 * r2; st.yaw = r3 * 6.28; st.speed = 0.4; }
  } else if (id === 3) { // twenty thousand arrive: a crowd walking toward the lens
    st.vis = true; st.x = -20 + 40 * r1; st.z = 10 + 30 * r2 - 0.05 * n; st.yaw = toward + (r3 - 0.5) * 0.4; st.speed = 0.9;
    if (st.z < 6) st.z = 6 + r2 * 20;
  } else if (id === 4) { // far behind the soldiers
    if (i < 12) { st.vis = true; st.x = -30 + 60 * r1; st.z = 66 + 30 * r2; st.yaw = r3 * 6.28; st.speed = 0.3; }
  } else if (id === 5) { // day one: fifty find a clearing; at "fire" they run; twelve stay down
    if (i < 50) {
      st.vis = true; st.x = -9 + 18 * r1; st.z = 9 + 9 * r2; st.yaw = toward; st.neck = 1.1;
      const fire = at("fire");
      if (f >= fire) {
        if (i % 4 === 0 && i < 48 && f >= at("fall")) { st.lie = smooth((f - at("fall")) / 10); st.speed = 0; st.yaw = r3 * 6.28; }
        else if (f >= at("fall") + Math.floor(r1 * 8)) { run(Math.PI * 0 + (r3 - 0.5) * 1.6, 0.35, at("fall") + Math.floor(r1 * 8)); }
      }
    }
  } else if (id === 6) { // the dam: over a thousand walk toward it; the gun jams; the rest scatter
    if (i < 64) {
      st.vis = true; st.x = -14 + 28 * r1; st.z = 20 + 26 * r2 - 0.16 * n; st.yaw = toward; st.speed = 0.9;
      const jam = at("jams");
      if (f >= jam) { const zj = 20 + 26 * r2 - 0.16 * (jam - a); st.z = Math.max(9, zj); run((r3 - 0.5) * 6.28, 0.35, jam); }
      else if (st.z < 9) st.z = 9 + r2 * 12 - 0.03 * n;
    }
  } else if (id === 7) { // a few wander as the soldiers pack up
    if (i < 10) { st.vis = true; st.x = -26 + 52 * r1; st.z = 40 + 40 * r2; st.yaw = r3 * 6.28; st.speed = 0.4; }
  } else if (id === 8) { // seen from above: a crowd standing still, then the birds split into small groups and run
    if (i < 66) {
      const split = at("came"), g = i % 6, cx = [-6, 6, -9, 9, 0, 0][g], cz = [30, 30, 38, 38, 44, 24][g] + 0;
      st.vis = true; st.x = cx + (r1 - 0.5) * 9; st.z = cz + (r2 - 0.5) * 9; st.yaw = r3 * 6.28; st.speed = 0; st.neck = i === 0 ? 1.7 : 1;
      if (f >= split + Math.floor(r1 * 8)) { const ang = (g / 6) * 6.28 + (r3 - 0.5) * 0.5; run(ang, 0.42, split + Math.floor(r1 * 8)); }
    }
  } else if (id === 9) { // the army leaves
    if (i < 10) { st.vis = true; st.x = -24 + 48 * r1; st.z = 34 + 40 * r2; st.yaw = r3 * 6.28; st.speed = 0.4; }
  } else if (id === 10) { // a few left in the field
    if (i < 5) { st.vis = true; st.x = -20 + 40 * r1; st.z = 40 + 30 * r2; st.yaw = r3 * 6.28; st.speed = 0.3; }
  }
  return st;
};

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 64)));
  }
  return cur;
};
const ORBIT = 0.0016;
const dolly = (pos: V3, look: V3, f: number, f0: number, rate: number, rest: Partial<Cam>, orbit: number): Shot => {
  const n = Math.max(0, f - f0), k = Math.exp(-rate * n), dist = Math.hypot(pos[0] - look[0], pos[2] - look[2]) || 1;
  const a = Math.sign(orbit) * Math.min(Math.abs(orbit) * n, 0.9 / dist), c = Math.cos(a), s = Math.sin(a); // the orbit moves the camera sideways by at most 0.9 m
  const dx = (pos[0] - look[0]) * k, dz = (pos[2] - look[2]) * k;
  return { pos: [look[0] + dx * c - dz * s, look[1] + (pos[1] - look[1]) * k, look[2] + dx * s + dz * c], look, ...rest };
};
const sgn = (rest: Partial<Cam>) => ((rest.roll ?? 0) < 0 ? -1 : 1);
const C = (f: number, pos: V3, look: V3, rest: Partial<Cam> = {}, rate = 0.0018): Key => ({ f, cut: true, s: (g) => dolly(pos, look, g, f, rate, rest, ORBIT * sgn(rest)) });
/** a glide that ARRIVES a quarter of a second before the word is spoken (owner, 6 Nov 2026: the camera was still travelling when the narrator got to the subject) */
const G = (word: number, dur: number, pos: V3, look: V3, rest: Partial<Cam> = {}, rate = 0.0014): Key => ({ f: word - Math.round(dur * 0.62) - 8, dur: Math.round(dur * 0.62), s: (g) => dolly(pos, look, g, word - Math.round(dur * 0.62) - 8, rate, rest, ORBIT * sgn(rest)) });

const S = SHOTS;
export const CAMS: Record<number, Key[]> = {
  // behind two Lewis guns and their crews, a flock walking away across the field
  1: [C(0, [0.4, 1.3, -7.0], [0.0, 1.5, 30], { fov: 52 }, 0.0010), G(at("flock"), 64, [-0.4, 1.0, -5.0], [0.2, 1.4, 26], { fov: 48, roll: -0.02 }), G(at("birds", 2), 64, [0.6, 1.5, -6.0], [0.0, 1.5, 34], { fov: 50, roll: 0.02 })],
  // wheat and farmers; a price chart on the Depression
  2: [C(S[1].a, [0.8, 1.6, -6.0], [0.0, 1.5, 4.0], { fov: 52 }, 0.0010), G(at("veteran"), 64, [-0.6, 1.4, -4.4], [0.0, 1.4, -0.6], { fov: 46, roll: 0.02 }), G(at("depression"), 64, [0.5, 1.5, -4.0], [0.0, 1.6, -0.6], { fov: 44, roll: -0.02 })],
  // low in the wheat: the crowd arrives over the horizon
  3: [C(S[2].a, [0.0, 0.9, -5.0], [0.0, 1.8, 40], { fov: 56 }, 0.0010), G(at("emus"), 64, [0.6, 1.3, -4.4], [-0.2, 1.8, 30], { fov: 52, roll: 0.02 })],
  // Major Meredith, the guns and the ammunition
  4: [C(S[3].a, [-0.8, 1.5, -5.4], [0.2, 1.2, -0.8], { fov: 50 }, 0.0018), G(at("major"), 64, [0.8, 1.4, -4.4], [0.0, 1.4, -0.8], { fov: 46, roll: -0.02 }), G(at("rounds"), 64, [-0.6, 1.0, -3.6], [-0.9, 0.7, -0.8], { fov: 44, roll: 0.02 })],
  // golden light: day one, behind the gun as the emus run
  5: [C(S[4].a, [0.0, 1.2, -5.0], [0.0, 1.3, 20], { fov: 54 }, 0.0010), G(at("fire"), 64, [0.5, 1.1, -4.2], [0.0, 1.3, 20], { fov: 50, roll: 0.02 }), G(at("fall"), 64, [-0.5, 1.6, -5.6], [0.0, 0.6, 22], { fov: 50, roll: -0.02 })],
  // the dam: soldiers behind a bush, the crowd walks in; the gun jams; the rest scatter
  6: [C(S[5].a, [-0.8, 1.0, -4.6], [0.4, 1.0, 20], { fov: 52 }, 0.0010), G(at("ambush"), 64, [0.2, 1.3, -4.0], [0.2, 1.2, 14], { fov: 48, roll: 0.02 }), G(at("jams"), 64, [0.0, 1.0, -2.6], [0.4, 0.9, 0.0], { fov: 46, roll: -0.02 }),
    G(at("scatter"), 64, [0.6, 2.6, -6.0], [0.0, 0.8, 26], { fov: 54, roll: 0.02 })],
  // golden: the calendar, the empty crate, the troops called back; the estimate
  7: [C(S[6].a, [0.6, 1.5, -5.0], [0.0, 1.5, -0.6], { fov: 50 }, 0.0018), G(at("troops"), 64, [-0.6, 1.4, -4.4], [0.0, 1.3, -0.6], { fov: 46, roll: -0.02 }), G(at("estimates"), 64, [0.4, 1.6, -4.2], [0.0, 1.8, -0.4], { fov: 46, roll: 0.02 })],
  // from above: the crowd standing still, the lookout, then the birds split and run; the marbles
  8: [C(S[7].a, [0.0, 34.0, 10], [0.0, 0.0, 36], { fov: 50 }, 0.0006), G(at("lookout"), 64, [4.0, 28.0, 14], [0.0, 0.0, 36], { fov: 48, roll: 0.02 }), G(at("like") - 20, 64, [0.6, 1.4, -3.8], [0.0, 1.4, -0.6], { fov: 44, roll: -0.02 })],
  // golden: the soldiers walk away from the field
  9: [C(S[8].a, [0.4, 1.5, -6.0], [0.0, 1.5, 6.0], { fov: 52 }, 0.0010), G(at("left"), 64, [-0.4, 1.3, -5.0], [0.0, 1.5, 12.0], { fov: 50, roll: 0.02 })],
  // golden: two farmers with plain rifles; the bounty
  10: [C(S[9].a, [0.6, 1.4, -5.0], [0.0, 1.4, -0.6], { fov: 50 }, 0.0018), G(at("bounty"), 64, [-0.5, 1.3, -4.0], [0.0, 1.4, -0.6], { fov: 46, roll: -0.02 }), G(at("thousand", 4), 64, [0.4, 1.6, -4.4], [0.0, 1.8, -0.4], { fov: 46, roll: 0.02 })],
};

// ---------------- what the camera looks at, phrase by phrase (see ../autocam.ts) ----------------
export const BEATS: Record<number, Beat[]> = {
  1: [{ w: 0, at: [0, 1.9, 14], d: 22, fov: 48 }, { w: at("birds", 2), at: [0, 1.8, 16], d: 20, fov: 48 }],
  2: [{ w: S[1].a, who: [3, 4], size: "med" }, { w: at("wheat"), who: [3], size: "med" }, { w: at("depression"), who: [3, 4], size: "med", lift: 0.3 }],
  3: [{ w: S[2].a, at: [0, 1.9, 24], d: 30, fov: 52 }, { w: at("emus"), at: [0, 1.9, 20], d: 27, fov: 52 }],
  4: [{ w: S[3].a, who: [5, 1, 2], size: "wide" }, { w: at("major"), who: [5], size: "med" }, { w: at("lewis"), at: [0.05, 0.9, -1.3], d: 4.4, fov: 46 }, { w: at("rounds"), at: [-1.8, 0.7, -0.2], d: 3.8, fov: 46 }],
  5: [{ w: S[4].a, at: [0, 1.9, 14], d: 20, fov: 50 }, { w: at("fire"), at: [0, 1.8, 14], d: 17, fov: 50 }, { w: at("fall") - 20, at: [0, 1.0, 14], d: 15, fov: 50 }],
  6: [{ w: S[5].a, pose: { pos: [3, 7, -8], look: [4, 0.4, 24], fov: 50, roll: 0 } }, { w: at("ambush"), pose: { pos: [3, 5.5, -4], look: [4, 0.4, 24], fov: 50, roll: 0 } }, { w: at("jams"), at: [-0.2, 0.9, -0.4], d: 3.4, fov: 44 }, { w: at("scatter"), pose: { pos: [0, 8, -6], look: [0, 0.5, 24], fov: 52, roll: 0 } }],
  7: [{ w: S[6].a, who: [5, 1], size: "med", lift: 0.3 }, { w: at("troops"), who: [5], size: "med" }, { w: at("estimates"), who: [5], size: "med", lift: 0.3 }],
  8: [{ w: S[7].a, pose: { pos: [0, 34, 10], look: [0, 0, 36], fov: 50, roll: 0 } }, { w: at("lookout"), pose: { pos: [4, 28, 14], look: [0, 0, 36], fov: 48, roll: 0 } }, { w: at("like") - 20, who: [3], size: "med", lift: 0.2 }],
  9: [{ w: S[8].a, who: [5, 1, 2], size: "wide" }],
  10: [{ w: S[9].a, who: [6, 4], size: "med" }, { w: at("bounty"), who: [6], size: "med", lift: 0.3 }],
};

/** a slow sway on top of every move so the picture is never still */
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f);
  const sx = 0.18 * Math.sin(f / 19.0 + id), sy = id === 8 ? 0 : 0.07 * Math.sin(f / 24.0 + 2 * id);
  return { ...c, pos: [c.pos[0] + sx, c.pos[1] + sy, c.pos[2]], look: [c.look[0] + 0.6 * sx, c.look[1] + 0.5 * sy, c.look[2]] };
};

/** the lens focuses on what the shot is about: the flock in the hook, the crowd, the clearing, the dam */
export const dofAt = (f: number) => {
  const id = shotAt(f).id;
  const focus: Record<number, V3> = { 1: [0, 1.2, 14], 3: [0, 1.4, 26], 5: [0, 1.0, 14], 6: [0, 1.0, 16] };
  return { cInf: 0.65 * 2, focus: focus[id] ? () => focus[id] : (undefined as (() => V3) | undefined) };
};
export const CLOCK = { spinFrom: () => 1e9, spinTo: () => 1e9 };
