// Timeline of the animated cold open of Video 10 ("What Trump Did Without Congress"). Shots, camera moves and acting find their moments by the
// spoken word (words.ts). Warm office for the signing, a hall for "no vote in Congress", four doors for the four tools, dusk for the election, night for the question.
import type { Light } from "./lights";
import { WORDS, INTRO_END } from "./words";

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
/** the intro ends where Chapter 1 of the long video begins */
export const TOTAL = Math.round(INTRO_END * FPS);

export type SetName = "desk" | "hall" | "doors" | "dusk" | "dock" | "court" | "fedoor" | "chamber";
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName };
const cuts: [number, Light, SetName][] = [
  [0, "indoor", "desk"], // In 2025, Donald Trump signed 221 executive orders
  [at("that", 1) - 4, "indoor", "desk"], // That is one more than in the entire four years of his first term
  [at("an", 1), "indoor", "hall"], // An executive order needs no vote in Congress ... the agencies start following it
  [at("so", 1) - 3, "day", "dock"], // So he put broad tariffs on imports, under an emergency law
  [at("in", 4) - 3, "day", "court"], // In February, the Supreme Court ruled six to three that the law does not allow tariffs
  [at("he", 3) - 3, "indoor", "fedoor"], // He tried to remove a governor of the Federal Reserve ... for now
  [at("he", 4) - 3, "indoor", "chamber"], // He vetoed two bills ... The House tried to override. It fell 37 votes short
  [at("in", 5) - 3, "indoor", "chamber"], // In June the Senate voted 50 to 48 ... does not bind him
  [at("you", 1) - 3, "night", "desk"], // You see, a pen moves fast
  [at("but", 1) - 3, "indoor", "doors"], // But every order still has to get past the courts, the budget, the veto and the firing power
  [at("and", 3) - 6, "golden", "dusk"], // And on 3 November, voters pick the Congress ...
];
export const SHOTS: ShotDef[] = cuts.map(([a, light, set], i) => ({ id: i + 1, a, b: cuts[i + 1]?.[0] ?? TOTAL, light, set }));
/** every change of place is a short dissolve; two shots in the same room are a straight cut */
export const FLASH_AT = -100;
export const XFADE: Record<number, number> = Object.fromEntries(SHOTS.slice(1).map((s) => [s.id, s.id === 2 ? 0 : 8]));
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
const dolly = (pos: V3, look: V3, f: number, f0: number, rate = 0.0025, rest: Partial<Cam> = {}): Shot => {
  const k = Math.exp(-rate * Math.max(0, f - f0));
  return { pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest };
};
const C = (f: number, pos: V3, look: V3, rest: Partial<Cam> = {}, rate = 0.0025): Key => ({ f, cut: true, s: (g) => dolly(pos, look, g, f, rate, rest) });
/** a glide that lands on the word: it starts half its length early */
const G = (word: number, dur: number, pos: V3, look: V3, rest: Partial<Cam> = {}, rate = 0.002): Key => ({ f: word - dur / 2, dur, s: (g) => dolly(pos, look, g, word - dur / 2, rate, rest) });

