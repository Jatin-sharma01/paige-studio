// Timeline of The Man Who Survived Both Bombs (Short 13). Shots, camera moves and acting find their moments by the spoken word (words.ts).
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

export type SetName = "city" | "office" | "shelter";
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName };
const cuts: [number, Light, SetName][] = [
  [0, "day", "city"], // 1  A man survived the atomic bomb (the cloud far behind the street)
  [at("went"), "day", "city"], // 2  went home, and was there for the second one
  [at("it's"), "indoor", "office"], // 3  It's August 1945 (calendar board)
  [at("tsutomu"), "indoor", "office"], // 4  Tsutomu Yamaguchi (name board)
  [at("engineer"), "indoor", "office"], // 5  is an engineer for Mitsubishi
  [at("on"), "day", "city"], // 6  on a business trip in Hiroshima
  [at("at"), "day", "city"], // 7  At 8:15 in the morning (clock board)
  [prev("bomb", 2), "day", "city"], // 8  the bomb goes off, three kilometres away
  [at("it"), "day", "city"], // 9  It bursts his eardrums
  [prev("burns"), "day", "city"], // 10 It burns the left side of his body
  [at("and", 2), "day", "city"], // 11 and blinds him for a while
  [at("he"), "night", "shelter"], // 12 He spends the night in an air-raid shelter
  [at("then"), "day", "city"], // 13 then goes home. Home is Nagasaki
  [at("on", 2), "indoor", "office"], // 14 On August 9, he is telling his supervisor what he saw
  [at("one", 2), "indoor", "office"], // 15 one bomb, one city gone
  [prev("supervisor", 2), "indoor", "office"], // 16 The supervisor reportedly tells him he is crazy
  [at("then", 2), "indoor", "office"], // 17 Then a second bomb drops on Nagasaki
  [at("so"), "day", "city"], // 18 So how does anyone survive both?
  [at("you"), "day", "city"], // 19 You see, his office was three kilometres from the blast again
  [at("that"), "day", "city"], // 20 That is just far enough
  [at("this"), "day", "city"], // 21 This time he was unhurt
  [at("for", 4), "indoor", "office"], // 22 For decades, Japan recorded him only as a Nagasaki survivor
  [at("2009"), "indoor", "office"], // 23 In 2009 he applied again
  [prev("march"), "indoor", "office"], // 24 In March, the government recognised him as a survivor of both
  [at("ninetythree"), "golden", "office"], // 25 He was ninety-three
  [at("speaking"), "golden", "city"], // 26 speaking for a world without nuclear weapons
  [at("he", 9), "golden", "office"], // 27 He died the next January
];
export const SHOTS: ShotDef[] = cuts.map(([a, light, set], i) => ({ id: i + 1, a, b: cuts[i + 1]?.[0] ?? TOTAL, light, set }));
/** frames the screen flashes white: Hiroshima, then the second flash */
export const FLASHES = [at("off") - 2, at("drops") - 4];
/** blast cloud growth starts here (shot 8) */
export const BOOM = at("off");
export const SIDE = 1; // boards stand on this side of a person (+x shows on the screen's left)
export const BX = 0.9;
export const XFADE: Record<number, number> = {}; // plain cuts (the cross-fade ghosted)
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
export const CAMS: Record<number, Key[]> = Object.fromEntries(S.map((s) => [s.id, [C(s.a, [0, 1.6, -5.0], [0, 1.4, 0], { fov: 50 }, 0.0018)]]));

