// Timeline of The Rat Tail Bounty. Shots, camera moves and acting find their moments by the spoken word (words.ts), so a new
// voice re-times everything. Camera grammar as in the first short: glides inside a place, dissolves between places, one flash.
import type { Light } from "./lights";
import { WORDS } from "./words";

export const FPS = 30;
export const D0 = 0; // ground height (build.ts expects it)
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };

/** frame of the nth time this word is spoken, or the first word after word `after` frames. A missing word stops the render. */
export const at = (word: string, nth = 1) => {
  let n = 0;
  for (const [w, s] of WORDS) if (w === word && ++n === nth) return Math.round(s * FPS);
  throw new Error(`word not in the voice: ${word} #${nth}`);
};
export const TOTAL = Math.round((WORDS[WORDS.length - 1][2] + 0.25) * FPS);

export type SetName = "street" | "bath" | "sewer" | "office" | "farm";
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName };
const cuts: [number, Light, SetName][] = [
  [0, "day", "street"], // The French paid a whole city ...
  [at("it's"), "day", "street"], // It's 1902 in Hanoi ... how modern they are
  [at("then", 1), "indoor", "bath"], // Then rats start climbing out of the toilets ... China
  [at("so", 1), "indoor", "sewer"], // So they send Vietnamese workers ... 20,000 rats
  [at("then", 2), "day", "street"], // Then the workers go on strike ...
  [at("so", 2), "indoor", "office"], // So the French get clever ... The tails pour in
  [at("then", 3), "golden", "street"], // Then people start seeing rats ... no tails
  [at("you"), "night", "street"], // You see ... every baby has a tail
  [at("it's", 2), "night", "bath"], // It's like paying a plumber by the leak
  [at("so", 3), "night", "street"], // So people cut the tails ... smuggle ... region
  [at("and", indexOfAndBefore("inspectors")), "night", "farm"], // and inspectors find farms ...
  [at("the", indexOfTheBefore("french", 4)), "indoor", "office"], // The French give up on the hunt
  [at("and", indexOfAndBefore("about")), "golden", "street"], // and about a year later ... anyway. They had paid ...
];
function indexOfAndBefore(word: string) {
  let n = 0, count = 0;
  for (const [w] of WORDS) { if (w === "and") count++; if (w === word) { n = count; break; } }
  return n;
}
function indexOfTheBefore(word: string, nth: number) {
  let n = 0, count = 0, seen = 0;
  for (const [w] of WORDS) { if (w === "the") count++; if (w === word && ++seen === nth) { n = count; break; } }
  return n;
}
export const SHOTS: ShotDef[] = cuts.map(([a, light, set], i) => ({ id: i + 1, a, b: cuts[i + 1]?.[0] ?? TOTAL, light, set }));
/** the flash after the hook; every change of place is a short dissolve */
export const FLASH_AT = SHOTS[1].a;
export const XFADE: Record<number, number> = Object.fromEntries(SHOTS.slice(2).map((s) => [s.id, 8]));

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
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const pushK = (f: number, f0: number, rate: number) => Math.exp(-rate * Math.max(0, f - f0));
const dolly = (pos: V3, look: V3, f: number, f0: number, rate = 0.0025, rest: Partial<Cam> = {}): Shot => {
  const k = pushK(f, f0, rate);
  return { pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest };
};
const C = (f: number, pos: V3, look: V3, rest: Partial<Cam> = {}, rate = 0.0025): Key => ({ f, cut: true, s: (g) => dolly(pos, look, g, f, rate, rest) });
/** a glide that lands on the word: it starts half its length early */
const G = (word: number, dur: number, pos: V3, look: V3, rest: Partial<Cam> = {}, rate = 0.002): Key => ({ f: word - dur / 2, dur, s: (g) => dolly(pos, look, g, word - dur / 2, rate, rest) });

