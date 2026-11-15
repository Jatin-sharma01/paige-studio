// Cast, acting beats and the cards they hold for The Emu War. Every beat is tied to a spoken word. The people are generic cartoons of Western Australia in
// 1932: veteran farmers, soldiers and Major Meredith. The emus are drawn in 3D and behave as the script says (they walk, scatter, split into small groups).
// Text lives on the cards: the price chart, the calendar page, the estimate, the bounty. Nothing is shown hurt; the emus that "fall" lie down.
import * as THREE from "three";
import { Pen, Expr, FrontOpts, Outfit, Pose, Prop, SideOpts, SKINS, fxPuff } from "./toon";
import { CamInfo, FPS, LEAD, Stage, Who, blob, findSun, hh, lidAt, person, q, setLight, viewOf } from "./cast";
import { SHOTS, V3, at, clamp01, smooth } from "./story";

const SUN = new THREE.Vector3();
const O: Record<string, Outfit> = {
  sol1: { jacket: "#c0aa6a", pants: "#8a7a50", boots: "#4a3426", hat: "cap", cap: "#a8985a", skin: SKINS[0] },
  sol2: { jacket: "#b8a060", pants: "#7a6a48", boots: "#4a3426", hat: "cap", cap: "#9a8a5a", build: "stout", skin: SKINS[2] },
  meredith: { jacket: "#c8b070", pants: "#8a7a50", boots: "#3a2a22", hat: "fedora", cap: "#b0a070", moustache: "#4a3020", belt: "#6a4a2a", skin: SKINS[1] },
  farmer1: { jacket: "#c8704a", pants: "#4a5a7a", boots: "#4a3426", hat: "cap", cap: "#e8c870", skin: SKINS[0] },
  farmer2: { jacket: "#6f9ab8", pants: "#5a4a6a", boots: "#4a3426", hat: "cap", cap: "#d8b868", build: "stout", skin: SKINS[3] },
  farmerR: { jacket: "#a08a4a", pants: "#4a5a7a", boots: "#4a3426", hat: "cap", cap: "#e8c870", rifle: true, skin: SKINS[2] },
};
type Beat = { f: number; expr?: Expr; prop?: Prop; pose?: Pose | null; tilt?: number; head?: number; facing?: -1 | 0 | 1; look?: number; write?: boolean };
type Role = { id: number; o: keyof typeof O; at: V3 | ((f: number) => V3); from?: number; until?: number; beats: Beat[]; walk?: V3 | ((f: number) => V3 | null); scale?: number;
  roll?: number | ((f: number) => number); shut?: boolean | ((f: number) => boolean) };
const lerp3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const walkTo = (a: V3, b: V3, fa: number, fb: number) => (f: number) => lerp3(a, b, clamp01((f - fa) / (fb - fa)));
const moving = (a: V3, b: V3, fa: number, fb: number) => (f: number): V3 | null => (f >= fa && f < fb ? [b[0] - a[0], 0, b[2] - a[2]] : null);
const S = SHOTS;
const W = at;

