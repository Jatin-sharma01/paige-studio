// Timeline of The Man Who Ignored the Alarm (Short 14). Shots, camera moves and acting find their moments by the spoken word (words.ts).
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

export type SetName = "bunker" | "sky" | "city";
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName };
const cuts: [number, Light, SetName][] = [
  [0, "indoor", "bunker"], // 1  A computer told the Soviet Union (alarm board)
  [at("fired"), "indoor", "bunker"], // 2  America had fired its missiles
  [at("man"), "indoor", "bunker"], // 3  the man on duty decided it was wrong
  [at("shortly"), "indoor", "bunker"], // 4  26 September 1983 (calendar)
  [at("lieutenant"), "indoor", "bunker"], // 5  Stanislav Petrov (name board)
  [at("in"), "indoor", "bunker"], // 6  a bunker near Moscow
  [at("watching"), "indoor", "bunker"], // 7  watching the satellites
  [at("suddenly"), "indoor", "bunker"], // 8  the screen turned bright red
  [at("one"), "indoor", "bunker"], // 9  one missile
  [at("then"), "indoor", "bunker"], // 10 then four more
  [at("he"), "indoor", "bunker"], // 11 he could not launch anything
  [at("his"), "indoor", "bunker"], // 12 his job was to report warnings
  [at("so"), "indoor", "bunker"], // 13 So why didn't he trust it?
  [at("he", 3), "indoor", "bunker"], // 14 hundreds of missiles, not five
  [prev("ground"), "indoor", "bunker"], // 15 the ground radar showed nothing
  [at("and", 2), "indoor", "bunker"], // 16 the system was new
  [at("you"), "day", "sky"], // 17 You see, the satellites were not seeing missiles
  [at("they"), "day", "sky"], // 18 they were seeing sunlight
  [at("rare"), "day", "sky"], // 19 a rare alignment of sun, clouds, orbits
  [at("made"), "day", "sky"], // 20 made the sensors flash
  [at("like"), "day", "city"], // 21 like the sun glinting off a car windscreen
  [at("petrov", 2), "indoor", "bunker"], // 22 Petrov was reprimanded over his paperwork
  [at("he", 4), "indoor", "bunker"], // 23 he said he was promised a reward
  [at("but"), "indoor", "bunker"], // 24 but none came
  [prev("world"), "indoor", "bunker"], // 25 the world only learned of it in 1998
  [at("he", 6), "indoor", "bunker"], // 26 he later said: I was simply doing my job
];
export const SHOTS: ShotDef[] = cuts.map(([a, light, set], i) => ({ id: i + 1, a, b: cuts[i + 1]?.[0] ?? TOTAL, light, set }));
/** frames the screen turns red (shot 8) and the glint on the satellite (shot 20) */
export const RED_FROM = at("red") - 3;
export const RED_TO = at("so");
export const FLASHES: number[] = [];
/** the alarm is on: the big screen is red (shots 1 and 2, then from the red word until the explanation) */
export const redOn = (id: number, f: number) => id <= 2 || (id === 8 ? f >= RED_FROM : id > 8 && id <= 16);
export const BOOM = at("flash");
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
const MAN: V3 = [0.2, 0, -0.4]; // Petrov in the control room
const mid = (p: V3, y = 1.2): V3 => [p[0] + SIDE * BX * 0.5, y, p[2]];
const mid2 = mid;
export const BEATS: Record<number, Beat[]> = (() => {
  const out: Record<number, Beat[]> = {};
  const side = [-0.4, 0.3, 0, -0.3, 0.2];
  for (let i = 0; i < S.length; i++) out[i + 1] = [{ w: S[i].a, at: mid(MAN), d: 4.8 - (i % 3) * 0.2, fov: 50, side: side[i % 5] }];
  out[1] = [{ w: S[0].a, at: [0.1, 1.5, 0.6], d: 5.8, fov: 54 }];
  out[2] = [{ w: S[1].a, at: mid(MAN), d: 5.4, fov: 52 }];
  out[7] = [{ w: S[6].a, at: mid(MAN, 1.4), d: 5.2, fov: 52 }];
  out[8] = [{ w: S[7].a, at: [0.1, 1.7, 2.4], d: 5.4, fov: 54 }];
  out[9] = [{ w: S[8].a, at: mid(MAN), d: 4.4, fov: 48 }];
  out[14] = [{ w: S[13].a, at: mid(MAN, 1.0), d: 5.8, fov: 52 }];
  out[16] = [{ w: S[15].a, at: mid(MAN, 1.0), d: 5.6, fov: 52 }];
  out[17] = [{ w: S[16].a, at: [0, 6.4, 14.0], d: 16, fov: 56 }];
  out[18] = [{ w: S[17].a, at: [-22, 24, 60], d: 32, fov: 56 }];
  out[19] = [{ w: S[18].a, at: [0, 6.4, 14.0], d: 16, fov: 56 }];
  out[20] = [{ w: S[19].a, at: [0, 6.4, 14.0], d: 16, fov: 56 }];
  out[21] = [{ w: S[20].a, at: [0.9, 1.1, 1.5], d: 6.8, fov: 54 }];
  out[26] = [{ w: S[25].a, at: mid(MAN, 1.0), d: 6.2, fov: 52, lift: 0.5 }];
  return out;
})();

/** a slow sway on top of every move: about 0.18 m across and 0.07 m up and down over 4 to 5 seconds, so the picture is never still */
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f);
  const sx = 0.18 * Math.sin(f / 19.0 + id), sy = 0.07 * Math.sin(f / 24.0 + 2 * id);
  return { ...c, pos: [c.pos[0] + sx, c.pos[1] + sy, c.pos[2]], look: [c.look[0] + 0.6 * sx, c.look[1] + 0.5 * sy, c.look[2]] };
};

export const dofAt = (f: number) => ({ cInf: 0.65 * (shotAt(f).set === "sky" ? 6 : 9), focus: undefined as (() => V3) | undefined });
export const CLOCK = { spinFrom: () => 1e9, spinTo: () => 1e9 };
