// Cast, acting beats and effect cards for the Poyais short. Every beat is tied to a spoken word. MacGregor is a generic cartoon.
// The settlers are never the joke: from "Disease spreads" on, the picture stays quiet, with graves and empty tents.
import * as THREE from "three";
import { Pen, Expr, FrontOpts, Outfit, Pose, Prop, SideOpts, SKINS, fxBurst, fxStars } from "./toon";
import { CamInfo, FPS, LEAD, Stage, Who, blob, findSun, hh, lidAt, person, q, setLight, viewOf } from "./cast";
import { SHOTS, V3, at, clamp01, smooth } from "./story";

const SUN = new THREE.Vector3();
const O: Record<string, Outfit> = {
  prince: { jacket: "#a83a30", pants: "#efe7cf", boots: "#1d1b22", hat: "hair", hair: "#5a3b2a", sash: "#e0c040", buttons: "#e8c45a", build: "stout", skin: SKINS[0] },
  clerk: { jacket: "#3a4e78", pants: "#26324f", boots: "#1d1b22", hat: "hair", hair: "#6a4a2c", tie: "#efe7cf", glasses: true, skin: SKINS[0] },
  man: { jacket: "#5d6f4a", pants: "#3b3f52", boots: "#4a3426", hat: "tophat", skin: SKINS[0] },
  man2: { jacket: "#3f6fb5", pants: "#3b3440", boots: "#3a2a22", hat: "cap", cap: "#6d4a33", skin: SKINS[2] },
  woman: { jacket: "#8c3b4a", pants: "#3b3f52", boots: "#4a3426", hat: "bonnet", dress: "#d9a441", skin: SKINS[0] },
  woman2: { jacket: "#2f5f6a", pants: "#3b3f52", boots: "#4a3426", hat: "bonnet", dress: "#c25a7a", skin: SKINS[1] },
  banker: { jacket: "#2e2a36", pants: "#23202a", boots: "#17151b", hat: "tophat", moustache: "#3a2c24", tie: "#a8324a", build: "stout", skin: SKINS[2] },
  judge: { jacket: "#2e2a36", pants: "#23202a", boots: "#17151b", hat: "hair", hair: "#f1ecd9", tie: "#f4f1ea", skin: SKINS[0] },
  guard: { jacket: "#2f4f7a", pants: "#efe7cf", boots: "#1d1b22", hat: "shako", belt: "#f1efe6", buttons: "#e8c45a", rifle: true, skin: SKINS[3] },
  guard2: { jacket: "#2f4f7a", pants: "#efe7cf", boots: "#1d1b22", hat: "shako", belt: "#f1efe6", buttons: "#e8c45a", rifle: true, skin: SKINS[1] },
  priest: { jacket: "#f4f1ea", pants: "#2e2a36", boots: "#1d1b22", hat: "hair", hair: "#2a2320", skin: SKINS[3] },
};
type Beat = { f: number; expr?: Expr; prop?: Prop; pose?: Pose | null; tilt?: number; head?: number; facing?: -1 | 0 | 1; look?: number; write?: boolean };
type Role = { id: number; o: keyof typeof O; at: V3 | ((f: number) => V3); from?: number; until?: number; beats: Beat[]; walk?: V3 | ((f: number) => V3 | null); scale?: number };
const held = (s: string): Prop => ["hold", s];
const lerp3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const walkTo = (a: V3, b: V3, fa: number, fb: number) => (f: number) => lerp3(a, b, clamp01((f - fa) / (fb - fa)));
const moving = (a: V3, b: V3, fa: number, fb: number) => (f: number): V3 | null => (f >= fa && f < fb ? [b[0] - a[0], 0, b[2] - a[2]] : null);
const S = SHOTS;
const W = at;

