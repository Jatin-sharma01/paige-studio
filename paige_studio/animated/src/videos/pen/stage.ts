// Cast, acting beats and effect cards for the animated cold open of Video 10. Every beat is tied to a spoken word. The president is a generic cartoon
// in a dark suit and red tie: no portrait likeness, no invented speech. Aides and voters are unnamed cards.
import * as THREE from "three";
import { Pen, Expr, FrontOpts, Outfit, Pose, Prop, SideOpts, SKINS } from "./toon";
import { CamInfo, FPS, LEAD, Stage, Who, blob, findSun, hh, lidAt, person, q, setLight, viewOf } from "./cast";
import { SHOTS, V3, at, clamp01, smooth, countA, countB } from "./story";

const SUN = new THREE.Vector3();
const O: Record<string, Outfit> = {
  pres: { jacket: "#1f2a44", pants: "#1f2a44", boots: "#17151b", hat: "hair", hair: "#d9c28a", tie: "#b5302a", build: "stout", skin: SKINS[0] },
  clerk: { jacket: "#3a4e78", pants: "#26324f", boots: "#1d1b22", hat: "hair", hair: "#6a4a2c", tie: "#efe7cf", glasses: true, skin: SKINS[0] },
  man: { jacket: "#5d6f4a", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#3a2a22", skin: SKINS[0] },
  man2: { jacket: "#3f6fb5", pants: "#3b3440", boots: "#3a2a22", hat: "cap", cap: "#6d4a33", skin: SKINS[2] },
  woman: { jacket: "#8c3b4a", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#4a2c20", dress: "#d9a441", skin: SKINS[0] },
  woman2: { jacket: "#2f5f6a", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#1f1a18", dress: "#c25a7a", skin: SKINS[1] },
};
type Beat = { f: number; expr?: Expr; prop?: Prop; pose?: Pose | null; tilt?: number; head?: number; facing?: -1 | 0 | 1; look?: number; write?: boolean };
type Role = { id: number; o: keyof typeof O; at: V3 | ((f: number) => V3); from?: number; until?: number; beats: Beat[]; walk?: V3 | ((f: number) => V3 | null); scale?: number };
const held = (s: string): Prop => ["hold", s];
const lerp3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const walkTo = (a: V3, b: V3, fa: number, fb: number) => (f: number) => lerp3(a, b, clamp01((f - fa) / (fb - fa)));
const moving = (a: V3, b: V3, fa: number, fb: number) => (f: number): V3 | null => (f >= fa && f < fb ? [b[0] - a[0], 0, b[2] - a[2]] : null);
const S = SHOTS;
const W = at;

/** an aide carries a signed page from the middle of the hall to an agency door on one side */
const aide = (id: number, o: keyof typeof O, z: number, side: -1 | 1, start: number): Role => ({
  id, o, at: walkTo([0, 0, z], [side * 1.25, 0, z], start, start + 36), walk: moving([0, 0, z], [side * 1.25, 0, z], start, start + 36), from: start - 6, until: start + 38,
  beats: [{ f: start - 6, expr: "smile_closed", prop: held("note") }],
});
const member = (id: number, o: keyof typeof O, x: number, y: number, z: number, from: number): Role => ({ id, o, at: [x, y, z], from, beats: [{ f: from, expr: id % 3 ? "neutral" : "smile_closed", facing: id % 2 ? 1 : -1 }], scale: 1.35 });
const CAST: Record<number, Role[]> = {
  1: [{ id: 1, o: "pres", at: [0.05, 0.1, 0.05], beats: [{ f: 0, expr: "smile_closed", write: true, head: 3 }, { f: W("221"), expr: "grin", write: true, head: -4 }] }],
  2: [{ id: 1, o: "pres", at: [0.05, 0.1, 0.05], beats: [{ f: S[1].a, expr: "smile_closed", write: true, head: 3 }, { f: W("term"), expr: "neutral", write: true, head: -3 }] }],
  3: [
    aide(2, "clerk", 4, -1, W("writes") - 10), aide(3, "woman", 7, 1, W("writes") + 12), aide(4, "man", 10, -1, W("signs") + 8), aide(5, "woman2", 13, 1, W("agencies") - 8),
    aide(6, "man2", 16, -1, W("start") - 6), aide(7, "clerk", 19, 1, W("following") - 2),
  ],
  4: [
    { id: 2, o: "man2", at: [-2.6, 0, -1.6], beats: [{ f: S[3].a, expr: "neutral", facing: 1 }, { f: W("tariffs", 1), expr: "stern", facing: 1 }] },
    { id: 3, o: "clerk", at: [2.7, 0, -2.2], beats: [{ f: S[3].a, expr: "neutral", prop: held("note"), facing: -1 }, { f: W("emergency"), expr: "nervous", prop: held("note"), facing: -1 }] },
  ],
  5: [
    { id: 2, o: "woman", at: [1.5, 0, 8], beats: [{ f: S[4].a, expr: "neutral", facing: -1 }, { f: W("ruled"), expr: "smile", facing: -1, head: 4 }] },
    { id: 3, o: "man", at: [-2.4, 0, 11], beats: [{ f: S[4].a, expr: "neutral", facing: 1 }] },
    { id: 4, o: "woman2", at: [-4.6, 0, 14], beats: [{ f: S[4].a, expr: "smile_closed" }] },
    { id: 5, o: "man2", at: [3.8, 0, 12], beats: [{ f: S[4].a, expr: "neutral", facing: -1 }] },
  ],
  6: [],
  7: [member(2, "clerk", -3.2, 0.25, 4.6, S[6].a), member(3, "man", -4.6, 0.5, 6.1, S[6].a), member(4, "woman", -2.4, 0.75, 7.6, S[6].a), member(5, "man2", 3.2, 0.25, 4.6, S[6].a),
    member(6, "woman2", 4.7, 0.5, 6.1, S[6].a), member(7, "man", 2.6, 0.75, 7.6, S[6].a), member(8, "clerk", -5.6, 1.0, 9.1, S[6].a), member(9, "woman2", 5.5, 1.0, 9.1, S[6].a)],
  8: [member(2, "man2", -3.2, 0.25, 4.6, S[7].a), member(3, "woman", -4.6, 0.5, 6.1, S[7].a), member(4, "clerk", -2.4, 0.75, 7.6, S[7].a), member(5, "woman2", 3.2, 0.25, 4.6, S[7].a),
    member(6, "man", 4.7, 0.5, 6.1, S[7].a), member(7, "man2", 2.6, 0.75, 7.6, S[7].a), member(8, "woman", -5.6, 1.0, 9.1, S[7].a), member(9, "clerk", 5.5, 1.0, 9.1, S[7].a)],
  9: [{ id: 1, o: "pres", at: [0.05, 0.1, 0.05], beats: [{ f: S[8].a, expr: "neutral", write: true, head: 4 }, { f: W("fast"), expr: "stern", write: true, head: -3 }] }],
  10: [],
  11: [
    { id: 2, o: "man", at: [-2.6, 0, 6], beats: [{ f: S[10].a, expr: "smile_closed" }, { f: W("voters"), expr: "smile", facing: 1 }] },
    { id: 3, o: "woman", at: [-1.3, 0, 8.5], beats: [{ f: S[10].a, expr: "neutral" }, { f: W("pick"), expr: "smile", facing: -1 }] },
    { id: 4, o: "woman2", at: [0.9, 0, 6.5], beats: [{ f: S[10].a, expr: "smile_closed", facing: -1 }] },
    { id: 5, o: "man2", at: [2.2, 0, 9], beats: [{ f: S[10].a, expr: "neutral", facing: 1 }, { f: W("budget", 2), expr: "smile" }] },
    { id: 6, o: "clerk", at: [3.4, 0, 6.4], beats: [{ f: S[10].a, expr: "smile_closed", facing: -1 }] },
  ],
};

// ---------------- effect cards ----------------
const label = (t: string, bg: string, fg: string, w: number, h: number, size: number) => (p: Pen) => {
  const g = p.g;
  p.poly([[8, 8], [w - 8, 8], [w - 8, h - 8], [8, h - 8]], bg, 12);
  g.fillStyle = fg; g.font = `900 ${size}px Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
  t.split("\n").forEach((s, i, all) => g.fillText(s, w / 2, h / 2 + (i - (all.length - 1) / 2) * size * 1.12));
};
const page = (p: Pen) => { p.poly([[6, 6], [54, 6], [54, 74], [6, 74]], "#f3ecd6", 4); for (let y = 20; y < 66; y += 12) p.poly([[14, y], [46, y]], null, 3); p.poly([[14, 60], [34, 56], [40, 62]], null, 3); };
const calendar = (p: Pen) => {
  const g = p.g;
  p.poly([[10, 10], [290, 10], [290, 330], [10, 330]], "#f7f0dc", 9);
  p.poly([[10, 10], [290, 10], [290, 90], [10, 90]], "#b5302a", 9);
  g.fillStyle = "#f7f0dc"; g.font = "900 54px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("NOVEMBER", 150, 52);
  g.fillStyle = "#241726"; g.font = "900 190px Georgia, serif"; g.fillText("3", 150, 210); g.font = "900 40px Arial, sans-serif"; g.fillText("2026", 150, 300);
};
const penIcon = (p: Pen) => { p.poly([[40, 150], [160, 30], [186, 56], [66, 176]], "#27365e", 7); p.poly([[40, 150], [66, 176], [24, 200]], "#d9b23a", 6); p.poly([[160, 30], [186, 56], [200, 42], [172, 14]], "#b5302a", 6); };
const gavelIcon = (p: Pen) => { p.poly([[30, 60], [120, 30], [150, 90], [60, 120]], "#5c3a26", 8); p.poly([[96, 100], [190, 190], [170, 210], [76, 120]], "#7a4f33", 8); p.poly([[20, 220], [150, 220], [150, 246], [20, 246]], "#5c3a26", 7); };
const ballotIcon = (p: Pen) => { p.poly([[20, 80], [190, 80], [190, 210], [20, 210]], "#27365e", 8); p.poly([[60, 80], [150, 80], [150, 96], [60, 96]], "#0e1424", 4); p.poly([[70, 20], [140, 20], [140, 84], [70, 84]], "#f7f0dc", 5); p.poly([[80, 40], [130, 40]], null, 4); p.poly([[80, 56], [130, 56]], null, 4); };
const wordCard = (t: string, color: string) => label(t, "#fff0b0", color, 520, 150, 58);


const boardCard = (lines: [string, number, string][], bg: string, w: number, h: number) => (p: Pen) => {
  const g = p.g;
  p.poly([[8, 8], [w - 8, 8], [w - 8, h - 8], [8, h - 8]], bg, 12);
  g.textAlign = "center"; g.textBaseline = "middle";
  const total = lines.reduce((s, l) => s + l[1] * 1.15, 0);
  let y = h / 2 - total / 2;
  for (const [s, size, col] of lines) { y += (size * 1.15) / 2; g.fillStyle = col; g.font = `900 ${size}px Arial, sans-serif`; g.fillText(s, w / 2, y); y += (size * 1.15) / 2; }
};
const tagBox = (p: Pen) => {
  const g = p.g;
  p.poly([[20, 120], [280, 120], [280, 280], [20, 280]], "#27365e", 8); p.poly([[80, 120], [220, 120], [220, 140], [80, 140]], "#0e1424", 4); p.poly([[100, 60], [200, 60], [200, 124], [100, 124]], "#f7f0dc", 5);
  p.poly([[300, 150], [440, 150], [440, 230], [300, 230]], "#b5302a", 7);
  g.fillStyle = "#f7f0dc"; g.font = "900 44px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("3 NOV", 370, 190);
};

/** height of the two towers in metres (world.ts and the page cards agree on it) */
export const heightA = (f: number) => 3.1 * countA(f) / 221;
export const heightB = (f: number) => 3.05 * countB(f) / 220;

const addFx = (id: number, f: number, out: Stage) => {
  const push = (key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, extra: Partial<Stage["fx"][number]> = {}) =>
    out.fx.push({ key, cw, ch, draw, x, y, z, w, h, ...extra });
  const pop = (a: number, n = 6) => smooth((f - a) / n);
  const gone = (b: number, n = 4) => 1 - smooth((f - (b - n)) / n);
  if (id === 1 || id === 2) {
    const n = 7;
    for (let i = 0; i < n; i++) {
      const per = 17, ph = ((f + i * per / n) % per) / per;
      const x0 = 0.55, y0 = 1.02, z0 = -0.8, tx = id === 1 ? -1.5 : 2.8, ty = id === 1 ? heightA(f) + 0.1 : heightB(f) + 0.1;
      const running = id === 1 ? f < W("221") + 4 : f < W("term") + 4 && f > S[1].a + 2;
      if (!running) continue;
      push("page", 60, 80, page, x0 + (tx - x0) * ph, y0 + (ty - y0) * ph + Math.sin(ph * 3.14) * 0.7, z0 + (-0.9 - z0) * ph, 0.28, 0.36, { rot: ph * 2.4 });
    }
    if (id === 1 && f >= W("221")) push("plateA", 520, 150, label("2025: 221", "#fff0b0", "#241726", 520, 150, 80), -1.5, Math.max(0.6, heightA(f) * 0.6), -1.6, 1.6 * pop(W("221"), 6), 0.46 * pop(W("221"), 6));
    if (id === 2 && f >= W("term")) push("plateB", 640, 150, label("FIRST TERM: 220", "#fff0b0", "#241726", 640, 150, 62), 2.8, Math.max(0.6, heightB(f) * 0.6), -1.6, 1.9 * pop(W("term"), 6), 0.46 * pop(W("term"), 6));
  }
  if (id === 3 && f >= W("vote") - 2) { const k = pop(W("vote") - 2, 6) * gone(W("congress", 1) + 40); push("noVote", 640, 160, label("NO VOTE NEEDED", "#fff0b0", "#241726", 640, 160, 66), 0, 2.3, 18, 2.4 * k, 0.6 * k); }
  if (id === 5 && f >= W("ruled") - 2) {
    const k = pop(W("ruled") - 2, 7);
    push("paper", 360, 280, boardCard([["6 TO 3", 78, "#241726"], ["LAW DOES NOT", 34, "#241726"], ["ALLOW TARIFFS", 34, "#b5302a"]], "#f7f0dc", 360, 280), 1.3, 1.75, 7.4, 1.5 * k, 1.17 * k, { rot: -0.06 });
  }
  if (id === 7) {
    if (f >= W("override") - 3) { const k = pop(W("override") - 3, 7); push("hboard", 700, 300, boardCard([["OVERRIDE VOTE", 40, "#f7f0dc"], ["248 FOR   177 AGAINST", 52, "#ffe27a"], ["285 NEEDED", 56, "#f7f0dc"]], "#162447", 700, 300), 0, 4.2, 11.6, 6.6 * k, 2.85 * k, { wall: true }); }
    if (f >= W("short") - 8) { const k = pop(W("short") - 8, 6); push("short", 520, 140, label("37 VOTES SHORT", "#b5302a", "#f7f0dc", 520, 140, 62), 0, 2.4, 11.5, 3.6 * k, 0.97 * k, { wall: true }); }
  }
  if (id === 8) {
    if (f >= W("50") - 3) { const k = pop(W("50") - 3, 7); push("sboard", 700, 300, boardCard([["SENATE · JUNE", 38, "#f7f0dc"], ["50  TO  48", 100, "#ffe27a"]], "#162447", 700, 300), 0, 4.2, 11.6, 6.6 * k, 2.85 * k, { wall: true }); }
    if (f >= W("bind") - 12) { const k = pop(W("bind") - 12, 6); push("note", 360, 200, label("NOT BINDING", "#f7f0dc", "#b5302a", 360, 200, 50), 0, 1.5, 8.7, 1.3 * k, 0.72 * k, { rot: 0.04 }); }
  }
  if (id === 10) {
    const doorX = [3.6, 1.2, -1.2, -3.6], words = [W("courts"), W("budget"), W("veto", 1), W("firing", 2)];
    words.forEach((w, i) => {
      const u = clamp01((f - (w - 8)) / 12);
      if (u > 0 && u < 1) push("page", 60, 80, page, doorX[i] * u * 0.9, 1.5, -2.5 + 10.5 * u, 0.42, 0.55, { rot: u * 3 });
    });
    if (f >= W("veto", 1) + 4 && f < W("firing", 2) + 30) push("vetoWord", 520, 150, label("VETO", "#f7f0dc", "#b5302a", 520, 150, 100), -1.2, 0.97, 11.4, 0.9 * pop(W("veto", 1) + 4, 4), 0.26 * pop(W("veto", 1) + 4, 4));
  }
  if (id === 11) {
    if (f >= W("3rd") - 4) { const k = pop(W("3rd") - 4, 6); push("calendar", 300, 340, calendar, -5.4, 3.2, 5, 2.6 * k, 2.9 * k); }
    if (f >= W("voters") - 4) { const k = pop(W("voters") - 4, 6); push("tagbox", 460, 300, tagBox, 0.2, 1.15, 5.0, 1.55 * k, 1.0 * k); }
  }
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
    const blink = lidAt(t, r.id, r.beats.slice(1).map((v) => v.f / FPS));
    const phase = q((t * 1.25 + hh(r.id)) % 1, 120);
    const fo: FrontOpts = { mode: dir ? "stroll" : "stand", expr: b.expr ?? "neutral", look: b.look ?? 0, blink, prop: b.prop ?? null, facing: b.facing ?? 0, tilt: b.tilt, headTilt: b.head,
      pose: b.pose ?? undefined, phase, write: b.write ? q(t, 30) : undefined };
    const so: SideOpts = { mode: "march", phase, expr: b.expr ?? "neutral", blink, stomp: 0.8, stride: 0.75, prop: b.prop ?? null };
    const view = dir ? viewOf(cam, x, z, dir[0], dir[2]) : { side: false, mirror: false };
    out.places.push(person(cam, who, x, y, z, view, fo, so, r.scale ?? 1));
    if (y < 1) blob(out, x, y, z, r.scale ?? 1);
  }
  addFx(id, f, out);
  return out;
};
