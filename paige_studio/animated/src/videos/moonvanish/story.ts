// Timeline of "What If the Moon Vanished" (Short 5). Shots, camera moves and the vanish find their moments by the spoken word (words.ts).
// Camera is deliberately SLOWER than Short 4 (owner, 4 Nov 2026): glides 44 to 50 frames, drift rate and orbit about a third of Short 4,
// and only a handful of moves per shot. Variety comes from shot size at the cuts (wide, close, low, high), not from fast motion.
import type { Light } from "./lights";
import { WORDS } from "./words";

export const FPS = 30;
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

export type SetName = "space" | "beach";
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName };
const cuts: [number, Light, SetName][] = [
  [0, "day", "space"], // The Sun is 27 million times heavier ... wins the oceans (the Moon in front of the Sun)
  [at("tides"), "day", "space"], // Tides ... half the Moon's (Earth stretched toward the Moon)
  [at("now"), "night", "beach"], // Now say the Moon vanished ... Sun again (the Moon goes out over the sea)
  [at("then"), "golden", "beach"], // Then the water ... average tide (the tide pole)
  [prev("tilt"), "day", "space"], // The tilt ... much narrower range (Earth, no Moon, leaning)
  [at("you", 3), "day", "space"], // You see, the Moon is not holding the Earth together ... tides (Moon back, the slow brake)
  [at("and", 5), "day", "space"], // And it is already leaving ... see (the Moon slides away)
];
export const SHOTS: ShotDef[] = cuts.map(([a, light, set], i) => ({ id: i + 1, a, b: cuts[i + 1]?.[0] ?? TOTAL, light, set }));
export const FLASH_AT = -100; // no flash in this Short
export const XFADE: Record<number, number> = { 2: 10, 3: 14, 4: 14, 5: 14, 6: 10, 7: 10 };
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
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 44)));
  }
  return cur;
};
/** a slow push toward the look point with a very small orbit round it: the parallax keeps the picture alive between glides */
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
export const MOON0: V3 = [16, 0, 0]; // where the Moon sits in the space shots
export const CAMS: Record<number, Key[]> = {
  // the Sun huge behind, the Moon small in front; slow drift in, then close on the Moon on "wins"
  1: [C(0, [34, -0.7, 4.4], [22, 0.4, 0], { fov: 44 }, 0.0006), G(at("heavier"), 48, [31, -0.3, 5.2], [22, 0.4, 0], { fov: 42, roll: 0.015 }),
    G(at("wins"), 48, [25.6, 0.6, 5.2], [22, 0.4, 0], { fov: 40, roll: 0.02 })],
  // the stretched Earth: wide (both Earth and Moon in the narrow frame), in on the Moon, across toward the Sun, back out on "cube"
  2: [C(S[1].a, [5, 5, -54], [4, 0, 0], { fov: 50 }), G(at("moon", 3), 50, [18, 2, -20], [14, 0, 0], { fov: 46, roll: -0.02 }),
    G(at("sun", 2), 50, [30, 2, -5], [-60, 10, -25], { fov: 46 }), G(at("cube"), 50, [6, 7, -46], [8, 0, 0], { fov: 50, roll: 0.02 })],
  // the beach at dusk, low, looking up at the Moon; it goes out on "vanished"; the sky closes in
  3: [C(S[2].a, [0, 2.6, -27], [8, 12, 200], { fov: 62 }, 0.0006), G(at("vanished"), 50, [0, 2.5, -26], [10, 16, 200], { fov: 62 }),
    G(at("dark"), 50, [2, 2.8, -22], [12, 4, 120], { fov: 54, roll: -0.015 }), G(at("eclipse"), 50, [4, 3, -20], [14, 2, 70], { fov: 50 })],
  // the tide pole: the sea drops back; in close on the old high mark
  4: [C(S[3].a, [6, 3.4, -30], [1.5, 1.2, -12], { fov: 50 }), G(at("oceans"), 48, [4, 2.8, -26], [1.5, 1.0, -12], { fov: 46, roll: 0.02 }),
    G(at("less"), 48, [3.4, 2.2, -21], [1.5, 0.9, -12], { fov: 42 }), G(at("tide"), 44, [9, 3.6, -30], [2, 0.8, -8], { fov: 50, roll: -0.02 })],
  // the leaning Earth, no Moon: wide, round to the swing, up over the pole, then settling
  5: [C(S[4].a, [8, 4, -42], [0, 0, 0], { fov: 46 }), G(at("1993"), 50, [-14, 5, -40], [0, 0, 0], { fov: 46, roll: -0.02 }),
    G(at("wander"), 50, [0, 12, -40], [0, 0, 0], { fov: 48 }), G(at("later"), 50, [16, 4, -40], [0, 0, 0], { fov: 46, roll: 0.02 }),
    G(at("narrower"), 50, [5, 3, -34], [0, 0, 0], { fov: 42 })],
  // the Moon back, the bulge a little ahead of it: the slow brake
  6: [C(S[5].a, [5, 4, -54], [4, 0, 0], { fov: 50 }), G(at("holding"), 50, [12, 3, -26], [6, 0, 0], { fov: 46, roll: -0.02 }),
    G(at("slow"), 50, [-2, 6, -34], [6, 0, 0], { fov: 46, roll: 0.02 }), G(at("engine"), 50, [10, 2, -24], [8, 0, 0], { fov: 42 })],
  // the Moon slides away; the camera backs off and watches it go
  7: [C(S[6].a, [6, 4, -48], [6, 0, 0], { fov: 48 }), G(at("leaving"), 50, [8, 3, -56], [8, 0, 0], { fov: 48, roll: -0.02 }),
    G(at("centimeters"), 50, [10, 3, -64], [10, 0, 0], { fov: 48 }), G(at("goodbye"), 50, [12, 2, -72], [12, 0, 0], { fov: 46, roll: 0.02 })],
};
export const camAt = (id: number, f: number): Cam => run(CAMS[id], f);

