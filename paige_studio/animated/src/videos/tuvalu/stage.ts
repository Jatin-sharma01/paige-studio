// Cast, acting beats and the cards they hold for The Man Who Sold the Eiffel Tower. Every beat is tied to a spoken word. The people are generic
// cartoons of a story told "reportedly": Victor Lustig (1925), his victim André Poisson, a forger, two dealers, a policeman and a second buyer.
// Text lives in the world: on the newspaper, the stationery and the signs. The headline, letterhead and watch are illustrative, not copies.
import * as THREE from "three";
import { Pen, Expr, FrontOpts, Outfit, Pose, Prop, SideOpts, SKINS } from "./toon";
import { CamInfo, FPS, LEAD, Stage, Who, blob, findSun, hh, lidAt, person, q, setLight, viewOf } from "./cast";
import { SHOTS, V3, at, clamp01, smooth, SIDE, BX, ISL, OFF, B1, B2 } from "./story";

const SUN = new THREE.Vector3();
const O: Record<string, Outfit> = {
  official: { jacket: "#e8d9a0", pants: "#4a6a8a", boots: "#6a4a32", hat: "hair", hair: "#2a1d24", tie: "#c8402e", skin: SKINS[3] },
  buyer1: { jacket: "#4a5a86", pants: "#3a4258", boots: "#2a2a30", hat: "fedora", cap: "#8a8a98", tie: "#d4482e", build: "stout", skin: SKINS[0] },
  buyer2: { jacket: "#7a4a62", pants: "#3a3a4a", boots: "#2a2a30", hat: "hair", hair: "#cfc8b8", glasses: true, tie: "#e0b83a", skin: SKINS[1] },
};
type Beat = { f: number; expr?: Expr; prop?: Prop; pose?: Pose | null; tilt?: number; head?: number; facing?: -1 | 0 | 1; look?: number; write?: boolean };
type Role = { id: number; o: keyof typeof O; at: V3 | ((f: number) => V3); from?: number; until?: number; beats: Beat[]; walk?: V3 | ((f: number) => V3 | null); scale?: number; roll?: number | ((f: number) => number); shut?: boolean | ((f: number) => boolean) };
const S = SHOTS;
const W = at;

// Poses: never "show" (both hands up holding a sheet that is not there). Words live on boards that stand in the world, so the hands stay free.
const CAST: Record<number, Role[]> = {
  1: [{ id: 1, o: "official", at: ISL, beats: [{ f: 0, expr: "smile_closed", pose: "pockets" }, { f: W("makes"), expr: "grin", pose: "hips" }] }],
  2: [{ id: 1, o: "official", at: ISL, beats: [{ f: S[1].a, expr: "grin", pose: "hips" }, { f: W("two"), expr: "smile", pose: "shrug" }] }],
  5: [{ id: 1, o: "official", at: OFF, beats: [{ f: S[4].a, expr: "neutral", pose: "pockets" }, { f: W("internet"), expr: "smile_closed" }] }],
  6: [{ id: 1, o: "official", at: OFF, beats: [{ f: S[5].a, expr: "smile_closed", pose: "hips" }, { f: W("web"), expr: "smile" }] }],
  7: [{ id: 1, o: "official", at: OFF, beats: [{ f: S[6].a, expr: "grin", pose: "hips", head: 4 }] }],
  8: [
    { id: 2, o: "buyer1", at: B1, beats: [{ f: S[7].a, expr: "nervous", facing: -1 }, { f: W("notice"), expr: "grin", facing: -1 }] },
    { id: 3, o: "buyer2", at: B2, beats: [{ f: S[7].a, expr: "neutral", facing: -1 }, { f: W("notice"), expr: "smile_closed", facing: -1 }] },
  ],
  9: [
    { id: 2, o: "buyer1", at: B1, beats: [{ f: S[8].a, expr: "grin", facing: -1 }, { f: W("deal"), expr: "smile", facing: -1 }] },
    { id: 3, o: "buyer2", at: B2, beats: [{ f: S[8].a, expr: "smile_closed", facing: -1 }, { f: W("worth"), expr: "grin", pose: "hips", facing: -1 }] },
  ],
  10: [{ id: 1, o: "official", at: ISL, beats: [{ f: S[9].a, expr: "smile_closed", pose: "pockets" }, { f: W("collects"), expr: "grin", pose: "hips" }] }],
  11: [{ id: 1, o: "official", at: ISL, beats: [{ f: S[10].a, expr: "smile", pose: "hips" }, { f: W("roughly"), expr: "grin", pose: "pockets" }] }],
  12: [{ id: 1, o: "official", at: ISL, beats: [{ f: S[11].a, expr: "neutral", pose: "shrug", head: -4 }, { f: W("buying"), expr: "smile_closed", pose: "shrug" }] }],
  13: [{ id: 1, o: "official", at: ISL, beats: [{ f: S[12].a, expr: "smile_closed", pose: "shrug" }] }],
  14: [{ id: 1, o: "official", at: ISL, beats: [{ f: S[13].a, expr: "smile_closed", pose: "shrug" }, { f: W("land"), expr: "grin", pose: "hips" }] }],
  15: [{ id: 1, o: "official", at: OFF, beats: [{ f: S[14].a, expr: "smile_closed", pose: "hips" }, { f: W("television"), expr: "grin" }] }],
  16: [{ id: 1, o: "official", at: OFF, beats: [{ f: S[15].a, expr: "smile_closed", pose: "pockets" }] }],
  17: [{ id: 1, o: "official", at: ISL, beats: [{ f: S[16].a, expr: "smile_closed", pose: "pockets" }, { f: W("owning"), expr: "grin", pose: "hips" }, { f: W("pizza"), expr: "laugh", pose: "hips" }] }],
  18: [{ id: 1, o: "official", at: ISL, beats: [{ f: S[17].a, expr: "neutral", pose: "pockets" }] }],
  19: [{ id: 1, o: "official", at: ISL, beats: [{ f: S[18].a, expr: "smile_closed", pose: "pockets" }, { f: W("held"), expr: "grin", pose: "hips" }] }],
};

