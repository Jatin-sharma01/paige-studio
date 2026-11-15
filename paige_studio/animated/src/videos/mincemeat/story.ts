// Timeline of The Corpse That Fooled Hitler (Short 15, rebuilt 10 Nov 2026 in the Rick style). Shots find their moments by the spoken word (words.ts).
// The camera TRAVELS through the places: every shot is a hand-placed move from one pose to another (or three), fast and continuous, never parked on a person.
import type { Light } from "./lights";
import { WORDS } from "./words";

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

export type SetName = "street" | "desk" | "office" | "hall" | "sea" | "beach" | "hills" | "landing" | "cem";
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName };
const cuts: [number, Light, SetName][] = [
  [0, "golden", "street"], // 1  In 1943, a homeless man who died of rat poison (the banner, then the man by the crate)
  [at("fooled"), "indoor", "desk"], // 2  fooled Hitler, and he did it with a tailor's bill
  [at("his"), "night", "street"], // 3  His name was Glyndwr Michael. He died in London in January, and British intelligence took the body
  [at("ewen"), "indoor", "office"], // 4  Ewen Montagu and Charles Cholmondeley
  [at("gave"), "indoor", "desk"], // 5  gave him a new name (identity card), chained a briefcase, letters inside
  [at("hinting"), "indoor", "office"], // 6  hinting at Greece, not Sicily; so how do you make the enemy believe a dead stranger?
  [at("you", 2), "indoor", "desk"], // 7  You see, a lie that looks perfect looks planted
  [at("so", 2), "indoor", "desk"], // 8  So they filled his pockets with boring things (tickets, photo, ring receipt)
  [at("bills"), "indoor", "desk"], // 9  bills from his tailor; Real life is untidy, and the Germans trusted that
  [at("on"), "day", "sea"], // 10 On the thirtieth of April, the submarine Seraph
  [at("let"), "golden", "beach"], // 11 let him drift off the coast of Spain; a fisherman found him
  [prev("spanish"), "indoor", "desk"], // 12 The Spanish shared the papers with Germany
  [at("on", 2), "indoor", "hall"], // 13 On the fourteenth of May, Hitler told his admiral
  [at("must"), "day", "hills"], // 14 Greece and Sardinia must be reinforced
  [at("sicily", 2), "day", "landing"], // 15 Sicily was invaded in July
  [at("nobody"), "golden", "cem"], // 16 Nobody learned who the man really was until 1996
];
export const SHOTS: ShotDef[] = cuts.map(([a, light, set], i) => ({ id: i + 1, a, b: cuts[i + 1]?.[0] ?? TOTAL, light, set }));
export const FLASHES: number[] = [];
export const XFADE: Record<number, number> = {};
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Key = { u: number; p: V3; l: V3; fov: number; roll?: number };
/** a key at u (0..1 through the shot): where the camera is, what it looks at, the lens, the roll */
const K = (u: number, p: V3, l: V3, fov: number, roll = 0): Key => ({ u, p, l, fov, roll });
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** between keys: mostly straight, eased only a little at the ends, so a move keeps its speed through the shot */
const eas = (u: number) => 0.5 * u + 0.5 * smooth(u);  // a calm move: eased in and out

