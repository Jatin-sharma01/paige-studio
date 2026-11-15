// Cast, acting beats and the boards for The Man Who Survived Both Bombs (Short 13). Every beat is tied to a spoken word. The people are generic
// cartoons (no likenesses): Tsutomu Yamaguchi, his supervisor and two colleagues. Plain and respectful: no one is shown hurt. Text lives on boards.
import * as THREE from "three";
import { Pen, Expr, FrontOpts, Outfit, Pose, Prop, SideOpts, SKINS } from "./toon";
import { CamInfo, FPS, LEAD, Stage, Who, blob, findSun, hh, lidAt, person, q, setLight, viewOf } from "./cast";
import { SHOTS, V3, at, smooth, SIDE, BX } from "./story";

const SUN = new THREE.Vector3();
const O: Record<string, Outfit> = {
  yam: { jacket: "#7a8a9a", pants: "#4a4a58", boots: "#2a2a30", hat: "hair", hair: "#1a1418", tie: "#8a3a3a", skin: SKINS[1] },
  old: { jacket: "#8a5a4a", pants: "#4a4048", boots: "#2a2a30", hat: "hair", hair: "#e8e4dc", glasses: true, skin: SKINS[1] },
  boss: { jacket: "#3a3a4a", pants: "#3a3a4a", boots: "#2a2a30", hat: "hair", hair: "#2a2220", glasses: true, moustache: "#2a2220", tie: "#c8a43a", build: "stout", skin: SKINS[2] },
  col1: { jacket: "#6a7a5a", pants: "#4a5238", boots: "#3a2a22", hat: "cap", cap: "#5a6a3a", skin: SKINS[0] },
  col2: { jacket: "#8a8a7a", pants: "#4a4a58", boots: "#2a2a30", hat: "hair", hair: "#3a2a24", glasses: true, skin: SKINS[1] },
};
type Beat = { f: number; expr?: Expr; prop?: Prop; pose?: Pose | null; tilt?: number; head?: number; facing?: -1 | 0 | 1; look?: number; write?: boolean };
type Role = { id: number; o: keyof typeof O; at: V3 | ((f: number) => V3); from?: number; until?: number; beats: Beat[]; walk?: V3 | ((f: number) => V3 | null); scale?: number; roll?: number | ((f: number) => number); shut?: boolean | ((f: number) => boolean); mode?: FrontOpts["mode"] };
const S = SHOTS;
const W = at;

const MAN: V3 = [0.2, 0, -0.4];
// Poses: never "show" without a drawn item. Words live on boards that stand in the world.
const man = (id: number, o: keyof typeof O, e: Expr, pose?: Pose, more: Beat[] = [], at3: V3 = MAN): Role => ({ id: 1, o, at: at3, beats: [{ f: S[id - 1].a, expr: e, pose, facing: 1 }, ...more] });
const boss = (id: number, e: Expr, pose?: Pose, more: Beat[] = []): Role => ({ id: 2, o: "boss", at: [-1.0, 0, -0.5], beats: [{ f: S[id - 1].a, expr: e, pose, facing: 1 }, ...more] });

