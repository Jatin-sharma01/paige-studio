// Timeline of The Country That Did Not Exist. Shots, camera moves and acting find their moments by the spoken word (words.ts).
// Noon and sunset for the sale, night from "You see" through the jungle, warm rooms for the aftermath, sunset for the funeral.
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

export type SetName = "harbour" | "london" | "office" | "jungle" | "court" | "cathedral";
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName };
const cuts: [number, Light, SetName][] = [
  [0, "day", "harbour"], // He sold land ... sailed there
  [at("it's", 1), "day", "london"], // It's 1822 in London ... Central America
  [at("he", 2), "indoor", "office"], // He has a 355-page guidebook ... 200,000 pounds
  [at("before"), "golden", "harbour"], // Before they sail ... its own bank
  [at("you", 1), "night", "office"], // You see ... go there
  [at("it's", 2), "night", "london"], // It's like buying a house ... see it
  [at("so", 2), "night", "jungle"], // So the ships arrive ... of them die
  [at("survivors") - 3, "indoor", "office"], // The survivors get home ... nothing wrong
  [at("so", 3), "indoor", "court"], // So he tries it again ... clears him
  [prev("dies"), "golden", "cathedral"], // He dies in Venezuela ... honours
];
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
const dolly = (pos: V3, look: V3, f: number, f0: number, rate = 0.0025, rest: Partial<Cam> = {}): Shot => {
  const k = Math.exp(-rate * Math.max(0, f - f0));
  return { pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest };
};
const C = (f: number, pos: V3, look: V3, rest: Partial<Cam> = {}, rate = 0.0025): Key => ({ f, cut: true, s: (g) => dolly(pos, look, g, f, rate, rest) });
/** a glide that lands on the word: it starts half its length early */
const G = (word: number, dur: number, pos: V3, look: V3, rest: Partial<Cam> = {}, rate = 0.002): Key => ({ f: word - dur / 2, dur, s: (g) => dolly(pos, look, g, word - dur / 2, rate, rest) });

const S = SHOTS;
const CAMS: Record<number, Key[]> = {
  // hook: low on the dock with the people, the ship behind; up to the sails on "sailed"
  1: [C(0, [1.6, 1.2, -13.5], [0, 2.1, -6], { fov: 44, roll: -0.03 }), G(at("sailed"), 34, [3, 1.1, -14], [-1, 6, 6], { fov: 54, roll: 0.03 })],
  // the street, then in to the man on the steps
  2: [C(S[1].a, [1, 1.7, -22], [0, 4, 0], { fov: 44 }, 0.002), G(at("says"), 40, [0.5, 1.75, -9.8], [0, 1.95, -3.8], { fov: 40, roll: 0.03 }), G(at("prince"), 24, [0.3, 1.9, -8.2], [0, 2.1, -3.8], { fov: 38, roll: -0.03 })],
  // the book; the map; back to the queue and the money
  3: [C(S[2].a, [0.2, 1.5, -5], [0, 1.45, -0.8], { fov: 40 }, 0.002), G(at("capital"), 30, [0.9, 2.0, -6.6], [0.5, 2.2, 1.4], { fov: 42, roll: -0.03 }), G(at("people", 2), 26, [-0.3, 1.6, -8], [-0.4, 1.5, -1.2], { fov: 44 })],
  // at the dock counter, sunset
  4: [C(S[3].a, [0.6, 1.5, -11], [0, 1.6, -5.2], { fov: 40 }, 0.0025), G(at("why"), 30, [-0.5, 1.5, -9], [-0.7, 1.45, -5.2], { fov: 38, roll: 0.04 })],
  // the same office by candle: a man and a map he cannot check
  5: [C(S[4].a, [0.2, 1.5, -5.4], [0, 1.4, -0.8], { fov: 40 }, 0.003), G(at("go"), 30, [0.7, 1.9, -5.6], [0.5, 2.2, 1.4], { fov: 40, roll: 0.03 })],
  // a brochure, then the sold sign outside the old house
  6: [C(S[5].a, [0.5, 1.35, -7.8], [0, 1.45, -3], { fov: 40 }, 0.003), G(at("sell"), 26, [-1.6, 1.5, -11], [-1.6, 2, -3], { fov: 44, roll: -0.03 })],
  // the ship at anchor, the beach, the chest, the graves
  7: [C(S[6].a, [1.2, 1.5, -15], [0, 2.4, 12], { fov: 46 }, 0.002), G(at("capital", 2), 28, [0.4, 1.5, -12], [0, 1.9, 0], { fov: 44 }), G(at("chest"), 28, [1.2, 1.2, -9], [0.4, 0.8, -3.4], { fov: 40, roll: 0.03 }), G(at("spreads"), 34, [-4, 2, -10.5], [-5.8, 0.7, 1.5], { fov: 44, roll: -0.03 })],
  // survivors sign at the desk
  8: [C(S[7].a, [0.4, 1.6, -8.4], [0, 1.6, -1], { fov: 42 }, 0.003), G(at("nothing"), 28, [0.1, 1.45, -4.8], [0, 1.2, -0.9], { fov: 38, roll: 0.03 })],
  // a French court
  9: [C(S[8].a, [0.3, 1.8, -9], [0, 1.9, 0], { fov: 44 }, 0.003), G(at("clears"), 22, [0.1, 1.9, -6.6], [0, 2.1, 0], { fov: 40, roll: -0.04 })],
  // sunset, the funeral goes up the steps, then a slow crane out
  10: [C(S[9].a, [1.2, 1.5, -16], [0, 3, -4], { fov: 46 }), G(at("bury"), 34, [0.6, 2, -25], [0, 8.5, 2], { fov: 52 }), G(at("honours"), 48, [9, 15, -36], [0, 6, 2], { fov: 46 }, 0.001)],
};
const KICKS: [number, number][] = [[at("sailed") / FPS, 0.3], [at("gold", 1) / FPS, 0.3], [at("no", 1) / FPS, 0.7], [at("die") / FPS, 0.5], [at("clears") / FPS, 0.8]];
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
  { f: 0, cInf: 12 }, { f: at("sailed") - 17, dur: 34, cInf: 0 }, { f: S[1].a, cInf: 0 }, { f: at("says") - 20, dur: 40, cInf: 12 }, { f: S[2].a, cInf: 10 }, { f: S[3].a, cInf: 12 },
  { f: S[4].a, cInf: 11 }, { f: S[5].a, cInf: 12 }, { f: at("sell") - 13, dur: 26, cInf: 6 }, { f: S[6].a, cInf: 0 }, { f: at("chest") - 14, dur: 28, cInf: 13 }, { f: at("spreads") - 17, dur: 34, cInf: 7 },
  { f: S[7].a, cInf: 10 }, { f: S[8].a, cInf: 9 }, { f: S[9].a, cInf: 8 }, { f: at("bury") - 17, dur: 34, cInf: 0 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