// ---------------- the cards ----------------
const INKC = "#241726";
const txt = (p: Pen, s: string, x: number, y: number, size: number, col = INKC, font = "Arial, sans-serif") => {
  const g = p.g; g.fillStyle = col; g.font = `900 ${size}px ${font}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y);
};
/** one big letter on a tile: 200 x 220 */
const letterTile = (ch: string, col: string) => (p: Pen) => { p.poly([[10, 10], [190, 10], [190, 210], [10, 210]], col, 9); txt(p, ch, 100, 112, 150, "#fbf4d8"); };
/** web codes: .uk .fr .jp and the one that matters, .tv (lit once it is named): 420 x 300 */
const codes = (lit: boolean) => (p: Pen) => {
  p.poly([[10, 10], [410, 10], [410, 290], [10, 290]], "#fbf4d8", 8);
  txt(p, ".uk", 110, 90, 64, "#7a7488"); txt(p, ".fr", 310, 90, 64, "#7a7488"); txt(p, ".jp", 110, 200, 64, "#7a7488");
  p.poly([[222, 150], [398, 150], [398, 250], [222, 250]], lit ? "#e5342a" : "#cfd6df", 7);
  txt(p, ".tv", 310, 202, 76, lit ? "#fbf4d8" : "#7a7488");
};
/** a stack of banknotes with a dollar sign: 420 x 260 */
const cash = (p: Pen) => {
  for (let i = 0; i < 4; i++) p.poly([[40 + i * 14, 150 - i * 30], [370 + i * 14, 150 - i * 30], [370 + i * 14, 240 - i * 30], [40 + i * 14, 240 - i * 30]], i % 2 ? "#b9d3a6" : "#c4dcae", 7);
  txt(p, "$", 210, 126, 120, "#2f5a34");
};
/** twelve dots, one lit: one dollar in every twelve: 420 x 220 */
const oneInTwelve = (p: Pen) => {
  p.poly([[10, 10], [410, 10], [410, 210], [10, 210]], "#fbf4d8", 8);
  for (let i = 0; i < 12; i++) p.ell(52 + (i % 6) * 62, 66 + Math.floor(i / 6) * 76, 24, 24, i === 0 ? "#e0a82a" : "#cfd6df", 6);
  txt(p, "1 in 12", 260, 180, 36, INKC);
};
/** a card with a red cross over a drawn thing (a fish, or a palm on sand): 280 x 280 */
const crossed = (kind: "fish" | "land") => (p: Pen) => {
  p.poly([[10, 10], [270, 10], [270, 270], [10, 270]], "#fbf4d8", 8);
  if (kind === "fish") { p.ell(130, 140, 78, 40, "#4f8fc4", 8); p.poly([[196, 140], [250, 100], [250, 180]], "#4f8fc4", 7); p.ell(100, 130, 8, 8, INKC, 3); }
  else { p.ell(140, 180, 100, 36, "#e2c685", 8); p.stroke([[150, 170], [160, 100]], 10, "#8a6a4a"); p.poly([[160, 100], [100, 120], [150, 80]], "#4f9a58", 6); p.poly([[160, 100], [220, 124], [170, 80]], "#6bb060", 6); }
  p.stroke([[30, 30], [250, 250]], 16, "#d4202a"); p.stroke([[250, 30], [30, 250]], 16, "#d4202a");
};
/** a retro television with .tv on the screen: 300 x 260 */
const television = (p: Pen) => {
  p.poly([[20, 40], [280, 40], [280, 230], [20, 230]], "#8a5a34", 9); p.poly([[40, 58], [210, 58], [210, 212], [40, 212]], "#2a3a52", 6);
  txt(p, ".tv", 125, 138, 66, "#f6efdc"); p.ell(246, 98, 16, 16, "#d8d4ca", 4); p.ell(246, 156, 16, 16, "#d8d4ca", 4);
  p.stroke([[110, 40], [70, 6]], 6, INKC); p.stroke([[170, 40], [210, 6]], 6, INKC);
};
/** a shop sign that says PIZZA, on a bracket: 420 x 220 */
const pizzaSign = (p: Pen) => {
  p.stroke([[40, 0], [40, 40]], 6, INKC); p.stroke([[380, 0], [380, 40]], 6, INKC);
  p.poly([[10, 40], [410, 40], [410, 200], [10, 200]], "#c8302a", 9); txt(p, "PIZZA", 210, 122, 104, "#fbf4d8");
};

/** a sign with a pole: five million a year: 420 x 220 */
const fiveM = (p: Pen) => {
  p.poly([[10, 10], [410, 10], [410, 210], [10, 210]], "#fbf4d8", 8);
  txt(p, "$5M", 210, 92, 112, "#2f5a34"); txt(p, "every year", 210, 176, 46, INKC);
};
const POLE = 300; // pole length in drawing pixels below a board
const addFx = (id: number, f: number, out: Stage) => {
  const pop = (a: number, n = 5) => smooth((f - a) / n);
  /** a board on a pole standing on the ground at base: opaque (no see-through), so nothing behind shows in it */
  const board = (key: string, cw: number, ch: number, draw: (p: Pen) => void, base: V3, w: number, from: number) => {
    const k = 0.55 + 0.45 * pop(from, 5), H = (ch + POLE) * w / cw;
    out.fx.push({ key: key + "|pole", cw, ch: ch + POLE, draw: (p: Pen) => { p.stroke([[cw / 2, ch - 40], [cw / 2, ch + POLE]], 16, "#6a4a32"); draw(p); },
      x: base[0], y: base[1] + H * k / 2, z: base[2] + 0.05, w: w * k, h: H * k });
  };
  const sideOf = (p: V3, n = 1): V3 => [p[0] + SIDE * BX * n, p[1], p[2]];
  const tiles = (from: number) => { board("tileT", 200, 220, letterTile("T", "#d4482e"), [ISL[0] + SIDE * 0.85, 0, ISL[2]], 0.5, from); board("tileV", 200, 220, letterTile("V", "#3f66a8"), [ISL[0] - SIDE * 0.85, 0, ISL[2]], 0.5, from); };
  if (id === 2) { if (f < W("two")) { if (f >= W("millions") - 4) board("cash", 420, 260, cash, sideOf(ISL), 0.8, W("millions") - 4); } else tiles(W("two")); }
  if (id === 6) board("codes", 420, 300, codes(false), sideOf(OFF), 0.9, S[5].a);
  if (id === 7) board("codesL", 420, 300, codes(true), sideOf(OFF), 0.9, S[6].a - 30);
  if (id === 9 && f >= W("deal") - 4) board("cash", 420, 260, cash, [-0.55, 0, -0.5], 0.9, W("deal") - 4);
  if (id === 10 && f >= W("five") - 4) board("fiveM", 420, 220, fiveM, sideOf(ISL), 0.9, W("five") - 4);
  if (id === 11 && f >= W("twelve") - 20) board("twelve", 420, 220, oneInTwelve, sideOf(ISL), 0.9, W("roughly"));
  if (id === 13) board("fishX", 280, 280, crossed("fish"), sideOf(ISL), 0.8, S[12].a);
  if (id === 14) board("landX", 280, 280, crossed("land"), sideOf(ISL), 0.8, S[13].a);
  if (id === 15) board("tvset", 300, 260, television, sideOf(OFF), 0.8, W("television") - 20);
  if (id === 17 && f >= W("shop") - 10) board("pizza", 420, 220, pizzaSign, sideOf(ISL), 1.0, W("shop") - 10);
  if (id === 19) tiles(S[18].a);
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
