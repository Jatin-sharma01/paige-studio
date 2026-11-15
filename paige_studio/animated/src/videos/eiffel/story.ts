// Timeline of The Man Who Sold the Eiffel Tower (Short 10). Shots, camera moves and acting find their moments by the spoken word (words.ts).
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

export type SetName = "street" | "hotel";
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName };
const cuts: [number, Light, SetName][] = [
  [0, "day", "street"], // A man sold the Eiffel Tower, and his victim never called the police
  [at("it's"), "golden", "street"], // It's 1925 in Paris. A newspaper reports ... opportunity
  [at("victor"), "indoor", "hotel"], // He pays a forger ... wants to sell the tower for scrap
  [at("picks"), "indoor", "hotel"], // He picks one dealer ... seventy thousand francs
  [at("lustig", 3), "day", "street"], // Lustig takes the money ... No headlines appear
  [at("you"), "golden", "street"], // You see, Poisson thought he had paid a bribe ... the police
  [at("lustig", 4), "day", "street"], // Lustig reportedly came back ... called the police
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
  // the street: the police station at the end, the tower far behind it; then in on Poisson, who never goes in
  1: [C(0, [0.0, 14.0, -32.0], [0, 30, 80], { fov: 50 }, 0.0008), G(at("victim"), 64, [0.6, 1.4, -5.6], [0.3, 1.5, -0.8], { fov: 48, roll: -0.02 }),
    G(at("police"), 64, [0.2, 1.3, -4.0], [0.4, 1.4, -1.0], { fov: 44, roll: 0.02 })],
  // golden light: Lustig with the newspaper in the street, then close on him reading it
  2: [C(S[1].a, [-1.0, 1.4, -5.6], [0.0, 1.5, -1.0], { fov: 50 }, 0.0018), G(at("newspaper"), 64, [0.5, 1.3, -4.4], [0.0, 1.6, -1.2], { fov: 46, roll: 0.02 }),
    G(at("opportunity"), 64, [-0.2, 1.4, -3.6], [0.0, 1.5, -1.2], { fov: 42, roll: -0.02 })],
  // the hotel: wide on the desk, in on the forger and the stationery, across to the dealers, back to Lustig on "scrap"
  3: [C(S[2].a, [0.2, 1.7, -5.2], [0.1, 1.3, 0.3], { fov: 52 }, 0.0018), G(at("forger"), 64, [-0.6, 1.5, -3.8], [-0.2, 1.3, -0.3], { fov: 46, roll: -0.02 }),
    G(at("dealers"), 64, [1.2, 1.5, -4.2], [0.5, 1.3, -0.4], { fov: 48, roll: 0.02 }), G(at("deputy"), 64, [0.0, 1.5, -3.4], [0.1, 1.45, -0.2], { fov: 42 }),
    G(at("scrap", 2), 64, [0.4, 1.6, -3.8], [0.15, 1.5, -0.3], { fov: 44, roll: -0.02 })],
  // the hotel, closer: Lustig and Poisson, the complaint about pay, the bribe, the money
  4: [C(S[3].a, [0.2, 1.4, -4.2], [0.0, 1.35, -0.4], { fov: 48 }, 0.0018), G(at("complains"), 64, [-0.6, 1.3, -3.4], [0.0, 1.4, -0.4], { fov: 44, roll: 0.02 }),
    G(at("bribe"), 64, [0.5, 1.2, -3.0], [0.0, 1.35, -0.4], { fov: 42, roll: -0.02 }), G(at("francs"), 64, [0.0, 1.0, -2.8], [0.0, 1.1, -0.4], { fov: 40 })],
  // Lustig walks away along the street; the police station stands empty
  5: [C(S[4].a, [0.9, 1.4, -6.5], [0.7, 1.4, -2.0], { fov: 50 }, 0.0018), G(at("leaves"), 64, [-1.2, 1.4, -6.5], [-1.4, 1.4, -2.0], { fov: 50, roll: 0.02 }),
    G(at("police", 2), 64, [0.0, 1.8, -8.0], [0.0, 2.6, 4.0], { fov: 54, roll: -0.02 })],
  // Poisson stands outside the police station and cannot go in; the watch
  6: [C(S[5].a, [-0.8, 1.4, -5.0], [0.1, 1.5, -1.0], { fov: 48 }, 0.0018), G(at("police", 3), 64, [0.5, 1.4, -3.8], [0.2, 1.5, -1.0], { fov: 44, roll: -0.02 }),
    G(at("watch"), 64, [-0.3, 1.5, -3.2], [0.1, 1.7, -1.0], { fov: 42, roll: 0.02 }), G(at("complain"), 64, [0.4, 1.3, -3.4], [0.2, 1.4, -1.0], { fov: 42 })],
  // Lustig is back; the second buyer goes in and calls the police
  7: [C(S[6].a, [0.4, 1.5, -6.4], [0.0, 1.4, -0.5], { fov: 52 }, 0.0018), G(at("second"), 64, [-0.4, 1.4, -5.0], [0.1, 1.4, -0.8], { fov: 46, roll: 0.02 }),
    G(at("police", 5), 64, [0.0, 1.5, -4.0], [0.2, 1.4, 0.0], { fov: 44, roll: -0.02 })],
};

