// Cast, acting beats and effect cards for the rat short. Every beat is tied to a spoken word. The French official is the butt
// of the joke; the Vietnamese characters are the clever ones and are drawn with the same plain style as everyone else.
import * as THREE from "three";
import { Pen, Expr, FrontOpts, Outfit, Pose, Prop, SideOpts, SKINS, fxBurst, fxPuff, fxStars, INK } from "./toon";
import { CamInfo, FPS, LEAD, Stage, Who, blob, findSun, hh, lidAt, person, q, setLight, viewOf } from "./cast";
import { SHOTS, V3, at, clamp01, smooth } from "./story";

const SUN = new THREE.Vector3();
const O: Record<string, Outfit> = {
  official: { jacket: "#f1ecd9", pants: "#e6dfc8", boots: "#3a2a22", hat: "pith", moustache: "#5a3b2a", build: "stout", tie: "#34507a", skin: SKINS[0] },
  clerk: { jacket: "#e4dcc2", pants: "#4a4238", boots: "#2b2230", hat: "hair", hair: "#6a4a2c", tie: "#7a2820", glasses: true, skin: SKINS[0] },
  wife: { jacket: "#c25a7a", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#a86a2c", dress: "#efd9a0", skin: SKINS[0] },
  worker: { jacket: "#3a4e78", pants: "#26324f", boots: "#3a2a22", hat: "conical", skin: SKINS[1] },
  worker2: { jacket: "#7a5a3a", pants: "#4a3a2a", boots: "#3a2a22", hat: "conical", skin: SKINS[3] },
  worker3: { jacket: "#51704f", pants: "#2e3f2e", boots: "#3a2a22", hat: "hair", hair: "#201a1a", skin: SKINS[1] },
  woman: { jacket: "#8c3b4a", pants: "#2e2a36", boots: "#3a2a22", hat: "conical", dress: "#4a4f7a", skin: SKINS[1] },
  plumber: { jacket: "#3f6fb5", pants: "#2e4470", boots: "#3a2a22", hat: "cap", cap: "#e2762c", moustache: "#2a201a", skin: SKINS[2] },
  doctor: { jacket: "#f4f1ea", pants: "#3b3f52", boots: "#2b2230", hat: "hair", hair: "#4a3424", glasses: true, tie: "#2f5f6a", skin: SKINS[0] },
};
type Beat = { f: number; expr?: Expr; prop?: Prop; pose?: Pose | null; tilt?: number; head?: number; facing?: -1 | 0 | 1; look?: number; write?: boolean };
type Role = { id: number; o: keyof typeof O; at: V3 | ((f: number) => V3); from?: number; until?: number; beats: Beat[]; walk?: V3 | ((f: number) => V3 | null); scale?: number };
const held = (s: string): Prop => ["hold", s];
const lerp3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const walkTo = (a: V3, b: V3, fa: number, fb: number) => (f: number) => lerp3(a, b, clamp01((f - fa) / (fb - fa)));
const moving = (a: V3, b: V3, fa: number, fb: number) => (f: number): V3 | null => (f >= fa && f < fb ? [b[0] - a[0], 0, b[2] - a[2]] : null);
const S = SHOTS;
const W = (w: string, n = 1) => at(w, n);

const CAST: Record<number, Role[]> = {
  1: [
    { id: 1, o: "official", at: [0.95, 0.14, -6.2], beats: [{ f: 0, expr: "smile_closed", prop: held("coin"), facing: -1 }, { f: W("kill"), expr: "stern", prop: held("coin"), facing: -1, head: 5 }, { f: W("farming"), expr: "shock", prop: held("coin"), tilt: 4 }] },
    { id: 2, o: "worker", at: [-0.65, 0.14, -6], beats: [{ f: 0, expr: "smile", facing: 1 }, { f: W("kill") + 6, expr: "smile_closed", prop: held("cage"), facing: 1 }, { f: W("farming"), expr: "grin", prop: held("cage"), head: -6 }] },
  ],
  2: [
    { id: 1, o: "official", at: [0.2, 0, -6.6], from: W("sewers") - 8, beats: [{ f: W("sewers") - 8, expr: "smile_closed", pose: "hips", head: 4 }, { f: W("flush"), expr: "grin", pose: "point", head: -4 }, { f: W("modern"), expr: "smile_closed", pose: "hips", head: 8 }] },
    { id: 7, o: "worker3", at: [2.5, 0, -6], from: W("sewers") - 8, beats: [{ f: W("sewers") - 8, expr: "neutral", facing: -1, prop: held("wrench") }] },
  ],
  3: [
    { id: 1, o: "official", at: (f) => (f < W("plague") - 8 ? [-0.75, 0, -0.1] : [-0.75, 0, -0.2]), beats: [{ f: S[2].a, expr: "smile_closed", pose: "hips", facing: 1 }, { f: W("toilets", 2) - 2, expr: "shock", pose: "panic", tilt: 6, facing: 1 }, { f: W("plague") - 6, expr: "nervous", prop: held("newspaper"), head: 6 }] },
  ],
  4: [
    { id: 2, o: "worker", at: walkTo([-1.8, 0, -1], [-1.8, 0, 1.8], S[3].a, W("twenty")), walk: moving([-1.8, 0, -1], [-1.8, 0, 1.8], S[3].a, W("twenty")), beats: [{ f: S[3].a, expr: "stern", prop: held("lamp") }, { f: W("twenty"), expr: "grin", prop: held("sack"), head: 5 }] },
    { id: 3, o: "worker2", at: walkTo([1.8, 0, -2.6], [1.8, 0, 0.6], S[3].a, W("twenty")), walk: moving([1.8, 0, -2.6], [1.8, 0, 0.6], S[3].a, W("twenty")), beats: [{ f: S[3].a, expr: "neutral", prop: held("stick") }, { f: W("twenty"), expr: "laugh", pose: "panic" }] },
    { id: 7, o: "worker3", at: [-1.5, 0, 4.4], beats: [{ f: S[3].a, expr: "pained", prop: held("sack") }] },
  ],
  5: [
    { id: 2, o: "worker", at: [1.95, 0.14, -7.9], beats: [{ f: S[4].a, expr: "stern", pose: "hips" }, { f: W("fair"), expr: "smile_closed", pose: "hips", head: 6 }] },
    { id: 3, o: "worker2", at: [0.55, 0.14, -7.2], beats: [{ f: S[4].a, expr: "stern", pose: "point" }, { f: W("fair"), expr: "stern", pose: "hips", head: -4 }] },
    { id: 7, o: "worker3", at: [-0.65, 0.14, -7.7], beats: [{ f: S[4].a, expr: "neutral", pose: "hips", head: -3 }, { f: W("sewer"), expr: "pained", pose: "shrug" }] },
  ],
  6: [
    { id: 4, o: "clerk", at: [0.05, 0.1, 0.05], beats: [{ f: S[5].a, expr: "neutral", prop: held("ledger"), write: true }, { f: W("bag") - 4, expr: "pained", pose: "shrug", tilt: 5, head: -7 }, { f: W("pour"), expr: "nervous", prop: held("ledger"), write: true, head: 5 }] },
    { id: 1, o: "official", at: [1.45, 0, -1.8], beats: [{ f: S[5].a, expr: "smile_closed", pose: "point", facing: -1, head: 4 }, { f: W("one"), expr: "grin", pose: "point", facing: -1 }, { f: W("nobody"), expr: "smile", pose: "hips", facing: -1, head: 5 }] },
    { id: 8, o: "woman", at: walkTo([-3.4, 0, -3.8], [-2.1, 0, -2.8], W("tails", 1), W("pour")), walk: moving([-3.4, 0, -3.8], [-2.1, 0, -2.8], W("tails", 1), W("pour")), from: W("tails", 1), beats: [{ f: W("tails", 1), expr: "smile_closed", prop: held("sack") }] },
  ],
  7: [
    { id: 1, o: "official", at: [1.1, 0.14, -7.4], beats: [{ f: S[6].a, expr: "neutral", facing: -1, look: 1, head: -3 }, { f: W("no", 1) - 2, expr: "shock", facing: -1, tilt: 6 }] },
    { id: 9, o: "wife", at: [2.2, 0.14, -6.4], beats: [{ f: S[6].a, expr: "nervous", facing: -1, look: 1 }, { f: W("no", 1) - 2, expr: "shock", pose: "panic" }] },
  ],
  9: [
    { id: 10, o: "plumber", at: [-0.3, 0, -0.45], beats: [{ f: S[8].a, expr: "smile_closed", prop: held("wrench"), facing: 1 }, { f: W("leak"), expr: "grin", pose: "shrug", head: 6 }] },
  ],
  10: [
    { id: 2, o: "worker", at: [0.45, 0.14, -6.2], until: W("others") + 18, beats: [{ f: S[9].a, expr: "smile", prop: held("scissors"), facing: -1, look: -1 }, { f: W("tails", 3), expr: "smile_closed", prop: held("tail"), facing: -1, head: 5 }, { f: W("go"), expr: "grin", prop: held("tail"), facing: -1, head: -5 }] },
    { id: 3, o: "worker2", at: (f) => lerp3([-0.9, 0, -2], [-0.6, 0, -12.5], clamp01((f - W("others")) / 70)), from: W("others"), walk: [0, 0, -1], beats: [{ f: W("others"), expr: "smile" }] },
  ],
  11: [
    { id: 11, o: "doctor", at: walkTo([-1.6, 0, -9], [-1.1, 0, -6.6], S[10].a, W("farms")), walk: moving([-1.6, 0, -9], [-1.1, 0, -6.6], S[10].a, W("farms")), beats: [{ f: S[10].a, expr: "stern", prop: held("clipboard") }, { f: W("farms"), expr: "shock", prop: held("clipboard"), tilt: 5 }, { f: W("tails", 4), expr: "nervous", prop: held("clipboard"), write: true, head: 7 }] },
    { id: 7, o: "worker3", at: [1.15, 0, -6.8], beats: [{ f: S[10].a, expr: "smile", prop: held("sack"), facing: -1 }, { f: W("farms"), expr: "nervous", prop: held("sack"), facing: -1, head: -5 }] },
    { id: 8, o: "woman", at: [2.2, 0, -5.9], beats: [{ f: S[10].a, expr: "smile_closed", prop: held("cage"), facing: -1 }] },
  ],
  12: [
    { id: 1, o: "official", at: [0.75, 0, -2], beats: [{ f: S[11].a, expr: "pained", pose: "shrug", head: -6 }, { f: W("hunt"), expr: "dazed", pose: "shrug", tilt: 5 }] },
    { id: 4, o: "clerk", at: [0.05, 0.1, 0.05], beats: [{ f: S[11].a, expr: "neutral", prop: held("ledger"), head: 5 }] },
  ],
  13: [
    { id: 11, o: "doctor", at: [0.55, 0.14, -6.6], until: W("they", 4) + 20, beats: [{ f: S[12].a, expr: "stern", prop: held("clipboard") }, { f: W("plague", 2), expr: "nervous", prop: held("clipboard"), write: true }] },
    { id: 1, o: "official", at: [-0.6, 0.14, -7], until: W("they", 4) + 20, beats: [{ f: S[12].a, expr: "pained", pose: "pockets", head: -5 }, { f: W("anyway"), expr: "dazed", pose: "shrug", tilt: 5 }] },
  ],
};

// ---------------- effect cards ----------------
/** one rat, side on, on a 300 x 180 canvas, facing screen right. leg = run cycle 0 or 1. */
const rat = (tail: boolean, leg: number, big = false) => (p: Pen) => {
  const fur = "#7d6a62", dark = "#544640", pink = "#e0a39a";
  if (tail) p.stroke([[78, 104], [40, 112], [18, 92], [8, 66]], big ? 7 : 8, pink);
  else { p.ell(70, 100, 9, 8, pink, 5); }
  const lg = (x: number, d: number) => p.stroke([[x, 130], [x + d, 162]], 11, dark);
  lg(100, leg ? 16 : -14); lg(125, leg ? -14 : 16); lg(190, leg ? 14 : -14); lg(214, leg ? -14 : 14);
  p.ell(150, 100, 82, 46, fur, 9);
  p.ell(228, 92, 44, 34, fur, 9);
  p.ell(208, 58, 20, 22, pink, 8);
  p.ell(260, 88, 8, 8, "#d97a78", 4);
  p.dot(240, 82, 6.5);
  p.stroke([[260, 96], [288, 90]], 2.5); p.stroke([[260, 100], [288, 106]], 2.5);
};
const baby = (p: Pen) => { p.ell(90, 82, 56, 34, "#9a8680", 8); p.ell(146, 74, 28, 24, "#9a8680", 8); p.ell(132, 52, 11, 12, "#e0a39a", 6); p.dot(156, 68, 5); p.stroke([[38, 86], [14, 72], [8, 50]], 5, "#e0a39a"); };
const coin = (p: Pen) => { p.ell(60, 60, 50, 50, "#e8bf4a", 7); p.ell(60, 60, 36, 36, null, 3); const g = p.g; g.fillStyle = "#7a5a10"; g.font = "900 44px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("1", 60, 62); };
const tailCard = (p: Pen) => p.stroke(Array.from({ length: 24 }, (_, i): [number, number] => { const u = i / 23; return [12 + 106 * u, 58 + 34 * Math.sin(u * 7)]; }), 13, "#d99d8e");
const label = (t: string, bg: string, fg: string, w: number, h: number, size: number) => (p: Pen) => {
  const g = p.g;
  p.poly([[8, 8], [w - 8, 8], [w - 8, h - 8], [8, h - 8]], bg, 12);
  g.fillStyle = fg; g.font = `900 ${size}px Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
  t.split("\n").forEach((s, i, all) => g.fillText(s, w / 2, h / 2 + (i - (all.length - 1) / 2) * size * 1.12));
};
const paper = (p: Pen) => {
  p.poly([[8, 8], [492, 8], [492, 372], [8, 372]], "#f4efdc", 10);
  const g = p.g; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#241726";
  g.font = "900 40px Georgia, serif"; g.fillText("HANOI GAZETTE", 250, 52);
  p.stroke([[30, 84], [470, 84]], 4);
  g.font = "900 62px Arial, sans-serif"; g.fillText("PLAGUE", 250, 142); g.font = "900 46px Arial, sans-serif"; g.fillText("IN CHINA", 250, 208);
  for (const y of [262, 292, 322, 348]) p.stroke([[40, y], [460, y]], 5, "#8a8478");
};
const ripple = (p: Pen, u: number) => { p.ell(150, 150, 60 + 80 * u, 26 + 34 * u, null, 7 * (1 - u) + 1); };

const addFx = (id: number, f: number, out: Stage) => {
  const push = (key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, extra: Partial<Stage["fx"][number]> = {}) =>
    out.fx.push({ key, cw, ch, draw, x, y, z, w, h, ...extra });
  const pop = (a: number, n = 6) => smooth((f - a) / n);
  const run = (i: number, tail: boolean, x: number, y: number, z: number, s: number) => {
    const leg = Math.floor(f / 3 + i) % 2;
    push(`rat${tail ? 1 : 0}${leg}`, 300, 180, rat(tail, leg), x, y + s * 0.3 + (leg ? 0.012 : 0), z, s, s * 0.6);
  };
  const t = f / FPS;
  if (id === 1 && f >= W("farming") - 2) { // the cage he holds comes alive; rats run out by his feet
    for (let i = 0; i < 6; i++) { const u = ((f - W("farming")) / 34 + hh(i, 2)) % 1; run(i, true, -2.4 + 3.4 * u, 0.14, -6.9 + hh(i, 3) * 0.8, 0.48); }
  }
  if (id === 1 && f >= W("paid") && f < W("farming")) { // coins fall from his hand to the other's
    for (let i = 0; i < 4; i++) { const u = (((f - W("paid")) / 18) + i * 0.25) % 1; push("coin", 120, 120, coin, 0.5 - 0.7 * u, 1.45 - 0.35 * u + 0.25 * Math.sin(u * 3.14), -6.1, 0.14, 0.14); }
  }
  if (id === 3 && f >= W("toilets", 2) - 6) { // a rat up out of the bowl, then two more
    const u = smooth((f - (W("toilets", 2) - 6)) / 8);
    push("ratBig", 300, 180, rat(true, 0, true), 0.05, 0.55 + 0.42 * u, 0.5, 0.6, 0.36, { rot: 0.5 });
    if (f >= W("toilets", 2) + 8) { const v = ((f - W("toilets", 2) - 8) / 30) % 1; run(1, true, 0.3 - 2 * v, 0, 0.1 - v, 0.42); }
    if (f >= W("toilets", 2) + 18) { const v = ((f - W("toilets", 2) - 18) / 30) % 1; run(2, true, -0.1 + 1.9 * v, 0, -0.3 - v, 0.42); }
  }
  if (id === 3 && f >= W("plague") - 2) { const k = pop(W("plague") - 2, 6); push("paper", 500, 380, paper, -0.72, 1.28, -0.5, 0.8 * k, 0.61 * k); }
  if (id === 4) { // rats scatter along the walkways; the tally on the wall
    for (let i = 0; i < 10; i++) { const u = ((f / 40 + hh(i, 2)) % 1), sx = i % 2 ? 1 : -1; run(i, true, sx * (1.3 + hh(i, 4) * 1.2), 0.02, 16 - 24 * u, 0.45); }
    if (f >= W("twenty") - 2) { const k = pop(W("twenty") - 2, 6); push("tally", 640, 300, label("20,000\nIN ONE DAY", "#fff0b0", "#241726", 640, 300, 96), 0, 2.45, 1.2, 2.3 * k, 1.08 * k); }
  }
  if (id === 5 && f >= W("strike") - 2) { const u = q(clamp01((f - W("strike") + 2) / 8), 30); if (u < 1) push(`burst${u}`, 500, 500, (p) => fxBurst(p, u), 0.3, 1.9, -8.2, 1.4, 1.4); }
  if (id === 6 && f >= W("bag") - 8 && f < W("tails", 2)) { const k = pop(W("bag") - 8, 5); push("deadBag", 400, 300, label("DEAD\nRATS", "#c9a668", "#3a2a1a", 400, 300, 96), -0.5, 1.2, -1.32, 0.62 * k, 0.46 * k); const u = q((t * 1.3) % 1, 30); push(`puff${u}`, 300, 300, (p) => fxPuff(p, u), -0.5, 1.55, -1.34, 0.42, 0.42, { soft: true }); }
  if (id === 6 && f >= W("pour") - 14) { // tails rain onto the pile
    for (let i = 0; i < 16; i++) { const u = ((f - W("pour")) / 28 + hh(i, 2)) % 1; push("tail", 130, 110, tailCard, -1.9 + 2 * hh(i, 3), 3.2 - 2.7 * u, -2 - hh(i, 4) * 0.5, 0.3, 0.25, { rot: u * 5 + i }); }
  }
  if (id === 7) { // rats with no tails run across the street
    for (let i = 0; i < 9; i++) { const u = ((f - S[6].a) / 46 + hh(i, 2)) % 1; run(i, false, -1.4 + 3.4 * u, 0.02, -8 - hh(i, 3) * 2, 0.36 + hh(i, 5) * 0.12); }
  }
  if (id === 8) { // one dead rat is one coin; the live one with no tail keeps making babies, every baby with a tail
    const you = W("you");
    if (f < W("rat", 3) - 2) {
      push("ratDead", 300, 180, rat(true, 0), -0.1, 0.18, -5, 0.8, 0.48, { rot: Math.PI, });
      const k = pop(W("cent", 1 + countCentBefore()) - 2, 6); push("coinBig", 120, 120, coin, 0.1, 1.05, -5, 0.5 * k, 0.5 * k);
      if (f >= W("once") - 2) { const k2 = pop(W("once") - 2, 6); push("once", 480, 180, label("ONCE", "#fff0b0", "#241726", 480, 180, 96), 0.1, 1.5, -5, 0.8 * k2, 0.3 * k2); }
      void you;
    } else {
      const leg = Math.floor(f / 4) % 2;
      push(`rat0${leg}`, 300, 180, rat(false, leg), 0, 0.3, -5, 1, 0.6);
      const every = W("every");
      for (let i = 0; i < 9; i++) {
        const a = W("babies") - 4 + i * 5;
        if (f < a) continue;
        const u = smooth((f - a) / 5), ang = -2.7 + i * 0.68, r0 = 0.75 + (i % 3) * 0.26;
        push("baby", 180, 130, baby, Math.cos(ang) * r0 * u, 0.1 + (i % 3) * 0.02, -5.1 + Math.sin(ang) * r0 * 0.7 * u, 0.42, 0.3);
        if (f >= every && i % 2 === 0) { const k = pop(every + i, 5); push("coin", 120, 120, coin, Math.cos(ang) * r0, 0.5 + 0.08 * Math.sin(f * 0.2 + i), -5.1 + Math.sin(ang) * r0 * 0.7, 0.16 * k, 0.16 * k); }
      }
    }
  }
  if (id === 9) { // the leak, spraying where he hit it, coins into his pocket
    const u = q((f / 12) % 1, 30);
    push(`leak${u}`, 300, 300, (p) => { for (let i = 0; i < 5; i++) { const a = -2.2 + i * 0.32, d = 40 + 90 * ((u + i * 0.2) % 1); p.ell(150 + Math.cos(a) * d, 150 + Math.sin(a) * d + 30 * ((u + i * 0.2) % 1), 8, 11, "#7fc4ee", 3); } }, 0.45, 0.95, 1.08, 0.7, 0.7);
    if (f >= W("leak") - 8) { const k = pop(W("leak") - 8, 6); push("perLeak", 480, 170, label("PAID PER LEAK", "#fff0b0", "#241726", 480, 170, 50), 0.1, 1.72, 0, 1 * k, 0.35 * k); }
    for (let i = 0; i < 3; i++) { const v = ((f / 16) + i * 0.33) % 1; push("coin", 120, 120, coin, 0.15 - 0.4 * v, 1.55 - 0.45 * v, -0.4, 0.12, 0.12); }
  }
  if (id === 10) {
    if (f < W("others")) { // snip, and the rat goes free with no tail
      const go = W("go"), v = clamp01((f - go + 8) / 18);
      const leg = Math.floor(f / 3) % 2;
      push(v > 0 ? `rat0${leg}` : "rat1h", 300, 180, rat(v <= 0, leg), -0.3 - 2.4 * v, 0.14 + 0.3 * 0.7, -5.9, 0.7, 0.42);
    } else { // others smuggle them in: rats trail the cart up the road
      for (let i = 0; i < 8; i++) { const u = ((f - W("others")) / 44 + hh(i, 2)) % 1; run(i, true, -1.2 + hh(i, 3) * 2.6, 0.02, -2 - 11 * u, 0.42); }
    }
  }
  if (id === 11) { // the pens, full
    for (const [cx, cz, n] of [[-2, -3.2, 8], [2, -3.2, 8], [-2, 1.5, 7], [2, 1.5, 7]] as const) for (let i = 0; i < n; i++) {
      const a = t * 0.9 * (i % 2 ? 1 : -1) + i * 2.2 + cx, r0 = 0.4 + hh(i, cz) * 1.0;
      run(i, true, cx + Math.cos(a) * r0, 0.02, cz + Math.sin(a) * r0, 0.55);
    }
    if (f >= W("just", 2) - 2) { const k = pop(W("just", 2) - 2, 6); push("tailSign", 480, 170, label("RAT FARM", "#fff0b0", "#241726", 480, 170, 78), 0.6, 2.35, -4.6, 1.05 * k, 0.37 * k); }
  }
  if (id === 12) { const u = q((f / 26) % 1, 30); push(`stars${u}`, 420, 210, (p) => fxStars(p, u), 0.75, 2.4, -2, 0.6, 0.3); }
  if (id === 13) {
    for (let i = 0; i < 12; i++) { const u = ((f - S[12].a) / 60 + hh(i, 2)) % 1, sx = i % 2 ? 1 : -1; run(i, i % 3 !== 0, sx * (0.6 + hh(i, 3) * 4), 0.02, -9 + 40 * (u - 0.3) * (i % 4 === 0 ? -0.6 : 1), 0.5); }
    if (f >= W("year") - 2 && f < W("they", 4) + 16) { const k = pop(W("year") - 2, 6); push("y1903", 480, 180, label("1903", "#f7f0dc", "#241726", 480, 180, 110), 1.5, 3.2, -5.2, 1 * k, 0.38 * k); }
    void ripple;
  }
};
const countCentBefore = () => 1; // "one cent per rat tail" is the first time the word is said; "pays you one cent" is the second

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
    const so: SideOpts = { mode: "march", phase, expr: b.expr ?? "neutral", blink, stomp: 0.8, stride: 0.75 };
    const view = dir ? viewOf(cam, x, z, dir[0], dir[2]) : { side: false, mirror: false };
    out.places.push(person(cam, who, x, y, z, view, fo, so, r.scale ?? 1));
    if (y < 1) blob(out, x, y, z, r.scale ?? 1);
  }
  addFx(id, f, out);
  return out;
};
void INK;
