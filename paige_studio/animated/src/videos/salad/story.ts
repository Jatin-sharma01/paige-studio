// Timeline of The Salad Oil Tanks: 21 shots timed to the voice (projects/salad_oil_tanks/audio/voice.tight.words.json),
// and the camera grammar from the reference study (references/reports/motion.md): every hold pushes in, moves are
// symmetric smootherstep glides of 18-40 f, big reframes are cuts, impacts are 7-frame kicks that flip sign every frame.
import type { Light } from "./lights";

export const FPS = 30;
export const TOTAL = 2254; // 75.1 s of voice
export const D0 = 0; // ground height (build.ts expects it)
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };

/** the hero tank: 7 m radius, 16 m tall ("many as tall as five-story buildings", Time 1965), centred on the origin */
export const TANK_R = 7, TANK_H = 16;

export type SetName = "yard" | "cut" | "office" | "kitchen" | "exchange" | "diner";
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 109, light: "day", set: "yard" }, // A man borrowed ... tanks of seawater
  { id: 2, a: 109, b: 306, light: "day", set: "yard" }, // It's 1960 ... full of salad oil
  { id: 3, a: 306, b: 456, light: "indoor", set: "office" }, // American Express signs receipts ... like cash
  { id: 4, a: 456, b: 654, light: "day", set: "yard" }, // Often the inspector ... ninety percent full
  { id: 5, a: 654, b: 744, light: "indoor", set: "office" }, // Then an anonymous caller reports water in the tanks
  { id: 6, a: 744, b: 801, light: "golden", set: "yard" }, // inspectors find water
  { id: 7, a: 801, b: 855, light: "indoor", set: "office" }, // the report blames broken steam pipes
  { id: 8, a: 855, b: 948, light: "indoor", set: "office" }, // The receipts keep coming, until Tino has borrowed against
  { id: 9, a: 948, b: 1035, light: "golden", set: "yard" }, // more oil than the government says exists
  { id: 10, a: 1035, b: 1092, light: "night", set: "cut" }, // You see, oil floats on water
  { id: 11, a: 1092, b: 1218, light: "indoor", set: "kitchen" }, // Leave Italian dressing ... underneath
  { id: 12, a: 1218, b: 1380, light: "night", set: "cut" }, // forty feet of seawater ... hidden tube
  { id: 13, a: 1380, b: 1488, light: "night", set: "cut" }, // the same oil gets pumped into the next tank
  { id: 14, a: 1488, b: 1576, light: "indoor", set: "exchange" }, // In November 1963, oil prices crash
  { id: 15, a: 1576, b: 1653, light: "night", set: "yard" }, // Tino can't cover his bets, and creditors open the tanks
  { id: 16, a: 1653, b: 1748, light: "night", set: "yard" }, // The receipts say 1.8 billion pounds of oil
  { id: 17, a: 1748, b: 1806, light: "night", set: "yard" }, // They find about 110 million
  { id: 18, a: 1806, b: 1881, light: "indoor", set: "exchange" }, // American Express stock falls by more than a third
  { id: 19, a: 1881, b: 2025, light: "indoor", set: "diner" }, // So a 33-year-old ... pay with the card
  { id: 20, a: 2025, b: 2139, light: "indoor", set: "exchange" }, // They do, so he buys ... more than doubles
  { id: 21, a: 2139, b: TOTAL, light: "golden", set: "yard" }, // His name is Warren Buffett ... a tank of seawater
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 9: 8, 10: 8, 11: 8, 12: 8, 14: 8, 15: 8, 18: 8, 19: 8, 20: 8, 21: 8 };
export const FLASH_AT = 109;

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
/** dolly toward the look point: the subject grows ~rate per frame since f0; `punch` raises it for n frames with 8 f soft edges */
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, f: number, f0: number, rate = 0.0025, rest: Partial<Cam> = {}, punch = 0, n = 35): Shot => {
  const k = pushK(f, f0, rate, punch, n);
  return { pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest };
};
/** cut key */
const C = (f: number, pos: V3, look: V3, rest: Partial<Cam> = {}, rate = 0.0025, punch = 0, n = 35): Key =>
  ({ f, cut: true, s: (g) => dolly(pos, look, g, f, rate, rest, punch, n) });
