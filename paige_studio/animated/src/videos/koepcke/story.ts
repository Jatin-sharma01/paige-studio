// Timeline of The Girl Who Landed in the Jungle (Short 12). Shots, camera moves and acting find their moments by the spoken word (words.ts).
// Camera follows the Short 5 and 6 settings (owner, 4 Nov 2026): slow glides of 56 to 64 frames, small drift and orbit, a handful of moves per shot.
import type { Light } from "./lights";
import { WORDS } from "./words";
import type { Beat } from "../autocam";

export const FPS = 30;
export const D0 = 0; // ground height (build.ts expects it)
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };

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

export type SetName = "sky" | "storm" | "cabin" | "jungle";
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName };
const cuts: [number, Light, SetName][] = [
  [0, "day", "sky"], // 1  A girl fell (wide, she is small in the sky, strapped in her seat row)
  [at("three"), "day", "sky"], // 2  three kilometres (distance card beside her)
  [at("still"), "day", "sky"], // 3  still strapped to her seat
  [at("it's"), "indoor", "cabin"], // 4  It's Christmas Eve, 1971 (calendar board)
  [at("juliane"), "indoor", "cabin"], // 5  Juliane Koepcke is seventeen (name board)
  [at("she"), "indoor", "cabin"], // 6  She and her mother are flying over Peru (Peru board)
  [at("on"), "indoor", "cabin"], // 7  on LANSA Flight 508 (flight board)
  [at("plane"), "night", "storm"], // 8  The plane flies into a thunderstorm
  [at("lightning"), "night", "storm"], // 9  Lightning hits a wing
  [prev("plane", 2), "night", "storm"], // 10 and the plane breaks apart
  [at("ninety"), "night", "storm"], // 11 Ninety-one people die (dots card)
  [at("juliane", 2), "night", "storm"], // 12 Juliane falls, still strapped into a row of three seats
  [at("she", 2), "day", "jungle"], // 13 She wakes up alone in the jungle
  [at("her", 3), "day", "jungle"], // 14 Her collarbone is broken
  [at("her", 4), "day", "jungle"], // 15 her knee ligament is torn
  [at("and", 4), "day", "jungle"], // 16 and she has a deep cut on her arm
  [at("so"), "day", "sky"], // 17 So how does anyone live through that?
  [at("experts"), "day", "sky"], // 18 experts think the row of seats worked like a helicopter blade
  [at("spinning"), "day", "sky"], // 19 spinning and slowing her fall
  [at("then"), "day", "jungle"], // 20 Then she landed in thick forest
  [at("and", 6), "day", "jungle"], // 21 and the leaves took the hit
  [at("it's", 2), "day", "jungle"], // 22 It's like landing in a haystack, not on a road
  [at("she", 5), "day", "jungle"], // 23 She followed a creek down to a river
  [at("on", 4), "day", "jungle"], // 24 On the ninth day she found a camp
  [at("and", 7), "day", "jungle"], // 25 and lumberjacks found her
  [at("she", 7), "day", "jungle"], // 26 She had spent eleven days in the jungle
  [at("years"), "golden", "jungle"], // 27 Years later she became a scientist who studies bats
  [at("and", 8), "indoor", "cabin"], // 28 And the film director Werner Herzog
  [at("had", 2), "indoor", "cabin"], // 29 had nearly been on that same flight
];
export const SHOTS: ShotDef[] = cuts.map(([a, light, set], i) => ({ id: i + 1, a, b: cuts[i + 1]?.[0] ?? TOTAL, light, set }));
/** frames the screen flashes white (lightning) */
export const FLASHES = [at("lightning") + 4, at("lightning") + 17, at("breaks") - 2];
export const XFADE: Record<number, number> = {}; // plain cuts (the cross-fade ghosted)
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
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
/** the falling girl and her seat row: height over the clouds, dropping steadily from the start of the shot */
export const fallY = (id: number, f: number): number => (SKY_START[id] ?? 44) - 0.27 * (f - SHOTS[id - 1].a);
const SKY_START: Record<number, number> = { 1: 62, 2: 58, 3: 54, 12: 52, 17: 44, 18: 40, 19: 36, 20: 36 };
/** shots with the seat row, and how fast it spins (radians a frame) */
export const SEAT_SHOTS: Record<number, number> = { 1: 0.02, 2: 0.02, 3: 0.03, 12: 0.04, 17: 0.03, 18: 0.1, 19: 0.16, 20: 0.1 };
export const SEAT_FIXED: Record<number, V3> = { 21: [0, 13.6, 10] }; // caught in the treetops
export const PLANE_Y = 42;
export const PLANE_SHOTS = [8, 9, 10, 11];
export const SIDE = 1; // boards stand on this side of a person (+x shows on the screen's left)
export const BX = 0.9;
export const CAMS: Record<number, Key[]> = Object.fromEntries(S.map((s) => [s.id, [C(s.a, [0, 1.6, -5.0], [0, 1.4, 0], { fov: 50 }, 0.0018)]]));