const CAST: Record<number, Role[]> = {
  1: [
    { id: 1, o: "sol1", at: [-1.15, 0, -3.2], beats: [{ f: 0, expr: "grin", facing: 1 }, { f: W("walked"), expr: "pained", pose: "shrug", facing: 1 }] },
    { id: 2, o: "sol2", at: [1.15, 0, -3.2], beats: [{ f: 0, expr: "grin", facing: -1 }, { f: W("walked"), expr: "dazed", facing: -1 }] },
  ],
  2: [
    { id: 3, o: "farmer1", at: [0.4, 0, -1.0], beats: [{ f: S[1].a, expr: "neutral" }, { f: W("wheat"), expr: "smile_closed", pose: "hips" }, { f: W("depression"), expr: "pained", pose: "shrug" }] },
    { id: 4, o: "farmer2", at: [-0.7, 0, -1.2], beats: [{ f: S[1].a, expr: "neutral", facing: 1 }, { f: W("depression"), expr: "nervous", facing: 1 }] },
  ],
  3: [],
  4: [
    { id: 5, o: "meredith", at: [0.1, 0, 0.0], beats: [{ f: S[3].a, expr: "stern" }, { f: W("major"), expr: "smile_closed", pose: "hips" }, { f: W("rounds"), expr: "grin", pose: "hips" }] },
    { id: 1, o: "sol1", at: [-1.0, 0, 0.2], beats: [{ f: S[3].a, expr: "neutral", facing: 1 }] },
    { id: 2, o: "sol2", at: [1.2, 0, 0.2], beats: [{ f: S[3].a, expr: "neutral", facing: -1 }] },
  ],
  5: [
    { id: 1, o: "sol1", at: [-2.0, 0, -2.4], beats: [{ f: S[4].a, expr: "stern", facing: 1 }, { f: W("fire"), expr: "grin", pose: "hips", facing: 1 }, { f: W("fall"), expr: "shock", facing: 1 }] },
    { id: 2, o: "sol2", at: [2.0, 0, -2.4], beats: [{ f: S[4].a, expr: "stern", facing: -1 }, { f: W("fire"), expr: "grin", facing: -1 }, { f: W("fall"), expr: "shock", facing: -1 }] },
  ],
  6: [
    { id: 1, o: "sol1", at: [-2.0, 0, -1.4], beats: [{ f: S[5].a, expr: "stern", facing: 1 }, { f: W("jams"), expr: "shock", pose: "panic", facing: 1 }, { f: W("scatter"), expr: "dazed", facing: 1 }] },
    { id: 2, o: "sol2", at: [2.0, 0, -1.2], beats: [{ f: S[5].a, expr: "stern", facing: -1 }, { f: W("jams"), expr: "pained", pose: "shrug", facing: -1 }, { f: W("scatter"), expr: "dazed", facing: -1 }] },
  ],
  7: [
    { id: 5, o: "meredith", at: [0.3, 0, -1.0], beats: [{ f: S[6].a, expr: "pained" }, { f: W("troops"), expr: "stern", pose: "show" }, { f: W("estimates"), expr: "nervous", pose: "shrug" }] },
    { id: 1, o: "sol1", at: [-0.8, 0, -1.2], beats: [{ f: S[6].a, expr: "dazed", facing: 1 }] },
  ],
  8: [
    { id: 3, o: "farmer1", at: [0.2, 0, -0.8], from: W("like") - 70, beats: [{ f: 0, expr: "smile_closed", pose: "show" }] },
  ],
  9: [
    { id: 5, o: "meredith", at: walkTo([0.2, 0, -1.0], [0.2, 0, 14], S[8].a, S[9].a), walk: moving([0.2, 0, -1.0], [0.2, 0, 14], S[8].a, S[9].a), beats: [{ f: S[8].a, expr: "pained" }] },
    { id: 1, o: "sol1", at: walkTo([-1.0, 0, -1.4], [-1.0, 0, 15], S[8].a, S[9].a), walk: moving([-1.0, 0, -1.4], [-1.0, 0, 15], S[8].a, S[9].a), beats: [{ f: S[8].a, expr: "dazed" }] },
    { id: 2, o: "sol2", at: walkTo([1.2, 0, -1.4], [1.2, 0, 15], S[8].a, S[9].a), walk: moving([1.2, 0, -1.4], [1.2, 0, 15], S[8].a, S[9].a), beats: [{ f: S[8].a, expr: "dazed" }] },
  ],
  10: [
    { id: 6, o: "farmerR", at: [0.5, 0, -1.0], beats: [{ f: S[9].a, expr: "smile_closed" }, { f: W("did"), expr: "grin", pose: "hips" }] },
    { id: 4, o: "farmer2", at: [-0.7, 0, -1.1], beats: [{ f: S[9].a, expr: "smile_closed", facing: 1 }, { f: W("did"), expr: "grin", facing: 1 }] },
  ],
};
/** the Lewis guns and the ammunition boxes: where world.ts puts them in each shot */
export const GUNS: Record<number, [number, number][]> = { 1: [[-1.0, -2.8], [1.0, -2.8]], 4: [[-0.8, -1.3], [0.9, -1.3]], 5: [[-0.7, -2.2], [0.7, -2.2]], 6: [[-0.2, -0.4], [0.9, -0.3]], 7: [[-1.2, -0.6]] };

