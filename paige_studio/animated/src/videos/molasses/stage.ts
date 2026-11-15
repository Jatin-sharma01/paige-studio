// Cast, acting beats and the cards they hold for The Molasses Flood. Every beat is tied to a spoken word. The people are generic cartoons of Boston in 1919;
// nobody is shown hurt: they run, look up, and stand held fast. Text lives on the cards: the thermometer, the honey jar, the blame cards.
import * as THREE from "three";
import { Pen, Expr, FrontOpts, Outfit, Pose, Prop, SideOpts, SKINS } from "./toon";
import { CamInfo, FPS, LEAD, Stage, Who, blob, findSun, hh, lidAt, person, q, setLight, viewOf } from "./cast";
import { SHOTS, V3, at, clamp01, smooth, frontZ } from "./story";

const SUN = new THREE.Vector3();
const O: Record<string, Outfit> = {
  runnerA: { jacket: "#6f9ab8", pants: "#5a5a72", boots: "#3a2a22", hat: "cap", cap: "#a8704a", skin: SKINS[0] },
  runnerB: { jacket: "#c0784a", pants: "#4a5a7a", boots: "#3a2a22", hat: "cap", cap: "#6a7a9a", build: "stout", skin: SKINS[2] },
  woman: { jacket: "#7a6aa8", pants: "#5a4a6a", boots: "#4a3426", hat: "bonnet", dress: "#d0708a", skin: SKINS[1] },
  worker: { jacket: "#7fa05a", pants: "#5a5a72", boots: "#4a3426", hat: "cap", cap: "#b08a5a", skin: SKINS[3] },
  inspector: { jacket: "#b08a56", pants: "#5a4a6a", boots: "#3a2a22", hat: "fedora", cap: "#c8a06a", glasses: true, tie: "#3f66a8", skin: SKINS[0] },
  auditor: { jacket: "#7a94b0", pants: "#4a5062", boots: "#3a2a22", hat: "hair", hair: "#d8d2c2", glasses: true, tie: "#a83a30", skin: SKINS[2] },
  company: { jacket: "#b8627f", pants: "#5a5a72", boots: "#4a3426", hat: "fedora", cap: "#d0b078", moustache: "#4a2a24", build: "stout", skin: SKINS[0] },
};
type Beat = { f: number; expr?: Expr; prop?: Prop; pose?: Pose | null; tilt?: number; head?: number; facing?: -1 | 0 | 1; look?: number; write?: boolean };
type Role = { id: number; o: keyof typeof O; at: V3 | ((f: number) => V3); from?: number; until?: number; beats: Beat[]; walk?: V3 | ((f: number) => V3 | null); scale?: number;
  roll?: number | ((f: number) => number); shut?: boolean | ((f: number) => boolean) };
const held = (s: string): Prop => ["hold", s];
const S = SHOTS;
const W = at;
const runner = (id: number, dx: number, lead: number, floor: number) => ({
  at: (f: number): V3 => [dx, 0, Math.max(floor, frontZ(id, f) - lead)],
  walk: (f: number): V3 | null => (frontZ(id, f) - lead > floor ? [0, 0, -1] : null),
});

const WK: V3 = [0.3, 0, -0.8];
const CAST: Record<number, Role[]> = {
  1: [
    { id: 1, o: "runnerA", ...runner(1, 0.5, 5.5, -4), beats: [{ f: 0, expr: "shock" }] },
    { id: 2, o: "runnerB", ...runner(1, -0.9, 8.5, -3), beats: [{ f: 0, expr: "shock" }] },
  ],
  2: [
    { id: 3, o: "worker", at: [0.6, 0, -1.4], beats: [{ f: S[1].a, expr: "neutral", facing: 1 }, { f: W("tall"), expr: "shock", pose: "point", facing: 1 }] },
    { id: 4, o: "woman", at: [-0.8, 0, -1.7], beats: [{ f: S[1].a, expr: "smile_closed", facing: -1 }, { f: W("holds"), expr: "nervous", facing: -1 }] },
  ],
  3: [
    { id: 1, o: "runnerA", ...runner(3, 0.6, 6, -9.5), beats: [{ f: S[2].a, expr: "neutral" }, { f: W("rushes"), expr: "shock" }] },
    { id: 2, o: "runnerB", ...runner(3, -0.8, 11, -8.5), beats: [{ f: S[2].a, expr: "neutral" }, { f: W("rushes"), expr: "shock" }] },
    { id: 4, o: "woman", ...runner(3, 1.6, 16, -7.5), beats: [{ f: S[2].a, expr: "neutral" }, { f: W("rushes"), expr: "shock" }] },
  ],
  4: [
    { id: 5, o: "inspector", at: WK, beats: [{ f: S[3].a, expr: "smile_closed", prop: held("pen"), write: true, facing: 1 }, { f: W("reportedly"), expr: "neutral", pose: "show", facing: 1 }, { f: W("yet"), expr: "smile", facing: 1 }] },
  ],
  5: [
    { id: 3, o: "worker", at: WK, beats: [{ f: S[4].a, expr: "nervous", facing: 1, pose: "pockets", head: 5 }, { f: W("burst"), expr: "shock", pose: "point", facing: 1 }] },
  ],
  6: [
    { id: 3, o: "worker", at: WK, beats: [{ f: S[5].a, expr: "neutral", facing: 1 }, { f: W("warm"), expr: "smile_closed", pose: "show", facing: 1 }, { f: W("cooled"), expr: "nervous", pose: "hips", facing: 1 },
      { f: W("honey"), expr: "dazed", pose: "show", facing: 1 }, { f: W("people"), expr: "pained", pose: "panic" }] },
  ],
  7: [
    { id: 7, o: "company", at: [0.95, 0, -0.7], beats: [{ f: S[6].a, expr: "stern", facing: -1 }, { f: W("anarchists"), expr: "smile_closed", pose: "show", facing: -1 }, { f: W("auditor"), expr: "pained", pose: "shrug", facing: -1 }] },
    { id: 6, o: "auditor", at: [-0.1, 0, 0.8], beats: [{ f: S[6].a, expr: "neutral" }, { f: W("auditor"), expr: "stern", pose: "show", head: 3 }] },
  ],
};