const CAMS: Record<number, Key[]> = {
  1: [K(0, [2.2, 1.8, 18.8], [2.2, 2.5, 28], 50), K(1, [2.2, 1.8, 20.0], [2.2, 2.4, 28], 48)],
  2: [K(0, [0, 3.4, -0.3], [0, 1.2, 2.7], 52), K(1, [0, 3.2, 0.1], [0, 1.2, 2.7], 50)],
  3: [K(0, [2.2, 1.8, 15.0], [2.2, 1.6, 25], 52), K(1, [2.2, 1.8, 16.5], [2.2, 1.6, 25], 50)],
  4: [K(0, [0, 1.9, -3.4], [0, 1.7, 3], 46), K(1, [0, 1.9, -2.8], [0, 1.7, 3], 44)],
  5: [K(0, [0, 4.2, -0.3], [0, 0.9, 1.9], 50), K(1, [0, 4.0, -0.1], [0, 0.9, 1.9], 48)],
  6: [K(0, [-2.6, 3.4, 13], [-2.0, 3.2, 21.9], 40), K(0.5, [-0.6, 2.8, 12], [-1.0, 2.6, 21.9], 42), K(1, [0, 1.8, 0.5], [0.3, 1.4, 6], 50)],
  7: [K(0, [0, 4.5, 0.0], [0, 1.3, 2.4], 50), K(1, [0, 4.3, 0.2], [0, 1.3, 2.4], 48)],
  8: [K(0, [0, 4.5, 0.0], [0, 1.3, 2.4], 50), K(1, [0, 4.3, 0.2], [0, 1.3, 2.4], 48)],
  9: [K(0, [0, 4.5, 0.0], [0, 1.3, 2.4], 50), K(1, [0, 4.3, 0.2], [0, 1.3, 2.4], 48)],
  10: [K(0, [-3, 1.5, 12], [0, 2.4, 26], 54), K(1, [-2, 1.7, 13], [0, 2.4, 26], 50)],
  11: [K(0, [4.2, 1.2, 12.5], [4.4, 0.7, 22], 56), K(1, [4.2, 1.3, 13.5], [4.4, 0.7, 22], 52)],
  12: [K(0, [-3.0, 1.8, -0.4], [-0.8, 1.5, 3.0], 54), K(1, [2.4, 1.8, -0.2], [0.8, 1.5, 3.0], 54)],
  13: [K(0, [-7, 5.5, -8], [0, 1.2, 14], 58), K(0.45, [-3, 3, 3], [0, 1.4, 16], 54), K(1, [1.5, 2.4, 10], [0.2, 1.6, 21], 48)],
  14: [K(0, [0, 1.3, 0], [0, 1.9, 22], 54), K(1, [0, 1.3, 2], [0, 1.9, 22], 52)],
  15: [K(0, [0, 1.3, 2], [0, 1.6, 14], 54), K(1, [0, 1.3, 4], [0, 1.6, 14], 50)],
  16: [K(0, [0.3, 1.4, 0.5], [-0.2, 1.4, 12], 56), K(1, [0.3, 1.5, 1.5], [-0.2, 1.4, 12], 54)],
};
/** the camera in shot id at frame f */
export const camAt = (id: number, f: number): Cam => {
  const s = SHOTS[id - 1], u = clamp01((f - s.a) / Math.max(1, s.b - s.a)), ks = CAMS[id];
  let i = 0;
  while (i < ks.length - 2 && u > ks[i + 1].u) i++;
  const a = ks[i], b = ks[i + 1], k = eas(clamp01((u - a.u) / (b.u - a.u || 1)));
  return {
    pos: [lerp(a.p[0], b.p[0], k), lerp(a.p[1], b.p[1], k), lerp(a.p[2], b.p[2], k)],
    look: [lerp(a.l[0], b.l[0], k), lerp(a.l[1], b.l[1], k), lerp(a.l[2], b.l[2], k)],
    fov: lerp(a.fov, b.fov, k) * (1 - 0.05 * clamp01(u)), roll: lerp(a.roll ?? 0, b.roll ?? 0, k),
  };
};
export const progressOf = (id: number, f: number) => clamp01((f - SHOTS[id - 1].a) / Math.max(1, SHOTS[id - 1].b - SHOTS[id - 1].a));
/** depth of field: sharp on what the camera looks at, soft far behind it */
export const dofAt = (f: number) => ({ cInf: 0.65 * (["sea", "hills", "landing", "beach", "cem"].includes(shotAt(f).set) ? 2.5 : 3.5), focus: undefined as (() => V3) | undefined });
