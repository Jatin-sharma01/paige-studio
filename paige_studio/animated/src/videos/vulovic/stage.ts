// Cast, acting beats and the cards they hold for The Man Who Sold the Eiffel Tower. Every beat is tied to a spoken word. The people are generic
// cartoons of a story told "reportedly": Victor Lustig (1925), his victim André Poisson, a forger, two dealers, a policeman and a second buyer.
// Text lives in the world: on the newspaper, the stationery and the signs. The headline, letterhead and watch are illustrative, not copies.
import * as THREE from "three";
import { Pen, Expr, FrontOpts, Outfit, Pose, Prop, SideOpts, SKINS } from "./toon";
import { CamInfo, FPS, LEAD, Stage, Who, blob, findSun, hh, lidAt, person, q, setLight, viewOf } from "./cast";
import { SHOTS, V3, at, clamp01, smooth, fallY, PLANE_Y, SIDE, BX } from "./story";

const SUN = new THREE.Vector3();
const O: Record<string, Outfit> = {
  vesna: { jacket: "#3f66a8", pants: "#3f66a8", boots: "#2a2a30", hat: "hair", hair: "#7a4a2a", dress: "#3f66a8", skin: SKINS[1] },
  medic: { jacket: "#6a7a4a", pants: "#4a5238", boots: "#3a2a22", hat: "cap", cap: "#5a6a3a", moustache: "#4a3020", build: "stout", skin: SKINS[0] },
  doctor: { jacket: "#f4f4f6", pants: "#5a6a8a", boots: "#e0e0e4", hat: "hair", hair: "#cfc8b8", glasses: true, tie: "#3f66a8", skin: SKINS[2] },
  vesna2: { jacket: "#b8627f", pants: "#b8627f", boots: "#2a2a30", hat: "hair", hair: "#2a1d24", dress: "#b8627f", skin: SKINS[0] },
};
type Beat = { f: number; expr?: Expr; prop?: Prop; pose?: Pose | null; tilt?: number; head?: number; facing?: -1 | 0 | 1; look?: number; write?: boolean };
type Role = { id: number; o: keyof typeof O; at: V3 | ((f: number) => V3); from?: number; until?: number; beats: Beat[]; walk?: V3 | ((f: number) => V3 | null); scale?: number; roll?: number | ((f: number) => number); shut?: boolean | ((f: number) => boolean); mode?: FrontOpts["mode"] };
const S = SHOTS;
const W = at;

const fall = (id: number): ((f: number) => V3) => (f) => [0, fallY(id, f), 10];
// Poses: never "show" without a drawn item. Words live on boards that stand in the world (or float beside the falling woman).
const VES: V3 = [0.2, 0, -0.4], SIT: V3 = [0.1, 0.05, -0.6], MED: V3 = [1.3, 0, -0.9], DOC: V3 = [0.2, 0, -0.5], BED: V3 = [0.9, 0.7, 0.8];
const vesFall = (id: number, e1: Expr, e2?: Expr, w2?: number): Role => ({ id: 1, o: "vesna", at: fall(id), mode: "fall", beats: [{ f: S[id - 1].a, expr: e1 }, ...(e2 && w2 ? [{ f: w2, expr: e2 }] : [])] });
const inCabin = (id: number, e: Expr, pose?: Pose, more: Beat[] = []): Role => ({ id: 1, o: "vesna", at: VES, beats: [{ f: S[id - 1].a, expr: e, pose, facing: 1 }, ...more] });

