// Timeline of The Real Fake Money. Shots, camera moves and acting find their moments by the spoken word (words.ts).
// Built to the newer look (agents/animated/LOOK_GAPS.md): the camera starts low and wide in every place, moves again every
// one to two seconds, and lands on close-ups for reactions. Daylight for the scheme, night from "You see" until the court.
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

export type SetName = "works" | "street" | "office" | "court" | "vault";
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName };
const cuts: [number, Light, SetName][] = [
  [0, "indoor", "works"], // He printed fake money ... was real
  [at("it's", 1), "day", "street"], // It's 1924 in Portugal ... embezzlement (Lisbon)
  [at("so", 1), "indoor", "office"], // So he writes a contract ... consulates
  [at("he", 4), "day", "street"], // He sends it to Waterlow and Sons ... banknotes (London)
  [at("they"), "indoor", "works"], // They notice ... on the real plates
  [at("he", 6), "indoor", "office"], // He opens his own bank ... from the inside
  [at("you", 1), "night", "vault"], // You see ... same plates (an inspector checks a note in the bank's vault)
  [at("it's", 2), "night", "street"], // It's like a locksmith ... It's a key
  [at("so", 3), "night", "street"], // So the only way ... finds the twins (the money changer's kiosk)
  [at("reis", 2), "indoor", "court"], // Reis gets 20 years
  [prev("printer", 2), "indoor", "works"], // and the printer has to pay ... real money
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
/** push toward the look point and, at the same time, orbit round it (orbit in radians a frame): the parallax keeps the
 *  picture changing between glides, as in the reference (LOOK_GAPS.md, motion) */
const dolly = (pos: V3, look: V3, f: number, f0: number, rate = 0.0025, rest: Partial<Cam> = {}, orbit = 0): Shot => {
  const n = Math.max(0, f - f0), k = Math.exp(-rate * n), a = orbit * n, c = Math.cos(a), s = Math.sin(a);
  const dx = (pos[0] - look[0]) * k, dz = (pos[2] - look[2]) * k;
  return { pos: [look[0] + dx * c - dz * s, look[1] + (pos[1] - look[1]) * k, look[2] + dx * s + dz * c], look, ...rest };
};
const ORBIT = 0.0035;
const C = (f: number, pos: V3, look: V3, rest: Partial<Cam> = {}, rate = 0.004): Key => ({ f, cut: true, s: (g) => dolly(pos, look, g, f, rate * 1.6, rest, ORBIT * ((rest.roll ?? 0) < 0 ? -1 : 1)) });
/** a glide that lands on the word: it starts half its length early */
const G = (word: number, dur: number, pos: V3, look: V3, rest: Partial<Cam> = {}, rate = 0.006): Key => ({ f: word - dur / 2, dur, s: (g) => dolly(pos, look, g, word - dur / 2, rate, rest, ORBIT * ((rest.roll ?? 0) < 0 ? -1 : 1)) });

const S = SHOTS;
// second pass: a new move every 20 to 35 frames, many of them sideways or round the subject, so the picture never rests
const CAMS: Record<number, Key[]> = {
  // hook: on the floor by the press, notes flying past; across, then up to his face on "real"
  1: [C(0, [-0.3, 0.6, -3.8], [-1.65, 1.4, -0.8], { fov: 62, roll: -0.05 }, 0.008), G(at("fake"), 20, [0.7, 0.85, -3.7], [-1.45, 1.5, -0.9], { fov: 56, roll: 0.04 }),
    G(at("every"), 22, [-0.9, 1.2, -3.5], [-1.75, 1.5, -1.0], { fov: 52, roll: 0.03 }), G(at("real", 1), 14, [-1.2, 1.4, -2.9], [-1.8, 1.55, -1.1], { fov: 44, roll: -0.03 })],
  // Lisbon: up at the prison sign from the cobbles, across the street, down to him, round him on "embezzlement"
  2: [C(S[1].a, [2.2, 0.35, -9.5], [0, 3.4, 2], { fov: 62, roll: 0.04 }, 0.006), G(at("portugal", 1), 26, [-1.6, 0.6, -8.6], [0, 2.6, 1], { fov: 60, roll: -0.04 }),
    G(at("reis", 1), 26, [1.3, 0.9, -6.6], [0.4, 1.5, -2.2], { fov: 54 }), G(at("jail"), 18, [1.1, 1.4, -6.3], [0.6, 1.5, -4.1], { fov: 46, roll: -0.03 }),
    G(at("embezzlement"), 26, [-0.7, 1.3, -6.0], [0.6, 1.5, -4.2], { fov: 48, roll: 0.03 })],
  // the desk, the map over his shoulder, round to the contract held up to the lens, round again for the stamps
  3: [C(S[2].a, [0.9, 2.2, -3.3], [0.1, 1.25, -0.3], { fov: 55 }, 0.006), G(at("portugal", 2), 24, [-0.9, 1.6, -3.1], [0.2, 1.4, -0.2], { fov: 54, roll: -0.03 }),
    G(at("angola", 1), 26, [1.7, 1.5, -2.9], [0.5, 2.15, 1.9], { fov: 50, roll: 0.03 }), G(at("forges"), 20, [0.3, 1.35, -2.4], [0.05, 1.3, -0.2], { fov: 48 }),
    G(at("stamped"), 18, [0.75, 1.4, -2.2], [0.05, 1.3, -0.2], { fov: 46, roll: 0.03 }), G(at("consulates"), 14, [0.22, 1.32, -1.8], [0.05, 1.28, -0.2], { fov: 44, roll: -0.03 })],
  // London: down the street from above, swinging across, then low under the printer's sign
  4: [C(S[3].a, [3, 7, -24], [0, 3, 4], { fov: 50 }, 0.006), G(at("waterlow"), 30, [-2.4, 3.2, -15], [0, 3, 3], { fov: 52, roll: -0.03 }),
    G(at("london"), 30, [1.6, 0.5, -8.4], [0, 4.2, 3.4], { fov: 60, roll: -0.04 }), G(at("real", 2), 20, [-0.6, 0.6, -6.6], [0, 4.3, 3.4], { fov: 58, roll: 0.03 })],
  // the works: the manager and the serial number, round him, Reis waving it off, the presses running, the plates
  5: [C(S[4].a, [2.6, 1.0, -4.3], [0.6, 1.5, -0.5], { fov: 58, roll: 0.03 }, 0.006), G(at("serial"), 22, [1.4, 1.45, -3.0], [0.9, 1.5, -1.3], { fov: 46 }),
    G(at("already"), 20, [2.0, 1.5, -2.6], [0.9, 1.5, -1.3], { fov: 48, roll: -0.03 }), G(at("worry"), 22, [-0.4, 1.45, -3.4], [-0.95, 1.5, -1.6], { fov: 46, roll: -0.03 }),
    G(at("angola", 2), 18, [-1.5, 1.4, -3.0], [-0.95, 1.45, -1.6], { fov: 46, roll: 0.03 }), G(at("print", 2), 22, [3.6, 0.5, -3.6], [-0.5, 1.7, 1.5], { fov: 66, roll: 0.05 }),
    G(at("escudos"), 26, [-2.7, 0.55, -3.2], [0.4, 1.8, 1.5], { fov: 64, roll: -0.05 }), G(at("plates", 1), 16, [0.9, 1.95, -0.7], [0.2, 1.6, 1.1], { fov: 50 })],
  // his bank: in low and angled, up over the customers, round to the counter, close on the share, round again
  6: [C(S[5].a, [-2.6, 1.0, -4.6], [0.2, 1.6, 0.5], { fov: 58 }, 0.006), G(at("bank", 2), 20, [-1.2, 1.7, -3.9], [0.1, 1.5, 0], { fov: 54, roll: 0.03 }),
    G(at("spend"), 22, [0.9, 2.0, -4.3], [0.05, 1.4, -0.2], { fov: 52, roll: 0.03 }), G(at("buying"), 18, [1.5, 1.3, -3.0], [0.05, 1.5, -0.2], { fov: 50 }),
    G(at("shares"), 18, [0.25, 1.38, -2.05], [0.05, 1.32, -0.2], { fov: 46 }), G(at("bury"), 18, [-0.5, 1.4, -2.0], [0.05, 1.35, -0.2], { fov: 44, roll: -0.03 }),
    G(at("inside"), 16, [0.2, 1.42, -1.75], [0.05, 1.35, -0.2], { fov: 42 })],
  // night, the vault: past the vault door, low across the table, the checklist, round the side on "same printer"
  7: [C(S[6].a, [1.9, 1.3, -4.9], [-0.8, 1.5, 0.6], { fov: 60, roll: -0.03 }, 0.006), G(at("fake", 2), 26, [0.7, 1.0, -3.1], [0.1, 1.3, -0.25], { fov: 50, roll: 0.03 }),
    G(at("paper"), 18, [0.25, 1.35, -2.1], [0.1, 1.3, -0.25], { fov: 46 }), G(at("ink"), 20, [0.75, 1.45, -2.0], [0.1, 1.3, -0.25], { fov: 46, roll: -0.03 }),
    G(at("printer", 1), 24, [-1.5, 1.7, -2.6], [0.1, 1.3, -0.25], { fov: 50, roll: 0.03 }), G(at("plates", 2), 14, [-1.1, 1.6, -2.15], [0.1, 1.3, -0.25], { fov: 46 })],
  // the locksmith at the cottage door, across to the house, then down to the keyhole
  8: [C(S[7].a, [1.4, 0.6, -9.2], [-1, 1.6, -3.8], { fov: 58, roll: -0.03 }, 0.005), G(at("locksmith"), 22, [0.2, 1.3, -7.6], [-0.5, 1.4, -4.9], { fov: 48 }),
    G(at("house"), 22, [-2.6, 1.4, -7.4], [-1.2, 1.5, -4.2], { fov: 52, roll: 0.03 }), G(at("copy"), 24, [-0.4, 1.1, -6.4], [-1.6, 1.2, -3.9], { fov: 52, roll: 0.03 }),
    G(at("key", 3), 14, [-1.15, 1.1, -5.3], [-1.5, 1.0, -3.9], { fov: 44 })],
  // the money changer's kiosk on the night street: in from the lamps, close on the notes, back out, in hard on "twins"
  9: [C(S[8].a, [-1.5, 0.5, -14], [2, 2, -2], { fov: 58, roll: 0.03 }, 0.006), G(at("only", 2), 26, [0.5, 1.2, -9.5], [2.6, 1.8, -3], { fov: 54 }),
    G(at("two"), 18, [2.7, 1.55, -6.5], [2.6, 1.5, -3.9], { fov: 46 }), G(at("december"), 30, [-0.5, 1.0, -8.5], [2.4, 1.8, -3], { fov: 56, roll: -0.03 }),
    G(at("suspicious"), 18, [1.9, 1.4, -6.6], [2.6, 1.55, -3.4], { fov: 48, roll: 0.03 }), G(at("twins"), 14, [2.65, 1.5, -5.7], [2.6, 1.45, -3.9], { fov: 42 })],
  // the court: across the room, a quick push on "years"
  10: [C(S[9].a, [-0.6, 1.6, -6.6], [0.3, 2.0, 0.4], { fov: 50 }, 0.008), G(at("years"), 12, [0.65, 1.5, -5.0], [0.6, 1.6, -2.0], { fov: 46, roll: 0.03 })],
  // the works again: the bill paid, round the printer, then up and away over the presses
  11: [C(S[10].a, [0.2, 1.2, -5.4], [0.2, 1.5, -1], { fov: 56 }, 0.008), G(at("pay"), 20, [0.95, 1.4, -3.5], [0.6, 1.5, -1.3], { fov: 48, roll: 0.03 }),
    G(at("600"), 18, [1.4, 1.45, -2.9], [0.6, 1.5, -1.3], { fov: 46, roll: -0.03 }), G(at("real", 4), 24, [0.5, 3.8, -6.8], [0, 1.0, 0.6], { fov: 62 })],
};
const KICKS: [number, number][] = [[at("real", 1) / FPS, 0.4], [at("jail") / FPS, 0.5], [at("consulates") / FPS, 0.5], [at("use") / FPS, 0.4], [at("plates", 1) / FPS, 0.6], [at("twins") / FPS, 0.8], [at("years") / FPS, 0.6]];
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
  { f: 0, cInf: 12 }, { f: S[1].a, cInf: 6 }, { f: at("reis", 1) - 15, dur: 30, cInf: 12 }, { f: S[2].a, cInf: 10 }, { f: S[3].a, cInf: 4 }, { f: at("london") - 17, dur: 34, cInf: 8 },
  { f: S[4].a, cInf: 11 }, { f: at("print", 2) - 12, dur: 24, cInf: 7 }, { f: at("plates", 1) - 8, dur: 16, cInf: 12 }, { f: S[5].a, cInf: 11 }, { f: S[6].a, cInf: 12 },
  { f: S[7].a, cInf: 9 }, { f: S[8].a, cInf: 12 }, { f: S[9].a, cInf: 9 }, { f: S[10].a, cInf: 11 }, { f: at("real", 4) - 12, dur: 24, cInf: 5 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  // 0.65: backgrounds stay sharper than the template's, so the set dressing reads (LOOK_GAPS.md, detail)
  return { cInf: 0.65 * (p.cInf + (d.cInf - p.cInf) * k), focus: d.focus };
};
