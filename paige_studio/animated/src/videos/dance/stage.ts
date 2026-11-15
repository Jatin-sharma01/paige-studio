// Cast of The Corpse That Fooled Hitler (Short 15, rebuilt 10 Nov 2026): crowds and groups in nine places, nobody stands next to a sign any more.
// People are generic cartoons (no likenesses). The dead man is shown with his eyes shut, lying on the water or standing in the uniform; nothing graphic.
// Text is drawn in the world (sets.ts); the only floating effects are question bursts, steam puffs and dust.
import * as THREE from "three";
import { Pen, Expr, FrontOpts, Outfit, Pose, SideOpts, SKINS } from "./toon";
import { CamInfo, FPS, LEAD, Stage, Who, blob, findSun, hh, lidAt, person, q, setLight, viewOf } from "./cast";
import { SHOTS, V3, smooth, at } from "./story";

const SUN = new THREE.Vector3();
const COATS = ["#c4402a", "#2a6ab0", "#e0a030", "#4a8a4a", "#8a4a8a", "#2a8a8a", "#d8683a", "#3a4a8a", "#a8402e", "#5a7a2a", "#e0603a", "#2a7ab8"];
const O: Record<string, Outfit> = {
  fra: { jacket: "#a8402e", pants: "#6a3a2a", boots: "#2a2420", hat: "hair", hair: "#6a3a22", skin: SKINS[1] },
  doc: { jacket: "#2a2a36", pants: "#2a2a36", boots: "#1a1a1e", hat: "cap", cap: "#2a2a36", moustache: "#8a5a3a", glasses: true, skin: SKINS[0] },
  str: { jacket: "#8a5a3a", pants: "#4a3a2a", boots: "#2a2420", hat: "hair", hair: "#2a2220", build: "stout", skin: SKINS[2] },
  off: { jacket: "#7a2a2a", pants: "#3a2a2a", boots: "#1a1a1e", hat: "cap", cap: "#4a1a1a", build: "stout", moustache: "#2a2220", skin: SKINS[0] },
  mus: { jacket: "#2a8a6a", pants: "#3a4a5a", boots: "#2a2420", hat: "cap", cap: "#e0a030", skin: SKINS[1] },
  clk: { jacket: "#3a3a5a", pants: "#2a2a3a", boots: "#1a1a1e", hat: "hair", hair: "#c8a050", glasses: true, skin: SKINS[0] },
  wal: { jacket: "#5a4a3a", pants: "#3a3a3a", boots: "#2a2420", hat: "hair", hair: "#c8c4bc", glasses: true, tie: "#c4402a", skin: SKINS[0] },
};
COATS.forEach((c, i) => {
  const base: Outfit = { jacket: c, pants: ["#3a3a4a", "#4a3a3a", "#2a3a4a"][i % 3], boots: "#2a2420", hat: i % 3 === 0 ? "cap" : "hair", cap: COATS[(i + 5) % COATS.length], hair: ["#2a2220", "#6a4a3a", "#c8a050", "#1a1418"][i % 4], skin: SKINS[i % 3], glasses: i % 5 === 0 };
  O["c" + i] = base; O["d" + i] = { ...base, boots: "#d4202a" };
});

type Beat = { f: number; expr?: Expr; pose?: Pose | null; facing?: -1 | 0 | 1 };
type Role = { from?: number; id: number; o: string; at: V3 | ((f: number) => V3); beats: Beat[]; walk?: V3 | null; until?: number; scale?: number; roll?: number | ((f: number) => number); shut?: boolean; mode?: FrontOpts["mode"]; from?: number };
const S = SHOTS;
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const dir = (a: V3, b: V3): V3 => { const dx = b[0] - a[0], dz = b[2] - a[2], n = Math.hypot(dx, dz) || 1; return [dx / n, 0, dz / n]; };
/** progress 0..1 through shot id at frame f */
const prog = (id: number, f: number) => Math.max(0, Math.min(1, (f - S[id - 1].a) / Math.max(1, S[id - 1].b - S[id - 1].a)));