const S = SHOTS;
const CAMS: Record<number, Key[]> = {
  // hook: low on the pavement, the official pays, then in on "farming"
  1: [C(0, [1.6, 1.15, -13], [0, 1.9, -6], { fov: 44, roll: -0.03 }), G(at("city", 2), 30, [-0.4, 1.5, -10.2], [-0.6, 1.5, -6], { fov: 38, roll: 0.03 })],
  // over the rooftops, down the street to the open manhole
  2: [C(S[1].a, [10, 26, -58], [0, 3, 8], { fov: 44 }, 0.002), G(at("sewers"), 44, [3.2, 1.4, -15], [1.6, 1.3, -7.5], { fov: 42, roll: 0.03 })],
  // the bathroom, closer as the rat comes up, then the newspaper
  3: [C(S[2].a, [0, 1.5, -5], [-0.2, 0.95, 0.6], { fov: 40 }), G(at("toilets", 2), 24, [0.1, 0.95, -2.3], [0, 0.72, 0.9], { fov: 38, roll: -0.03 }), G(at("plague", 1), 30, [-0.7, 1.5, -3.5], [-0.75, 1.4, 0.1], { fov: 40 })],
  // along the tunnel behind the lamps
  4: [C(S[3].a, [0, 1.25, -12], [0, 1.4, 4], { fov: 44 }, 0.003), G(at("twenty"), 34, [0.5, 1.2, -5.5], [0, 1.2, 2], { fov: 42, roll: 0.04 })],
  // workers out of the hole, arms crossed
  5: [C(S[4].a, [0.8, 1.4, -16.2], [0.75, 1.75, -7.8], { fov: 40, roll: -0.03 }, 0.003)],
  // the desk, the sign, the bag, the pile
  6: [C(S[5].a, [0.6, 1.6, -7.4], [0, 1.6, -1], { fov: 42 }), G(at("nobody"), 26, [1.2, 1.5, -5.5], [0.5, 1.2, -1.2], { fov: 40, roll: 0.03 }), G(at("pour"), 26, [-0.4, 1.8, -7.6], [-0.6, 1.5, -1.2], { fov: 44 })],
  // low down at rat height, with people staring
  7: [C(S[6].a, [0.8, 0.5, -13.5], [0.4, 1.0, -6], { fov: 44, roll: 0.03 }, 0.003)],
  // night: the mother rat and her babies, low
  8: [C(S[7].a, [0.2, 0.5, -8.8], [0, 0.22, -5], { fov: 38 }, 0.0025), G(at("keeps"), 30, [0.2, 0.7, -9.6], [0, 0.32, -5], { fov: 42, roll: -0.03 })],
  9: [C(S[8].a, [0.3, 1.1, -3.5], [0.1, 1, 0.6], { fov: 40, roll: 0.03 }, 0.003)],
  // scissors close, then wide up the road to the cart
  10: [C(S[9].a, [0.5, 1.2, -9.8], [0, 1.15, -5.8], { fov: 38 }, 0.003), G(at("others"), 34, [2, 1.8, -20], [0.2, 1.5, -9], { fov: 44 })],
  11: [C(S[10].a, [0, 1.55, -15], [0, 1.45, -5], { fov: 42 }, 0.0025), G(at("tails", 4), 30, [2.5, 1.4, -11], [0.6, 1.1, -4], { fov: 40, roll: 0.04 })],
  12: [C(S[11].a, [0.6, 1.6, -7.4], [0, 1.6, -1], { fov: 42 }, 0.003)],
  // sunset: the street, the sick flag, then up and out over the roofs
  13: [C(S[12].a, [1, 1.4, -14], [0.4, 1.6, -6], { fov: 42 }), G(at("they", 4), 80, [12, 24, -46], [0, 4, 4], { fov: 44 }, 0.001)],
};
const KICKS: [number, number][] = [];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
KICKS.push([at("farming") / FPS, 0.8], [at("toilets", 2) / FPS, 1], [at("twenty") / FPS, 0.7], [at("strike") / FPS, 0.6], [at("plague", 2) / FPS, 1]);
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(f / FPS);
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};

// ---------------- lens ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: () => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 12 }, { f: S[1].a, cInf: 0 }, { f: at("sewers") - 22, dur: 44, cInf: 12 }, { f: S[2].a, cInf: 10 }, { f: S[3].a, cInf: 8 }, { f: S[4].a, cInf: 13 },
  { f: S[5].a, cInf: 10 }, { f: S[6].a, cInf: 12 }, { f: S[7].a, cInf: 14 }, { f: S[8].a, cInf: 11 }, { f: S[9].a, cInf: 13 }, { f: at("others") - 17, dur: 34, cInf: 4 },
  { f: S[10].a, cInf: 6 }, { f: S[11].a, cInf: 10 }, { f: S[12].a, cInf: 11 }, { f: at("they", 4) - 40, dur: 80, cInf: 0 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
