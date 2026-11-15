// Cast, acting beats and the cards they hold for The Man Who Sold the Eiffel Tower. Every beat is tied to a spoken word. The people are generic
// cartoons of a story told "reportedly": Victor Lustig (1925), his victim André Poisson, a forger, two dealers, a policeman and a second buyer.
// Text lives in the world: on the newspaper, the stationery and the signs. The headline, letterhead and watch are illustrative, not copies.
import * as THREE from "three";
import { Pen, Expr, FrontOpts, Outfit, Pose, Prop, SideOpts, SKINS } from "./toon";
import { CamInfo, FPS, LEAD, Stage, Who, blob, findSun, hh, lidAt, person, q, setLight, viewOf } from "./cast";
import { SHOTS, V3, at, clamp01, smooth } from "./story";

const SUN = new THREE.Vector3();
const O: Record<string, Outfit> = {
  lustig: { jacket: "#6f82b8", pants: "#4a5278", boots: "#3a2a22", hat: "fedora", cap: "#b08a5a", tie: "#d4482e", moustache: "#5a3a24", skin: SKINS[0] },
  poisson: { jacket: "#b08a56", pants: "#5a4a6a", boots: "#3a2a22", hat: "fedora", cap: "#c8a06a", glasses: true, tie: "#3f66a8", build: "stout", skin: SKINS[1] },
  forger: { jacket: "#7a94b0", pants: "#4a5062", boots: "#3a2a22", hat: "hair", hair: "#d8d2c2", glasses: true, skin: SKINS[2] },
  dealer1: { jacket: "#7fa05a", pants: "#5a5a72", boots: "#4a3426", hat: "cap", cap: "#a8704a", build: "stout", skin: SKINS[0] },
  dealer2: { jacket: "#c0784a", pants: "#4a5a7a", boots: "#3a2a22", hat: "cap", cap: "#6a7a9a", moustache: "#4a3020", skin: SKINS[3] },
  officer: { jacket: "#4a7ab8", pants: "#4a5a7a", boots: "#3a2a22", hat: "shako", belt: "#f1efe6", buttons: "#e8c45a", skin: SKINS[0] },
  buyer: { jacket: "#b8627f", pants: "#5a5a72", boots: "#4a3426", hat: "fedora", cap: "#d0b078", moustache: "#4a2a24", build: "stout", skin: SKINS[2] },
};
type Beat = { f: number; expr?: Expr; prop?: Prop; pose?: Pose | null; tilt?: number; head?: number; facing?: -1 | 0 | 1; look?: number; write?: boolean };
type Role = { id: number; o: keyof typeof O; at: V3 | ((f: number) => V3); from?: number; until?: number; beats: Beat[]; walk?: V3 | ((f: number) => V3 | null); scale?: number; roll?: number | ((f: number) => number); shut?: boolean | ((f: number) => boolean) };
const held = (s: string): Prop => ["hold", s];
const lerp3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const walkTo = (a: V3, b: V3, fa: number, fb: number) => (f: number) => lerp3(a, b, clamp01((f - fa) / (fb - fa)));
const moving = (a: V3, b: V3, fa: number, fb: number) => (f: number): V3 | null => (f >= fa && f < fb ? [b[0] - a[0], 0, b[2] - a[2]] : null);
const S = SHOTS;
const W = at;

// the street (z toward the lens is negative; the police station is at z = 3) and the hotel
const ST_L: V3 = [-0.3, 0, -1.6], ST_P: V3 = [0.55, 0, -1.0];
const HT_L: V3 = [0.15, 0, -0.35], HT_F: V3 = [-0.7, 0, -0.75], HT_D1: V3 = [0.95, 0, -0.8], HT_D2: V3 = [1.7, 0, -0.5];
const HT4_L: V3 = [0.45, 0, -0.3], HT4_P: V3 = [-0.45, 0, -0.55];