// ---------------- what the camera looks at, phrase by phrase (see ../autocam.ts) ----------------
// Rule (owner, 7 Nov 2026): the camera frames what the words are about (the card, the cloud, the ring), not the face by default.
const MAN: V3 = [0.2, 0, -0.4]; // Yamaguchi on the street or in the office
const mid = (p: V3, y = 1.2): V3 => [p[0] + SIDE * BX * 0.5, y, p[2]];
export const BEATS: Record<number, Beat[]> = {
  1: [{ w: 0, pose: { pos: [0.3, 2.4, -9], look: [0.2, 26, 105], fov: 66, roll: 0 } }],
  2: [{ w: S[1].a, who: [1], d: 6.2, fov: 52 }],
  3: [{ w: S[2].a, at: mid(MAN), d: 4.8, fov: 50, side: -0.4 }],
  4: [{ w: S[3].a, at: mid(MAN), d: 4.0, fov: 46, side: 0.3 }],
  5: [{ w: S[4].a, at: mid(MAN), d: 4.8, fov: 50 }],
  6: [{ w: S[5].a, at: mid(MAN), d: 4.8, fov: 50, side: -0.3 }],
  7: [{ w: S[6].a, at: mid(MAN), d: 4.8, fov: 50 }],
  8: [{ w: S[7].a, pose: { pos: [0.3, 1.7, -6.5], look: [0.2, 16, 105], fov: 64, roll: 0.01 } }],
  9: [{ w: S[8].a, at: mid(MAN), d: 4.4, fov: 48 }],
  10: [{ w: S[9].a, at: mid(MAN), d: 4.4, fov: 48, side: -0.2 }],
  11: [{ w: S[10].a, at: mid(MAN), d: 4.6, fov: 50 }],
  12: [{ w: S[11].a, at: [0.1, 1.0, -0.4], d: 6.6, fov: 54 }],
  13: [{ w: S[12].a, at: mid(MAN), d: 5.2, fov: 52 }],
  14: [{ w: S[13].a, at: [0.4, 1.2, -0.4], d: 6.8, fov: 52 }],
  15: [{ w: S[14].a, at: [0.6, 1.2, -0.3], d: 5.6, fov: 52 }],
  16: [{ w: S[15].a, at: [0.4, 1.2, -0.4], d: 6.8, fov: 52 }],
  17: [{ w: S[16].a, at: [0.2, 1.7, 2.4], d: 6.0, fov: 50 }],
  18: [{ w: S[17].a, who: [1], d: 6.4, fov: 52 }],
  19: [{ w: S[18].a, at: [0.4, 1.4, 0.2], d: 6.4, fov: 52 }],
  20: [{ w: S[19].a, pose: { pos: [0, 17, -12], look: [0, 0, 5.5], fov: 56, roll: 0 } }],
  21: [{ w: S[20].a, at: mid(MAN), d: 5.4, fov: 52 }],
  22: [{ w: S[21].a, at: mid(MAN), d: 4.8, fov: 50, side: 0.3 }],
  23: [{ w: S[22].a, at: mid(MAN), d: 4.8, fov: 50 }],
  24: [{ w: S[23].a, at: mid(MAN), d: 4.8, fov: 50, side: -0.3 }],
  25: [{ w: S[24].a, at: mid(MAN), d: 4.4, fov: 48 }],
  26: [{ w: S[25].a, at: [1.0, 1.2, -0.4], d: 6.0, fov: 52 }],
  27: [{ w: S[26].a, at: mid(MAN), d: 4.8, fov: 50 }],
};

/** a slow sway on top of every move: about 0.18 m across and 0.07 m up and down over 4 to 5 seconds, so the picture is never still */
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f);
  const sx = 0.18 * Math.sin(f / 19.0 + id), sy = 0.07 * Math.sin(f / 24.0 + 2 * id);
  return { ...c, pos: [c.pos[0] + sx, c.pos[1] + sy, c.pos[2]], look: [c.look[0] + 0.6 * sx, c.look[1] + 0.5 * sy, c.look[2]] };
};

export const dofAt = (f: number) => ({ cInf: 0.65 * ([2, 9, 10, 20].includes(shotAt(f).id) ? 3 : 9), focus: ([1, 8].includes(shotAt(f).id) ? () => [0.3, 1.0, -0.5] as V3 : undefined) as (() => V3) | undefined });
export const CLOCK = { spinFrom: () => 1e9, spinTo: () => 1e9 };
