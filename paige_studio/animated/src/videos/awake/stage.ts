// Cast, acting beats and the cards they hold for The Boy Who Stayed Awake. Every beat is tied to a spoken word. The people are
// generic cartoons of the 1963 story (Randy Gardner, his friends, Dr Dement, a navy doctor); nobody gets an invented line.
// Text lives in the world (LOOK_GAPS.md): on the calendar, the board and the chalkboard. The numbers are the ones in the script.
import * as THREE from "three";
import { Pen, Expr, FrontOpts, Outfit, Pose, Prop, SideOpts, SKINS, fxPuff } from "./toon";
import { CamInfo, FPS, LEAD, Stage, Who, blob, findSun, hh, lidAt, person, q, setLight, viewOf } from "./cast";
import { SHOTS, V3, at, clamp01, smooth } from "./story";

const SUN = new THREE.Vector3();
const O: Record<string, Outfit> = {
  randy: { jacket: "#e08a3a", pants: "#3b5b9a", boots: "#f4f1ea", hat: "hair", hair: "#7a5030", skin: SKINS[0] },
  randyOld: { jacket: "#6a7a8a", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#b8b4a8", glasses: true, skin: SKINS[1] },
  bruce: { jacket: "#4f9a6a", pants: "#3b3f52", boots: "#3a2a22", hat: "hair", hair: "#d8b878", skin: SKINS[2] },
  joe: { jacket: "#b0453c", pants: "#2e3440", boots: "#1d1b22", hat: "hair", hair: "#2a2024", skin: SKINS[0] },
  dement: { jacket: "#f2eee4", pants: "#3b3f52", boots: "#2e2a36", hat: "hair", hair: "#9a9a98", glasses: true, tie: "#2f3d5a", skin: SKINS[1] },
  navy: { jacket: "#e8e6df", pants: "#e8e6df", boots: "#1d1b22", hat: "cap", cap: "#f4f1ea", buttons: "#d4a73c", skin: SKINS[3] },
};
type Beat = { f: number; expr?: Expr; prop?: Prop; pose?: Pose | null; tilt?: number; head?: number; facing?: -1 | 0 | 1; look?: number; write?: boolean };
type Role = { id: number; o: keyof typeof O; at: V3 | ((f: number) => V3); from?: number; until?: number; beats: Beat[]; walk?: V3 | ((f: number) => V3 | null); scale?: number;
  roll?: number | ((f: number) => number); shut?: boolean | ((f: number) => boolean) };
const held = (s: string): Prop => ["hold", s];
const lerp3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const walkTo = (a: V3, b: V3, fa: number, fb: number) => (f: number) => lerp3(a, b, clamp01((f - fa) / (fb - fa)));
const moving = (a: V3, b: V3, fa: number, fb: number) => (f: number): V3 | null => (f >= fa && f < fb ? [b[0] - a[0], 0, b[2] - a[2]] : null);
const S = SHOTS;
const W = at;
const sc = 0.97; // the teens are a touch shorter than the doctors

// where people stand (z is toward the lens: negative is closer)
const RM_R: V3 = [0.1, 0, -0.6], RM_B: V3 = [-0.62, 0, -0.95], RM_J: V3 = [0.85, 0, -0.95];
const REC_R: V3 = [0.5, 0, -0.95], REC_D: V3 = [-0.3, 0, -0.85];
const BED_FEET: V3 = [-0.9, 1.0, 1.1]; // feet at the foot of the bed, he lies along it with his head on the pillow

const CAST: Record<number, Role[]> = {
  1: [
    { id: 1, o: "randy", at: REC_R, scale: sc, beats: [{ f: 0, expr: "grin", look: 1 }, { f: W("lost"), expr: "laugh", pose: "hips" }] },
    { id: 2, o: "dement", at: REC_D, beats: [{ f: 0, expr: "neutral", facing: 1 }, { f: W("check"), expr: "nervous", facing: 1 }, { f: W("lost"), expr: "pained", pose: "shrug", facing: 1 }] },
  ],
  2: [
    { id: 1, o: "randy", at: walkTo([0.4, 0, 4], [0.4, 0, -3.2], S[1].a, S[2].a), walk: moving([0.4, 0, 4], [0.4, 0, -3.2], S[1].a, S[2].a), scale: sc, beats: [{ f: S[1].a, expr: "smile_closed" }] },
  ],
  3: [
    { id: 1, o: "randy", at: RM_R, scale: sc, beats: [{ f: S[2].a, expr: "smile_closed", head: 4 }, { f: W("straws"), expr: "nervous", pose: "show" }, { f: W("short"), expr: "shock", pose: "show", head: -4 },
      { f: W("subject"), expr: "nervous", pose: "hips" }, { f: W("plan"), expr: "grin", pose: "hips" }, { f: W("record"), expr: "smile", pose: "hips", head: 4 }] },
    { id: 2, o: "bruce", at: RM_B, scale: sc, beats: [{ f: S[2].a, expr: "smile", facing: 1 }, { f: W("straws"), expr: "grin", pose: "show", facing: 1 }, { f: W("short"), expr: "laugh", facing: 1 }, { f: W("plan"), expr: "smile", facing: 1 }] },
    { id: 3, o: "joe", at: RM_J, scale: sc, beats: [{ f: S[2].a, expr: "smile_closed", facing: -1 }, { f: W("straws"), expr: "grin", pose: "show", facing: -1 }, { f: W("short"), expr: "laugh", facing: -1 }, { f: W("plan"), expr: "smile", facing: -1 }] },
  ],
  4: [
    { id: 1, o: "randy", at: RM_R, scale: sc, beats: [{ f: S[3].a, expr: "dazed", head: 6 }, { f: W("forgetting"), expr: "nervous", pose: "pockets", head: -5 }, { f: W("seeing"), expr: "shock", pose: "show", head: 4 },
      { f: W("football"), expr: "dazed", pose: "hips", head: 7 }] },
    { id: 2, o: "bruce", at: RM_B, scale: sc, beats: [{ f: S[3].a, expr: "nervous", facing: 1 }, { f: W("seeing"), expr: "shock", facing: 1 }] },
  ],
  5: [
    { id: 4, o: "navy", at: [0.35, 0, -0.85], beats: [{ f: S[4].a, expr: "stern", facing: -1, prop: held("pen"), write: true }, { f: W("health"), expr: "smile_closed", facing: -1 }] },
    { id: 1, o: "randy", at: [-0.4, 0, -0.5], scale: sc, beats: [{ f: S[4].a, expr: "dazed", head: 5 }] },
    { id: 2, o: "dement", at: walkTo([3.1, 0, -1.2], [-1.15, 0, -1.2], W("researcher") - 20, W("down")), walk: moving([3.1, 0, -1.2], [-1.15, 0, -1.2], W("researcher") - 20, W("down")),
      beats: [{ f: S[4].a, expr: "neutral" }] },
  ],
  6: [
    { id: 1, o: "randy", at: [0.2, 0, 0.8], scale: sc, beats: [{ f: S[5].a, expr: "grin", pose: "show" }, { f: W("basketball"), expr: "laugh", pose: "hips" }] },
    { id: 2, o: "dement", at: [-1.3, 0, 0.6], beats: [{ f: S[5].a, expr: "smile", facing: 1 }, { f: W("basketball"), expr: "grin", pose: "show", facing: 1 }] },
  ],
  7: [
    { id: 1, o: "randy", at: REC_R, scale: sc, beats: [{ f: S[6].a, expr: "grin" }, { f: W("beats"), expr: "laugh", pose: "hips" }, { f: W("stops"), expr: "dazed", head: 6 }, { f: W("forgot"), expr: "nervous", pose: "shrug", head: -6 }] },
    { id: 2, o: "dement", at: REC_D, beats: [{ f: S[6].a, expr: "neutral", facing: 1 }, { f: W("beats"), expr: "shock", pose: "panic", facing: 1 }, { f: W("asks"), expr: "stern", pose: "show", facing: 1 },
      { f: W("stops"), expr: "pained", pose: "show", facing: 1 }] },
  ],
  8: [
    { id: 1, o: "randy", at: RM_R, scale: sc, beats: [{ f: S[7].a, expr: "dazed", head: 6 }, { f: W("body"), expr: "smile_closed", pose: "hips", head: 3 }, { f: W("mind"), expr: "dazed", head: -7 }, { f: W("tab"), expr: "shock", head: 5 }] },
  ],
  9: [
    { id: 1, o: "randy", at: (f) => lerp3(BED_FEET, [-1.6, 0, 0.5], smooth((f - W("wakes")) / 12)), scale: sc, roll: (f) => -Math.PI / 2 * (1 - smooth((f - W("wakes")) / 12)), shut: (f) => f < W("up", 2) - 6,
      beats: [{ f: S[8].a, expr: "neutral" }, { f: W("up", 2), expr: "dazed", head: 5 }] },
  ],
  10: [
    { id: 1, o: "randy", at: [0.9, 0, 2.2], scale: sc, beats: [{ f: S[9].a, expr: "smile_closed" }, { f: W("first"), expr: "laugh", pose: "hips" }] },
    { id: 2, o: "bruce", at: [-0.9, 0, 2.1], scale: sc, beats: [{ f: S[9].a, expr: "smile", facing: 1 }, { f: W("first"), expr: "grin", facing: 1 }] },
    { id: 3, o: "joe", at: [-2.0, 0, 2.2], scale: sc, beats: [{ f: S[9].a, expr: "smile", facing: 1 }, { f: W("first"), expr: "laugh", facing: 1 }] },
  ],
  11: [
    { id: 1, o: "randyOld", at: [-0.3, 0, -0.1], beats: [{ f: S[10].a, expr: "dazed", head: 5 }, { f: W("insomnia"), expr: "nervous", pose: "pockets", head: -5 }, { f: W("payback"), expr: "smile_closed", head: 4 }] },
  ],
};

// ---------------- the cards ----------------
const INKC = "#241726";
const txt = (p: Pen, s: string, x: number, y: number, size: number, col = INKC, font = "Arial, sans-serif") => {
  const g = p.g; g.fillStyle = col; g.font = `900 ${size}px ${font}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y);
};
/** three drinking straws held in a fist, one shorter: 300 x 300 */
const straws = (p: Pen) => {
  for (const [x, top, col] of [[90, 30, "#e8c43a"], [150, 90, "#e8c43a"], [210, 30, "#e8c43a"]] as const) {
    p.poly([[x - 14, top], [x + 14, top], [x + 14, 270], [x - 14, 270]], col, 5);
    for (let k = 0; k < 6; k++) p.stroke([[x - 14, top + 30 + k * 36], [x + 14, top + 10 + k * 36]], 5, "#d4202a");
  }
  p.ell(150, 276, 74, 26, "#ffe2c2", 5);
};
/** a football helmet in side view floating over a head: 300 x 260 */
const helmet = (p: Pen) => {
  p.poly([[40, 150], [50, 80], [120, 36], [200, 40], [244, 100], [250, 170], [214, 224], [120, 226], [56, 200]], "#2a5ab0", 8);
  p.stroke([[110, 50], [190, 58], [228, 110]], 20, "#f4efe6"); p.ell(120, 140, 24, 24, "#1a3a7a", 5);
  p.stroke([[236, 130], [282, 150], [282, 206], [236, 214]], 8, "#d8d8d8"); p.stroke([[236, 160], [282, 166]], 6, "#d8d8d8"); p.stroke([[236, 188], [282, 192]], 6, "#d8d8d8");
  txt(p, "?", 74, 100, 40, "#f4efe6");
};
/** a thought cloud of question marks: 300 x 220 */
const wonder = (p: Pen) => {
  p.ell(150, 100, 130, 80, "#f4efe6", 6); p.ell(70, 190, 18, 14, "#f4efe6", 5); p.ell(40, 215, 9, 7, "#f4efe6", 4);
  txt(p, "?!", 150, 100, 90, "#6a4aa0");
};
/** the easel board: the sevens counted down, 420 x 520 */
const board = (n: number, stop: boolean) => (p: Pen) => {
  p.poly([[20, 20], [400, 20], [400, 440], [20, 440]], "#2e4a3a", 9); p.poly([[40, 40], [380, 40], [380, 420], [40, 420]], null, 4);
  p.stroke([[100, 440], [60, 510]], 12, "#8a5a34"); p.stroke([[320, 440], [360, 510]], 12, "#8a5a34");
  const rows = ["100", "93", "86", "79", "72", "65"];
  rows.forEach((s, i) => { if (i < n) txt(p, i === 0 ? "100" : "− 7  =  " + s, 210, 80 + i * 56, i === 0 ? 50 : 34, "#f4efe6"); });
  if (stop) txt(p, "?", 210, 410, 60, "#ffd25a");
};
/** a row of browser tabs, count lit: 520 x 260 */
const tabs = (n: number) => (p: Pen) => {
  for (let i = 0; i < n; i++) {
    const x = 20 + (i % 5) * 96, y = 20 + Math.floor(i / 5) * 118, g = p.g;
    p.poly([[x, y + 14], [x + 90, y + 14], [x + 90, y + 100], [x, y + 100]], "#f4efe6", 5); p.poly([[x, y], [x + 62, y], [x + 70, y + 14], [x, y + 14]], "#c8c8d8", 4);
    g.fillStyle = "#3f7fb5"; g.fillRect(x + 10, y + 30, 70, 36); p.stroke([[x + 10, y + 80], [x + 76, y + 80]], 5, "#b0b0b8");
    txt(p, "×", x + 76, y + 7, 18, "#d4202a");
  }
};
/** a memory bar at nought: 360 x 120 */
const memory = (p: Pen) => {
  p.poly([[10, 10], [350, 10], [350, 110], [10, 110]], "#f4efe6", 7); txt(p, "MEMORY", 110, 42, 34); txt(p, "0%", 290, 42, 40, "#d4202a");
  p.poly([[30, 66], [330, 66], [330, 96], [30, 96]], null, 5);
};
/** a sleeping Z: 120 x 120 */
const zed = (p: Pen) => { txt(p, "Z", 60, 62, 100, "#f4efe6"); p.stroke([[18, 14], [102, 14]], 4, "#241726"); };
/** a first-place rosette: 240 x 340 */
const ribbon = (p: Pen) => {
  p.poly([[70, 200], [120, 200], [90, 330], [50, 300]], "#2a5ab0", 6); p.poly([[130, 200], [180, 200], [200, 300], [160, 330]], "#2a5ab0", 6);
  p.ell(120, 120, 98, 98, "#d4202a", 8); p.ell(120, 120, 62, 62, "#f4d03a", 5); txt(p, "1ST", 120, 124, 44, "#7a2820");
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
  /** a card held out in both hands by the person standing at c */
  const hold = (key: string, cw: number, ch: number, draw: (p: Pen) => void, c: V3, w: number, from: number) => {
    const k = 0.6 + 0.4 * pop(from, 5);
    const h = w * ch / cw;
    push(key, cw, ch, draw, c[0], c[1] + 1.3 - h / 2, c[2] - 0.2, w * k, h * k);
  };
  if (id === 3 && f >= W("straws") && f < W("plan")) hold("straws", 300, 300, straws, RM_R, 0.36, W("straws"));
  if (id === 4) {
    if (f >= W("football") - 2) push("helmet", 300, 260, helmet, RM_R[0], 1.95 + 0.04 * Math.sin(t * 2), RM_R[2], 0.62 * (0.7 + 0.3 * pop(W("football") - 2, 8)), 0.54 * (0.7 + 0.3 * pop(W("football") - 2, 8)), { soft: true });
    else if (f >= W("seeing")) push("wonder", 300, 220, wonder, RM_R[0], 1.95, RM_R[2], 0.6, 0.44, { soft: true });
  }
  if (id === 7 && f >= W("sevens") - 6) {
    const n = f >= W("sixtyfive") ? 6 : f >= W("100") ? Math.min(5, 1 + Math.floor((f - W("100")) / 18)) : 0;
    hold(`board${n}${f >= W("stops") ? "s" : ""}`, 420, 520, board(n, f >= W("stops")), REC_D, 0.8, W("sevens") - 6);
  }
  if (id === 8) {
    const n = f >= W("open") ? 10 : f >= W("tab") ? 3 + Math.floor((f - W("tab")) / 8) : f >= W("computer") ? 2 : 0;
    if (n > 0) push(`tabs${n}`, 520, 260, tabs(n), RM_R[0], 2.05, RM_R[2], 0.9, 0.45, { soft: true });
    if (f >= W("memory")) push("memory", 360, 120, memory, RM_R[0] - 0.05, 2.5, RM_R[2], 0.7, 0.23, { soft: true });
  }
  if (id === 9 && f < W("groggy")) for (let i = 0; i < 3; i++) { // Z's drift up from the bed
    const u = ((t * 0.35) + i / 3) % 1;
    push("zed", 120, 120, zed, -2.6 - 0.15 * Math.sin(u * 6), 1.5 + 0.9 * u, 1.0, 0.2 + 0.2 * u, 0.2 + 0.2 * u, { soft: true });
  }
  if (id === 10 && f >= W("first") - 4) push("ribbon", 240, 340, ribbon, 0.0, 2.0, 3.6, 0.42 * (0.6 + 0.4 * pop(W("first") - 4, 6)), 0.6 * (0.6 + 0.4 * pop(W("first") - 4, 6)), { soft: false });
  if (id === 1 || id === 7) { // a little glow round the lit backglass
    push("glow", 128, 128, (p) => {
      const g = p.g, r = g.createRadialGradient(64, 64, 2, 64, 64, 62);
      r.addColorStop(0, "rgba(255,180,120,0.8)"); r.addColorStop(0.3, "rgba(255,120,150,0.35)"); r.addColorStop(1, "rgba(255,120,150,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    }, 0, 1.45, 0.9, 1.9, 1.9, { soft: true });
  }
  void t; void fxPuff;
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