// ---------------- the cards ----------------
const INKC = "#241726";
const txt = (p: Pen, s: string, x: number, y: number, size: number, col = INKC, font = "Arial, sans-serif") => {
  const g = p.g; g.fillStyle = col; g.font = `900 ${size}px ${font}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y);
};
/** a price chart falling: 420 x 320 */
const chart = (p: Pen) => {
  p.poly([[10, 10], [410, 10], [410, 310], [10, 310]], "#f4efe0", 9); txt(p, "WHEAT PRICE", 210, 46, 34);
  p.stroke([[50, 80], [50, 270], [380, 270]], 6, INKC); p.stroke([[60, 100], [140, 120], [210, 190], [290, 230], [370, 262]], 12, "#d4202a");
  p.stroke([[330, 232], [372, 264], [326, 270]], 10, "#d4202a");
};
/** a calendar page: 300 x 340 */
const calendar = (p: Pen) => {
  p.poly([[10, 10], [290, 10], [290, 330], [10, 330]], "#f6efdc", 9); p.poly([[10, 10], [290, 10], [290, 90], [10, 90]], "#b5302a", 9);
  txt(p, "NOVEMBER", 150, 50, 40, "#fff4dc"); txt(p, "8", 150, 210, 150, INKC); p.stroke([[150, 300], [150, 300]], 1, INKC);
};
/** the estimate: 380 x 200 */
const estimate = (p: Pen) => { p.poly([[10, 10], [370, 10], [370, 190], [10, 190]], "#f4efe0", 9); txt(p, "50 – 500", 190, 86, 74); txt(p, "died? nobody agrees", 190, 150, 28, "#7a2820"); };
/** spilled marbles and a hand's worth of them: 360 x 300 */
const marbles = (p: Pen) => {
  const cols = ["#d4482e", "#3f66a8", "#f0c040", "#5aa860", "#b070c8"];
  for (let i = 0; i < 16; i++) p.ell(50 + ((i * 53) % 260), 80 + ((i * 71) % 170), 24, 24, cols[i % 5], 5);
  p.stroke([[300, 40], [340, 150]], 12, INKC);
};
/** the bounty: 380 x 220 */
const bounty = (p: Pen) => { p.poly([[10, 10], [370, 10], [370, 210], [10, 210]], "#e8d9a8", 9); txt(p, "57,000+", 190, 90, 80, "#2f5a3a"); txt(p, "claimed", 190, 160, 34, "#7a2820"); };
/** a muzzle flash: 200 x 200 */
const flash = (p: Pen) => {
  const g = p.g; g.fillStyle = "#ffe27a"; g.strokeStyle = "#e8742a"; g.lineWidth = 8; g.beginPath();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283, r = i % 2 ? 40 : 92; g.lineTo(100 + Math.cos(a) * r, 100 + Math.sin(a) * r); }
  g.closePath(); g.fill(); g.stroke();
};

/** a clipboard with a sheet of paper, under the pen of someone who is writing: 240 x 300 */
const clipboard = (p: Pen) => {
  p.poly([[10, 10], [230, 10], [230, 290], [10, 290]], "#8a5a34", 9); p.poly([[28, 40], [212, 40], [212, 274], [28, 274]], "#fbf4d8", 5);
  p.poly([[86, 8], [154, 8], [154, 40], [86, 40]], "#8d949c", 5);
  for (let i = 0; i < 6; i++) p.stroke([[44, 78 + i * 32], [196, 78 + i * 32]], 4, "#b8ad94");
  p.stroke([[44, 78], [150, 78]], 5, "#241726"); p.stroke([[44, 110], [118, 110]], 5, "#241726");
};

const addFx = (id: number, f: number, out: Stage) => {
  const push = (key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, extra: Partial<Stage["fx"][number]> = {}) =>
    out.fx.push({ key, cw, ch, draw, x, y, z, w, h, ...extra });
  const pop = (a: number, n = 5) => smooth((f - a) / n);
  const t = f / FPS;
  if (id === 2 && f >= W("depression") - 6) push("chart", 420, 320, chart, 0.3, 1.9, -0.6, 1.0 * (0.6 + 0.4 * pop(W("depression") - 6, 8)), 0.76 * (0.6 + 0.4 * pop(W("depression") - 6, 8)), { soft: false });
  if (id === 5) { // each shot of the gun: a flash at the muzzle and a puff of smoke
    const f0 = at("fire");
    if (f >= f0 && f < f0 + 90) for (const [gx, gz] of GUNS[5]) if ((f - f0) % 6 < 2) push("flash", 200, 200, flash, gx, 0.75, gz + 1.35, 0.5, 0.5, { soft: false });
  }
  if (id === 6) {
    const jam = at("jams");
    if (f >= jam) { const u = q(Math.min(1, (f - jam) / 40), 30); push(`puff${u}`, 300, 300, (p) => fxPuff(p, u), GUNS[6][0][0], 1.0 + 0.6 * u, GUNS[6][0][1] + 0.6, 0.8 + 0.8 * u, 0.8 + 0.8 * u, { soft: true }); }
  }
  if (id === 7) {
    if (f >= W("by") - 4 && f < W("troops")) push("cal", 300, 340, calendar, 0.3, 1.9, -0.5, 0.5 * (0.6 + 0.4 * pop(W("by") - 4, 6)), 0.57 * (0.6 + 0.4 * pop(W("by") - 4, 6)), { soft: false });
    if (f >= W("estimates") - 4) push("est", 380, 200, estimate, 0.3, 2.0, -0.5, 0.8 * (0.6 + 0.4 * pop(W("estimates") - 4, 6)), 0.42 * (0.6 + 0.4 * pop(W("estimates") - 4, 6)), { soft: false });
  }
  if (id === 8 && f >= W("like") - 14) push("marb", 360, 300, marbles, -0.35, 0.95, -1.0, 0.5 * (0.6 + 0.4 * pop(W("like") - 14, 6)), 0.42 * (0.6 + 0.4 * pop(W("like") - 14, 6)), { soft: false });
  if (id === 10 && f >= W("bounty") - 4) push("bnty", 380, 220, bounty, 0.1, 2.0, -0.7, 0.85 * (0.6 + 0.4 * pop(W("bounty") - 4, 6)), 0.49 * (0.6 + 0.4 * pop(W("bounty") - 4, 6)), { soft: false });
  void t;
};

/** the person the shot is about (the first role of the shot): the camera leans toward them and the lens focuses on them */
export const subjectAt = (id: number, f: number): V3 | null => {
  const r = CAST[id]?.[0];
  if (!r) return null;
  if ((r.from !== undefined && f < r.from) || (r.until !== undefined && f >= r.until)) return null;
  const p = typeof r.at === "function" ? r.at(f) : r.at;
  return [p[0], p[1] + 1.3 * (r.scale ?? 1), p[2]];
};

/** where a role stands (chest height) in a shot, for the camera */
export const roleAt = (id: number, rid: number, f: number): V3 | null => {
  const r = CAST[id]?.find((x) => x.id === rid);
  if (!r) return null;
  if ((r.from !== undefined && f < r.from) || (r.until !== undefined && f >= r.until)) return null;
  const p = typeof r.at === "function" ? r.at(f) : r.at;
  return [p[0], p[1] + 1.3 * (r.scale ?? 1), p[2]];
};

// ---------------- one frame ----------------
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
    const shut = typeof r.shut === "function" ? r.shut(f) : !!r.shut;
    const blink = shut ? 1 : lidAt(t, r.id, r.beats.slice(1).map((v) => v.f / FPS));
    const phase = q((t * 1.25 + hh(r.id)) % 1, 120);
    const fo: FrontOpts = { mode: dir ? "stroll" : "stand", expr: b.expr ?? "neutral", look: b.look ?? 0, blink, prop: b.prop ?? null, facing: b.facing ?? 0, tilt: b.tilt, headTilt: b.head,
      pose: b.pose ?? undefined, phase, write: b.write ? q(t, 30) : undefined };
    const so: SideOpts = { mode: "march", phase, expr: b.expr ?? "neutral", blink, stomp: 0.8, stride: 0.75, prop: b.prop ?? null };
    const view = dir ? viewOf(cam, x, z, dir[0], dir[2]) : { side: false, mirror: false };
    const pl = person(cam, who, x, y, z, view, fo, so, r.scale ?? 1);
    if (r.roll !== undefined) pl.roll = typeof r.roll === "function" ? r.roll(f) : r.roll;
    out.places.push(pl);
    if (y < 1) blob(out, x, y, z, r.scale ?? 1);
  }
  addFx(id, f, out);
  return out;
};