const S = SHOTS;
/** a camera that travels in a straight line from one frame to another (used for the hall) */
const travel = (f0: number, f1: number, a: V3, b: V3, la: V3, lb: V3, rest: Partial<Cam> = {}): Key => ({
  f: f0, cut: true, s: (g) => {
    const u = clamp01((g - f0) / (f1 - f0));
    const e = u * u * (3 - 2 * u) * 0.35 + u * 0.65;
    return { pos: [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * e) as V3, look: [0, 1, 2].map((i) => la[i] + (lb[i] - la[i]) * e) as V3, ...rest };
  },
});
const CAMS: Record<number, Key[]> = {
  // low beside the first tower, up its side on "221"
  1: [C(0, [-0.4, 1.05, -4.4], [-0.9, 1.3, 0], { fov: 44, roll: -0.02 }, 0.0012), G(at("221"), 40, [-0.7, 1.7, -4.6], [-1, 2.6, 0], { fov: 46, roll: 0.025 })],
  // swing right to the second tower, one page lower
  2: [C(S[1].a, [1.4, 1.2, -5], [1.8, 1.5, 0], { fov: 44, roll: 0.02 }, 0.0012), G(at("term"), 36, [1.2, 1.7, -5.2], [2.4, 2.4, 0], { fov: 46, roll: -0.02 })],
  // down the hall toward the closed Congress door
  3: [travel(S[2].a, S[2].b, [0, 1.6, -5], [0, 1.6, 12], [0, 1.9, 24], [0, 1.9, 24], { fov: 42 })],
  // the dock: down from above the crates to eye level
  4: [travel(S[3].a, S[3].b, [0, 6.5, -9], [0, 1.7, -5.5], [0, 1.2, 4], [0, 1.5, 4], { fov: 44 })],
  // the Supreme Court steps, a slow push, then across to the man with the paper
  5: [C(S[4].a, [0, 1.7, -3], [0, 5, 26], { fov: 46 }, 0.0012), G(at("ruled"), 34, [0.2, 1.5, 0.8], [1.2, 2.2, 9], { fov: 44, roll: 0.02 })],
  // the name plate on the door, a screwdriver; then back to the chair
  6: [C(S[5].a, [0.2, 1.8, -1.6], [1.0, 1.85, 6], { fov: 42 }, 0.0012), G(at("firing", 1), 34, [0.0, 1.3, -2.4], [0, 1.1, 8], { fov: 44, roll: 0.02 })],
  // the House: low from the floor, up to the board on "override"
  7: [C(S[6].a, [0, 1.2, -4.4], [0, 2.6, 10], { fov: 46 }, 0.0012), G(at("override"), 34, [0.2, 1.7, -1.4], [0, 3.8, 11.6], { fov: 44, roll: -0.02 })],
  // the Senate: a slow glide up to the board, then the note on the rostrum
  8: [C(S[7].a, [-2.2, 1.5, -4.4], [0, 3.0, 10.4], { fov: 46 }, 0.0012), G(at("bind"), 36, [0.5, 1.8, 3], [0, 1.5, 9], { fov: 42, roll: 0.02 })],
  // night at the desk: the pen
  9: [C(S[8].a, [-0.2, 1.4, -3.2], [0.1, 1.2, 0], { fov: 42 }, 0.0012), G(at("fast"), 40, [0.2, 1.7, -4.4], [0.1, 1.3, 0], { fov: 44, roll: 0.02 })],
  // the four closed doors, then one after another each opens on its word
  10: [C(S[9].a, [0, 1.55, -3.4], [0, 1.6, 8], { fov: 44 }, 0.0016), G(at("courts") - 4, 24, [1.8, 1.55, -2.4], [3.4, 1.4, 8], { fov: 40 }), G(at("budget"), 22, [0.6, 1.55, -2.4], [1.2, 1.4, 8], { fov: 40 }),
    G(at("veto", 1), 22, [-0.6, 1.55, -2.4], [-1.2, 1.4, 8], { fov: 40, roll: 0.03 }), G(at("firing", 2), 22, [-1.8, 1.55, -2.4], [-3.4, 1.4, 8], { fov: 40 }), G(at("power"), 30, [0, 1.9, -6.4], [0, 1.6, 8], { fov: 48 })],
  // dusk: a slow crane up the steps to the dome
  11: [C(S[10].a, [1.4, 1.5, -2], [0, 4.6, 40], { fov: 46 }, 0.0008), G(at("congress", 3), 50, [0.6, 3.4, -4], [0, 11, 40], { fov: 50 })],
};
const KICKS: [number, number][] = [[at("221") / FPS, 0.3], [at("term") / FPS, 0.25], [at("37") / FPS, 0.5], [at("veto", 1) / FPS, 0.3]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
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
  { f: 0, cInf: 12 }, { f: S[1].a, cInf: 12 }, { f: S[2].a, cInf: 5 }, { f: S[3].a, cInf: 7 }, { f: S[4].a, cInf: 7 }, { f: S[5].a, cInf: 8 }, { f: S[6].a, cInf: 8 }, { f: S[7].a, cInf: 8 },
  { f: S[8].a, cInf: 11 }, { f: S[9].a, cInf: 6 }, { f: S[10].a, cInf: 6, focus: () => [0, 1.5, 7.5] }, { f: at("congress", 3) - 20, dur: 40, cInf: 6 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};

// ---------------- the count ----------------
/** how many orders are on tower A and tower B at frame f (221 on "221", 220 on "term") */
export const countA = (f: number) => Math.round(221 * smooth((f - 14) / (at("221") - 14)));
export const countB = (f: number) => Math.round(220 * smooth((f - (at("that", 1) - 2)) / (at("term") - (at("that", 1) - 2))));
