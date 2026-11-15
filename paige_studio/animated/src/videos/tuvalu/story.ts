// Timeline of Tuvalu Sold Two Letters (Short 7). Shots, camera moves and acting find their moments by the spoken word (words.ts).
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

export type SetName = "island" | "office";
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName };
const cuts: [number, Light, SetName][] = [
  [0, "day", "island"], // 1  A country of about ten thousand people (wide, low)
  [at("makes"), "day", "island"], // 2  makes millions of dollars by selling two letters (cash board, then the T and V boards)
  [at("tuvalu"), "day", "island"], // 3  Tuvalu is a scatter of tiny islands in the Pacific
  [at("all"), "day", "island"], // 4  All of it together covers less than thirty square kilometres
  [at("then"), "indoor", "office"], // 5  Then the internet arrives
  [at("every"), "indoor", "office"], // 6  Every country gets a two-letter web code (the codes board)
  [at("tuvalu's"), "indoor", "office"], // 7  Tuvalu's is dot TV (the .tv box lights up)
  [at("companies"), "indoor", "office"], // 8  Companies notice (the buyers)
  [at("reports"), "indoor", "office"], // 9  Reports say a deal ... was worth tens of millions of dollars (cash board)
  [at("later"), "day", "island"], // 10 Later the country collects about five million dollars a year
  [at("that"), "day", "island"], // 11 That is roughly one dollar in every twelve of its national income
  [at("so"), "day", "island"], // 12 So what is anyone buying?
  [at("not"), "day", "island"], // 13 Not fish
  [at("not", 2), "day", "island"], // 14 Not land
  [at("you"), "indoor", "office"], // 15 You see, TV is also how the world writes television (a TV set board)
  [prev("web", 2), "indoor", "office"], // 16 A web address ending in it looks like a video site before you click (the screen)
  [at("it", 3), "golden", "island"], // 17 It is like owning a shop sign that already says Pizza
  [prev("country", 4), "golden", "island"], // 18 The country built nothing
  [at("it", 4), "golden", "island"], // 19 It just held the two letters people wanted
];
export const SHOTS: ShotDef[] = cuts.map(([a, light, set], i) => ({ id: i + 1, a, b: cuts[i + 1]?.[0] ?? TOTAL, light, set }));
export const FLASH_AT = -100;
export const XFADE: Record<number, number> = {}; // plain cuts (owner: transitions only where required; the cross-fade ghosted)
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
const SCREEN: V3 = [0.3, 1.42, 1.4];
/** the boards stand beside the person on this side (SIDE is -1 when the lens sees +x on the left) */
export const SIDE = 1;
export const BX = 0.9; // how far from the person the board stands
export const ISL: V3 = [0, 0, -1.0], OFF: V3 = [-0.5, 0, -0.6], B1: V3 = [0.5, 0, -0.5], B2: V3 = [1.4, 0, -0.4];
const mid = (p: V3, y = 1.25): V3 => [p[0] + SIDE * BX * 0.5, y, p[2]]; // between a person and the board beside them
const boardAt = (p: V3, y = 1.15): V3 => [p[0] + SIDE * BX, y, p[2]];
export const CAMS: Record<number, Key[]> = Object.fromEntries(S.map((s) => [s.id, [C(s.a, [0, 1.6, -5.0], [0, 1.4, 0], { fov: 50 }, 0.0018)]]));

// ---------------- what the camera looks at, phrase by phrase (see ../autocam.ts) ----------------
// Rule (owner, 7 Nov 2026): the camera frames what the narrator is talking about, not always the face. When a board, a screen or the letters matter, they are IN the frame.
export const BEATS: Record<number, Beat[]> = {
  1: [{ w: 0, pose: { pos: [0.9, 0.55, -7.2], look: [0, 1.5, -1], fov: 54, roll: 0.02 } }, { w: at("ten"), who: [1], size: "med", lift: 0.1 }],
  2: [{ w: S[1].a, at: mid(ISL), d: 4.4, fov: 50 }, { w: at("two"), at: [0, 1.4, -1], d: 5.4, fov: 52 }],
  3: [{ w: S[2].a, pose: { pos: [-24, 15, -22], look: [14, 0, 66], fov: 54, roll: 0.03 } }, { w: at("pacific"), pose: { pos: [26, 9, 4], look: [-4, 0.5, 52], fov: 50, roll: -0.03 } }],
  4: [{ w: S[3].a, pose: { pos: [-60, 45, -10], look: [-10, 0, 90], fov: 56, roll: 0.03 } }, { w: at("less"), pose: { pos: [0, 105, 30], look: [0, 0, 100], fov: 56, roll: 0 } }],
  5: [{ w: S[4].a, who: [1], size: "wide", side: -0.6 }],
  6: [{ w: S[5].a, at: mid(OFF), d: 5.0, fov: 50 }],
  7: [{ w: S[6].a, at: boardAt(OFF), d: 2.4, fov: 42 }],
  8: [{ w: S[7].a, who: [2, 3], size: "med", side: 0.4 }],
  9: [{ w: S[8].a, at: [0.45, 1.3, -0.4], d: 6.6, fov: 52 }, { w: at("worth"), at: [0.45, 1.3, -0.4], d: 6.0, fov: 50 }],
  10: [{ w: S[9].a, at: mid(ISL), d: 4.8, fov: 50 }],
  11: [{ w: S[10].a, at: mid(ISL), d: 4.8, fov: 50 }],
  12: [{ w: S[11].a, pose: { pos: [-0.7, 0.5, -5.2], look: [0, 1.5, -1], fov: 48, roll: 0.04 } }],
  13: [{ w: S[12].a, at: mid(ISL), d: 4.4, fov: 50 }],
  14: [{ w: S[13].a, at: mid(ISL), d: 4.4, fov: 50, side: -0.3 }],
  15: [{ w: S[14].a, at: mid(OFF), d: 4.4, fov: 50 }],
  16: [{ w: S[15].a, at: SCREEN, d: 3.0, fov: 42, lift: 0.3 }, { w: at("looks"), at: SCREEN, d: 2.0, fov: 38, lift: 0.3 }],
  17: [{ w: S[16].a, at: mid(ISL, 1.4), d: 5.0, fov: 50 }],
  18: [{ w: S[17].a, pose: { pos: [0, 1.0, -9.5], look: [0, 1.5, -1], fov: 52, roll: -0.02 } }],
  19: [{ w: S[18].a, at: [0, 1.4, -1], d: 5.4, fov: 52 }],
};

/** a slow sway on top of every move: about 0.18 m across and 0.07 m up and down over 4 to 5 seconds, so the picture is never still */
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f);
  const sx = 0.18 * Math.sin(f / 19.0 + id), sy = 0.07 * Math.sin(f / 24.0 + 2 * id);
  return { ...c, pos: [c.pos[0] + sx, c.pos[1] + sy, c.pos[2]], look: [c.look[0] + 0.6 * sx, c.look[1] + 0.5 * sy, c.look[2]] };
};

export const dofAt = (f: number) => ({ cInf: 0.65 * (shotAt(f).id === 2 ? 3 : 9), focus: undefined as (() => V3) | undefined });
export const CLOCK = { spinFrom: () => 1e9, spinTo: () => 1e9 };