const CAST: Record<number, Role[]> = {
  1: [
    { id: 1, o: "lustig", at: [-1.2, 0, -2.2], beats: [{ f: 0, expr: "smile_closed", facing: 1, pose: "pockets" }, { f: W("sold"), expr: "grin", pose: "hips", facing: 1 }] },
    { id: 2, o: "poisson", at: ST_P, beats: [{ f: 0, expr: "nervous", facing: 1 }, { f: W("never"), expr: "pained", facing: 1, head: 5 }] },
  ],
  2: [
    { id: 1, o: "lustig", at: ST_L, beats: [{ f: S[1].a, expr: "neutral" }, { f: W("newspaper"), expr: "smile_closed", pose: "show" }, { f: W("victor"), expr: "grin", pose: "show" }, { f: W("opportunity"), expr: "grin", pose: "hips", head: 5 }] },
  ],
  3: [
    { id: 1, o: "lustig", at: HT_L, beats: [{ f: S[2].a, expr: "smile_closed", head: 4 }, { f: W("forger"), expr: "grin", facing: 1 }, { f: W("deputy"), expr: "neutral", pose: "hips" }, { f: W("scrap", 2), expr: "smile_closed", pose: "show" }] },
    { id: 3, o: "forger", at: HT_F, beats: [{ f: S[2].a, expr: "neutral", facing: -1 }, { f: W("forger"), expr: "smile", pose: "show", facing: -1 }] },
    { id: 4, o: "dealer1", at: HT_D1, beats: [{ f: S[2].a, expr: "neutral", facing: 1 }, { f: W("dealers"), expr: "smile", facing: 1 }] },
    { id: 5, o: "dealer2", at: HT_D2, beats: [{ f: S[2].a, expr: "neutral", facing: 1 }, { f: W("dealers"), expr: "smile", facing: 1 }] },
  ],
  4: [
    { id: 1, o: "lustig", at: HT4_L, beats: [{ f: S[3].a, expr: "smile_closed", facing: 1 }, { f: W("complains"), expr: "pained", pose: "shrug", facing: 1 }, { f: W("pays", 2), expr: "grin", pose: "hips", facing: 1 }] },
    { id: 2, o: "poisson", at: HT4_P, beats: [{ f: S[3].a, expr: "smile", facing: -1 }, { f: W("understands"), expr: "nervous", facing: -1 }, { f: W("pays", 2), expr: "smile_closed", pose: "show", facing: -1 }] },
  ],
  5: [
    { id: 1, o: "lustig", at: walkTo([1.2, 0, -2.0], [-3.2, 0, -2.0], S[4].a, S[5].a), walk: moving([1.2, 0, -2.0], [-3.2, 0, -2.0], S[4].a, S[5].a), beats: [{ f: S[4].a, expr: "grin", prop: held("case") }] },
  ],
  6: [
    { id: 2, o: "poisson", at: ST_P, beats: [{ f: S[5].a, expr: "nervous", facing: 1, head: -4 }, { f: W("police", 3), expr: "pained", pose: "shrug", facing: 1 }, { f: W("watch"), expr: "dazed", facing: 1 }, { f: W("fake"), expr: "shock", pose: "show", facing: 1 },
      { f: W("complain"), expr: "pained", pose: "shrug", facing: 1 }] },
  ],
  7: [
    { id: 1, o: "lustig", at: walkTo([-3.4, 0, -2.0], [-1.1, 0, -2.0], S[6].a, W("months")), walk: moving([-3.4, 0, -2.0], [-1.1, 0, -2.0], S[6].a, W("months")), beats: [{ f: S[6].a, expr: "smile_closed", prop: held("case") }, { f: W("again"), expr: "grin", pose: "hips" }] },
    { id: 7, o: "buyer", at: [0.5, 0, -1.0], beats: [{ f: S[6].a, expr: "smile", facing: 1 }, { f: W("second"), expr: "stern", facing: 1 }, { f: W("buyer"), expr: "shock", pose: "show", facing: 1 }] },
    { id: 6, o: "officer", at: [-0.1, 0.16, 1.4], beats: [{ f: S[6].a, expr: "neutral" }, { f: W("called", 2), expr: "stern", pose: "show" }] },
  ],
};

