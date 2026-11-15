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

export type SetName = "isle" | "jungle" | "room";
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName };
const cuts: [number, Light, SetName][] = [
  [0, "day", "isle"], // 1  In December 1944 ... sent to a small island in the Philippines
  [at("his"), "golden", "jungle"], // 2  His orders said never to surrender; nearly twenty-nine years
  [at("his", 2), "day", "jungle"], // 3  His name was Hiroo Onoda, the island Lubang
  [prev("1945"), "day", "jungle"], // 4  In 1945 islanders left a note
  [at("he", 2), "golden", "jungle"], // 5  Allied propaganda
  [at("leaflets"), "day", "jungle"], // 6  leaflets, fake
  [prev("1952"), "day", "jungle"], // 7  letters from the sky, a trick
  [at("his", 4), "golden", "jungle"], // 8  men fell away; 1950
  [at("one", 4), "golden", "jungle"], // 9  killed 1954, 1972; alone
  [prev("1974"), "day", "jungle"], // 10 Suzuki finds him
  [at("they", 2), "golden", "jungle"], // 11 friends, waiting for orders
  [at("so"), "indoor", "room"], // 12 the bookseller
  [at("on"), "day", "jungle"], // 13 ninth of March, the order to stop
  [at("onoda", 4), "indoor", "room"], // 14 fifty-one, pardoned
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

const SP = (x: number, z: number): Key[] => [K(0, [x, 1.8, z - 6.5], [x, 1.9, z], 52), K(1, [x, 1.8, z - 5.6], [x, 1.9, z], 48)];
const CAMS: Record<number, Key[]> = {
  1: [K(0, [0, 1.8, -4], [0, 2.3, 14], 54), K(1, [0, 1.8, -3], [0, 2.3, 14], 50)],
  2: SP(0, 7), 3: SP(0, 7), 4: SP(0.4, 7.5), 5: [K(0, [0.4, 1.7, 0.5], [0.4, 1.8, 7], 52), K(1, [0.4, 1.7, 1.4], [0.4, 1.8, 7], 48)],
  6: SP(0, 6.5), 7: SP(0, 7), 8: [K(0, [0, 1.7, 0.2], [0, 1.7, 7], 56), K(1, [0, 1.7, 1.0], [0, 1.7, 7], 52)],
  9: [K(0, [0, 1.7, 0.2], [0, 1.7, 7], 56), K(1, [0, 1.7, 1.0], [0, 1.7, 7], 52)],
  10: [K(0, [0.1, 1.8, 1.0], [0.1, 2.0, 8.2], 56), K(1, [0.1, 1.8, 1.8], [0.1, 2.0, 8.2], 52)], 11: SP(0, 7.4),
  12: [K(0, [0, 1.7, 1.2], [0, 1.9, 6.4], 52), K(1, [0, 1.7, 2.0], [0, 1.9, 6.4], 48)], 13: SP(0, 7),
  14: [K(0, [0.2, 1.7, -0.2], [0.2, 1.9, 6.2], 54), K(1, [0.2, 1.7, 0.6], [0.2, 1.9, 6.2], 50)],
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
export const dofAt = (f: number) => ({ cInf: 0.65 * (["isle", "jungle"].includes(shotAt(f).set) ? 2.5 : 3.5), focus: undefined as (() => V3) | undefined });