const stand = (id: number, o: string, at: V3, e: Expr = "neutral", pose: Pose = "pockets", k = 1): Role => ({ id: k, o, at, beats: [{ f: S[id - 1].a, expr: e, pose, facing: 1 }] });
const sit = (id: number, o: string, at: V3, e: Expr = "neutral", k = 1): Role => ({ id: k, o, at, mode: "sit", beats: [{ f: S[id - 1].a, expr: e, facing: 1 }] });
/** walks in a straight line over the shot (from a to b) */
const go = (id: number, o: string, a: V3, b: V3, k: number, e: Expr = "neutral", span = 1): Role => ({ id: k, o, beats: [{ f: S[id - 1].a, expr: e }], at: (f) => lerp3(a, b, Math.min(1, prog(id, f) / span)), walk: dir(a, b) });
/** a crowd: n people with their own colours, walking along dir from jittered starts, or standing */
const crowd = (id: number, n: number, x0: number, x1: number, z0: number, z1: number, d: V3 | null, speed: number, base = 20): Role[] => {
  const out: Role[] = [];
  for (let i = 0; i < n; i++) {
    const x = x0 + (x1 - x0) * hh(i, id + 1), z = z0 + (z1 - z0) * hh(i, id + 7), k = base + i, o = "c" + ((i * 5 + id) % 12);
    if (!d) out.push({ id: k, o, at: [x, 0, z], beats: [{ f: S[id - 1].a, expr: hh(i, 3) > 0.7 ? "smile" : "neutral", pose: i % 2 ? "pockets" : "hips", facing: 1 }] });
    else { const a: V3 = [x, 0, z]; out.push({ id: k, o, beats: [{ f: S[id - 1].a, expr: "neutral" }], at: (f) => [a[0] + d[0] * speed * (f - S[id - 1].a) / FPS * (0.8 + 0.4 * hh(i, 5)), 0, a[2] + d[2] * speed * (f - S[id - 1].a) / FPS * (0.8 + 0.4 * hh(i, 5))], walk: d }); }
  }
  return out;
};
const clerks = (id: number, n: number, k0 = 40): Role[] => {
  const out: Role[] = [];
  for (let i = 0; i < n; i++) { const r = Math.floor(i / 4), x = [-6, -2.2, 2.2, 6][i % 4]; out.push(sit(id, "c" + ((i * 7 + 3) % 12), [x, 0, 2.0 + r * 4.2], i % 3 ? "neutral" : "smile_closed", k0 + i)); }
  return out;
};
const generals = (id: number, k0 = 40): Role[] => {
  const out: Role[] = [];
  for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1, z = 2.5 + Math.floor(i / 2) * 4.2; out.push(sit(id, "c" + ((i * 5 + 1) % 12), [s * 3.3, 0, z], hh(i, 2) > 0.6 ? "smile_closed" : "stern", k0 + i)); }
  return out;
};
const subY = (id: number, f: number) => { const rise = id === 10 ? Math.min(1, prog(id, f) * 1.6) : 1; return -3.2 + 3.4 * (1 - Math.pow(1 - rise, 3)) + 1.62; };