// ---------------- lens ----------------
export const dofAt = (f: number) => {
  const id = shotAt(f).id;
  if (id === 1) return { cInf: 0.65 * 5, focus: (() => [22, 0.5, 0]) as () => V3 }; // the Moon is the subject; the Sun behind it stays soft
  if (id === 3) return { cInf: 0.65 * 8, focus: (() => [14, 1.5, 62]) as () => V3 }; // the boat holds the eye; the pier up close and the Moon far away go soft
  if (id === 4) return { cInf: 0.65 * 8, focus: (() => [1.5, 1.0, -12]) as () => V3 }; // the tide pole
  return { cInf: 0.65 * 6, focus: undefined as (() => V3) | undefined };
};

// ---------------- the story's own timings ----------------
export const VANISH = () => at("vanished");
export const TIDE_FROM = () => at("oceans");
export const TIDE_TO = () => at("tide");
/** Earth's lean in degrees through the tilt shot (seconds in the voice): steady, then the wide swing of 1993, then the narrow range of the later study */
export const tiltAt = (f: number) => {
  const s = f / FPS, w = (word: string, n = 1) => at(word, n) / FPS;
  const w1993 = w("1993"), wWander = w("wander"), wUp = w("upright"), wSide = w("sideways"), wLater = w("later");
  if (s < w1993) return 23.4;
  if (s < wWander) return 23.4 + 9 * Math.sin((s - w1993) * 2.2) * smooth((s - w1993) / 1.5);
  if (s < wUp) return 23.4 + (80 - 23.4) * smooth((s - wWander) / (wUp - wWander));
  if (s < wSide) return 80 + (4 - 80) * smooth((s - wUp) / (wSide - wUp));
  if (s < wLater) return 4 + (23.4 - 4) * smooth((s - wSide) / (wLater - wSide));
  return 23.4 + 3 * Math.sin((s - wLater) * 1.8);
};
