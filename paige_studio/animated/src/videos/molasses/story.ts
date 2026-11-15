// Timeline of The Molasses Flood (Short 9). Shots, camera moves and the wave find their moments by the spoken word (words.ts).
// Camera follows the Short 5, 6 and 10 settings (owner, 4 to 6 Nov 2026): slow glides of 56 to 64 frames, small drift, orbit and sway, plum shadows, warm light.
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

export type SetName = "street" | "court";
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName };
const cuts: [number, Light, SetName][] = [
  [0, "day", "street"], // A wave of molasses killed twenty-one people ... faster than anyone could run
  [at("it's"), "day", "street"], // It's January fifteenth, 1919 ... gallons of molasses
  [at("then"), "day", "street"], // Then the tank tears open ... About 150 people are hurt
  [prev("tank", 3), "golden", "street"], // The tank was thin for its size ... without bursting
  [at("why"), "golden", "street"], // Why did it burst that day?
  [at("you"), "indoor", "street"], // You see, a fresh load of warm molasses ... could not pull free
  [prev("company"), "indoor", "court"], // The company blamed anarchists ... blamed the company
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

/** where the front of the wave is along the street (z), for the shot being drawn. The hook runs the wave on its own; the real one starts at "tears". */
export const frontZ = (id: number, f: number) => {
  if (id === 1) return 26 - 0.22 * f;
  if (id !== 3) return 1e3;
  const f0 = at("tears");
  return f < f0 ? 1e3 : Math.max(-4, 64 - 0.34 * (f - f0));
};
export const TANK_BURST = () => at("tears");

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
  // the hook: a runner in the street, the wave on his heels and the tank at the end
  1: [C(0, [1.4, 1.6, -22], [0.2, 2.4, 8], { fov: 54 }, 0.0010), G(at("faster"), 64, [0.6, 1.4, -16], [0.3, 2.0, 0], { fov: 50, roll: -0.02 })],
  // the tank at the end of Commercial Street, then low on the people looking up at it
  2: [C(S[1].a, [1.2, 1.7, -18], [0.0, 6.0, 40], { fov: 54 }, 0.0010), G(at("commercial"), 64, [-0.8, 1.4, -8.5], [0.0, 1.6, 3.0], { fov: 48, roll: 0.02 }),
    G(at("tall"), 64, [0.8, 1.2, -7], [0.0, 8.0, 40], { fov: 56, roll: -0.02 }), G(at("holds"), 64, [0.0, 3.0, -16], [0.0, 7.0, 44], { fov: 54 })],
  // the tank tears open; the wave comes down the street, takes the houses and the streetcar
  3: [C(S[2].a, [0.6, 2.6, -20], [0.0, 5.0, 40], { fov: 56 }, 0.0010), G(at("rushes"), 64, [-0.6, 2.6, -19], [0.0, 2.5, 18], { fov: 54, roll: 0.02 }),
    G(at("knocks"), 64, [1.6, 3.2, -18], [0.0, 2.2, 8], { fov: 52, roll: -0.02 }), G(at("streetcar"), 64, [-2.2, 3.0, -17], [0.0, 2.0, 2], { fov: 50, roll: 0.02 })],
  // golden light: the tank wall close, a man with a bucket; the years it stood
  4: [C(S[3].a, [1.0, 1.5, -9], [0.0, 5.0, 30], { fov: 54 }, 0.0010), G(at("reportedly"), 64, [0.6, 1.4, -5.0], [0.2, 1.4, -0.8], { fov: 46, roll: -0.02 }),
    G(at("yet"), 64, [-0.4, 1.8, -10], [0.0, 7.0, 40], { fov: 54, roll: 0.02 })],
  // the question: low, the tank looming
  5: [C(S[4].a, [0.0, 1.0, -9], [0.0, 8.0, 40], { fov: 58 }, 0.0010)],
  // the explanation: a worker at the tank, the thermometer, the honey jar, a man held fast
  6: [C(S[5].a, [-0.8, 1.5, -5.0], [0.0, 1.5, -0.8], { fov: 48 }, 0.0018), G(at("cooled"), 64, [0.6, 1.5, -4.2], [0.0, 1.8, -0.8], { fov: 46, roll: 0.02 }),
    G(at("honey"), 64, [-0.5, 1.4, -3.8], [0.0, 1.8, -0.8], { fov: 44, roll: -0.02 }), G(at("free"), 64, [0.5, 1.2, -4.0], [0.2, 1.2, -1.0], { fov: 44, roll: 0.02 })],
  // the hearing room: the company man, the auditor
  7: [C(S[6].a, [0.2, 1.7, -5.4], [0.1, 1.4, 0.4], { fov: 52 }, 0.0018), G(at("anarchists"), 64, [-0.4, 1.5, -4.0], [0.2, 1.5, 0.0], { fov: 46, roll: 0.02 }),
    G(at("auditor"), 64, [0.5, 1.5, -3.6], [-0.1, 1.5, 0.2], { fov: 44, roll: -0.02 })],
};

// ---------------- what the camera looks at, phrase by phrase (see ../autocam.ts) ----------------
export const BEATS: Record<number, Beat[]> = {
  1: [{ w: 0, at: [0, 2.0, 4], d: 24, fov: 54 }],
  2: [{ w: S[1].a, who: [3, 4], size: "med" }, { w: at("commercial"), who: [3, 4], size: "med" }, { w: at("fifty"), at: [0, 8, 64], d: 80, fov: 52 }, { w: at("holds"), at: [0, 6, 64], d: 84, fov: 50 }],
  3: [{ w: S[2].a, at: [0, 6, 64], d: 82, fov: 50 }, { w: at("wave", 2), at: [0, 2.2, 12], d: 33, fov: 54 }, { w: at("knocks"), at: [0, 2.2, 4], d: 26, fov: 54 }],
  4: [{ w: S[3].a, who: [5], size: "med" }, { w: at("reportedly"), who: [5], size: "close" }, { w: at("yet"), at: [0, 7, 64], d: 84, fov: 50 }],
  5: [{ w: S[4].a, at: [0, 9, 50], d: 74, fov: 54 }],
  6: [{ w: S[5].a, who: [3], size: "med" }, { w: at("cooled"), who: [3], size: "med", side: -0.4 }, { w: at("honey"), who: [3], size: "med", side: 0.4 }, { w: at("people"), who: [3], size: "med" }],
  7: [{ w: S[6].a, who: [7, 6], size: "med" }, { w: at("anarchists"), who: [7], size: "close" }, { w: at("auditor"), who: [6], size: "close" }],
};

/** a slow sway on top of every move so the picture is never still */
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f);
  const sx = 0.18 * Math.sin(f / 19.0 + id), sy = 0.07 * Math.sin(f / 24.0 + 2 * id);
  return { ...c, pos: [c.pos[0] + sx, c.pos[1] + sy, c.pos[2]], look: [c.look[0] + 0.6 * sx, c.look[1] + 0.5 * sy, c.look[2]] };
};

export const dofAt = (_f: number) => ({ cInf: 0.65 * 4, focus: undefined as (() => V3) | undefined });
export const CLOCK = { spinFrom: () => 1e9, spinTo: () => 1e9 };