const late = (id: number, k: number) => Math.round(S[id - 1].a + k * (S[id - 1].b - S[id - 1].a));
const att = (id: number, o: string, at: V3, e: Expr = "stern", k = 1, pose?: Pose): Role => ({ id: k, o, at, beats: [{ f: S[id - 1].a, expr: e, pose, facing: 1 }] });
const POSES: Pose[] = ["panic", "shrug", "hips", "panic", "pockets", "show"];
/** one dancer: sways, bounces, throws their arms about; k is their role id, [from, until) when they are there */
const dancer = (id: number, k: number, o: string, x: number, z: number, e: Expr = "dazed"): Role => {
  const a = S[id - 1].a, b = S[id - 1].b, ph = hh(k, 3) * 6.28, sp = 0.26 + 0.1 * hh(k, 4), beats: Beat[] = [];
  for (let f = a; f < b; f += 9) beats.push({ f, expr: e, pose: POSES[(Math.floor((f - a) / 9) + k) % POSES.length], facing: 1 });
  return { id: k, o, beats, at: (f: number): V3 => [x + 0.12 * Math.sin(f * sp * 0.5 + ph), 0.07 * Math.abs(Math.sin(f * sp + ph)), z], roll: (f: number) => 0.1 * Math.sin(f * sp + ph) };
};
const dancers = (id: number, n: number, x0: number, x1: number, z0: number, z1: number, k0: number, red = false): Role[] =>
  Array.from({ length: n }, (_, i) => dancer(id, k0 + i, (red ? "d" : "c") + ((i * 5 + id) % 12), x0 + (x1 - x0) * hh(i, id + 1), z0 + (z1 - z0) * hh(i, id + 7)));
const CAST: Record<number, Role[]> = {
  1: [dancer(1, 1, "fra", 0, 6.5, "smile")],
  2: [{ ...dancer(2, 1, "fra", 0, 6.5, "smile"), until: at("sleep") }, { id: 1, o: "fra", shut: true, beats: [{ f: S[1].a, expr: "smile_closed", facing: 1 }], at: [0, 0, 6.5] as V3, roll: () => 0.3, from: at("sleep") }],
  3: [dancer(3, 1, "fra", 0, 6.2, "smile"), ...dancers(3, 28, -2.3, 2.3, 5.5, 12, 30)],
  4: [dancer(4, 1, "fra", 0, 6.2, "smile"), ...dancers(4, 55, -2.6, 2.6, 5, 17, 100)],
  5: [att(5, "off", [-1.3, 0, 6.9], "nervous", 1, "shrug"), att(5, "off", [-0.7, 0, 7.3], "nervous", 2, "shrug"), att(5, "off", [-0.1, 0, 6.9], "nervous", 3, "shrug"),
    stand(5, "doc", [1.0, 0, 7.0], "stern", "point", 4), ...dancers(5, 12, -2.4, 2.4, 9, 14, 30)],
  6: [att(6, "mus", [-1.4, 0, 7.0], "smile", 1, "show"), att(6, "mus", [-1.0, 0, 7.3], "smile", 2, "show"), att(6, "mus", [-0.6, 0, 7.0], "smile", 3, "show"),
    att(6, "str", [0.5, 0, 7.0], "stern", 4, "hips"), att(6, "str", [1.5, 0, 7.0], "stern", 5, "hips"), dancer(6, 6, "c4", 1.0, 7.3), ...dancers(6, 14, -2.4, 2.4, 8, 13, 30)],
  7: Array.from({ length: 10 }, (_, i) => go(7, "d" + ((i * 5) % 12), [(i % 2 ? 0.6 : -0.6) * (0.5 + 0.13 * (i >> 1)), 0, 5 + i * 0.8], [(i % 2 ? 0.4 : -0.4), 0, 12 + i * 0.5], 10 + i, "dazed", 1)),
  8: [],
  9: [stand(9, "clk", [0, 0, 6.9], "stern", "show", 1)],
  10: [...dancers(10, 12, -2.4, 2.4, 9, 14, 30), sit(10, "c1", [-1.1, 0, 6.8], "pained", 20), sit(10, "c7", [0.0, 0, 7.0], "pained", 21), sit(10, "c4", [1.1, 0, 6.8], "pained", 22)],
  11: [stand(11, "wal", [-0.8, 0, 6.6], "stern", "show", 1), stand(11, "c9", [0.6, 0, 5.8], "pained", "pockets", 2)],
  12: Array.from({ length: 8 }, (_, i) => { const x = (i % 2 ? 0.7 : -0.7) * (0.6 + 0.1 * (i >> 1)), z0 = 3 + i * 0.9, z1 = 10 + i * 0.7, o = "d" + ((i * 5) % 12);
    return [{ ...go(12, o, [x, 0, z0], [x, 0, z1], 10 + i, "dazed", 0.72), until: at("pray") }, { ...sit(12, o, [x, 0, z1], "smile_closed", 30 + i), from: at("pray") }]; }).flat(),
};

