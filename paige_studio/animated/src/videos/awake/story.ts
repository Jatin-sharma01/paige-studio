// Timeline of The Boy Who Stayed Awake (Short 6). Shots, camera moves and acting find their moments by the spoken word (words.ts).
// Camera follows the Short 5 settings (owner, 4 Nov 2026: slower than Short 4): glides 56 to 64 frames, drift and orbit about a third of
// Short 4, a handful of moves per shot; variety comes from shot size at the cuts. Plum shadows, warm light, azure only in windows.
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

export type SetName = "street" | "room" | "gym" | "rec";
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName };
const cuts: [number, Light, SetName][] = [
  [0, "indoor", "rec"], // A 17-year-old stayed awake ... lost at pinball
  [at("it's"), "day", "street"], // It's December 1963 in San Diego
  [at("randy", 1), "indoor", "room"], // Randy Gardner needs a science fair project ... two hundred sixty hours (the straws, the plan)
  [at("by"), "night", "room"], // By day four ... a famous football player
  [prev("navy"), "indoor", "room"], // A navy doctor monitors his health ... Dement drives down
  [at("keeps"), "indoor", "gym"], // He keeps Randy moving with basketball ...
  [at("pinball", 2), "indoor", "rec"], // ... and pinball. Day ten, day eleven, sixty-five
  [at("you", 1), "night", "room"], // You see ... the computer with every tab open
  [at("after"), "indoor", "room"], // After 264 hours he finally goes to sleep
  [at("wins"), "indoor", "gym"], // ... wins first place at the fair
  [at("guinness"), "night", "room"], // Guinness later stopped ... payback
];
export const SHOTS: ShotDef[] = cuts.map(([a, light, set], i) => ({ id: i + 1, a, b: cuts[i + 1]?.[0] ?? TOTAL, light, set }));
/** no flash; every change of place is a short dissolve */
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
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 46)));
  }
  return cur;
};
/** a slow push toward the look point with a very small orbit round it */
const ORBIT = 0.0011;
const dolly = (pos: V3, look: V3, f: number, f0: number, rate: number, rest: Partial<Cam>, orbit: number): Shot => {
  const n = Math.max(0, f - f0), k = Math.exp(-rate * n), a = orbit * n, c = Math.cos(a), s = Math.sin(a);
  const dx = (pos[0] - look[0]) * k, dz = (pos[2] - look[2]) * k;
  return { pos: [look[0] + dx * c - dz * s, look[1] + (pos[1] - look[1]) * k, look[2] + dx * s + dz * c], look, ...rest };
};
const sgn = (rest: Partial<Cam>) => ((rest.roll ?? 0) < 0 ? -1 : 1);
const C = (f: number, pos: V3, look: V3, rest: Partial<Cam> = {}, rate = 0.0012): Key => ({ f, cut: true, s: (g) => dolly(pos, look, g, f, rate, rest, ORBIT * sgn(rest)) });
/** a glide that lands on the word: it starts half its length early */
const G = (word: number, dur: number, pos: V3, look: V3, rest: Partial<Cam> = {}, rate = 0.0014): Key => ({ f: word - dur / 2, dur, s: (g) => dolly(pos, look, g, word - dur / 2, rate, rest, ORBIT * sgn(rest)) });