// ---------------- the cards ----------------
const INKC = "#241726";
const txt = (p: Pen, s: string, x: number, y: number, size: number, col = INKC, font = "Arial, sans-serif") => {
  const g = p.g; g.fillStyle = col; g.font = `900 ${size}px ${font}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y);
};
/** a water bucket with a red cross over it: 300 x 300 */
const bucketNo = (p: Pen) => {
  p.poly([[60, 90], [240, 90], [214, 270], [86, 270]], "#9aa6b8", 9); p.ell(150, 90, 90, 24, "#6fa8d8", 7); p.stroke([[70, 90], [60, 30], [240, 30], [230, 90]], 6, INKC);
  p.stroke([[40, 40], [260, 270]], 22, "#d4202a"); p.stroke([[260, 40], [40, 270]], 22, "#d4202a");
};
/** a thermometer, cold or warm: 160 x 360 */
const thermo = (warm: boolean) => (p: Pen) => {
  p.poly([[60, 20], [100, 20], [100, 250], [60, 250]], "#f4efe6", 8); p.ell(80, 290, 52, 52, warm ? "#d4482e" : "#3f7fd0", 8);
  p.poly([[70, warm ? 40 : 190], [90, warm ? 40 : 190], [90, 290], [70, 290]], warm ? "#d4482e" : "#3f7fd0", 0);
};
/** a jar of honey: 280 x 340 */
const honey = (p: Pen) => {
  p.poly([[50, 90], [230, 90], [230, 310], [50, 310]], "#e8a63a", 9); p.poly([[40, 50], [240, 50], [240, 90], [40, 90]], "#b8863a", 8);
  p.ell(110, 190, 14, 30, "#f6d27a", 0); p.poly([[70, 140], [210, 140], [210, 230], [70, 230]], "#fbf4d8", 5); txt(p, "HONEY", 140, 186, 34);
};
/** a fridge: 220 x 360 */
const fridge = (p: Pen) => {
  p.poly([[30, 20], [190, 20], [190, 340], [30, 340]], "#dfe8f0", 9); p.stroke([[30, 130], [190, 130]], 7, INKC); p.stroke([[170, 60], [170, 100]], 10, "#8a96a8"); p.stroke([[170, 160], [170, 230]], 10, "#8a96a8");
};
/** a big question mark over the tank: 240 x 300 */
const question = (p: Pen) => { txt(p, "?", 120, 150, 280, "#f4efe6", "Georgia, serif"); p.stroke([[0, 0], [0, 0]], 1, INKC); };
/** a blame card: a word on a sign, 360 x 200 */
const blame = (word: string, col: string) => (p: Pen) => { p.poly([[20, 20], [340, 20], [340, 180], [20, 180]], "#f4f0e0", 9); txt(p, word, 180, 100, word.length > 9 ? 44 : 56, col); };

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
  if (id === 4 && f >= W("reportedly") - 4 && f < W("yet")) push("bucket", 300, 300, bucketNo, WK[0] + 0.46, 1.0, WK[2] - 0.2, 0.42 * (0.6 + 0.4 * pop(W("reportedly") - 4, 6)), 0.42 * (0.6 + 0.4 * pop(W("reportedly") - 4, 6)), { soft: false });
  if (id === 5 && f >= W("burst") - 10) push("q", 240, 300, question, 0, 12.5 + 0.2 * Math.sin(t * 2), 38, 7 * (0.7 + 0.3 * pop(W("burst") - 10, 8)), 8.75 * (0.7 + 0.3 * pop(W("burst") - 10, 8)), { soft: true });
  if (id === 6) {
    if (f >= W("warm") && f < W("cooled")) push("thW", 160, 360, thermo(true), WK[0] + 0.5, 1.3, WK[2] - 0.2, 0.36, 0.8, { soft: false });
    if (f >= W("cooled")) push("thC", 160, 360, thermo(false), WK[0] + 0.5, 1.3, WK[2] - 0.2, 0.36, 0.8, { soft: false });
    if (f >= W("honey") && f < W("people")) push("honey", 280, 340, honey, WK[0] - 0.5, 1.3, WK[2] - 0.2, 0.42, 0.51, { soft: false });
    if (f >= W("fridge")) push("fridge", 220, 360, fridge, WK[0] - 0.55, 1.0, WK[2] + 0.4, 0.4, 0.65, { soft: false });
  }
  if (id === 7) {
    if (f >= W("anarchists") - 4 && f < W("auditor")) push("anar", 360, 200, blame("ANARCHISTS", "#7a2820"), 1.0, 2.1, -0.9, 0.62 * (0.6 + 0.4 * pop(W("anarchists") - 4, 6)), 0.34 * (0.6 + 0.4 * pop(W("anarchists") - 4, 6)), { soft: false });
    if (f >= W("auditor")) push("comp", 360, 200, blame("THE COMPANY", "#2f3d5a"), 0.4, 2.0, -0.2, 0.62 * (0.6 + 0.4 * pop(W("auditor"), 6)), 0.34 * (0.6 + 0.4 * pop(W("auditor"), 6)), { soft: false });
  }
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