const CAST: Record<number, Role[]> = {
  1: [
    { id: 1, o: "man", at: walkTo([-1.2, 0, -8.8], [-0.6, 0, -3.5], W("people"), 142), walk: moving([-1.2, 0, -8.8], [-0.6, 0, -3.5], W("people"), 142), beats: [{ f: 0, expr: "smile_closed", prop: held("case") }, { f: W("packed"), expr: "grin", prop: held("case"), head: 4 }] },
    { id: 2, o: "woman", at: walkTo([0.8, 0, -8.2], [0.9, 0, -3.5], W("people") + 8, 142), walk: moving([0.8, 0, -8.2], [0.9, 0, -3.5], W("people") + 8, 142), beats: [{ f: 0, expr: "smile", prop: held("case") }] },
    { id: 3, o: "man2", at: [2.2, 0, -7], beats: [{ f: 0, expr: "neutral", prop: held("sack"), facing: -1 }, { f: W("exist"), expr: "smile", prop: held("sack"), facing: -1 }] },
  ],
  2: [
    { id: 4, o: "prince", at: [0, 0.48, -0.4], beats: [{ f: S[1].a, expr: "smile_closed", pose: "hips" }, { f: W("says"), expr: "grin", pose: "point", head: 5 }, { f: W("prince"), expr: "smile", pose: "hips", head: -6 }, { f: W("rich"), expr: "laugh", pose: "panic" }] },
    { id: 1, o: "man", at: [-1.05, 0.14, -2.8], beats: [{ f: S[1].a, expr: "smile", facing: 1, look: 1 }, { f: W("rich"), expr: "grin", facing: 1 }] },
    { id: 2, o: "woman", at: [1.15, 0.14, -2.5], beats: [{ f: S[1].a, expr: "smile_closed", facing: -1, look: -1 }] },
    { id: 5, o: "woman2", at: [2.3, 0.14, -4.6], beats: [{ f: S[1].a, expr: "smile", facing: -1 }] },
    { id: 3, o: "man2", at: [-2.4, 0.14, -5], beats: [{ f: S[1].a, expr: "neutral", facing: 1 }] },
  ],
  3: [
    { id: 4, o: "prince", at: [0.05, 0.1, 0.05], beats: [{ f: S[2].a, expr: "smile_closed", prop: held("book"), head: 3 }, { f: W("capital"), expr: "grin", pose: "point", head: -5, look: -1 }, { f: W("gold", 1), expr: "laugh", pose: "panic" }, { f: W("people", 2), expr: "smile", prop: held("deed"), facing: -1 }, { f: W("pounds"), expr: "grin", pose: "hips", head: 6 }] },
    { id: 1, o: "man", at: walkTo([-3.2, 0, -3.3], [-1.45, 0, -2], W("people", 2) - 10, W("land", 3)), walk: moving([-3.2, 0, -3.3], [-1.45, 0, -2], W("people", 2) - 10, W("land", 3)), from: W("people", 2) - 10, beats: [{ f: W("people", 2) - 10, expr: "smile", prop: held("purse"), facing: 1 }] },
    { id: 7, o: "banker", at: walkTo([3.4, 0, -3], [1.6, 0, -2], W("investors") - 10, W("pounds") - 14), walk: moving([3.4, 0, -3], [1.6, 0, -2], W("investors") - 10, W("pounds") - 14), from: W("investors") - 10, beats: [{ f: W("investors") - 10, expr: "smile_closed", prop: held("bag"), facing: -1 }] },
  ],
  4: [
    { id: 8, o: "clerk", at: [-0.4, 0, -3], beats: [{ f: S[3].a, expr: "smile_closed", prop: held("note"), facing: -1 }, { f: W("swap"), expr: "smile", prop: held("note"), facing: -1, head: 5 }] },
    { id: 1, o: "man", at: [-0.95, 0, -5], beats: [{ f: S[3].a, expr: "smile", prop: held("coins"), facing: -1 }, { f: W("why"), expr: "grin", prop: held("note"), facing: 1, head: 5 }] },
    { id: 2, o: "woman", at: [0.45, 0, -5.5], beats: [{ f: S[3].a, expr: "smile_closed", prop: held("coins"), facing: -1 }] },
    { id: 3, o: "man2", at: [1.7, 0, -6.6], beats: [{ f: S[3].a, expr: "neutral", prop: held("sack"), facing: 1 }] },
  ],
  5: [
    { id: 1, o: "man", at: [0.05, 0.1, 0.05], beats: [{ f: S[4].a, expr: "neutral", prop: held("book"), head: 4 }, { f: W("nobody"), expr: "nervous", pose: "shrug", head: -5 }, { f: W("only"), expr: "stern", prop: held("book"), head: 6, look: -1 }, { f: W("go"), expr: "smile_closed", pose: "point", look: -1 }] },
  ],
  6: [
    { id: 1, o: "man", at: walkTo([0.3, 0.14, -4.5], [-0.95, 0.14, -6], W("sell") - 13, W("sell") + 12), beats: [{ f: S[5].a, expr: "smile", prop: held("brochure"), facing: 0 }, { f: W("sell"), expr: "nervous", pose: "shrug", facing: 1, head: 5 }, { f: W("see"), expr: "smile_closed", pose: "hips", head: -5 }] },
  ],
  7: [
    { id: 1, o: "man", at: [-0.95, 0, -6.2], beats: [{ f: S[6].a, expr: "smile", prop: held("case"), facing: 0, head: 4 }, { f: W("no", 1), expr: "nervous", prop: held("case"), head: -5 }, { f: W("no", 2), expr: "shock", pose: "shrug" }, { f: W("chest"), expr: "nervous", prop: held("note"), facing: -1, look: -1 }, { f: W("spreads"), expr: "pained", tilt: 0 }] },
    { id: 2, o: "woman", at: [1.05, 0, -6.6], beats: [{ f: S[6].a, expr: "smile_closed", prop: held("case") }, { f: W("no", 1), expr: "nervous", prop: held("case"), head: 5 }, { f: W("jungle"), expr: "shock", prop: held("case") }, { f: W("spreads"), expr: "pained" }] },
    { id: 3, o: "man2", at: [2.5, 0, -5.2], beats: [{ f: S[6].a, expr: "neutral", prop: held("sack") }, { f: W("no", 2), expr: "nervous", pose: "shrug", facing: -1 }] },
    { id: 5, o: "woman2", at: [-5.2, 0, -5], from: W("spreads") - 8, beats: [{ f: W("spreads") - 8, expr: "pained", head: 8, look: 1 }] },
  ],
  8: [
    { id: 8, o: "clerk", at: [0.05, 0.1, 0.05], beats: [{ f: S[7].a, expr: "neutral", prop: held("statement") }] },
    { id: 1, o: "man", at: [-0.9, 0, -2.4], beats: [{ f: S[7].a, expr: "dazed", head: 5, facing: -1 }, { f: W("defend"), expr: "smile", pose: "hips", facing: 1 }, { f: W("sign"), expr: "smile_closed", prop: held("pen"), facing: 1 }, { f: W("wrong"), expr: "smile", prop: held("pen"), head: -5, facing: 1 }] },
    { id: 2, o: "woman", at: [1.0, 0, -2.6], beats: [{ f: S[7].a, expr: "pained", facing: 1 }, { f: W("defend"), expr: "stern", pose: "hips", facing: -1 }, { f: W("wrong"), expr: "smile_closed", pose: "hips", head: 6, facing: -1 }] },
  ],
  9: [
    { id: 4, o: "prince", at: [0.85, 0, -2.2], beats: [{ f: S[8].a, expr: "smile_closed", pose: "hips", facing: 1 }, { f: W("court"), expr: "nervous", facing: 1, look: 1 }, { f: W("clears"), expr: "grin", pose: "panic" }, { f: W("him", 2), expr: "laugh", pose: "panic", head: 6 }] },
    { id: 9, o: "judge", at: [0, 1.5, 1.3], beats: [{ f: S[8].a, expr: "stern", look: 0, prop: ["hammer", 1] }, { f: W("clears") - 6, expr: "stern", prop: ["hammer", 0] }, { f: W("clears"), expr: "neutral", prop: ["hammer", 1], head: 5 }] },
  ],
  10: [
    { id: 11, o: "guard", at: walkTo([-1.3, 0, -9], [-1.3, 0.6, -1.2], S[9].a, S[9].a + 130), walk: [0, 0, 1], beats: [{ f: S[9].a, expr: "stern" }] },
    { id: 12, o: "guard2", at: walkTo([1.3, 0, -9], [1.3, 0.6, -1.2], S[9].a, S[9].a + 130), walk: [0, 0, 1], beats: [{ f: S[9].a, expr: "stern" }] },
    { id: 13, o: "guard2", at: walkTo([-1.3, 0, -12], [-1.3, 0.4, -4.2], S[9].a, S[9].a + 130), walk: [0, 0, 1], beats: [{ f: S[9].a, expr: "neutral" }] },
    { id: 14, o: "guard", at: walkTo([1.3, 0, -12], [1.3, 0.4, -4.2], S[9].a, S[9].a + 130), walk: [0, 0, 1], beats: [{ f: S[9].a, expr: "neutral" }] },
    { id: 10, o: "priest", at: [0, 1.1, 2.4], beats: [{ f: S[9].a, expr: "neutral", prop: held("book") }] },
  ],
};