/** glide key (starts dur/2 before the word it lands on) */
const G = (f: number, dur: number, pos: V3, look: V3, rest: Partial<Cam> = {}, rate = 0.002): Key =>
  ({ f, dur, s: (g) => dolly(pos, look, g, f, rate, rest) });

const K7: Key[] = [C(801, [0, 2.6, -3.5], [0, 0.95, -0.95], { fov: 40 }, 0.003)];
const K12: Key[] = [
  C(1218, [0, 8.4, -36], [0, 8.4, 0], { fov: 40 }, 0.0015), // the whole section, forty feet and two feet
  G(1316, 30, [-5.5, 14.2, -15.5], [-2.2, 13.7, 0], { fov: 44, roll: 0.04 }, 0.003), // down to the hidden tube
];
const K15: Key[] = [C(1576, [0.9, 1.5, -14.8], [0, 1.6, -10.5], { fov: 38 }, 0.003), G(1606, 28, [2.2, 1.35, -14.6], [0, 1.45, -8.3], { fov: 42, roll: 0.04 })];
const K16: Key[] = [...K15, G(1648, 18, [4.5, 0.75, -19], [0, 2.3, -7.5], { fov: 50, roll: -0.05 }), G(1672, 28, [1.1, 1.85, -14.4], [1.5, 1.75, -9.6], { fov: 38 })];

// Shots the camera travels through share one key list: a glide that crosses a shot's end must be in both shots, or the camera snaps.
const RUN_7: Key[] = [...K7, G(843, 28, [1.6, 1.8, -7.2], [0.3, 1.8, -1], { fov: 46 }, 0.002), G(925, 24, [1.2, 1.4, -6.2], [0.3, 2.3, -1], { fov: 50, roll: -0.04 })];
const RUN_12: Key[] = [...K12, G(1364, 34, [8, 3.6, -25], [8.2, 3.9, -3], { fov: 44 }, 0.0015), G(1442, 30, [13, 3.1, -24], [13.2, 3.7, -3], { fov: 44, roll: -0.03 })];
const RUN_15: Key[] = [...K16, G(1734, 26, [-0.8, 1.7, -15.9], [-1, 1.7, -10], { fov: 36 })];

