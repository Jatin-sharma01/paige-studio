// Cast, acting beats and the boards for The Girl Who Landed in the Jungle (Short 12). Every beat is tied to a spoken word. The people are generic
// cartoons (no likenesses): Juliane Koepcke, her mother, two lumberjacks and Werner Herzog. Text lives on boards standing in the world.
import * as THREE from "three";
import { Pen, Expr, FrontOpts, Outfit, Pose, Prop, SideOpts, SKINS } from "./toon";
import { CamInfo, FPS, LEAD, Stage, Who, blob, findSun, hh, lidAt, person, q, setLight, viewOf } from "./cast";
import { SHOTS, V3, at, smooth, fallY, PLANE_Y, SIDE, BX } from "./story";

const SUN = new THREE.Vector3();
const O: Record<string, Outfit> = {
  juliane: { jacket: "#d8d4ec", pants: "#d8d4ec", boots: "#4a3a30", hat: "hair", hair: "#d8b25a", dress: "#d8d4ec", skin: SKINS[0] },
  mother: { jacket: "#8a5a9a", pants: "#8a5a9a", boots: "#2a2a30", hat: "hair", hair: "#3a2a24", dress: "#8a5a9a", skin: SKINS[1] },
  jack: { jacket: "#b8442a", pants: "#3a4a6a", boots: "#3a2a22", hat: "cap", cap: "#5a6a3a", moustache: "#4a3020", build: "stout", skin: SKINS[2] },
  jack2: { jacket: "#4a6a3a", pants: "#4a4a58", boots: "#3a2a22", hat: "cap", cap: "#b8442a", build: "stout", skin: SKINS[1] },
  herzog: { jacket: "#7a6a58", pants: "#4a4048", boots: "#2a2a30", hat: "hair", hair: "#9a9488", glasses: true, tie: "#a8483a", skin: SKINS[0] },
};
type Beat = { f: number; expr?: Expr; prop?: Prop; pose?: Pose | null; tilt?: number; head?: number; facing?: -1 | 0 | 1; look?: number; write?: boolean };
type Role = { id: number; o: keyof typeof O; at: V3 | ((f: number) => V3); from?: number; until?: number; beats: Beat[]; walk?: V3 | ((f: number) => V3 | null); scale?: number; roll?: number | ((f: number) => number); shut?: boolean | ((f: number) => boolean); mode?: FrontOpts["mode"] };
const S = SHOTS;
const W = at;

const fall = (id: number): ((f: number) => V3) => (f) => [0, fallY(id, f), 10];
// Poses: never "show" without a drawn item. Words live on boards that stand in the world (or float beside the falling girl).
const VES: V3 = [0.2, 0, -0.4], SIT: V3 = [0.1, 0.05, -0.6], MOM: V3 = [-0.95, 0, -0.5];
const fallRole = (id: number, e1: Expr, e2?: Expr, w2?: number): Role => ({ id: 1, o: "juliane", at: fall(id), mode: "fall", beats: [{ f: S[id - 1].a, expr: e1 }, ...(e2 && w2 ? [{ f: w2, expr: e2 }] : [])] });
const inCabin = (id: number, e: Expr, pose?: Pose, more: Beat[] = []): Role => ({ id: 1, o: "juliane", at: VES, beats: [{ f: S[id - 1].a, expr: e, pose, facing: 1 }, ...more] });
const onFloor = (id: number, e: Expr, shut = false): Role => ({ id: 1, o: "juliane", at: SIT, mode: "sit", shut, beats: [{ f: S[id - 1].a, expr: e }] });