// ---------------- the cards ----------------
const INKC = "#241726";
const txt = (p: Pen, s: string, x: number, y: number, size: number, col = INKC, font = "Georgia, serif") => {
  const g = p.g; g.fillStyle = col; g.font = `900 ${size}px ${font}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y);
};
/** a newspaper page, 420 x 520: masthead, a headline about the upkeep of the tower, a drawn tower, columns of lines */
const newspaper = (p: Pen) => {
  p.poly([[10, 10], [410, 10], [410, 510], [10, 510]], "#efe6c8", 8);
  txt(p, "LE JOURNAL", 210, 56, 44); p.stroke([[30, 86], [390, 86]], 5, INKC);
  txt(p, "THE TOWER", 210, 134, 46, "#7a2820"); txt(p, "COSTS TOO MUCH", 210, 184, 34, "#7a2820");
  p.stroke([[140, 400], [210, 230], [280, 400]], 7, INKC); p.stroke([[160, 340], [260, 340]], 5, INKC); p.stroke([[178, 300], [242, 300]], 5, INKC);
  for (let i = 0; i < 3; i++) { p.stroke([[30, 420 + i * 24], [200, 420 + i * 24]], 4, "#b8ad94"); p.stroke([[220, 420 + i * 24], [390, 420 + i * 24]], 4, "#b8ad94"); }
};
/** government stationery, 420 x 560: a letterhead, a seal, lines */
const stationery = (p: Pen) => {
  p.poly([[10, 10], [410, 10], [410, 550], [10, 550]], "#fbf4d8", 8);
  txt(p, "MINISTRY OF POSTS", 210, 70, 36, "#2f3d5a"); p.stroke([[40, 108], [380, 108]], 5, "#2f3d5a");
  for (let i = 0; i < 6; i++) p.stroke([[50, 170 + i * 36], [370, 170 + i * 36]], 4, "#b8ad94");
  p.ell(300, 470, 50, 50, "#c8302a", 7); txt(p, "★", 300, 472, 40, "#fbf4d8");
};
/** an envelope with banknotes showing, 420 x 300 */
const envelope = (p: Pen) => {
  p.poly([[30, 90], [390, 90], [390, 280], [30, 280]], "#e8d9a8", 8);
  for (let i = 0; i < 3; i++) p.poly([[60 + i * 30, 30 - i * 8], [330 + i * 20, 30 - i * 8], [330 + i * 20, 110], [60 + i * 30, 110]], i % 2 ? "#b9d3a6" : "#c4dcae", 6);
  p.stroke([[30, 90], [210, 190], [390, 90]], 6, INKC);
};
/** a pocket watch with a red FAKE stamp: 300 x 340 */
const watchCard = (stamp: boolean) => (p: Pen) => {
  p.stroke([[150, 30], [150, 70]], 12, "#d4a73c"); p.ell(150, 200, 120, 120, "#e8c45a", 9); p.ell(150, 200, 92, 92, "#f4ecd6", 6);
  p.stroke([[150, 200], [150, 140]], 8, INKC); p.stroke([[150, 200], [196, 224]], 8, INKC);
  if (stamp) { const g = p.g; g.save(); g.translate(150, 210); g.rotate(-0.4); g.strokeStyle = "#d4202a"; g.lineWidth = 9; g.strokeRect(-100, -34, 200, 68); g.fillStyle = "#d4202a"; g.font = "900 56px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("FAKE", 0, 4); g.restore(); }
};
/** a SOLD tag on a string, 300 x 300 */
const soldTag = (p: Pen) => {
  p.stroke([[150, 0], [150, 70]], 6, INKC); p.poly([[30, 70], [270, 70], [270, 250], [30, 250]], "#d4202a", 9);
  txt(p, "SOLD", 150, 162, 86, "#fbf4d8", "Arial, sans-serif");
};
/** an alarm burst: 260 x 260 */
const alarm = (p: Pen) => {
  const g = p.g; g.fillStyle = "#ffd25a"; g.strokeStyle = INKC; g.lineWidth = 8; g.beginPath();
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283, r = i % 2 ? 70 : 124; g.lineTo(130 + Math.cos(a) * r, 130 + Math.sin(a) * r); }
  g.closePath(); g.fill(); g.stroke(); txt(p, "!", 130, 134, 120, "#d4202a", "Arial, sans-serif");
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
  const hold = (key: string, cw: number, ch: number, draw: (p: Pen) => void, c: V3, w: number, from: number) => {
    const k = 0.6 + 0.4 * pop(from, 5);
    const h = w * ch / cw;
    push(key, cw, ch, draw, c[0], c[1] + 1.3 - h / 2, c[2] - 0.2, w * k, h * k);
  };
  if (id === 1) push("sold", 300, 300, soldTag, 1.0 + 0.04 * Math.sin(t * 1.6), 1.6, -2.0, 0.55, 0.55, { soft: false });
  if (id === 2 && f >= W("newspaper") - 4 && f < W("opportunity")) hold("news", 420, 520, newspaper, ST_L, 0.62, W("newspaper") - 4);
  if (id === 3) {
    if (f >= W("forger") && f < W("dealers")) hold("stat", 420, 560, stationery, HT_F, 0.5, W("forger"));
    if (f >= W("deputy")) hold("stat2", 420, 560, stationery, HT_L, 0.46, W("deputy"));
  }
  if (id === 4 && f >= W("pays", 2) - 4) hold("env", 420, 300, envelope, [(HT4_L[0] + HT4_P[0]) / 2, 0, -0.5], 0.6, W("pays", 2) - 4);
  if (id === 6) {
    if (f >= W("watch")) push(`watch${f >= W("fake") ? "f" : ""}`, 300, 340, watchCard(f >= W("fake")), ST_P[0], 2.05 + 0.03 * Math.sin(t * 2), ST_P[2], 0.5 * (0.7 + 0.3 * pop(W("watch"), 6)), 0.57 * (0.7 + 0.3 * pop(W("watch"), 6)), { soft: true });
  }
  if (id === 7 && f >= W("called", 2)) push("alarm", 260, 260, alarm, 0.5, 2.3, -1.0, 0.7 * (0.6 + 0.4 * pop(W("called", 2), 5)), 0.7 * (0.6 + 0.4 * pop(W("called", 2), 5)), { soft: false });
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