// "The camera almost never cuts": inside a place every move is a glide into the next moment. A change of place is a short
// dissolve (XFADE), the one flash follows the hook.
const CAMS: Record<number, Key[]> = {
  1: [C(0, [2.4, 0.95, -20], [-0.7, 3.6, -9], { fov: 46, roll: -0.03 }), G(50, 34, [0.2, 1.5, -15], [-1, 1.9, -10.5], { fov: 40, roll: 0.03 })],
  2: [
    C(109, [40, 34, -66], [2, 4, 14], { fov: 44 }, 0.002), // aerial of the yard and the harbour
    G(126, 46, [-0.2, 1.65, -14.6], [-1.1, 1.6, -10.5], { fov: 38 }), // swoop down to Tino
    G(176, 36, [-7, 0.9, -25], [2.5, 10.5, -2], { fov: 54, roll: -0.05 }, 0.003), // back and up: "giant tanks"
    G(236, 36, [2, 2.1, -23], [0, 4.7, -7], { fov: 44 }), // the words on the tank
  ],
  3: [C(306, [0.7, 1.55, -5.4], [0, 1.15, -1], { fov: 38 }), G(386, 30, [-1, 1.6, -6.6], [-0.45, 1.35, -0.8], { fov: 42, roll: 0.04 })],
  4: [
    C(456, [1.2, 1.45, -15.5], [0.6, 1.8, -10.5], { fov: 38 }), // the inspector, on the ground
    G(506, 36, [-9, 0.8, -18], [-3.6, 8, -6.4], { fov: 54, roll: 0.05 }, 0.003), // up the ladder with Tino's guy
    G(542, 36, [-0.8, 19.6, -11.5], [-0.9, 17, -3.2], { fov: 44 }), // over the top: the tape goes in the hatch
    G(586, 32, [2.2, 0.7, -17], [-0.6, 7.5, -6], { fov: 68, roll: 0.05 }), // down with his shout to the inspector
  ],
  5: [C(654, [0.5, 1.6, -4.8], [0, 1.55, -1], { fov: 36 }, 0.003, 0.006, 30)],
  6: [C(744, [0.5, 1.4, -15.4], [0, 1.4, -8], { fov: 40, roll: -0.03 })],
  7: RUN_7,
  8: RUN_7,
  9: [C(948, [0, 2, -32], [0, 5.6, -14], { fov: 46 }, 0.0025, 0.005, 35)],
  // "You see": night, the tank cut open
  10: [C(1035, [0, 8, -36], [0, 8.2, 0], { fov: 40 }, 0.002), G(1052, 34, [4, 15, -13], [0, 15.1, 0], { fov: 36, roll: -0.03 })],
  11: [C(1092, [0.25, 1.85, -3.3], [0, 1.72, 0.05], { fov: 36 }, 0.002), G(1190, 24, [0.15, 1.5, -2.7], [0, 1.42, 0.05], { fov: 36 })],
  12: RUN_12,
  13: RUN_12,
  14: [C(1488, [0, 1.8, -10.5], [0, 3, 3], { fov: 48 }, 0.0025, 0.006, 30)],
  15: RUN_15,
  16: RUN_15,
  17: RUN_15,
  18: [C(1806, [-0.6, 1.8, -10.5], [0, 3.1, 3], { fov: 48, roll: 0.04 }, 0.003)],
  19: [C(1881, [0, 1.6, -8.6], [0, 1.45, -1], { fov: 42 }), G(1968, 30, [-0.7, 1.4, -4.6], [-0.45, 1.25, -1.2], { fov: 36 }, 0.003)],
  20: [C(2025, [0.5, 1.85, -10.5], [0.2, 3, 3], { fov: 48 }), G(2062, 30, [0, 2, -10.5], [0, 3.1, 3], { fov: 48 })],
  // ending: sitting on the tank at sunset, then the crane out to the whole yard
  21: [C(2135, [1.0, 17, -12], [0, 16.9, -6.9], { fov: 36, roll: 0.03 }, 0.0025), G(2172, 80, [34, 30, -62], [0, 9, 6], { fov: 44 }, 0.001)],
};

// impacts: the image offset flips sign every frame, decays to 0 in 7 f. Seconds of the word, strength.
const KICKS: [number, number][] = [[3.16, 1.2], [38.22, 0.5], [51.98, 1], [54.92, 1.4], [62.4, 0.8]];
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
/** cInf = blur radius in px at 1080 wide for things at infinity; 0 = all sharp (establishing and wide shots) */
export type Dof = { f: number; dur?: number; cInf: number; focus?: () => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 8, focus: () => [-1.1, 1.7, -10.5] }, { f: 50, dur: 34, cInf: 14, focus: () => [-1.1, 1.7, -10.5] },
  { f: 109, cInf: 0 }, { f: 126, dur: 46, cInf: 14 }, { f: 176, dur: 36, cInf: 0 }, { f: 236, dur: 36, cInf: 6 },
  { f: 306, cInf: 12 }, { f: 456, cInf: 13 }, { f: 506, dur: 36, cInf: 0 }, { f: 654, cInf: 13 },
  { f: 744, cInf: 12 }, { f: 801, cInf: 8 }, { f: 843, dur: 28, cInf: 9 }, { f: 948, cInf: 0 },
  { f: 1035, cInf: 0 }, { f: 1092, cInf: 12 }, { f: 1218, cInf: 0 }, { f: 1316, dur: 30, cInf: 7 }, { f: 1364, dur: 34, cInf: 0 },
  { f: 1488, cInf: 8 }, { f: 1576, cInf: 13 }, { f: 1606, dur: 28, cInf: 12 }, { f: 1648, dur: 18, cInf: 0 }, { f: 1672, dur: 28, cInf: 12 },
  { f: 1734, dur: 26, cInf: 14 }, { f: 1806, cInf: 8 }, { f: 1881, cInf: 9 }, { f: 1968, dur: 30, cInf: 13 }, { f: 2025, cInf: 9 },
  { f: 2062, dur: 30, cInf: 7 }, { f: 2139, cInf: 12 }, { f: 2172, dur: 80, cInf: 0 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