const CAST: Record<number, Role[]> = {
  1: [fallRole(1, "shock", "relief", W("lived"))],
  2: [fallRole(2, "shock")],
  3: [fallRole(3, "shock", "relief", W("lived"))],
  4: [inCabin(4, "smile_closed", "pockets")],
  5: [inCabin(5, "smile", "pockets")],
  6: [inCabin(6, "smile_closed", "pockets"), { id: 2, o: "mother", at: MOM, beats: [{ f: S[5].a, expr: "smile_closed", facing: 1 }] }],
  7: [inCabin(7, "neutral", "pockets"), { id: 2, o: "mother", at: MOM, beats: [{ f: S[6].a, expr: "neutral", facing: 1 }] }],
  12: [fallRole(12, "shock")],
  13: [onFloor(13, "dazed")],
  14: [onFloor(14, "pained", true)],
  15: [onFloor(15, "pained", true)],
  16: [onFloor(16, "pained")],
  17: [fallRole(17, "dazed")],
  18: [fallRole(18, "dazed")],
  19: [fallRole(19, "dazed", "relief", W("slowing"))],
  20: [fallRole(20, "shock")],
  21: [{ id: 1, o: "juliane", at: [0, 13.9, 9.9], mode: "fall", beats: [{ f: S[20].a, expr: "dazed" }] }],
  22: [{ id: 1, o: "juliane", at: [-0.2, 0, -0.5], beats: [{ f: S[21].a, expr: "smile_closed", pose: "pockets", facing: 1 }] }],
  23: [{ id: 1, o: "juliane", at: (f) => [1.9 - 0.052 * (f - S[22].a), 0, -0.3], walk: [-1, 0, 0], beats: [{ f: S[22].a, expr: "nervous" }] }],
  24: [{ id: 1, o: "juliane", at: [3.0, 0, 17.0], beats: [{ f: S[23].a, expr: "dazed", pose: "shrug", facing: 1 }, { f: W("camp"), expr: "relief", facing: 1 }] }],
  25: [
    { id: 1, o: "juliane", at: [5.6, 0.05, 17.4], mode: "sit", beats: [{ f: S[24].a, expr: "relief" }] },
    { id: 2, o: "jack", at: [4.2, 0, 17.0], beats: [{ f: S[24].a, expr: "shock", pose: "panic", facing: 1 }] },
    { id: 3, o: "jack2", at: [7.1, 0, 17.0], beats: [{ f: S[24].a, expr: "stern", pose: "hips", facing: -1 }] },
  ],
  26: [{ id: 1, o: "juliane", at: SIT, mode: "sit", beats: [{ f: S[25].a, expr: "relief" }] }],
  27: [{ id: 1, o: "juliane", at: [0.1, 0, 0.6], beats: [{ f: S[26].a, expr: "smile", pose: "hips", facing: 1 }] }],
  28: [{ id: 3, o: "herzog", at: VES, beats: [{ f: S[27].a, expr: "neutral", pose: "pockets", facing: 1 }] }],
  29: [{ id: 3, o: "herzog", at: VES, beats: [{ f: S[28].a, expr: "relief", pose: "hips", facing: 1 }, { f: W("same"), expr: "smile_closed", pose: "hips", facing: 1 }] }],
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
/** a burst with a question mark: 260 x 260 */
const burst = (ch: string) => (p: Pen) => { star(p, 130, 130, 124, 70, 8, "#ffd25a"); txt(p, ch, 130, 134, 120, "#d4202a"); };
/** the fall: 420 x 200 */
const distance = (p: Pen) => { p.poly([[10, 10], [410, 10], [410, 190], [10, 190]], "#fbf4d8", 8); txt(p, "3 km", 210, 88, 96, "#7a2820"); txt(p, "10,000 ft", 210, 158, 34, INKC); };
/** a calendar page: 420 x 260 */
const calendar = (p: Pen) => { p.poly([[10, 10], [410, 10], [410, 250], [10, 250]], "#fbf4d8", 8); p.poly([[10, 10], [410, 10], [410, 80], [10, 80]], "#d4202a", 8); txt(p, "DEC 24", 210, 46, 56, "#fbf4d8"); txt(p, "1971", 210, 164, 110, INKC); };
/** a name board: 340 x 180 */
const nameBoard = (age: boolean) => (p: Pen) => { p.poly([[10, 10], [330, 10], [330, 170], [10, 170]], "#fbf4d8", 8); txt(p, "JULIANE", 170, age ? 58 : 90, 62, "#8a3a5a"); if (age) txt(p, "age 17", 170, 126, 54, INKC); };
/** the route over Peru: 420 x 260 */
const peru = (p: Pen) => {
  p.poly([[10, 10], [410, 10], [410, 250], [10, 250]], "#dfeaf6", 8); txt(p, "PERU", 210, 56, 64, "#2d6a3a");
  p.stroke([[80, 190], [140, 150], [210, 170], [330, 110]], 8, "#d4202a");
  p.ell(80, 190, 12, 12, INKC, 4); p.ell(330, 110, 12, 12, INKC, 4); txt(p, "LIMA", 80, 224, 30); txt(p, "PUCALLPA", 330, 148, 30);
};
/** the flight: 420 x 260 */
const flight = (p: Pen) => {
  p.poly([[10, 10], [410, 10], [410, 250], [10, 250]], "#dfeaf6", 8);
  p.poly([[50, 120], [320, 120], [370, 150], [320, 180], [50, 180]], "#ffffff", 8); p.poly([[60, 120], [30, 70], [80, 70], [100, 120]], "#c8302a", 7);
  p.poly([[190, 150], [250, 150], [200, 200], [160, 200]], "#8a93a2", 7);
  txt(p, "LANSA  508", 210, 226, 40, INKC);
};
/** a lightning bolt: 260 x 340 */
const bolt = (p: Pen) => { p.poly([[150, 10], [40, 190], [120, 190], [70, 330], [220, 140], [140, 140], [200, 10]], "#ffd25a", 9); };
/** 92 dots, 91 gone grey, one lit: 420 x 200 */
const survivors = (p: Pen) => {
  p.poly([[10, 10], [410, 10], [410, 190], [10, 190]], "#fbf4d8", 8);
  for (let i = 0; i < 92; i++) p.ell(30 + (i % 23) * 16.5, 38 + Math.floor(i / 23) * 28, 6, 6, i === 91 ? "#e0a82a" : "#8a8498", 2);
  txt(p, "91 of 92", 210, 160, 36, INKC);
};
/** an injury list with a red tick for each: 320 x 280 */
const injuries = (n: number) => (p: Pen) => {
  p.poly([[10, 10], [310, 10], [310, 270], [10, 270]], "#fbf4d8", 8);
  ["COLLARBONE", "KNEE", "ARM"].forEach((s, i) => { txt(p, s, 150, 60 + i * 76, s.length > 6 ? 32 : 54, INKC); if (i < n) { p.stroke([[270, 60 + i * 76], [284, 80 + i * 76], [304, 40 + i * 76]], 9, "#d4202a"); } });
};
/** a helicopter blade over a seat row: 420 x 260 */
const heli = (p: Pen) => {
  p.poly([[10, 10], [410, 10], [410, 250], [10, 250]], "#dfeaf6", 8);
  p.stroke([[40, 70], [380, 70]], 14, "#3a3a46"); p.stroke([[210, 70], [210, 130]], 10, "#3a3a46");
  p.poly([[130, 140], [290, 140], [290, 175], [130, 175]], "#4a68a8", 7); p.poly([[130, 175], [290, 175], [290, 225], [130, 225]], "#3f5894", 7);
  p.stroke([[330, 40], [370, 30], [372, 70]], 8, "#d4202a"); p.stroke([[90, 100], [50, 110], [48, 70]], 8, "#d4202a");
};
/** a haystack beside a road, the road crossed out: 420 x 240 */
const hayRoad = (p: Pen) => {
  p.poly([[10, 10], [410, 10], [410, 230], [10, 230]], "#fbf4d8", 8);
  const g = p.g; g.fillStyle = "#e0b84a"; g.strokeStyle = INKC; g.lineWidth = 7; g.beginPath(); g.moveTo(30, 200); g.quadraticCurveTo(110, 60, 190, 200); g.closePath(); g.fill(); g.stroke();
  p.poly([[230, 200], [400, 200], [400, 222], [230, 222]], "#8a8a92", 6); p.ell(315, 150, 38, 38, "#c8302a", 7);
  p.stroke([[230, 60], [400, 200]], 12, "#d4202a"); p.stroke([[400, 60], [230, 200]], 12, "#d4202a");
};
/** a day counter: 300 x 200 */
const dayCard = (big: string, small: string) => (p: Pen) => { p.poly([[10, 10], [290, 10], [290, 190], [10, 190]], "#fbf4d8", 8); txt(p, big, 150, 78, big.length > 2 ? 72 : 110, "#7a2820"); txt(p, small, 150, 154, small.length > 6 ? 34 : 46, INKC); };
/** a name tag: 340 x 140 */
const herzogTag = (p: Pen) => { p.poly([[10, 10], [330, 10], [330, 130], [10, 130]], "#fbf4d8", 8); txt(p, "WERNER", 170, 44, 46, "#3a4a6a"); txt(p, "HERZOG", 170, 94, 54, "#3a4a6a"); };
/** a ticket marked as cancelled: 420 x 220 */
const ticket = (p: Pen) => {
  p.poly([[10, 10], [410, 10], [410, 210], [10, 210]], "#fbf4d8", 8); txt(p, "FLIGHT 508", 210, 62, 60, INKC); p.stroke([[40, 110], [380, 110]], 5, "#8a8498"); txt(p, "SEAT  ?", 210, 150, 40, "#8a8498");
  p.stroke([[40, 30], [380, 190]], 14, "#d4202a"); p.stroke([[380, 30], [40, 190]], 14, "#d4202a");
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
  /** an opaque card floating in the sky beside the falling girl */
  const floatCard = (key: string, cw: number, ch: number, draw: (p: Pen) => void, w: number, from: number, dx = SIDE * 0.8) => {
    const k = 0.55 + 0.45 * pop(from, 5), h = w * ch / cw;
    out.fx.push({ key, cw, ch, draw, x: dx, y: fallY(id, f) + 1.2, z: 9.8, w: w * k, h: h * k });
  };
  /** an opaque card hanging in the air at a place */
  const air = (key: string, cw: number, ch: number, draw: (p: Pen) => void, at3: V3, w: number, from: number) => {
    const k = 0.55 + 0.45 * pop(from, 5), h = w * ch / cw;
    out.fx.push({ key, cw, ch, draw, x: at3[0], y: at3[1], z: at3[2], w: w * k, h: h * k });
  };
  const beside = (p: V3, n = 1): V3 => [p[0] + SIDE * BX * n, p[1], p[2]];
  if (id === 2) floatCard("dist", 420, 200, distance, 1.4, S[1].a);
  if (id === 4) board("cal", 420, 260, calendar, beside(VES), 0.9, S[3].a);
  if (id === 5) board("nm", 340, 180, nameBoard(f >= W("seventeen")), beside(VES), 0.8, S[4].a);
  if (id === 6) board("peru", 420, 260, peru, beside(VES, 1.2), 0.9, S[5].a);
  if (id === 7) board("fl", 420, 260, flight, beside(VES, 1.2), 0.9, S[6].a);
  if (id === 9) air("bolt", 260, 340, bolt, [-4.5, PLANE_Y + 3.4, 22], 3.2, S[8].a);
  if (id === 11) { const k = 0.55 + 0.45 * pop(S[10].a, 6); out.fx.push({ key: "surv", cw: 420, ch: 200, draw: survivors, x: 0, y: PLANE_Y - 6, z: 14, w: 5.5 * k, h: 2.62 * k }); }
  if (id === 14 || id === 15 || id === 16) board(`inj${id - 14 + (f >= W(["broken", "torn", "arm"][id - 14]) ? 1 : 0)}`, 320, 280, injuries(id - 14 + (f >= W(["broken", "torn", "arm"][id - 14]) ? 1 : 0)), beside(SIT, 1.0), 0.9, S[13].a);
  if (id === 17) floatCard("qs", 260, 260, burst("?"), 1.0, S[16].a);
  if (id === 18) floatCard("heli", 420, 260, heli, 1.7, S[17].a);
  if (id === 22) board("hay", 420, 240, hayRoad, [1.2, 0, 0.9], 1.9, S[21].a);
  if (id === 24) board("d9", 300, 200, dayCard("DAY 9", "found a camp"), [4.5, 0, 16.6], 1.1, S[23].a);
  if (id === 26) board("d11", 300, 200, dayCard("11", "days"), beside(SIT, 1.0), 0.9, S[25].a);
  if (id === 28) board("hz", 340, 140, herzogTag, beside(VES), 0.8, S[27].a);
  if (id === 29) board("tk", 420, 220, ticket, beside(VES, 1.2), 1.0, S[28].a);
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