// ---------------- what the camera looks at, phrase by phrase (see ../autocam.ts) ----------------
// Rule (owner, 7 Nov 2026): the camera frames what the words are about (the card, the plane, the leaves), not the face by default.
const VES: V3 = [0.2, 0, -0.4]; // Juliane in the cabin
const SIT: V3 = [0.1, 0.05, -0.6]; // Juliane on the jungle floor
const mid = (p: V3, y = 1.2): V3 => [p[0] + SIDE * BX * 0.5, y, p[2]];
export const BEATS: Record<number, Beat[]> = {
  1: [{ w: 0, who: [1], d: 8.5, fov: 54 }],
  2: [{ w: S[1].a, who: [1], d: 6.2, fov: 52 }],
  3: [{ w: S[2].a, who: [1], d: 4.4, fov: 48, lift: -0.2 }],
  4: [{ w: S[3].a, at: mid(VES), d: 5.0, fov: 50, side: -0.4 }],
  5: [{ w: S[4].a, at: mid(VES), d: 3.8, fov: 46, side: 0.3 }],
  6: [{ w: S[5].a, at: [0.35, 1.2, -0.4], d: 6.4, fov: 52, side: -0.2 }],
  7: [{ w: S[6].a, at: [0.85, 1.1, -0.4], d: 4.4, fov: 48, side: 0.4 }],
  8: [{ w: S[7].a, pose: { pos: [-14, PLANE_Y - 6, -14], look: [0, PLANE_Y, 30], fov: 50, roll: 0.03 } }],
  9: [{ w: S[8].a, pose: { pos: [-12, PLANE_Y - 2, 8], look: [-4, PLANE_Y + 1, 30], fov: 46, roll: -0.02 } }],
  10: [{ w: S[9].a, pose: { pos: [-14, PLANE_Y - 6, -14], look: [0, PLANE_Y, 30], fov: 50, roll: 0.03 } }, { w: at("apart"), pose: { pos: [12, PLANE_Y - 10, -12], look: [0, PLANE_Y - 8, 30], fov: 46, roll: -0.03 } }],
  11: [{ w: S[10].a, pose: { pos: [0, PLANE_Y - 8, 0], look: [0, PLANE_Y - 6, 30], fov: 50, roll: 0 } }],
  12: [{ w: S[11].a, who: [1], d: 6.2, fov: 52 }],
  13: [{ w: S[12].a, at: [0.4, 0.5, -0.6], d: 5.2, fov: 50 }],
  14: [{ w: S[13].a, at: [0.55, 0.9, -0.5], d: 4.8, fov: 50 }],
  15: [{ w: S[14].a, at: [0.55, 0.9, -0.5], d: 4.8, fov: 50 }],
  16: [{ w: S[15].a, at: [0.55, 0.9, -0.5], d: 4.8, fov: 50 }],
  17: [{ w: S[16].a, who: [1], d: 6.2, fov: 52 }],
  18: [{ w: S[17].a, who: [1], d: 6.4, fov: 52 }],
  19: [{ w: S[18].a, who: [1], d: 4.6, fov: 48 }],
  20: [{ w: S[19].a, pose: { pos: [0, 21, -9], look: [0, 28, 10], fov: 58, roll: 0.02 } }],
  21: [{ w: S[20].a, pose: { pos: [2.2, 12.6, 1.5], look: [0, 14.4, 10], fov: 54, roll: -0.02 } }],
  22: [{ w: S[21].a, at: [0.7, 1.0, -0.2], d: 6.2, fov: 54 }],
  23: [{ w: S[22].a, who: [1], d: 5.2, fov: 50 }],
  24: [{ w: S[23].a, at: [4.2, 1.0, 17.6], d: 7.0, fov: 50 }],
  25: [{ w: S[24].a, at: [5.6, 0.9, 17.4], d: 6.4, fov: 52 }],
  26: [{ w: S[25].a, at: mid(SIT), d: 4.8, fov: 50 }],
  27: [{ w: S[26].a, at: [0.1, 2.3, 2.0], d: 9.0, fov: 52 }],
  28: [{ w: S[27].a, at: mid(VES), d: 4.8, fov: 50 }],
  29: [{ w: S[28].a, at: mid(VES), d: 4.8, fov: 50 }],
};

/** a slow sway on top of every move: about 0.18 m across and 0.07 m up and down over 4 to 5 seconds, so the picture is never still */
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f);
  const sx = 0.18 * Math.sin(f / 19.0 + id), sy = 0.07 * Math.sin(f / 24.0 + 2 * id);
  return { ...c, pos: [c.pos[0] + sx, c.pos[1] + sy, c.pos[2]], look: [c.look[0] + 0.6 * sx, c.look[1] + 0.5 * sy, c.look[2]] };
};

export const dofAt = (f: number) => ({ cInf: 0.65 * ([1, 2, 3, 8, 9, 10, 11, 12, 17, 18, 19, 20, 21].includes(shotAt(f).id) ? 3 : 9), focus: undefined as (() => V3) | undefined });
export const CLOCK = { spinFrom: () => 1e9, spinTo: () => 1e9 };