const CAST: Record<number, Role[]> = {
  1: [man(1, "yam", "neutral", "pockets", [], [0.3, 0, -3.0])],
  2: [{ id: 1, o: "yam", at: (f) => [1.6 - 0.05 * (f - S[1].a), 0, -0.3], walk: [-1, 0, 0], beats: [{ f: S[1].a, expr: "pained" }] }],
  3: [man(3, "yam", "smile_closed", "pockets")],
  4: [man(4, "yam", "smile", "pockets")],
  5: [man(5, "yam", "smile_closed", "hips")],
  6: [man(6, "yam", "neutral", "pockets")],
  7: [man(7, "yam", "neutral", "pockets", [{ f: W("morning"), expr: "nervous", pose: "pockets", facing: 1 }])],
  8: [man(8, "yam", "neutral", "pockets", [{ f: W("off"), expr: "shock", pose: "panic", facing: 1 }])],
  9: [man(9, "yam", "pained", "panic")],
  10: [man(10, "yam", "pained", "shrug")],
  11: [{ id: 1, o: "yam", at: MAN, shut: true, beats: [{ f: S[10].a, expr: "pained", facing: 1 }] }],
  12: [
    { id: 1, o: "yam", at: [0.1, 0, -0.4], mode: "sit", beats: [{ f: S[11].a, expr: "dazed" }] },
    { id: 2, o: "col1", at: [-1.1, 0, -0.3], mode: "sit", beats: [{ f: S[11].a, expr: "relief" }] },
    { id: 3, o: "col2", at: [1.3, 0, -0.3], mode: "sit", beats: [{ f: S[11].a, expr: "neutral" }] },
  ],
  13: [{ id: 1, o: "yam", at: (f) => [1.5 - 0.05 * (f - S[12].a), 0, -0.3], walk: [-1, 0, 0], beats: [{ f: S[12].a, expr: "dazed" }] }],
  14: [man(14, "yam", "neutral", "pockets", [{ f: W("saw"), expr: "nervous", pose: "panic", facing: 1 }]), boss(14, "neutral", "hips")],
  15: [man(15, "yam", "nervous", "panic"), boss(15, "stern", "hips")],
  16: [man(16, "yam", "pained", "shrug"), boss(16, "stern", "hips", [{ f: W("crazy"), expr: "laugh", pose: "hips", facing: 1 }])],
  17: [man(17, "yam", "neutral", "pockets", [{ f: W("drops"), expr: "shock", pose: "panic", facing: 1 }]), boss(17, "stern", "hips", [{ f: W("drops"), expr: "shock", pose: "panic", facing: 1 }])],
  18: [man(18, "yam", "nervous", "shrug")],
  19: [man(19, "yam", "neutral", "pockets")],
  20: [man(20, "yam", "neutral", "pockets", [], [0.0, 0, -0.4])],
  21: [man(21, "yam", "relief", "hips", [{ f: W("unhurt"), expr: "smile", pose: "hips", facing: 1 }])],
  22: [man(22, "yam", "neutral", "pockets")],
  23: [man(23, "old", "smile_closed", "pockets")],
  24: [man(24, "old", "smile_closed", "hips", [{ f: at("both", 2), expr: "smile", pose: "hips", facing: 1 }])],
  25: [man(25, "old", "smile_closed", "hips")],
  26: [man(26, "old", "stern", "pockets")],
  27: [man(27, "old", "neutral", "pockets")],
};

