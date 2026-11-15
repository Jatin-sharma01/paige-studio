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
  gly: { jacket: "#9a7a58", pants: "#5a4a3a", boots: "#2a2420", hat: "cap", cap: "#6a4a3a", skin: SKINS[1] },
  mon: { jacket: "#2a4a8a", pants: "#2a3a6a", boots: "#2a2a30", hat: "hair", hair: "#2a2220", glasses: true, tie: "#e0a030", skin: SKINS[0] },
  chol: { jacket: "#5a8ac0", pants: "#3a5a90", boots: "#2a2a30", hat: "hair", hair: "#8a5a3a", moustache: "#8a5a3a", build: "stout", skin: SKINS[2] },
  mar: { jacket: "#3a5a9a", pants: "#2a3a6a", boots: "#2a2a30", hat: "cap", cap: "#2a3a6a", belt: "#e0a030", skin: SKINS[1] },
  lead: { jacket: "#3a2a2a", pants: "#2a2a30", boots: "#1a1a1e", hat: "cap", cap: "#2a2226", build: "stout", moustache: "#2a2220", skin: SKINS[0], belt: "#c4402a" },
  adm: { jacket: "#4a5a7a", pants: "#3a4258", boots: "#1a1a1e", hat: "cap", cap: "#2a3248", glasses: true, build: "stout", skin: SKINS[2], buttons: "#e8c45a" },
  ger: { jacket: "#7a8a8a", pants: "#4a5058", boots: "#1a1a1e", hat: "cap", cap: "#4a5058", skin: SKINS[0] },
  esp: { jacket: "#6a8a4a", pants: "#4a5a38", boots: "#2a2420", hat: "cap", cap: "#4a5a30", moustache: "#2a2220", skin: SKINS[2] },
  sail: { jacket: "#2a3a6a", pants: "#2a3a6a", boots: "#1a1a1e", hat: "cap", cap: "#f4f0e4", skin: SKINS[1] },
  fish: { jacket: "#e0a030", pants: "#4a6a8a", boots: "#3a2a22", hat: "cap", cap: "#d8402a", skin: SKINS[2] },
  sold: { jacket: "#7a8a4a", pants: "#5a6a3a", boots: "#2a2420", hat: "cap", cap: "#5a6a3a", skin: SKINS[1] },
  vis: { jacket: "#8a5a4a", pants: "#4a4048", boots: "#2a2a30", hat: "hair", hair: "#e8e4dc", glasses: true, skin: SKINS[1] },
};
COATS.forEach((c, i) => { O["c" + i] = { jacket: c, pants: ["#3a3a4a", "#4a3a3a", "#2a3a4a"][i % 3], boots: "#2a2420", hat: i % 3 === 0 ? "cap" : "hair", cap: COATS[(i + 5) % COATS.length], hair: ["#2a2220", "#6a4a3a", "#c8a050", "#1a1418"][i % 4], skin: SKINS[i % 3], glasses: i % 5 === 0 }; });

type Beat = { f: number; expr?: Expr; pose?: Pose | null; facing?: -1 | 0 | 1 };
type Role = { from?: number; id: number; o: string; at: V3 | ((f: number) => V3); beats: Beat[]; walk?: V3 | null; scale?: number; roll?: number | ((f: number) => number); shut?: boolean; mode?: FrontOpts["mode"]; from?: number };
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
const CAST: Record<number, Role[]> = {
  1: [sit(1, "gly", [3.1, 0, 27.6], "neutral", 1), go(1, "c3", [4.6, 0, 28.8], [0.6, 0, 28.8], 21), go(1, "c8", [3.2, 0, 28.3], [-0.6, 0, 28.3], 22), go(1, "c5", [-0.2, 0, 29.2], [3.8, 0, 29.2], 23)],
  2: [stand(2, "ger", [0, 0, 4.0], "nervous", "pockets", 1)],
  3: [{ ...stand(3, "mon", [0.9, 0, 23.6], "stern", "hips", 1), from: late(3, 0.7) }, { ...stand(3, "chol", [3.5, 0, 23.6], "neutral", "pockets", 2), from: late(3, 0.7) }],
  4: [stand(4, "mon", [0.4, 0, 2.8], "smile_closed", "hips", 1), stand(4, "chol", [-0.6, 0, 2.4], "smile", "pockets", 2)],
  5: [stand(5, "mon", [-0.6, 0, 4.7], "smile_closed", "hips", 1), stand(5, "chol", [0.9, 0, 4.7], "smile", "pockets", 2)],
  6: [stand(6, "mon", [0.2, 0, 6], "nervous", "shrug", 1), stand(6, "chol", [-1.2, 0, 5.6], "nervous", "panic", 2)],
  7: [stand(7, "ger", [0, 0, 3.8], "stern", "hips", 1)],
  8: [],
  9: [stand(9, "ger", [0.3, 0, 4.4], "smile", "hips", 1)],
  10: [0, 1, 2, 3].map((k) => ({ id: 1 + k, o: "sail", at: (f: number): V3 => [-2.4 + k * 1.6, subY(10, f), 25.4], beats: [{ f: S[9].a, expr: k % 2 ? "smile_closed" : "neutral", pose: "hips" as Pose, facing: 1 as const }] } as Role)),
  11: [go(11, "fish", [2.0, 0, 10], [2.6, 0, 17.0], 1, "shock", 0.9), { id: 5, o: "mar", shut: true, beats: [{ f: S[10].a, expr: "neutral", facing: 1 }], at: (f: number): V3 => { const p = Math.min(1, prog(11, f) / 0.7); return [3.7 + 0.2 * p, 0.2 + 0.02 * (1 - p), 27 - 7.4 * p]; }, roll: 1.5 }],
  12: [stand(12, "esp", [-1.6, 0, 4.3], "smile_closed", "hips", 1), stand(12, "ger", [1.6, 0, 4.3], "neutral", "pockets", 2)],
  13: [stand(13, "lead", [0, 0, 21], "stern", "point", 1), stand(13, "adm", [2.2, 0, 19.2], "nervous", "pockets", 2), ...generals(13)],
  14: [...crowd(14, 14, -1.7, 1.7, 16, 40, [0, 0, -1], 2.0, 20).map((r) => ({ ...r, o: "sold" }))],
  15: [...crowd(15, 14, -8, 8, 16, 24, [0, 0, -1], 3.0, 20).map((r) => ({ ...r, o: "sold" }))],
  16: [{ id: 1, o: "vis", beats: [{ f: S[15].a, expr: "smile_closed", facing: 1 }], at: (f: number): V3 => lerp3([-3.5, 0, 6], [-1.4, 0, 9.2], prog(16, f)), walk: dir([-3.5, 0, 6], [-1.4, 0, 9.2]) }],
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
  if (id === 9 && f > at("trusted")) { const k = 0.6 + 0.4 * pop(at("trusted"), 6); out.fx.push({ key: "ok9", cw: 260, ch: 260, draw: burst("OK"), x: 0.3, y: 2.9, z: 4.4, w: 1.2 * k, h: 1.2 * k }); }
  if (id === 6 && f > late(6, 0.6)) { const k = 0.6 + 0.4 * pop(late(6, 0.6), 6); out.fx.push({ key: "q6", cw: 260, ch: 260, draw: burst("?"), x: 0.2, y: 2.7, z: 5.2, w: 1.0 * k, h: 1.0 * k }); }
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
    if (y < 1 && !r.roll) blob(out, x, y, z, r.scale ?? 1);
  }
  addFx(id, f, out);
  return out;
};