// ---------------- what the camera looks at, phrase by phrase (see ../autocam.ts) ----------------
export const BEATS: Record<number, Beat[]> = {
  1: [{ w: at("his"), who: [2], size: "med" }],
  2: [{ w: S[1].a, who: [1], size: "med" }, { w: at("newspaper"), who: [1], size: "close", lift: 0.15 }, { w: at("victor"), who: [1], size: "close" }],
  3: [{ w: S[2].a, who: [1, 3], size: "med" }, { w: at("pays"), who: [3], size: "med", side: 0.3 }, { w: at("invites"), who: [4, 5], size: "med" }, { w: at("says"), who: [1], size: "close" }, { w: at("state"), who: [1], size: "close", lift: 0.1 }],
  4: [{ w: S[3].a, who: [2], size: "med" }, { w: at("newcomer"), who: [2], size: "close" }, { w: at("lustig", 2), who: [1], size: "close" }, { w: at("poisson", 2), who: [2], size: "close" },
    { w: at("pays", 2), who: [1, 2], size: "med" }, { w: at("reportedly"), who: [1, 2], size: "med" }],
  5: [{ w: S[4].a, who: [1], size: "med" }, { w: at("no"), at: [0, 3.2, 3], d: 13, fov: 50 }],
  6: [{ w: S[5].a, who: [2], size: "med" }, { w: at("going"), who: [2], size: "close" }, { w: at("watch"), who: [2], size: "med", lift: 0.55 }, { w: at("complain"), who: [2], size: "med" }],
  7: [{ w: S[6].a, who: [1], size: "med" }, { w: at("second"), who: [7], size: "med" }, { w: at("called", 2), who: [6, 7], size: "med", lift: 0.3 }],
};

/** a slow sway on top of every move: about 0.18 m across and 0.07 m up and down over 4 to 5 seconds, so the picture is never still */
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f);
  const sx = 0.18 * Math.sin(f / 19.0 + id), sy = 0.07 * Math.sin(f / 24.0 + 2 * id);
  return { ...c, pos: [c.pos[0] + sx, c.pos[1] + sy, c.pos[2]], look: [c.look[0] + 0.6 * sx, c.look[1] + 0.5 * sy, c.look[2]] };
};

export const dofAt = (f: number) => ({ cInf: 0.65 * (shotAt(f).id === 1 ? 3 : 9), focus: undefined as (() => V3) | undefined });
export const CLOCK = { spinFrom: () => 1e9, spinTo: () => 1e9 };