const CAST: Record<number, Role[]> = {
  1: [vesFall(1, "shock", "relief", W("lived"))],
  2: [vesFall(2, "shock")],
  3: [vesFall(3, "shock")],
  4: [vesFall(4, "shock", "relief", W("lived"))],
  5: [inCabin(5, "smile_closed", "pockets")],
  6: [inCabin(6, "smile_closed", "hips", [{ f: W("yugoslav"), expr: "smile", pose: "hips", facing: 1 }])],
  7: [inCabin(7, "neutral", "pockets", [{ f: W("goes"), expr: "shock", pose: "panic", facing: 1 }])],
  8: [inCabin(8, "nervous", "shrug")],
  11: [{ id: 1, o: "vesna", at: SIT, mode: "sit", shut: true, beats: [{ f: S[10].a, expr: "pained" }] }],
  12: [
    { id: 1, o: "vesna", at: SIT, mode: "sit", shut: true, beats: [{ f: S[11].a, expr: "pained" }] },
    { id: 2, o: "medic", at: MED, beats: [{ f: S[11].a, expr: "neutral", facing: -1 }, { f: W("hears"), expr: "shock", pose: "panic", facing: -1 }] },
  ],
  13: [
    { id: 1, o: "vesna", at: SIT, mode: "sit", shut: true, beats: [{ f: S[12].a, expr: "pained" }] },
    { id: 2, o: "medic", at: MED, beats: [{ f: S[12].a, expr: "stern", pose: "hips", facing: -1 }] },
  ],
  14: [{ id: 1, o: "vesna", at: SIT, mode: "sit", shut: true, beats: [{ f: S[13].a, expr: "pained" }] }],
  15: [{ id: 1, o: "vesna", at: SIT, mode: "sit", beats: [{ f: S[14].a, expr: "dazed" }] }],
  16: [vesFall(16, "dazed")],
  17: [vesFall(17, "dazed", "pained", W("pinned"))],
  20: [
    { id: 3, o: "doctor", at: DOC, beats: [{ f: S[19].a, expr: "neutral", facing: 1 }, { f: W("think"), expr: "stern", pose: "hips", facing: 1 }] },
    { id: 1, o: "vesna", at: BED, mode: "sit", shut: true, beats: [{ f: S[19].a, expr: "neutral" }] },
  ],
  21: [
    { id: 3, o: "doctor", at: DOC, beats: [{ f: S[20].a, expr: "stern", pose: "hips", facing: 1 }] },
    { id: 1, o: "vesna", at: BED, mode: "sit", shut: true, beats: [{ f: S[20].a, expr: "neutral" }] },
  ],
  22: [
    { id: 3, o: "doctor", at: DOC, beats: [{ f: S[21].a, expr: "relief", pose: "hips", facing: 1 }] },
    { id: 1, o: "vesna", at: BED, mode: "sit", shut: true, beats: [{ f: S[21].a, expr: "neutral" }] },
  ],
  23: [
    { id: 3, o: "doctor", at: DOC, beats: [{ f: S[22].a, expr: "smile_closed", pose: "hips", facing: 1 }, { f: W("highest"), expr: "grin", pose: "hips", facing: 1 }] },
    { id: 1, o: "vesna", at: BED, mode: "sit", beats: [{ f: S[22].a, expr: "smile_closed" }] },
  ],
  24: [{ id: 1, o: "vesna", at: [-0.5, 0, -0.5], beats: [{ f: S[23].a, expr: "smile_closed", facing: 1 }, { f: W("never"), expr: "pained", pose: "shrug", facing: 1 }] }],
  25: [
    { id: 1, o: "vesna", at: [-0.5, 0, -0.5], beats: [{ f: S[24].a, expr: "pained", pose: "shrug", facing: 1 }] },
    { id: 4, o: "vesna2", at: [0.8, 0, -0.4], beats: [{ f: S[24].a, expr: "neutral", facing: -1 }, { f: W("another"), expr: "grin", pose: "hips", facing: -1 }] },
  ],
};

