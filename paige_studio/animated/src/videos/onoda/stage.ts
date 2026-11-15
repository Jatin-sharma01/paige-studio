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
  ono: { jacket: "#8a8a4a", pants: "#6a6a3a", boots: "#2a2420", hat: "cap", cap: "#7a7a3a", skin: SKINS[1], belt: "#4a3a22" },
  m1: { jacket: "#7a8a4a", pants: "#5a6a3a", boots: "#2a2420", hat: "cap", cap: "#6a7a3a", skin: SKINS[0] },
  m2: { jacket: "#8a8450", pants: "#5a5a3a", boots: "#2a2420", hat: "cap", cap: "#7a7440", skin: SKINS[2] },
  m3: { jacket: "#7a7a52", pants: "#4a5a3a", boots: "#2a2420", hat: "cap", cap: "#6a6a42", skin: SKINS[1] },
  suz: { jacket: "#e0603a", pants: "#3a4a8a", boots: "#3a2a22", hat: "hair", hair: "#2a2220", glasses: true, skin: SKINS[1] },
  tan: { jacket: "#4a3a5a", pants: "#3a3040", boots: "#2a2a30", hat: "hair", hair: "#e8e4dc", glasses: true, moustache: "#c8c4bc", build: "stout", skin: SKINS[0], tie: "#c4402a" },
  pres: { jacket: "#2a3a5a", pants: "#2a3048", boots: "#1a1a1e", hat: "hair", hair: "#2a2220", glasses: true, tie: "#e0a030", skin: SKINS[1] },
};
COATS.forEach((c, i) => { O["c" + i] = { jacket: c, pants: ["#3a3a4a", "#4a3a3a", "#2a3a4a"][i % 3], boots: "#2a2420", hat: i % 3 === 0 ? "cap" : "hair", cap: COATS[(i + 5) % COATS.length], hair: ["#2a2220", "#6a4a3a", "#c8a050", "#1a1418"][i % 4], skin: SKINS[i % 3], glasses: i % 5 === 0 }; });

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
/** walks from a to b between frames f0 and f1, standing before and after */
const goT = (o: string, a: V3, b: V3, k: number, e: Expr, f0: number, f1: number): Role => ({ id: k, o, beats: [{ f: f0, expr: e }], at: (f) => lerp3(a, b, Math.max(0, Math.min(1, (f - f0) / Math.max(1, f1 - f0)))), walk: dir(a, b), from: f0 });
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
const att = (id: number, o: string, at: V3, e: Expr = "stern", k = 1): Role => ({ id: k, o, at, beats: [{ f: S[id - 1].a, expr: e, facing: 1 }] });
const CAST: Record<number, Role[]> = {
  1: [stand(1, "ono", [0.7, 0.3, 4.3], "stern", "hips", 1)],
  2: [att(2, "ono", [0, 0, 6.8])],
  3: [att(3, "ono", [0, 0, 6.8])],
  4: [go(4, "c3", [0.9, 0, 5.8], [2.0, 0, 12.5], 21), go(4, "c8", [-0.9, 0, 6.2], [-2.0, 0, 13.0], 22)],
  5: [stand(5, "ono", [-0.5, 0, 6.6], "stern", "hips", 1)],
  6: [att(6, "ono", [0, 0, 6.4], "nervous")],
  7: [att(7, "ono", [0, 0, 6.6], "shock")],
  8: [att(8, "ono", [0, 0, 7.0]), stand(8, "m2", [-0.9, 0, 6.4], "neutral", "pockets", 3), stand(8, "m3", [0.5, 0, 8.4], "neutral", "pockets", 4),
    { ...stand(8, "m1", [0.8, 0, 6.4], "nervous", "pockets", 2), until: at("surrendered") }, goT("m1", [0.8, 0, 6.4], [1.1, 0, 8.6], 5, "neutral", at("surrendered"), S[7].b)],
  9: [att(9, "ono", [0, 0, 7.0], "dazed"), { ...stand(9, "m2", [-0.9, 0, 6.4], "neutral", "pockets", 3), until: at("1954") }, { ...stand(9, "m3", [0.5, 0, 8.4], "neutral", "pockets", 4), until: at("1972") }],
  10: [att(10, "ono", [-0.7, 0, 7.6]), go(10, "suz", [1.4, 0, 13.5], [0.7, 0, 8.6], 2, "smile", 0.85)],
  11: [att(11, "ono", [-0.8, 0, 7.4]), stand(11, "suz", [0.8, 0, 7.4], "smile", "point", 2)],
  12: [stand(12, "tan", [0, 0, 6.4], "smile_closed", "pockets", 1)],
  13: [stand(13, "tan", [1.1, 0, 6.8], "stern", "show", 1), att(13, "ono", [-1.0, 0, 6.8], "stern", 2)],
  14: [stand(14, "pres", [0.7, 0, 6.8], "smile_closed", "hips", 1), att(14, "ono", [-0.9, 0, 6.2], "stern", 2)],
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
  if (id === 5 && f > at("why")) { const k = 0.6 + 0.4 * pop(at("why"), 6); out.fx.push({ key: "q5", cw: 260, ch: 260, draw: burst("?"), x: -0.5, y: 3.3, z: 6.6, w: 1.1 * k, h: 1.1 * k }); }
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
    let phase = q((t * 1.25 + hh(r.id)) % 1, 60);
    if (dirv) {
      const f0 = Math.max(S[id - 1].a, r.from ?? 0), p0 = typeof r.at === "function" ? r.at(f0) : r.at;
      phase = q((Math.hypot(x - p0[0], z - p0[2]) / 1.15 + hh(r.id)) % 1, 60);   // one walking cycle per 1.15 m
    }
    const fo: FrontOpts = { mode: r.mode ?? (dirv ? "stroll" : "stand"), expr: b.expr ?? "neutral", look: 0, blink, prop: null, facing: b.facing ?? 0, pose: b.pose ?? undefined, phase };
    const so: SideOpts = { mode: "march", phase, expr: b.expr ?? "neutral", blink, stomp: 0.3, stride: 0.7, prop: null };
    const view = dirv ? viewOf(cam, x, z, dirv[0], dirv[2]) : { side: false, mirror: false };
    const pl = person(cam, who, x, y, z, view, fo, so, r.scale ?? 1);
    if (r.roll !== undefined) pl.roll = typeof r.roll === "function" ? r.roll(f) : r.roll;
    out.places.push(pl);
    if (y < 1 && !r.roll) blob(out, x, y, z, r.scale ?? 1);
  }
  addFx(id, f, out);
  return out;
};