// ---------------- effect cards ----------------
const label = (t: string, bg: string, fg: string, w: number, h: number, size: number) => (p: Pen) => {
  const g = p.g;
  p.poly([[8, 8], [w - 8, 8], [w - 8, h - 8], [8, h - 8]], bg, 12);
  g.fillStyle = fg; g.font = `900 ${size}px Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
  t.split("\n").forEach((s, i, all) => g.fillText(s, w / 2, h / 2 + (i - (all.length - 1) / 2) * size * 1.12));
};
const dollar = (p: Pen) => {
  p.poly([[8, 8], [292, 8], [292, 132], [8, 132]], "#e9d8a4", 7);
  p.poly([[20, 20], [280, 20], [280, 120], [20, 120]], null, 3);
  const g = p.g; g.fillStyle = "#7a2820"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "900 34px Georgia, serif"; g.fillText("POYAIS", 150, 54); g.font = "900 26px Georgia, serif"; g.fillText("ONE DOLLAR", 150, 94);
};
const coin = (p: Pen) => { p.ell(60, 60, 50, 50, "#e8bf4a", 7); p.ell(60, 60, 36, 36, null, 3); };
const bookCard = (p: Pen) => {
  p.poly([[20, 12], [380, 12], [380, 528], [20, 528]], "#2f5a44", 10);
  p.poly([[44, 34], [356, 34], [356, 506], [44, 506]], null, 4);
  const g = p.g; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#f0d98a";
  g.font = "900 44px Georgia, serif"; g.fillText("SKETCH", 200, 112); g.font = "900 26px Georgia, serif"; g.fillText("OF THE MOSQUITO", 200, 164); g.fillText("SHORE, INCLUDING", 200, 200); g.fillText("THE TERRITORY OF", 200, 236);
  g.font = "900 58px Georgia, serif"; g.fillText("POYAIS", 200, 306); g.font = "900 46px Arial, sans-serif"; g.fillStyle = "#fff0b0"; g.fillText("355 PAGES", 200, 440);
};
const goldRiver = (p: Pen, u: number) => {
  for (let i = 0; i < 12; i++) { const a = i * 1.7 + u * 6.283, r = 60 + (i % 3) * 40; p.ell(180 + Math.cos(a) * r, 120 + Math.sin(a) * r * 0.55, 8 + (i % 2) * 5, 8 + (i % 2) * 5, "#f3c532", 3); }
};
const brochure = (fancy: boolean) => (p: Pen) => {
  p.poly([[10, 10], [510, 10], [510, 370], [10, 370]], "#f7f0dc", 9);
  const g = p.g;
  if (fancy) {
    g.fillStyle = "#8cc2e8"; g.fillRect(24, 24, 472, 220); g.fillStyle = "#79b35a"; g.fillRect(24, 200, 472, 44);
    p.poly([[170, 200], [350, 200], [350, 120], [170, 120]], "#f1e2c0", 5); p.poly([[150, 120], [370, 120], [260, 56]], "#b5503a", 5);
    p.poly([[244, 200], [276, 200], [276, 152], [244, 152]], "#5c3a26", 4);
    for (const x of [192, 312]) p.poly([[x, 168], [x + 20, 168], [x + 20, 140], [x, 140]], "#7fb7c9", 3);
    p.ell(90, 170, 34, 50, "#3f8a44", 4); p.ell(430, 170, 34, 50, "#3f8a44", 4);
    g.fillStyle = "#241726"; g.font = "900 44px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("YOUR NEW HOME", 260, 300);
  } else {
    p.poly([[24, 24], [496, 24], [496, 346], [24, 346]], "#7a8a5a", 4);
  }
};
const drift = (p: Pen) => p.ell(60, 40, 52, 18, "rgba(200,210,235,0.5)", 0);

const addFx = (id: number, f: number, out: Stage) => {
  const push = (key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, extra: Partial<Stage["fx"][number]> = {}) =>
    out.fx.push({ key, cw, ch, draw, x, y, z, w, h, ...extra });
  const pop = (a: number, n = 6) => smooth((f - a) / n);
  const gone = (b: number, n = 4) => 1 - smooth((f - (b - n)) / n); // a card that leaves shrinks away over its last frames
  const t = f / FPS;
  if (id === 3) {
    if (f >= W("guidebook") - 12 && f < W("capital") - 8) { const k = pop(W("guidebook") - 12, 6) * gone(W("capital") - 8); push("bookBig", 400, 540, bookCard, 0, 1.42, -2, 1.05 * k, 1.42 * k); }
    if (f >= W("rivers") - 2 && f < W("people", 2) + 10) { const u = q((t * 0.7) % 1, 30); push(`gold${u}`, 360, 240, (p) => goldRiver(p, u), 0.5, 2.1, 1.7, 1.9, 1.3); }
    if (f >= W("investors") - 2) { for (let i = 0; i < 12; i++) { const u = ((f - W("investors")) / 26 + hh(i, 2)) % 1, x = -1.2 + 3 * hh(i, 3), y = 3.2 - 2.4 * u; if (f >= W("pounds") - 16 && x < 0.7 && y > 2.3) continue; push("coin", 120, 120, coin, x, y, -1.6, 0.18, 0.18); } } // no coins across the loan card
    if (f >= W("pounds") - 16) { const k = pop(W("pounds") - 16, 6); push("loan", 620, 180, label("£200,000 LOAN", "#fff0b0", "#241726", 620, 180, 60), -0.4, 2.75, -1.3, 1.8 * k, 0.52 * k); }
  }
  if (id === 4) { // coins go over the counter, notes come back
    for (let i = 0; i < 5; i++) {
      const u = (((f - S[3].a) / 24) + i * 0.2) % 1;
      push("coin", 120, 120, coin, 0.1 + 0.3 * Math.sin(i), 1.5 + 0.35 * Math.sin(u * 3.14), -5 + 1.5 * u, 0.13, 0.13);
      const v = (u + 0.5) % 1;
      push("note", 300, 140, dollar, -0.6 + 0.2 * Math.cos(i), 1.55 + 0.3 * Math.sin(v * 3.14), -3.4 - 1.4 * v, 0.34, 0.16, { rot: Math.sin(v * 6 + i) * 0.4 });
    }
    if (f >= W("dollars") - 2 && f < W("because") + 40) { const k = pop(W("dollars") - 2, 6) * gone(W("because") + 40); push("bigNote", 300, 140, dollar, -0.75, 2.65, -4.4, 1.2 * k, 0.56 * k); }
  }
  if (id === 5 && f >= W("nobody") - 4 && f < W("only") + 10) { const k = pop(W("nobody") - 4, 5) * gone(W("only") + 10); push("noSearch", 600, 180, label("NO WAY TO CHECK", "#fff0b0", "#241726", 600, 180, 50), 0, 0.72, -1.4, 0.85 * k, 0.255 * k); }
  if (id === 6) { // the brochure he holds, shown large, then the empty space where the house he bought should be
    if (f < W("sell") - 13) { const k = pop(S[5].a + 2, 6) * gone(W("sell") - 13); push("brochure", 520, 380, brochure(true), 0.2, 0.85, -4.9, 0.62 * k, 0.45 * k); }
  }
  if (id === 7) {
    if (f >= W("no", 1) - 2 && f < W("there's", 3) - 4) { const u = q(clamp01((f - W("no", 1) + 2) / 9), 30); if (u < 1) push(`burst${u}`, 500, 500, (p) => fxBurst(p, u, "#dfe6ff"), 0, 3, 3, 1.5, 1.5); }
    if (f >= W("capital", 2) - 2 && f < W("gold", 2) + 6) { const k = pop(W("capital", 2) - 2, 5) * gone(W("gold", 2) + 6); push("noCap", 620, 170, label("ST JOSEPH: NOTHING", "#f7f0dc", "#241726", 620, 170, 46), 0.4, 3.7, -2, 2.3 * k, 0.63 * k); }
    if (f >= W("chest") - 4 && f < W("spreads") - 8) { for (let i = 0; i < 6; i++) { const u = (f / 90 + hh(i, 2)) % 1; push("note", 300, 140, dollar, 0.55 + 0.8 * Math.cos(i * 1.9 + t) * u, 0.6 + 0.5 * u, -3.5 - 0.3 * u, 0.3, 0.14, { rot: i + t * 0.5 }); } }
    if (f >= W("spreads") - 14) { for (let i = 0; i < 7; i++) { const u = (f / 210 + hh(i, 4)) % 1; push("mist", 120, 80, drift, -10 + 11 * u, 0.4 + hh(i, 6) * 1.2, -1 + hh(i, 7) * 5, 4.4, 1.1, { soft: true }); } }
  }
  if (id === 8 && f >= W("statement") - 4) { const k = pop(W("statement") - 4, 6); push("stmt", 560, 420, label("HE DID\nNOTHING\nWRONG", "#fbf4d8", "#241726", 560, 420, 88), 0, 2.02, -1.5, 1.05 * k, 0.79 * k); }
  if (id === 9) {
    if (f >= W("clears") - 2) { const u = q(clamp01((f - W("clears") + 2) / 9), 30); if (u < 1) push(`burst${u}`, 500, 500, (p) => fxBurst(p, u), -0.5, 2.5, 1, 1.2, 1.2); }
    if (f >= W("clears") + 6) { const k = pop(W("clears") + 6, 5); push("cleared", 520, 170, label("NOT GUILTY", "#fff0b0", "#241726", 520, 170, 76), 0, 1.05, 0.5, 1.7 * k, 0.55 * k); const u = q((t * 0.9) % 1, 30); push(`stars${u}`, 420, 210, (p) => fxStars(p, u), 1.3, 2.75, -2.1, 0.7, 0.35); }
  }
  if (id === 10) { // the coffin under its flag, carried up the steps between the guards
    const a = S[9].a, u = clamp01((f - a) / 130), z = -10 + 8 * u, y = 1.1 + 0.6 * u;
    push("coffin", 500, 200, (p) => {
      p.poly([[16, 60], [484, 60], [460, 170], [40, 170]], "#5c3a26", 8);
      p.poly([[16, 60], [484, 60], [470, 30], [30, 30]], "#d9b23a", 6); p.poly([[30, 60], [470, 60], [464, 95], [36, 95]], "#2f4f7a", 4); p.poly([[36, 95], [464, 95], [458, 128], [42, 128]], "#a83a30", 4);
    }, 0, y, z, 1.9, 0.76);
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