const S = SHOTS;
export const CAMS: Record<number, Key[]> = {
  // the pinball room: over the player's shoulder at the lit backglass, then across to Dement losing
  1: [C(0, [0.9, 1.3, -4.2], [0.1, 1.5, 1.0], { fov: 50 }, 0.0010), G(at("sleep", 1), 64, [-0.5, 1.45, -3.8], [0.0, 1.4, 0.4], { fov: 48, roll: -0.02 }),
    G(at("lost"), 64, [-1.2, 1.2, -3.4], [-0.6, 1.3, -0.6], { fov: 44, roll: 0.02 })],
  // San Diego: low on the sidewalk, a boy walks up the street
  2: [C(S[1].a, [1.6, 0.7, -9], [0, 1.4, 0], { fov: 54 }, 0.0010), G(at("diego"), 56, [0.9, 1.0, -7], [0, 1.4, -1.5], { fov: 48, roll: 0.02 })],
  // Randy's room: wide on the three boys, in on the straws, across to Randy, up to the clock and the calendar on "record"
  3: [C(S[2].a, [0.3, 1.5, -5.6], [0.2, 1.25, 0.0], { fov: 54 }, 0.0010), G(at("science"), 64, [0.7, 1.4, -4.8], [0.2, 1.25, -0.3], { fov: 52, roll: -0.02 }),
    G(at("straws"), 64, [0.9, 1.3, -3.9], [0.15, 1.15, -0.8], { fov: 46, roll: 0.02 }), G(at("short"), 64, [-0.3, 1.3, -3.7], [0.15, 1.15, -0.6], { fov: 44 }),
    G(at("plan"), 64, [0.2, 1.8, -4.8], [0.0, 1.5, 1.0], { fov: 52, roll: -0.02 }), G(at("record"), 64, [-0.4, 2.0, -3.9], [0.6, 2.2, 1.5], { fov: 48 })],
  // night, a lamp on: Randy red-eyed, forgetting, then seeing things (the helmet over his head)
  4: [C(S[3].a, [-1.0, 1.25, -3.9], [0.1, 1.1, -0.4], { fov: 48 }, 0.0010), G(at("forgetting"), 64, [0.3, 1.1, -3.1], [0.1, 1.15, -0.5], { fov: 44, roll: 0.02 }),
    G(at("seeing"), 64, [0.9, 1.0, -3.0], [0.1, 1.2, -0.5], { fov: 42, roll: -0.02 }), G(at("football"), 64, [-0.2, 1.1, -2.9], [0.1, 1.4, -0.5], { fov: 40 })],
  // day: the navy doctor checks him, Dement arrives at the door
  5: [C(S[4].a, [1.2, 1.4, -4.4], [-0.2, 1.2, -0.3], { fov: 52 }, 0.0010), G(at("monitors"), 64, [0.8, 1.3, -3.8], [-0.2, 1.2, -0.4], { fov: 48, roll: 0.02 }),
    G(at("dement"), 64, [-0.9, 1.4, -3.9], [-0.1, 1.2, -0.4], { fov: 48, roll: -0.02 })],
  // the gym: low, a ball goes up
  6: [C(S[5].a, [0.6, 1.2, -2.8], [0.0, 1.5, 0.8], { fov: 50 }, 0.0010), G(at("basketball"), 56, [0.2, 1.3, -3.0], [0.0, 2.3, 3.0], { fov: 54, roll: 0.02 })],
  // the pinball room again: ten beats him, eleven counts the sevens on the easel, sixty-five
  7: [C(S[6].a, [0.6, 1.3, -4.4], [0.1, 1.4, 0.6], { fov: 50 }, 0.0010), G(at("beats"), 64, [-0.4, 1.3, -3.8], [0.0, 1.4, 0.2], { fov: 48, roll: -0.02 }),
    G(at("eleven", 2), 64, [0.1, 1.5, -4.2], [0.1, 1.3, -0.5], { fov: 50 }), G(at("sevens"), 64, [0.2, 1.4, -3.7], [0.05, 1.4, -0.5], { fov: 48, roll: 0.02 }),
    G(at("sixtyfive"), 64, [0.1, 1.3, -3.4], [0.0, 1.45, -0.5], { fov: 46 }), G(at("doing"), 64, [0.25, 1.2, -3.0], [0.15, 1.2, -0.5], { fov: 44, roll: -0.02 })],
  // night, the explanation: close on Randy, the tabs open above his head
  8: [C(S[7].a, [-0.8, 1.3, -3.8], [0.1, 1.3, -0.5], { fov: 50 }, 0.0010), G(at("mind"), 64, [0.4, 1.2, -3.2], [0.1, 1.35, -0.5], { fov: 46, roll: 0.02 }),
    G(at("tab"), 64, [-0.2, 1.6, -3.6], [0.1, 1.9, -0.5], { fov: 48, roll: -0.02 })],
  // the bed, straight on and a little above, so he lies along the picture: the window over him, the Zs rising from the pillow
  9: [C(S[8].a, [-1.8, 1.9, -4.6], [-1.8, 1.0, 1.5], { fov: 48 }, 0.0008), G(at("fourteen"), 64, [-1.7, 1.7, -4.0], [-1.8, 1.0, 1.5], { fov: 46, roll: -0.012 }),
    G(at("groggy"), 64, [-1.5, 1.4, -3.5], [-1.6, 1.15, 1.0], { fov: 44, roll: 0.012 })],
  // the science fair board and the ribbon
  10: [C(S[9].a, [0.6, 1.3, -4.0], [0.0, 1.5, 2.5], { fov: 50 }, 0.0010), G(at("place"), 56, [0.2, 1.4, -3.0], [0.0, 1.5, 2.5], { fov: 46, roll: 0.02 })],
  // night again, decades later: the window, the clock, awake
  11: [C(S[10].a, [0.8, 1.5, -4.2], [-0.5, 1.4, 0.6], { fov: 52 }, 0.0010), G(at("insomnia"), 64, [0.2, 1.4, -3.4], [-0.4, 1.3, 0.2], { fov: 46, roll: -0.02 }),
    G(at("payback"), 64, [-0.2, 1.3, -2.8], [-0.35, 1.25, 0.2], { fov: 40 })],
};
export const camAt = (id: number, f: number): Cam => run(CAMS[id], f);

// ---------------- lens ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: () => V3 };
export const dofAt = (f: number) => ({ cInf: 0.65 * 9, focus: undefined as (() => V3) | undefined });

/** days spent awake, for the wall calendar and the clock: day 1 starts at the voice's "stayed awake" and runs to the sleep */
export const CLOCK = {
  spinFrom: () => at("plan"), spinTo: () => at("sleep", 3),
};