/** floating bursts and puffs (Rick-style effects); text itself lives in the world */
const addFx = (id: number, f: number, out: Stage) => {
  const star = (p: Pen, cx: number, cy: number, r1: number, r2: number, n: number, fill: string) => {
    const g = p.g; g.fillStyle = fill; g.strokeStyle = "#241726"; g.lineWidth = 6; g.beginPath();
    for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * 6.283, r = i % 2 ? r2 : r1; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
    g.closePath(); g.fill(); g.stroke();
  };
  const burst = (ch: string) => (p: Pen) => { star(p, 130, 130, 124, 70, 8, "#ffd25a"); const g = p.g; g.fillStyle = "#d4202a"; g.font = "900 120px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ch, 130, 134); };
  const pop = (a: number, n = 5) => smooth((f - a) / n);
  if (id === 5 && f > at("what")) { const k = 0.6 + 0.4 * pop(at("what"), 6); out.fx.push({ key: "q5", cw: 260, ch: 260, draw: burst("?"), x: -1.4, y: 3.3, z: 5.2, w: 1.1 * k, h: 1.1 * k }); }
  if (id === 10 && f > at("why")) { const k = 0.6 + 0.4 * pop(at("why"), 6); out.fx.push({ key: "q10", cw: 260, ch: 260, draw: burst("?"), x: 1.5, y: 3.4, z: 8.0, w: 1.1 * k, h: 1.1 * k }); }
};

export const roleAt = (id: number, rid: number, f: number): V3 | null => {
  const r = CAST[id]?.find((x) => x.id === rid);
  if (!r) return null;
  const p = typeof r.at === "function" ? r.at(f) : r.at;
  return [p[0], p[1] + 1.3 * (r.scale ?? 1), p[2]];
};
export const subjectAt = (id: number, f: number): V3 | null => roleAt(id, CAST[id]?.[0]?.id ?? 1, f);

const beatAt = (r: Role, f: number) => {
  const now = f + LEAD * FPS;
  let cur: Beat = { f: 0 };
  for (const b of r.beats) { if (now < b.f) break; cur = b; }
  return cur;
};
export const stageAt = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, s = SHOTS[id - 1], t = f / FPS;
  setLight(s.light);
  findSun(cam, SUN);
  for (const r of CAST[id] ?? []) {
    if (r.from !== undefined && f < r.from) continue;
    if (r.until !== undefined && f >= r.until) continue;
    const [x, y, z] = typeof r.at === "function" ? r.at(f) : r.at;
    const o = O[r.o], who: Who = { i: r.id, o, okey: r.o }, b = beatAt(r, f);
    const dirv = r.walk ?? null;
    const blink = r.shut ? 1 : lidAt(t, r.id, []);
    const phase = q((t * 1.25 + hh(r.id)) % 1, 60);
    const fo: FrontOpts = { mode: r.mode ?? (dirv ? "stroll" : "stand"), expr: b.expr ?? "neutral", look: 0, blink, prop: null, facing: b.facing ?? 0, pose: b.pose ?? undefined, phase };
    const so: SideOpts = { mode: "march", phase, expr: b.expr ?? "neutral", blink, stomp: 0.8, stride: 0.75, prop: null };
    const view = dirv ? viewOf(cam, x, z, dirv[0], dirv[2]) : { side: false, mirror: false };
    const pl = person(cam, who, x, y, z, view, fo, so, r.scale ?? 1);
    if (r.roll !== undefined) pl.roll = typeof r.roll === "function" ? r.roll(f) : r.roll;
    out.places.push(pl);
    if (y < 1 && !(typeof r.roll === "number" ? r.roll : 0)) blob(out, x, y, z, r.scale ?? 1);
  }
  addFx(id, f, out);
  return out;
};