// ---------------- the cards ----------------
const INKC = "#241726";
const txt = (p: Pen, s: string, x: number, y: number, size: number, col = INKC, font = "Arial, sans-serif") => {
  const g = p.g; g.fillStyle = col; g.font = `900 ${size}px ${font}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y);
};
/** a burst with a question mark or a bang: 260 x 260 */
const burst = (ch: string) => (p: Pen) => {
  const g = p.g; g.fillStyle = "#ffd25a"; g.strokeStyle = INKC; g.lineWidth = 8; g.beginPath();
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283, r = i % 2 ? 70 : 124; g.lineTo(130 + Math.cos(a) * r, 130 + Math.sin(a) * r); }
  g.closePath(); g.fill(); g.stroke(); txt(p, ch, 130, 134, 120, "#d4202a");
};
/** twenty-eight dots, twenty-seven gone grey, one lit: 420 x 200 */
const survivors = (p: Pen) => {
  p.poly([[10, 10], [410, 10], [410, 190], [10, 190]], "#fbf4d8", 8);
  for (let i = 0; i < 28; i++) p.ell(46 + (i % 14) * 27, 60 + Math.floor(i / 14) * 56, 10, 10, i === 27 ? "#e0a82a" : "#8a8498", 3);
  txt(p, "27 of 28", 210, 168, 30, INKC);
};
/** an injury list with a red tick for each: 320 x 280 */
const injuries = (n: number) => (p: Pen) => {
  p.poly([[10, 10], [310, 10], [310, 270], [10, 270]], "#fbf4d8", 8);
  ["SKULL", "LEGS", "PELVIS"].forEach((s, i) => { txt(p, s, 130, 60 + i * 76, 54, INKC); if (i < n) { p.stroke([[240, 60 + i * 76], [262, 84 + i * 76], [300, 36 + i * 76]], 10, "#d4202a"); } });
};
/** a food trolley: 300 x 300 */
const trolleyCard = (p: Pen) => {
  p.poly([[40, 70], [260, 70], [260, 230], [40, 230]], "#aeb4bc", 9); p.poly([[30, 60], [270, 60], [270, 80], [30, 80]], "#3a3a46", 7);
  p.ell(80, 258, 20, 20, "#3a3a46", 6); p.ell(220, 258, 20, 20, "#3a3a46", 6); p.stroke([[60, 120], [240, 120]], 6, INKC); p.stroke([[60, 170], [240, 170]], 6, INKC);
};
/** a slope with an arrow into a snowbank: 420 x 260 */
const slope = (p: Pen) => {
  p.poly([[10, 10], [410, 10], [410, 250], [10, 250]], "#dfeaf6", 8); p.poly([[10, 200], [250, 200], [410, 250], [10, 250]], "#ffffff", 5);
  p.stroke([[40, 60], [300, 190]], 14, "#d4202a"); p.poly([[300, 190], [262, 186], [290, 156]], "#d4202a", 5);
  txt(p, "SLANT", 300, 80, 44, INKC);
};
/** a sled in snow beside a ball on concrete, the second crossed out: 420 x 240 */
const sledBall = (p: Pen) => {
  p.poly([[10, 10], [410, 10], [410, 230], [10, 230]], "#fbf4d8", 8);
  p.poly([[30, 150], [190, 150], [170, 190], [30, 190]], "#8a5a34", 7); p.stroke([[20, 196], [200, 196]], 7, INKC); p.poly([[30, 190], [190, 190], [190, 214], [30, 214]], "#ffffff", 5);
  p.poly([[230, 200], [400, 200], [400, 220], [230, 220]], "#8a8a92", 6); p.ell(315, 140, 40, 40, "#c8302a", 7);
  p.stroke([[230, 60], [400, 200]], 12, "#d4202a"); p.stroke([[400, 60], [230, 200]], 12, "#d4202a");
};
/** a blood pressure gauge, the needle low: 300 x 260 */
const gauge = (p: Pen) => {
  p.poly([[10, 10], [290, 10], [290, 250], [10, 250]], "#fbf4d8", 8); p.ell(150, 140, 100, 100, "#ffffff", 8);
  p.stroke([[150, 140], [86, 180]], 9, "#d4202a"); p.ell(150, 140, 12, 12, INKC, 3); txt(p, "LOW", 150, 40, 40, "#d4202a");
};
/** a heart: 260 x 240 */
const heart = (p: Pen) => {
  const g = p.g; g.fillStyle = "#e5342a"; g.strokeStyle = INKC; g.lineWidth = 9; g.beginPath(); g.moveTo(130, 220);
  g.bezierCurveTo(10, 130, 20, 30, 100, 40); g.bezierCurveTo(120, 44, 130, 62, 130, 70); g.bezierCurveTo(130, 62, 140, 44, 160, 40); g.bezierCurveTo(240, 30, 250, 130, 130, 220); g.fill(); g.stroke();
};
/** a record certificate with a star: 420 x 280 */
const certificate = (p: Pen) => {
  p.poly([[10, 10], [410, 10], [410, 270], [10, 270]], "#fbf4d8", 9); txt(p, "HIGHEST FALL", 210, 70, 44, "#7a2820"); txt(p, "SURVIVED", 210, 124, 56, "#7a2820");
  const g = p.g; g.fillStyle = "#e8a92a"; g.strokeStyle = INKC; g.lineWidth = 7; g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i / 10) * 6.283, r = i % 2 ? 24 : 54; g.lineTo(210 + Math.cos(a) * r, 206 + Math.sin(a) * r); }
  g.closePath(); g.fill(); g.stroke();
};
/** a name tag: 280 x 120 */
const nameTag = (p: Pen) => { p.poly([[10, 10], [270, 10], [270, 110], [10, 110]], "#fbf4d8", 8); txt(p, "VESNA", 140, 62, 62, "#3f66a8"); };

/** a calendar page: 420 x 260 */
const calendar = (p: Pen) => { p.poly([[10, 10], [410, 10], [410, 250], [10, 250]], "#fbf4d8", 8); p.poly([[10, 10], [410, 10], [410, 80], [10, 80]], "#d4202a", 8); txt(p, "JANUARY", 210, 46, 52, "#fbf4d8"); txt(p, "1972", 210, 164, 110, INKC); };
/** an airliner seen from the side with its name: 420 x 260 */
const dc9 = (p: Pen) => {
  p.poly([[10, 10], [410, 10], [410, 250], [10, 250]], "#dfeaf6", 8);
  p.poly([[50, 120], [320, 120], [370, 150], [320, 180], [50, 180]], "#ffffff", 8); p.poly([[60, 120], [30, 70], [80, 70], [100, 120]], "#c8302a", 7);
  p.poly([[190, 150], [250, 150], [200, 200], [160, 200]], "#8a93a2", 7);
  for (let i = 0; i < 6; i++) p.ell(120 + i * 30, 140, 6, 6, "#3a3a46", 3);
  txt(p, "DC-9", 210, 226, 40, INKC);
};
/** a bomb with a lit fuse: 280 x 280 */
const bomb = (p: Pen) => {
  p.poly([[10, 10], [270, 10], [270, 270], [10, 270]], "#fbf4d8", 8);
  p.ell(130, 160, 80, 80, "#2a2a32", 8); p.stroke([[170, 100], [200, 60], [230, 56]], 8, "#6a4a32");
  const g = p.g; g.fillStyle = "#ffd25a"; g.strokeStyle = INKC; g.lineWidth = 5; g.beginPath();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283, r = i % 2 ? 12 : 26; g.lineTo(236 + Math.cos(a) * r, 52 + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke();
};
/** a briefcase: 420 x 300 */
const briefcase = (p: Pen) => {
  p.poly([[10, 10], [410, 10], [410, 290], [10, 290]], "#fbf4d8", 8);
  p.stroke([[160, 90], [160, 60], [260, 60], [260, 90]], 12, INKC);
  p.poly([[50, 90], [370, 90], [370, 240], [50, 240]], "#8a5a34", 9); p.poly([[190, 140], [230, 140], [230, 170], [190, 170]], "#e8bf4a", 5);
};
/** a parachute crossed out: 280 x 280 */
const noChute = (p: Pen) => {
  p.poly([[10, 10], [270, 10], [270, 270], [10, 270]], "#fbf4d8", 8);
  const g = p.g; g.fillStyle = "#e8602a"; g.strokeStyle = INKC; g.lineWidth = 7; g.beginPath(); g.arc(140, 120, 90, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
  p.stroke([[50, 120], [140, 220]], 5, INKC); p.stroke([[230, 120], [140, 220]], 5, INKC); p.stroke([[140, 120], [140, 220]], 5, INKC);
  p.stroke([[30, 30], [250, 250]], 16, "#d4202a"); p.stroke([[250, 30], [30, 250]], 16, "#d4202a");
};
/** the height: 420 x 200 */
const altitude = (p: Pen) => { p.poly([[10, 10], [410, 10], [410, 190], [10, 190]], "#fbf4d8", 8); txt(p, "10,000 m", 210, 88, 72, "#7a2820"); txt(p, "33,000 ft", 210, 158, 34, INKC); };

const POLE = 300; // pole length in drawing pixels below a board
const DOC_X = 0.2;
const addFx = (id: number, f: number, out: Stage) => {
  const pop = (a: number, n = 5) => smooth((f - a) / n);
  /** an opaque board on a pole standing on the ground at base (nothing behind shows through it) */
  const board = (key: string, cw: number, ch: number, draw: (p: Pen) => void, base: V3, w: number, from: number) => {
    const k = 0.55 + 0.45 * pop(from, 5), H = (ch + POLE) * w / cw;
    out.fx.push({ key: key + "|pole", cw, ch: ch + POLE, draw: (p: Pen) => { p.stroke([[cw / 2, ch - 40], [cw / 2, ch + POLE]], 16, "#6a4a32"); draw(p); },
      x: base[0], y: base[1] + H * k / 2, z: base[2] + 0.05, w: w * k, h: H * k });
  };
  /** an opaque card floating in the sky beside the falling woman */
  const floatCard = (key: string, cw: number, ch: number, draw: (p: Pen) => void, w: number, from: number, dx = SIDE * 0.8) => {
    const k = 0.55 + 0.45 * pop(from, 5), h = w * ch / cw;
    out.fx.push({ key, cw, ch, draw, x: dx, y: fallY(id, f) + 1.2, z: 9.8, w: w * k, h: h * k });
  };
  const beside = (p: V3, n = 1): V3 => [p[0] + SIDE * BX * n, p[1], p[2]];
  if (id === 2) floatCard("alt", 420, 200, altitude, 0.9, S[1].a);
  if (id === 3) floatCard("nochute", 280, 280, noChute, 1.0, S[2].a);
  if (id === 5) board("cal", 420, 260, calendar, beside(VES), 0.9, S[4].a);
  if (id === 6) board("dc9", 420, 260, dc9, beside(VES), 0.9, S[5].a);
  if (id === 7) { board("bomb", 280, 280, bomb, beside(VES), 0.7, S[6].a); if (f >= W("off")) board("bang", 260, 260, burst("!"), beside(VES, 1.9), 0.7, W("off")); }
  if (id === 8) board("case", 420, 300, briefcase, beside(VES), 0.9, W("briefcase") - 20);
  if (id === 10) { const k = 0.55 + 0.45 * pop(S[9].a, 6); out.fx.push({ key: "surv", cw: 420, ch: 200, draw: survivors, x: 0, y: PLANE_Y - 6, z: 14, w: 5.5 * k, h: 2.62 * k }); }
  if (id === 14) { const n = 1 + (f >= W("legs") ? 1 : 0) + (f >= W("pelvis") ? 1 : 0); board(`inj${n}`, 320, 280, injuries(n), beside(SIT, 1.0), 0.9, S[13].a); }
  if (id === 15) board("q", 260, 260, burst("?"), beside(SIT, 1.0), 0.8, S[14].a);
  if (id === 16) floatCard("qs", 260, 260, burst("?"), 1.0, S[15].a);
  if (id === 17) floatCard("trolley", 300, 300, trolleyCard, 1.0, W("trolley"));
  if (id === 18) board("slope", 420, 260, slope, [-0.6, 0, 2.0], 1.8, S[17].a);
  if (id === 19) board("sled", 420, 240, sledBall, [-0.4, 0, 1.8], 2.0, S[18].a);
  if (id === 21) board("gauge", 300, 260, gauge, [DOC_X - SIDE * 0.9, 0, -0.3], 0.9, S[20].a);
  if (id === 22) board("heart", 260, 240, heart, [DOC_X - SIDE * 0.9, 0, -0.3], 0.8, S[21].a);
  if (id === 23) board("cert", 420, 280, certificate, [DOC_X - SIDE * 0.9, 0, -0.3], 1.1, S[22].a);
  if (id === 24) board("tag1", 280, 120, nameTag, beside([-0.5, 0, -0.5]), 0.6, W("never") - 10);
  if (id === 25) { board("tag1", 280, 120, nameTag, [-1.2, 0, -0.5], 0.6, S[24].a); if (f >= W("another")) board("tag2", 280, 120, nameTag, [1.45, 0, -0.4], 0.6, W("another")); }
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
    const fo: FrontOpts = { mode: r.mode ?? (dir ? "stroll" : "stand"), expr: b.expr ?? "neutral", look: b.look ?? 0, blink, prop: b.prop ?? null, facing: b.facing ?? 0, tilt: b.tilt, headTilt: b.head,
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
