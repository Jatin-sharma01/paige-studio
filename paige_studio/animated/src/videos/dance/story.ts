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

export type SetName = "street" | "meadow" | "room";
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName };
const cuts: [number, Light, SetName][] = [
  [0, "day", "street"], // 1  In July 1518 a woman stepped into a street in Strasbourg and started to dance
  [at("she"), "day", "street"], // 2  Frau Troffea, no music, a week, sleep
  [at("within"), "day", "street"], // 3  more than thirty; August
  [at("between"), "day", "street"], // 4  fifty to four hundred; day and night
  [prev("city"), "golden", "street"], // 5  the city; physicians
  [at("some"), "day", "street"], // 6  musicians and strong men
  [at("then"), "day", "meadow"], // 7  the shrine of Saint Vitus
  [at("some", 2), "golden", "meadow"], // 8  fifteen a day
  [at("but"), "indoor", "room"], // 9  the city's records
  [at("why"), "golden", "street"], // 10 mass hysteria, hunger, disease
  [at("another"), "day", "meadow"], // 11 fungus on the rye; Waller
  [prev("september"), "golden", "meadow"], // 12 September, the chapel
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
  1: [K(0, [0, 1.8, 0.5], [0, 2.1, 8], 52), K(1, [0, 1.8, 1.4], [0, 2.1, 8], 48)],
  2: [K(0, [0, 1.8, 1.0], [0, 2.0, 8], 52), K(1, [0, 1.8, 1.8], [0, 2.0, 8], 48)],
  3: [K(0, [0, 2.2, -0.5], [0, 1.9, 9], 56), K(1, [0, 2.2, 0.3], [0, 1.9, 9], 52)],
  4: [K(0, [0, 2.6, -1.5], [0, 2.1, 10], 58), K(1, [0, 2.6, -0.6], [0, 2.1, 10], 54)],
  5: [K(0, [0, 1.8, -1.4], [0, 1.9, 7.2], 54), K(1, [0, 1.8, -0.6], [0, 1.9, 7.2], 50)],
  6: [K(0, [0, 1.8, -1.4], [0, 1.9, 7.2], 54), K(1, [0, 1.8, -0.6], [0, 1.9, 7.2], 50)],
  7: [K(0, [0, 1.7, -0.5], [0, 3.0, 14], 56), K(1, [0, 1.7, 0.5], [0, 3.0, 14], 52)],
  8: [K(0, [0, 1.8, 0.5], [0, 1.8, 9], 52), K(1, [0, 1.8, 1.4], [0, 1.8, 9], 48)],
  9: [K(0, [0, 1.7, 0.4], [0, 2.0, 6], 54), K(1, [0, 1.7, 1.2], [0, 2.0, 6], 50)],
  10: [K(0, [0, 1.8, -1.4], [0, 2.2, 7.2], 54), K(1, [0, 1.8, -0.6], [0, 2.2, 7.2], 50)],
  11: [K(0, [0, 1.7, 0.4], [0, 1.9, 7], 52), K(1, [0, 1.7, 1.2], [0, 1.9, 7], 48)],
  12: [K(0, [0, 1.7, 0.0], [0, 4.0, 16], 58), K(1, [0, 1.7, 1.0], [0, 4.0, 16], 54)],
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
export const dofAt = (f: number) => ({ cInf: 0.65 * (["meadow"].includes(shotAt(f).set) ? 2.5 : 3.5), focus: undefined as (() => V3) | undefined });
