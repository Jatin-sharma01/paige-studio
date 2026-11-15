// Who is where in each shot, what they hold and when their face changes, plus the 2D effect cards. All cast are our own
// generic cartoons: nobody is drawn to look like the real person. Reactions land 2 frames before their word (LEAD).
import * as THREE from "three";
import { Pen, Expr, FrontOpts, Outfit, Pose, Prop, SideOpts, SKINS, fxBurst, fxSplash, fxPuff, fxStars, INK } from "./toon";
import { CamInfo, FPS, LEAD, Stage, Who, blob, findSun, hh, lidAt, person, q, setLight, viewOf } from "./cast";
import { SHOTS, TANK_H, V3, clamp01, smooth } from "./story";

const SUN = new THREE.Vector3();

// ---------------- the cast ----------------
const O: Record<string, Outfit> = {
  tino: { jacket: "#6d4a33", pants: "#3b3440", boots: "#2b2230", hat: "hair", hair: "#2a2320", build: "stout", tie: "#c0392b", skin: SKINS[1] },
  guy: { jacket: "#3f6fb5", pants: "#2e4470", boots: "#3a2a22", hat: "cap", cap: "#e2762c", skin: SKINS[2] },
  inspector: { jacket: "#c79a58", pants: "#5b4a38", boots: "#3a2a22", hat: "fedora", cap: "#7b6548", tie: "#34507a", skin: SKINS[0] },
  inspector2: { jacket: "#8c9aa8", pants: "#44505c", boots: "#2b2230", hat: "fedora", cap: "#3f4b58", tie: "#7a2820", skin: SKINS[3] },
  clerk: { jacket: "#2f5fa8", pants: "#27324f", boots: "#1d1b22", hat: "hair", hair: "#5a3b2a", tie: "#f0c23a", skin: SKINS[0] },
  banker: { jacket: "#2e2a36", pants: "#23202a", boots: "#17151b", hat: "fedora", cap: "#26232c", moustache: "#3a2c24", tie: "#a8324a", build: "stout", skin: SKINS[2] },
  official: { jacket: "#4b6a55", pants: "#2f3f35", boots: "#1d1b22", hat: "fedora", cap: "#3c5346", tie: "#e0c040", glasses: true, skin: SKINS[0] },
  creditor: { jacket: "#8c3b4a", pants: "#3b2a36", boots: "#1d1b22", hat: "fedora", cap: "#5a2632", tie: "#e0c040", skin: SKINS[2] },
  creditor2: { jacket: "#b5653f", pants: "#42322a", boots: "#1d1b22", hat: "hair", hair: "#201a1a", tie: "#2f5f6a", skin: SKINS[3] },
  broker: { jacket: "#3a5f8a", pants: "#2a3650", boots: "#1d1b22", hat: "hair", hair: "#3b2a1e", tie: "#d8b23a", skin: SKINS[1] },
  broker2: { jacket: "#6c4a7a", pants: "#332a40", boots: "#1d1b22", hat: "hair", hair: "#7a5230", tie: "#58a058", skin: SKINS[0] },
  young: { jacket: "#74808e", pants: "#3f4752", boots: "#1d1b22", hat: "hair", hair: "#4a3424", tie: "#b5302a", glasses: true, skin: SKINS[0] },
  waiter: { jacket: "#f3eee0", pants: "#2e2a36", boots: "#1d1b22", hat: "hair", hair: "#201a1a", tie: "#c0392b", skin: SKINS[3] },
  diner: { jacket: "#c25a7a", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#a86a2c", dress: "#d9a441", skin: SKINS[0] },
};
type Beat = { f: number; expr?: Expr; prop?: Prop; pose?: Pose | null; tilt?: number; head?: number; facing?: -1 | 0 | 1; look?: number; write?: boolean; wave?: boolean };
type Role = { id: number; o: keyof typeof O; at: V3 | ((f: number) => V3); from?: number; until?: number; beats: Beat[]; walk?: V3 | ((f: number) => V3 | null); scale?: number; sit?: boolean };
const held = (s: string): Prop => ["hold", s];
/** the man on the ladder rises rung by rung */
const climb = (f: number): V3 => [-3.6, 0.2 + (TANK_H + 0.1) * smooth((f - 505) / 57), -7];
const lerp3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
/** walks from a to b between frames fa and fb, standing before and after */
const walkTo = (a: V3, b: V3, fa: number, fb: number) => (f: number) => lerp3(a, b, clamp01((f - fa) / (fb - fa)));
const moving = (a: V3, b: V3, fa: number, fb: number) => (f: number): V3 | null => (f >= fa && f < fb ? [b[0] - a[0], 0, b[2] - a[2]] : null);

// Every beat lands on a word of the script (frame = word time x 30), 2 frames early.
const CAST: Record<number, Role[]> = {
  1: [{ id: 1, o: "tino", at: [-1.1, 0, -10.5], beats: [
    { f: 0, expr: "smile_closed", prop: held("bag"), head: -4 }, { f: 32, expr: "grin", facing: 1, head: 5 }, // "$150 million"
    { f: 59, expr: "smile", facing: 0, head: 0 }, { f: 76, expr: "grin", facing: -1, head: -5 }, // "against tanks"
    { f: 95, expr: "smile_closed", facing: 0, head: 3 }] }], // he never notices
  2: [
    { id: 1, o: "tino", at: walkTo([-3.2, 0, -11], [-1.1, 0, -10.5], 147, 172), walk: moving([-3.2, 0, -11], [-1.1, 0, -10.5], 147, 172), from: 147, until: 183, beats: [{ f: 147, expr: "smile", prop: held("bag") }, { f: 172, expr: "grin", head: 5 }] },
    { id: 2, o: "tino", at: [-0.5, 0, -10.8], from: 253, beats: [{ f: 253, expr: "smile", pose: "point", look: 1, head: -5 }, { f: 262, expr: "smile_closed", pose: "hips", head: 0 }, { f: 285, expr: "grin", pose: "hips", head: 5 }] },
  ],
  3: [
    { id: 3, o: "clerk", at: [0.05, 0.1, 0.05], beats: [{ f: 306, expr: "neutral", prop: held("receipt"), head: -3 }, { f: 335, expr: "stern", prop: held("receipt"), write: true, look: 1, head: 6 }, { f: 372, expr: "smile", prop: held("receipt"), head: 0 }, { f: 401, expr: "smile", prop: held("receipt"), facing: -1 }] },
    { id: 4, o: "banker", at: [-1.05, 0, -1.6], from: 401, beats: [{ f: 401, expr: "grin", prop: held("cash"), facing: 1 }, { f: 430, expr: "laugh", prop: held("cash"), facing: 1, head: 6 }] },
  ],
  4: [
    { id: 5, o: "inspector", at: (f) => (f < 600 ? [0.5, 0, -10.6] : [1.15, 0, -13.2]), beats: [{ f: 456, expr: "neutral", prop: held("clipboard"), look: 0 }, { f: 480, expr: "smile", prop: held("clipboard"), head: 6, look: 1 }, { f: 510, expr: "neutral", prop: held("clipboard"), head: -8, look: 1 }, { f: 600, expr: "smile", prop: held("clipboard"), head: -10, look: 1 }, { f: 628, expr: "smile_closed", prop: held("clipboard"), write: true, head: 8 }] },
    { id: 6, o: "guy", at: (f) => (f < 562 ? climb(f) : f < 596 ? lerp3([-3.6, TANK_H + 0.3, -6.4], [-2.1, TANK_H + 0.72, -3.7], clamp01((f - 562) / 14)) : lerp3([-2.1, TANK_H + 0.72, -3.7], [-1.4, TANK_H + 0.26, -6.05], clamp01((f - 596) / 12))), from: 505, beats: [{ f: 505, expr: "neutral", pose: "climb" }, { f: 574, expr: "smile", pose: "point", head: 5 }, { f: 600, expr: "laugh", pose: "cup" }] },
  ],
  5: [{ id: 3, o: "clerk", at: [0.05, 0.1, 0.05], beats: [{ f: 654, expr: "neutral", prop: held("phone"), head: 4 }, { f: 684, expr: "nervous", prop: held("phone"), head: 8, look: -1 }, { f: 715, expr: "shock", prop: held("phone"), head: -3 }] }],
  6: [
    { id: 5, o: "inspector", at: [-1.15, 0, -10.4], beats: [{ f: 744, expr: "nervous", prop: held("clipboard"), facing: 1, head: 5 }, { f: 762, expr: "shock", prop: held("clipboard"), facing: 1, tilt: 4 }] },
    { id: 7, o: "inspector2", at: [1.05, 0, -9.9], beats: [{ f: 744, expr: "stern", prop: held("bucket"), facing: -1 }, { f: 765, expr: "shock", prop: held("bucket"), facing: -1, tilt: -4 }] },
  ],
  7: [{ id: 3, o: "clerk", at: [0.05, 0.1, 0.05], beats: [{ f: 801, expr: "neutral", pose: "shrug", head: 0 }, { f: 822, expr: "smile_closed", pose: "shrug", head: 8 }] }],
  8: [
    { id: 1, o: "tino", at: walkTo([2.4, 0, -2.5], [0.95, 0, -2.5], 855, 882), walk: moving([2.4, 0, -2.5], [0.95, 0, -2.5], 855, 882), beats: [{ f: 855, expr: "grin", pose: "hips" }, { f: 880, expr: "smile_closed", pose: "hips", head: 6 }, { f: 925, expr: "laugh", pose: "panic", head: -5 }] },
    { id: 3, o: "clerk", at: [0.05, 0.1, 0.05], beats: [{ f: 855, expr: "smile", prop: held("receipt"), write: true, head: 5 }] },
  ],
  9: [
    { id: 8, o: "official", at: [1.1, 0, -19], beats: [{ f: 948, expr: "neutral", prop: held("clipboard"), head: 4, facing: -1, look: -1 }, { f: 985, expr: "nervous", prop: held("clipboard"), facing: -1, head: -10, look: -1 }, { f: 1010, expr: "shock", prop: held("clipboard"), facing: -1, tilt: 5 }] },
    { id: 1, o: "tino", at: [-1.4, 0, -17.5], beats: [{ f: 948, expr: "smile_closed", pose: "hips" }, { f: 1000, expr: "grin", pose: "hips", head: 7, facing: 1 }] },
  ],
  12: [{ id: 5, o: "inspector", at: [-2.2, TANK_H + 0.42, -0.9], scale: 0.95, beats: [{ f: 1218, expr: "smile", prop: held("jar") }, { f: 1350, expr: "smile_closed", prop: held("jar"), head: 6 }] }],
  13: [
    { id: 17, o: "inspector", at: [-2.2, TANK_H + 0.42, -0.9], scale: 0.95, until: 1400, beats: [{ f: 1380, expr: "smile_closed", prop: held("jar"), head: 6 }] },
    { id: 5, o: "inspector", at: walkTo([2, 0, -14], [15.5, 0, -14], 1400, 1488), walk: [1, 0, 0], from: 1400, beats: [{ f: 1400, expr: "smile" }] },
    { id: 6, o: "guy", at: [8.1, 0, -4.2], beats: [{ f: 1380, expr: "grin", pose: "climb" }, { f: 1440, expr: "laugh", pose: "climb", head: 6 }] },
  ],
  14: [
    { id: 9, o: "broker", at: [-1.15, 0, -3], beats: [{ f: 1488, expr: "neutral", facing: 1, head: 3 }, { f: 1544, expr: "nervous", head: -6 }, { f: 1558, expr: "shock", pose: "panic" }] },
    { id: 10, o: "broker2", at: [1.2, 0, -2.2], beats: [{ f: 1488, expr: "smile", prop: held("receipt"), facing: -1 }, { f: 1558, expr: "shock", prop: held("receipt"), tilt: 5 }] },
  ],
  15: [
    { id: 1, o: "tino", at: walkTo([0, 0, -10.5], [3.4, 0, -11], 1606, 1630), walk: moving([0, 0, -10.5], [3.4, 0, -11], 1606, 1630), until: 1632, beats: [{ f: 1576, expr: "nervous", pose: "pockets", head: -5 }, { f: 1600, expr: "shock", pose: "pockets", head: 5 }] },
    { id: 11, o: "creditor", at: [-0.95, 0, -9.7], beats: [{ f: 1576, expr: "stern", prop: held("wrench"), facing: 1 }, { f: 1622, expr: "stern", prop: held("wrench"), head: 5 }, { f: 1640, expr: "neutral", prop: held("wrench"), tilt: 7 }] },
    { id: 12, o: "creditor2", at: [1.05, 0, -9.7], from: 1622, beats: [{ f: 1622, expr: "neutral", prop: held("clipboard"), facing: -1 }, { f: 1644, expr: "shock", prop: held("clipboard"), tilt: -6 }] },
  ],
  16: [
    { id: 12, o: "creditor2", at: [1.05, 0, -9.7], beats: [{ f: 1653, expr: "shock", pose: "panic", tilt: 6 }, { f: 1684, expr: "neutral", prop: held("bigreceipt"), head: 0 }, { f: 1720, expr: "nervous", prop: held("bigreceipt"), head: -6 }] },
    { id: 11, o: "creditor", at: walkTo([-0.95, 0, -9.7], [-2.6, 0, -10.2], 1653, 1668), beats: [{ f: 1653, expr: "shock", pose: "panic", tilt: -10 }] },
  ],
  17: [
    { id: 11, o: "creditor", at: walkTo([-2.6, 0, -10.2], [-1.65, 0, -10.2], 1748, 1768), walk: moving([-2.6, 0, -10.2], [-1.65, 0, -10.2], 1748, 1768), beats: [{ f: 1748, expr: "pained", prop: held("jar"), head: -4 }, { f: 1780, expr: "dazed", prop: held("jar"), head: 8 }] },
    { id: 12, o: "creditor2", at: [1.05, 0, -9.7], beats: [{ f: 1748, expr: "nervous", prop: held("bigreceipt") }] },
    { id: 1, o: "tino", at: walkTo([3.6, 0, -9.4], [-0.15, 0, -9.4], 1748, 1782), walk: moving([3.6, 0, -9.4], [-0.15, 0, -9.4], 1748, 1782), beats: [{ f: 1748, expr: "nervous", pose: "shrug", facing: -1 }, { f: 1786, expr: "pained", pose: "shrug", head: 7 }] },
  ],
  18: [
    { id: 9, o: "broker", at: [-1.3, 0, -3], beats: [{ f: 1806, expr: "shock", pose: "panic" }, { f: 1850, expr: "pained", pose: "panic", head: 5 }] },
    { id: 10, o: "broker2", at: [1.45, 0, -2.2], beats: [{ f: 1806, expr: "nervous", prop: held("phone"), facing: -1 }, { f: 1850, expr: "shock", prop: held("phone") }] },
    { id: 13, o: "banker", at: [0.4, 0, -3.2], beats: [{ f: 1806, expr: "stern", pose: "hips" }, { f: 1860, expr: "pained", pose: "shrug", tilt: 3 }] },
  ],
  19: [
    { id: 14, o: "young", at: walkTo([2.6, 0, -3.2], [0.95, 0, -3.2], 1881, 1915), walk: moving([2.6, 0, -3.2], [0.95, 0, -3.2], 1881, 1915), beats: [{ f: 1881, expr: "neutral", prop: held("notebook") }, { f: 1925, expr: "smile", prop: held("notebook"), write: true, facing: -1, look: -1 }] },
    { id: 15, o: "waiter", at: [-1.05, 0, 1.0], beats: [{ f: 1881, expr: "smile", facing: 1 }, { f: 2000, expr: "grin", pose: "point", facing: 1 }] },
    { id: 16, o: "diner", at: [-0.1, 0, -1.2], beats: [{ f: 1881, expr: "smile_closed", prop: held("card"), facing: -1 }, { f: 1985, expr: "smile", prop: held("card"), facing: -1, head: 5 }] },
  ],
  20: [
    { id: 14, o: "young", at: [1.4, 0, -3], beats: [{ f: 2025, expr: "smile", prop: held("cash"), facing: -1 }, { f: 2066, expr: "smile_closed", prop: held("notebook"), head: -6, look: -1 }, { f: 2108, expr: "grin", pose: "hips", head: -8 }] },
    { id: 9, o: "broker", at: [0, 0, -1.8], beats: [{ f: 2025, expr: "neutral", prop: held("receipt"), facing: 1 }, { f: 2052, expr: "smile", prop: held("receipt"), facing: 1 }, { f: 2104, expr: "shock", prop: held("receipt") }] },
  ],
  21: [{ id: 14, o: "young", at: [0, TANK_H + 0.05, -6.9], sit: true, beats: [{ f: 2135, expr: "smile_closed", prop: held("jar") }, { f: 2166, expr: "smile", prop: held("jar"), head: 6, look: 1 }, { f: 2222, expr: "grin", prop: held("jar"), head: -4 }] }],
};

// ---------------- effect cards ----------------
const label = (t: string, bg: string, fg: string, w: number, h: number, size: number) => (p: Pen) => {
  const g = p.g;
  p.poly([[8, 8], [w - 8, 8], [w - 8, h - 8], [8, h - 8]], bg, 12);
  g.fillStyle = fg; g.font = `900 ${size}px Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
  t.split("\n").forEach((s, i, all) => g.fillText(s, w / 2, h / 2 + (i - (all.length - 1) / 2) * size * 1.12));
};
const bubble = (t: string) => (p: Pen) => {
  const g = p.g;
  p.ell(300, 130, 280, 118, "#ffffff", 12);
  p.poly([[190, 228], [120, 300], [260, 240]], "#ffffff", 0);
  p.stroke([[190, 236], [120, 300], [260, 240]], 10);
  g.fillStyle = INK; g.font = "900 84px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, 300, 132);
};
const receiptFly = (p: Pen) => {
  p.poly([[10, 10], [230, 10], [230, 150], [10, 150]], "#fbf4d8", 8);
  const g = p.g; g.fillStyle = "#22508f"; g.font = "900 32px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("RECEIPT", 120, 44);
  for (const y of [78, 100, 122]) p.stroke([[34, y], [206, y]], 5);
};
/** a jet of seawater leaving a seam, on a 500 x 700 canvas, arcing down to the right; t scrolls the highlights */
const jet = (p: Pen, t: number) => {
  const path = (o: number): [number, number][] => Array.from({ length: 24 }, (_, i) => { const u = i / 23; return [60 + 340 * u + o, 40 + 620 * u * u]; });
  p.line(path(0), "#58b6ee", 46);
  p.line(path(0), "#9fdcff", 18, false);
  for (let i = 0; i < 6; i++) {
    const u = (i / 6 + t) % 1, x = 60 + 340 * u, y = 40 + 620 * u * u;
    p.ell(x + 22 * Math.sin(i * 2.1), y, 11, 15, "#ffffff", 3);
  }
};
const cashNote = (p: Pen) => {
  p.poly([[8, 8], [192, 8], [192, 92], [8, 92]], "#79bb62", 7);
  p.ell(100, 50, 26, 26, "#dff0c8", 4);
  const g = p.g; g.fillStyle = "#2d6a2d"; g.font = "900 40px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("$", 100, 52);
};
const fish = (p: Pen) => {
  p.ell(120, 80, 84, 46, "#f0883a", 9);
  p.poly([[196, 80], [250, 36], [250, 124]], "#f0883a", 9);
  p.dot(82, 68, 11); p.dot(79, 66, 3, "#fff");
};
const steam = (p: Pen, t: number) => fxPuff(p, t);
/** the price board: the line runs to `u`; pts are x, y in 0..1 with y up */
const board = (title: string, sub: string, pts: [number, number][], u: number, col: string) => (p: Pen) => {
  const g = p.g, W = 900, H = 860, X = (x: number) => 70 + x * (W - 140), Y = (y: number) => 780 - y * 520;
  g.fillStyle = "#17202a"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#f7e9b0"; g.font = "900 76px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(title, W / 2, 70);
  g.fillStyle = "#b9c6d2"; g.font = "700 40px Arial, sans-serif"; g.fillText(sub, W / 2, 136);
  g.strokeStyle = "rgba(180,200,220,.2)"; g.lineWidth = 3;
  for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(70, Y(i / 4)); g.lineTo(W - 70, Y(i / 4)); g.stroke(); }
  const seg: [number, number][] = [];
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i];
    if (x > u) { const [x0, y0] = pts[i - 1]; seg.push([X(u), Y(y0 + ((y - y0) * (u - x0)) / (x - x0))]); break; }
    seg.push([X(x), Y(y)]);
  }
  g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = col; g.lineWidth = 15; g.beginPath();
  seg.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
  if (seg.length) { const [x, y] = seg[seg.length - 1]; g.fillStyle = col; g.beginPath(); g.arc(x, y, 18, 0, 7); g.fill(); }
};
const OIL_LINE: [number, number][] = [[0, 0.5], [0.25, 0.62], [0.5, 0.74], [0.7, 0.92], [1, 0.08]];
const AXP_DOWN: [number, number][] = [[0, 0.9], [0.3, 0.86], [0.6, 0.5], [1, 0.36]];
const AXP_UP: [number, number][] = [[0, 0.1], [0.3, 0.16], [0.55, 0.3], [0.8, 0.62], [1, 0.95]];

const addFx = (id: number, f: number, out: Stage) => {
  const push = (key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, extra: Partial<Stage["fx"][number]> = {}) =>
    out.fx.push({ key, cw, ch, draw, x, y, z, w, h, ...extra });
  const pop = (a: number, n = 6) => smooth((f - a) / n);
  if (id === 1 && f >= 32) { // "$150 million": the notes come down round him
    for (let i = 0; i < 16; i++) {
      const u = ((f - 32) / 46 + hh(i, 2)) % 1;
      push("note", 200, 100, cashNote, -3 + 4.4 * hh(i, 3), 6.2 - 6.1 * u, -11.2 - hh(i, 4), 0.46, 0.23, { rot: Math.sin(u * 8 + i) * 0.8 });
    }
  }
  if (id === 3 && f >= 425) { // the cash crosses to the man with the receipt
    const u = smooth((f - 425) / 16);
    if (u < 1) push("note", 200, 100, cashNote, -0.75 + 0.75 * u, 1.3 + 0.25 * Math.sin(u * 3.14), -1.4 + 0.5 * u, 0.42, 0.21);
  }
  if (id === 20 && f >= 2046 && f < 2066) {
    const u = smooth((f - 2046) / 18);
    push("note", 200, 100, cashNote, 1.05 - 0.9 * u, 1.25 + 0.25 * Math.sin(u * 3.14), -2.6 + 0.6 * u, 0.42, 0.21);
  }
  if (id === 1 && f >= 95) { // "seawater": a seam of the tank lets go
    const u = q(((f - 95) / 14) % 1, 30), g = smooth((f - 95) / 5);
    push(`jet${u}`, 500, 700, (p) => jet(p, u), -3.2, 5.2 - 2.6 * g, -7.5, 3.8 * g, 5.3 * g);
    if (f < 104) { const b = q((f - 95) / 9, 30); push(`burst${b}`, 500, 500, (p) => fxBurst(p, b), -2.2, 5.2, -7.2, 2.2, 2.2); }
    const a = (f - 95) / 30;
    push("fish", 260, 160, fish, -2.6 - 1.4 * a, 5.3 + 2.8 * a - 7 * a * a, -7.4, 0.8, 0.5, { rot: a * 5 });
  }
  if (id === 4 && f >= 558 && f < 600) { // the tape goes down the hatch
    const n = clamp01((f - 560) / 18);
    push("tape", 60, 600, (p) => p.poly([[14, 0], [46, 0], [46, 600], [14, 600]], "#f5c332", 4), -1.15, TANK_H + 2.6 - 0.6 * n, -3.4, 0.14, 0.4 + 1.2 * n);
  }
  if (id === 4 && f >= 604) { const k = pop(604, 5); push("bub90", 600, 320, bubble("90% FULL!"), -3.4, TANK_H + 3.4, -6.05, 6.2 * k, 3.3 * k); }
  if (id === 5 && f >= 684) { const k = pop(684, 5); push("bubWater", 600, 320, bubble("WATER?"), 0.06, 2.3, -0.3, 1.15 * k, 0.61 * k); }
  if (id === 6) { // water runs from the valve into the bucket
    const u = q(((f - 744) / 14) % 1, 30);
    push(`jet${u}`, 500, 700, (p) => jet(p, u), -0.45, 0.8, -8.9, 1.1, 1.55, { rot: 0 });
  }
  if (id === 7 || (id === 8 && f < 880)) { // the report on the desk, and the steam pipe in the corner
    const k = pop(801, 5);
    push("report", 900, 640, label("REPORT\n \nWATER IN TANKS:\nBROKEN\nSTEAM PIPES", "#fbf4d8", "#241726", 900, 640, 88), 0, 0.89, -0.95, 1.08 * k, 0.77 * k, { flat: true, rot: Math.PI });
    const u = q(((f - 801) / 22) % 1, 30);
    push(`puff${u}`, 300, 300, (p) => steam(p, u), 0.45, 1.25, -1.2, 0.55, 0.55, { soft: true });
  }
  if (id === 8) { // receipts rain down
    for (let i = 0; i < 14; i++) {
      const u = ((f - 855) / 44 + hh(i, 2)) % 1;
      push("receiptFly", 240, 160, receiptFly, -3.4 + 7 * hh(i, 3), 3.4 - 3.4 * u, -1.6 - hh(i, 5) * 1.8, 0.52, 0.34, { rot: Math.sin(u * 7 + i) * 0.7 });
    }
  }
  if (id === 10 || id === 12 || (id === 13 && f < 1410)) { // bubbles rise, and shrink away as the camera leaves; the depth rods come up on their words
    const size = id === 13 ? 0.34 * clamp01((1410 - f) / 30) : 0.34;
    for (let i = 0; i < 8; i++) {
      const u = ((f / 80 + hh(i, 2)) % 1);
      push("bub", 100, 100, (p) => p.ell(50, 50, 38, 38, "rgba(210,240,255,0.35)", 6), -6 + 12 * hh(i, 3), 1 + 13.6 * u, -0.1, size, size);
    }
  }
  if (id === 12 && f >= 1248 && f < 1330) { const k = pop(1248, 7); push("rod40", 560, 300, label("40 FEET OF\nSEAWATER", "#ffffff", "#123f9e", 560, 300, 86), 1.6, 7.2, -0.3, 6 * k, 3.2 * k); }
  if (id === 12 && f >= 1286 && f < 1330) { const k = pop(1286, 7); push("rod2", 560, 180, label("2 FEET OF OIL", "#fff0b0", "#7a4a00", 560, 180, 70), 1.6, 13.3, -0.3, 5.4 * k, 1.75 * k); }
  if (id === 13) { // the same oil, moving through the pipe
    for (let i = 0; i < 7; i++) {
      const u = ((f - 1380) / 34 + i / 7) % 1, x = 5.4 + 9.2 * u;
      push("glob", 100, 100, (p) => p.ell(50, 50, 40, 34, "#ffd23a", 6), x, 3.2, -2.85, 0.5, 0.45);
    }
  }
  if (id === 14) { const u = q(clamp01((f - 1488) / 66), 60); push(`bOil${u}`, 900, 860, board("SOYBEAN OIL", "NOVEMBER 1963", OIL_LINE, 0.25 + 0.75 * u, "#ff5a48"), 0, 4.2, 3.6, 6.2, 5.92, { wall: true }); }
  if (id === 18) { const u = q(clamp01((f - 1806) / 56), 60); push(`bDown${u}`, 900, 860, board("AMERICAN EXPRESS", "STOCK PRICE", AXP_DOWN, 0.1 + 0.9 * u, "#ff5a48"), 0, 4.2, 3.6, 6.2, 5.92, { wall: true }); }
  if (id === 20) { const u = q(clamp01((f - 2062) / 62), 60); push(`bUp${u}`, 900, 860, board("AMERICAN EXPRESS", "STOCK PRICE", AXP_UP, 0.06 + 0.94 * u, "#4cd964"), 0, 4.2, 3.6, 6.2, 5.92, { wall: true }); }
  if (id === 15 || id === 16 || id === 17) { // the creditors' lamps: a warm pool on the tank at night
    push("lampPool", 512, 512, (p) => {
      const g = p.g, r = g.createRadialGradient(256, 256, 20, 256, 256, 250);
      r.addColorStop(0, "rgba(255,205,120,0.4)"); r.addColorStop(0.55, "rgba(255,180,90,0.14)"); r.addColorStop(1, "rgba(255,170,80,0)");
      g.fillStyle = r; g.fillRect(0, 0, 512, 512);
    }, 0, 2.2, -7.05, 7, 7, { wall: true, soft: true });
  }
  if (id === 15 && f >= 1640) { const u = q((f - 1640) / 13, 30); if (u <= 1) push(`burst${u}`, 500, 500, (p) => fxBurst(p, u), 0, 1.6, -8.8, 1.8, 1.8); }
  if (id === 16 && f < 1684) { // the valve goes: seawater over everyone
    const u0 = q(((f - 1648) / 12) % 1, 30);
    push(`jet${u0}`, 500, 700, (p) => jet(p, u0), -1.5, 0.9, -9.2, 3.2, 3);
    for (const [x, s] of [[-2.4, 3.2], [1.6, 2.4]] as const) {
      const u = q(((f - 1648) / 18 + x * 0.3 + 2) % 1, 30);
      push(`splash${u}`, 800, 800, (p) => fxSplash(p, u), x, s * 0.42, -9.2, s, s);
    }
    const a = (f - 1648) / 26;
    push("fish", 260, 160, fish, 0.8 + 3 * a, 1.4 + 3.2 * a - 4.5 * a * a, -8.7, 0.75, 0.46, { rot: -a * 4 });
  }
  if (id === 17 && f >= 1766) {
    const k = pop(1766, 6);
    push("found", 640, 240, label("FOUND:\nABOUT 110 MILLION", "#fff0b0", "#241726", 640, 240, 58), -1, 2.85, -10.1, 1.55 * k, 0.58 * k);
    const u = q((f / 26) % 1, 30); push(`stars${u}`, 420, 210, (p) => fxStars(p, u), -1.65, 2.35, -10.05, 0.7, 0.35);
  }
  if (id === 21 && f >= 2182) { // a last small spray from the tank's seam, far below
    const u = q(((f - 2182) / 18) % 1, 30); push(`splash${u}`, 800, 800, (p) => fxSplash(p, u), 0, 1.5, -8, 3.2, 3.2);
  }
};

// ---------------- one frame ----------------
/** merged beats up to frame f; tilts ease over 5 frames, faces and props swap at once (the blink hides the swap) */
const beatAt = (r: Role, f: number) => {
  const now = f + LEAD * FPS;
  let cur: Beat = { f: 0 }, tilt = 0, head = 0;
  for (const b of r.beats) {
    if (now < b.f) break;
    const k = smooth((now - b.f) / 5);
    tilt += ((b.tilt ?? 0) - tilt) * k; head += ((b.head ?? 0) - head) * k;
    cur = b;
  }
  return { ...cur, tilt, head };
};

export const stageAt = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, s = SHOTS[id - 1], t = f / FPS;
  setLight(s.light);
  findSun(cam, SUN);
  for (const r of CAST[id] ?? []) {
    if ((r.from !== undefined && f < r.from) || (r.until !== undefined && f >= r.until)) continue;
    const [x, y, z] = typeof r.at === "function" ? r.at(f) : r.at;
    const o = O[r.o], who: Who = { i: r.id, o, okey: r.o }, b = beatAt(r, f);
    const dir = typeof r.walk === "function" ? r.walk(f) : r.walk ?? null;
    const swaps = r.beats.slice(1).map((v) => v.f / FPS);
    const blink = lidAt(t, r.id, swaps);
    const phase = q((t * 1.25 + hh(r.id)) % 1, 120);
    const fo: FrontOpts = { mode: r.sit ? "sit" : dir ? "stroll" : "stand", expr: b.expr ?? "neutral", look: b.look ?? 0, blink, prop: b.prop ?? null, facing: b.facing ?? 0, tilt: b.tilt, headTilt: b.head,
      pose: b.pose ?? undefined, phase, write: b.write ? q(t, 30) : undefined };
    const so: SideOpts = { mode: "march", phase, expr: b.expr ?? "neutral", blink, stomp: 0.8, stride: 0.75 };
    const view = dir ? viewOf(cam, x, z, dir[0], dir[2]) : { side: false, mirror: false };
    out.places.push(person(cam, who, x, y, z, view, fo, so, r.scale ?? 1));
    if (y < 1) blob(out, x, y, z, r.scale ?? 1);
  }
  addFx(id, f, out);
  return out;
};