// ---------------- the cards ----------------
const INKC = "#241726";
const txt = (p: Pen, s: string, x: number, y: number, size: number, col = INKC, font = "Arial, sans-serif") => {
  const g = p.g; g.fillStyle = col; g.font = `900 ${size}px ${font}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y);
};
const star = (p: Pen, cx: number, cy: number, r1: number, r2: number, n: number, fill: string) => {
  const g = p.g; g.fillStyle = fill; g.strokeStyle = INKC; g.lineWidth = 6; g.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * 6.283, r = i % 2 ? r2 : r1; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
  g.closePath(); g.fill(); g.stroke();
};
const tick = (p: Pen, x: number, y: number, col = "#2a9a4a") => p.stroke([[x - 22, y], [x - 6, y + 20], [x + 26, y - 24]], 11, col);
const cross = (p: Pen, x: number, y: number) => { p.stroke([[x - 20, y - 20], [x + 20, y + 20]], 10, "#d4202a"); p.stroke([[x + 20, y - 20], [x - 20, y + 20]], 10, "#d4202a"); };
/** a burst with a question mark: 260 x 260 */
const burst = (ch: string) => (p: Pen) => { star(p, 130, 130, 124, 70, 8, "#ffd25a"); txt(p, ch, 130, 134, 120, "#d4202a"); };
/** a calendar page: 420 x 260 */
const calendar = (month: string, year: string) => (p: Pen) => { p.poly([[10, 10], [410, 10], [410, 250], [10, 250]], "#fbf4d8", 8); p.poly([[10, 10], [410, 10], [410, 80], [10, 80]], "#d4202a", 8); txt(p, month, 210, 46, 52, "#fbf4d8"); txt(p, year, 210, 164, year.length > 4 ? 80 : 110, INKC); };
/** a plain two-line board: 360 x 180 */
const lines2 = (a: string, b: string, sa = 52, sb = 40, col = "#3a4a6a") => (p: Pen) => { p.poly([[10, 10], [350, 10], [350, 170], [10, 170]], "#fbf4d8", 8); txt(p, a, 180, 62, sa, col); txt(p, b, 180, 122, sb, INKC); };
/** a clock showing a quarter past eight: 280 x 280 */
const clock = (p: Pen) => {
  p.poly([[10, 10], [270, 10], [270, 270], [10, 270]], "#fbf4d8", 8); p.ell(140, 140, 100, 100, "#ffffff", 8);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; p.stroke([[140 + Math.sin(a) * 84, 140 - Math.cos(a) * 84], [140 + Math.sin(a) * 94, 140 - Math.cos(a) * 94]], 5, INKC); }
  p.stroke([[140, 140], [140 + Math.sin(2.88) * 60, 140 - Math.cos(2.88) * 60]], 9, INKC);   // hour hand near 8
  p.stroke([[140, 140], [140 + Math.sin(1.57) * 84, 140 - Math.cos(1.57) * 84]], 6, "#d4202a");  // minute hand at 15
  txt(p, "8:15", 140, 250, 30, INKC);
};
/** the distance: 420 x 200 */
const distance = (p: Pen) => { p.poly([[10, 10], [410, 10], [410, 190], [10, 190]], "#fbf4d8", 8); txt(p, "3 km", 210, 88, 96, "#7a2820"); txt(p, "from the blast", 210, 158, 34, INKC); };
/** an ear with sound waves: 300 x 260 */
const ear = (p: Pen) => {
  p.poly([[10, 10], [290, 10], [290, 250], [10, 250]], "#fbf4d8", 8);
  const g = p.g; g.fillStyle = "#f0c8a0"; g.strokeStyle = INKC; g.lineWidth = 8; g.beginPath(); g.ellipse(150, 120, 52, 80, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.arc(150, 120, 24, 0.6, 5.0); g.stroke();
  p.stroke([[40, 60], [70, 90], [50, 120], [80, 150]], 7, "#d4202a"); p.stroke([[260, 60], [230, 90], [250, 120], [220, 150]], 7, "#d4202a");
  txt(p, "EARDRUMS", 150, 222, 34, INKC);
};
/** a body outline, the left side burned: 300 x 280 */
const burned = (p: Pen) => {
  p.poly([[10, 10], [290, 10], [290, 270], [10, 270]], "#fbf4d8", 8);
  p.ell(150, 62, 30, 30, "#f0c8a0", 7); p.poly([[100, 100], [200, 100], [210, 210], [90, 210]], "#f0c8a0", 7);
  p.poly([[150, 100], [200, 100], [210, 210], [150, 210]], "#d4482a", 0);   // his left is on the right of the picture
  p.ell(150, 62, 30, 30, "rgba(0,0,0,0)", 7); p.stroke([[150, 100], [150, 210]], 3, INKC);
  txt(p, "LEFT SIDE", 150, 244, 30, INKC);
};
/** an eye in a white glare: 300 x 220 */
const glare = (p: Pen) => {
  p.poly([[10, 10], [290, 10], [290, 210], [10, 210]], "#fbf4d8", 8); star(p, 150, 100, 92, 40, 12, "#ffffff");
  p.ell(150, 100, 46, 26, "#ffffff", 7); p.ell(150, 100, 14, 14, INKC, 4); txt(p, "BLINDED, FOR A WHILE", 150, 186, 22, INKC);
};
/** one bomb, one city: 420 x 240 */
const oneBomb = (p: Pen) => {
  p.poly([[10, 10], [410, 10], [410, 230], [10, 230]], "#fbf4d8", 8);
  p.ell(90, 120, 44, 44, "#2a2a32", 7); p.stroke([[110, 80], [130, 54], [150, 52]], 6, "#6a4a32");
  p.stroke([[160, 120], [230, 120]], 9, INKC); p.poly([[230, 100], [254, 120], [230, 140]], INKC, 4);
  for (let i = 0; i < 12; i++) p.poly([[270 + (i % 4) * 34, 70 + Math.floor(i / 4) * 40], [296 + (i % 4) * 34, 70 + Math.floor(i / 4) * 40], [296 + (i % 4) * 34, 100 + Math.floor(i / 4) * 40], [270 + (i % 4) * 34, 100 + Math.floor(i / 4) * 40]], "#c8b898", 4);
  txt(p, "1 BOMB   =   1 CITY", 210, 204, 30, INKC);
};
/** a word in red: 360 x 180 */
const shout = (s: string) => (p: Pen) => { p.poly([[10, 10], [350, 10], [350, 170], [10, 170]], "#fbf4d8", 8); txt(p, s, 180, 92, 74, "#d4202a"); };
/** the rings: 3 km from the centre, the office on the ring: 512 x 512 (drawn flat on the ground) */
const ring = (p: Pen) => {
  const g = p.g; g.strokeStyle = "#d4202a"; g.lineWidth = 14; g.setLineDash([36, 22]); g.beginPath(); g.arc(256, 256, 236, 0, 7); g.stroke(); g.setLineDash([]);
  star(p, 256, 256, 64, 30, 10, "#ffd25a");
  p.stroke([[256, 256], [256, 20]], 8, INKC); txt(p, "3 km", 330, 120, 54, "#7a2820");
};
/** a diagram board: the blast in the middle, the office on the ring: 420 x 260 */
const diagram = (p: Pen) => {
  p.poly([[10, 10], [410, 10], [410, 250], [10, 250]], "#fbf4d8", 8);
  const g = p.g; g.strokeStyle = "#d4202a"; g.lineWidth = 8; g.setLineDash([18, 12]); g.beginPath(); g.arc(160, 130, 90, 0, 7); g.stroke(); g.setLineDash([]);
  star(p, 160, 130, 30, 14, 9, "#ffd25a"); p.ell(250, 130, 12, 12, "#3a4a6a", 4); txt(p, "OFFICE", 340, 130, 32, "#3a4a6a"); txt(p, "3 km", 160, 232, 36, "#7a2820");
};
/** a tick and the word unhurt: 360 x 180 */
const unhurt = (p: Pen) => { p.poly([[10, 10], [350, 10], [350, 170], [10, 170]], "#fbf4d8", 8); tick(p, 70, 90); txt(p, "UNHURT", 220, 92, 56, "#2a7a3a"); };
/** the register of survivors: 420 x 260 */
const register = (p: Pen) => {
  p.poly([[10, 10], [410, 10], [410, 250], [10, 250]], "#fbf4d8", 8); txt(p, "SURVIVOR RECORD", 210, 44, 34, INKC);
  txt(p, "NAGASAKI", 150, 120, 44, "#3a4a6a"); tick(p, 340, 120);
  txt(p, "HIROSHIMA", 150, 196, 44, "#8a8498"); cross(p, 340, 196);
};
/** the certificate: both cities ticked: 420 x 280 */
const certificate = (p: Pen) => {
  p.poly([[10, 10], [410, 10], [410, 270], [10, 270]], "#fbf4d8", 9); txt(p, "RECOGNISED", 210, 52, 46, "#7a2820"); txt(p, "AS A SURVIVOR OF", 210, 94, 28, INKC);
  txt(p, "HIROSHIMA", 140, 156, 38, "#3a4a6a"); tick(p, 350, 156); txt(p, "NAGASAKI", 140, 218, 38, "#3a4a6a"); tick(p, 350, 218);
};
/** a protest-style sign: 420 x 240 */
const noNukes = (p: Pen) => {
  p.poly([[10, 10], [410, 10], [410, 230], [10, 230]], "#fbf4d8", 8); txt(p, "NO NUCLEAR", 210, 72, 58, "#d4202a"); txt(p, "WEAPONS", 210, 140, 62, "#d4202a");
  p.stroke([[40, 196], [380, 196]], 6, INKC);
};

const POLE = 300; // pole length in drawing pixels below a board
const addFx = (id: number, f: number, out: Stage) => {
  const pop = (a: number, n = 5) => smooth((f - a) / n);
  /** an opaque board on a pole standing on the ground at base (nothing behind shows through it) */
  const board = (key: string, cw: number, ch: number, draw: (p: Pen) => void, base: V3, w: number, from: number) => {
    const k = 0.55 + 0.45 * pop(from, 5), H = (ch + POLE) * w / cw;
    out.fx.push({ key: key + "|pole", cw, ch: ch + POLE, draw: (p: Pen) => { p.stroke([[cw / 2, ch - 40], [cw / 2, ch + POLE]], 16, "#6a4a32"); draw(p); },
      x: base[0], y: base[1] + H * k / 2, z: base[2] + 0.05, w: w * k, h: H * k });
  };
  const beside = (p: V3, n = 1): V3 => [p[0] + SIDE * BX * n, p[1], p[2]];
  if (id === 3) board("cal", 420, 260, calendar("AUGUST", "1945"), beside(MAN), 0.9, S[2].a);
  if (id === 4) board("nm", 360, 180, lines2("TSUTOMU", "YAMAGUCHI", 52, 46), beside(MAN), 0.85, S[3].a);
  if (id === 5) board("job", 360, 180, lines2("ENGINEER", "Mitsubishi", 50, 44), beside(MAN), 0.85, S[4].a);
  if (id === 6) board("hiro", 360, 180, lines2("HIROSHIMA", "business trip", 46, 36), beside(MAN), 0.85, S[5].a);
  if (id === 7) board("clk", 280, 280, clock, beside(MAN), 0.8, S[6].a);
  if (id === 8 && f >= W("three") - 6) { const k = 0.55 + 0.45 * pop(W("three") - 6, 5); out.fx.push({ key: "dist", cw: 420, ch: 200, draw: distance, x: -0.4, y: 3.4, z: 7, w: 4.4 * k, h: 2.1 * k }); }
  if (id === 9) board("ear", 300, 260, ear, beside(MAN), 0.85, S[8].a);
  if (id === 10) board("burn", 300, 280, burned, beside(MAN), 0.85, S[9].a);
  if (id === 11) board("glare", 300, 220, glare, beside(MAN), 0.9, S[10].a);
  if (id === 13) board("naga", 360, 180, lines2("NAGASAKI", "home", 50, 40), beside(MAN), 0.85, S[12].a);
  if (id === 14) board("cal9", 420, 260, calendar("AUGUST", "9"), beside(MAN, 1.2), 0.9, S[13].a);
  if (id === 15) board("one", 420, 240, oneBomb, beside(MAN, 1.2), 1.1, S[14].a);
  if (id === 16) board("crazy", 360, 180, shout("CRAZY?"), beside(MAN, 1.2), 0.9, S[15].a);
  if (id === 18) board("q", 260, 260, burst("?"), beside(MAN), 0.8, S[17].a);
  if (id === 19) board("dia", 420, 260, diagram, beside(MAN, 1.2), 1.1, S[18].a);
  if (id === 20) { const k = 0.4 + 0.6 * pop(S[19].a, 12); out.fx.push({ key: "ring", cw: 512, ch: 512, draw: ring, x: 0, y: 0.06, z: 9.2, w: 19.2 * k, h: 19.2 * k, flat: true, rot: Math.PI }); }
  if (id === 21) board("ok", 360, 180, unhurt, beside(MAN), 0.9, S[20].a);
  if (id === 22) board("reg", 420, 260, register, beside(MAN, 1.2), 1.0, S[21].a);
  if (id === 23) board("c09", 420, 260, calendar("APPLIED", "2009"), beside(MAN), 0.9, S[22].a);
  if (id === 24) board("cert", 420, 280, certificate, beside(MAN, 1.2), 1.1, S[23].a);
  if (id === 25) board("a93", 360, 180, lines2("93", "years old", 80, 36), beside(MAN), 0.85, S[24].a);
  if (id === 26) board("nn", 420, 240, noNukes, beside(MAN, 1.2), 1.2, S[25].a);
  if (id === 27) board("cal10", 420, 260, calendar("JANUARY", "2010"), beside(MAN), 0.9, S[26].a);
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
