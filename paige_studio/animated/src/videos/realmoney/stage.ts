// Cast, acting beats and the papers they hold for The Real Fake Money. Every beat is tied to a spoken word. Reis is a
// generic cartoon. Text lives in the world (LOOK_GAPS.md): on papers the characters hold up to the lens, on signs, on the
// printed notes. The note design, serial numbers and stamps are illustrative, not copies of the real 1922 note.
import * as THREE from "three";
import { Pen, Expr, FrontOpts, Outfit, Pose, Prop, SideOpts, SKINS, fxPuff } from "./toon";
import { CamInfo, FPS, LEAD, Stage, Who, blob, findSun, hh, lidAt, person, q, setLight, viewOf } from "./cast";
import { SHOTS, V3, at, clamp01, smooth } from "./story";

const SUN = new THREE.Vector3();
const O: Record<string, Outfit> = {
  reis: { jacket: "#6b4a3a", pants: "#3b3440", boots: "#1d1b22", hat: "fedora", cap: "#3a3038", tie: "#a83a30", skin: SKINS[0] },
  printer: { jacket: "#4a5568", pants: "#2e2a36", boots: "#17151b", hat: "hair", hair: "#d8d2c2", glasses: true, tie: "#2f3d5a", build: "stout", skin: SKINS[1] },
  official: { jacket: "#2e2a36", pants: "#23202a", boots: "#17151b", hat: "tophat", moustache: "#3a2c24", tie: "#a8324a", glasses: true, build: "stout", skin: SKINS[2] },
  guard: { jacket: "#2f4f7a", pants: "#2e3440", boots: "#1d1b22", hat: "shako", belt: "#f1efe6", buttons: "#e8c45a", skin: SKINS[3] },
  man: { jacket: "#5d6f4a", pants: "#3b3f52", boots: "#4a3426", hat: "tophat", skin: SKINS[0] },
  man2: { jacket: "#3f6fb5", pants: "#3b3440", boots: "#3a2a22", hat: "cap", cap: "#6d4a33", skin: SKINS[2] },
  woman2: { jacket: "#2f5f6a", pants: "#3b3f52", boots: "#4a3426", hat: "bonnet", dress: "#c25a7a", skin: SKINS[1] },
  clerk: { jacket: "#3a4e78", pants: "#26324f", boots: "#1d1b22", hat: "hair", hair: "#6a4a2c", tie: "#efe7cf", glasses: true, skin: SKINS[0] },
  judge: { jacket: "#2e2a36", pants: "#23202a", boots: "#17151b", hat: "hair", hair: "#f1ecd9", tie: "#f4f1ea", skin: SKINS[0] },
};
type Beat = { f: number; expr?: Expr; prop?: Prop; pose?: Pose | null; tilt?: number; head?: number; facing?: -1 | 0 | 1; look?: number; write?: boolean };
type Role = { id: number; o: keyof typeof O; at: V3 | ((f: number) => V3); from?: number; until?: number; beats: Beat[]; walk?: V3 | ((f: number) => V3 | null); scale?: number };
const held = (s: string): Prop => ["hold", s];
const lerp3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const walkTo = (a: V3, b: V3, fa: number, fb: number) => (f: number) => lerp3(a, b, clamp01((f - fa) / (fb - fa)));
const moving = (a: V3, b: V3, fa: number, fb: number) => (f: number): V3 | null => (f >= fa && f < fb ? [b[0] - a[0], 0, b[2] - a[2]] : null);
const S = SHOTS;
const W = at;
const DESK: V3 = [0.05, 0.1, 0.05]; // behind the office desk

// where each held paper sits: in front of the hands of the person holding it
const REIS1: V3 = [-1.85, 0, -1.05], PRN5: V3 = [0.95, 0, -1.35], REIS5: V3 = [-0.95, 0, -1.6], PRN11: V3 = [0.55, 0, -1.3];
const L2a: V3 = [0.2, 0.48, 1.4], L2b: V3 = [0.6, 0.14, -4.4], L4a: V3 = [0.8, 0.14, -5.5], L4b: V3 = [0.3, 0.48, 0.8];
const M8a: V3 = [-0.9, 0, -5.2], M8b: V3 = [-1.55, 0, -4.35];
const INSP: V3 = [0.1, 0, -0.25], CHG: V3 = [2.6, 0.14, -2.75]; // the inspector behind the vault table; the changer inside his kiosk

const CAST: Record<number, Role[]> = {
  1: [
    { id: 1, o: "reis", at: REIS1, beats: [{ f: 0, expr: "grin", prop: held("note"), head: 4 }, { f: W("note") - 4, expr: "smile_closed", pose: "show" }, { f: W("real", 1), expr: "laugh", pose: "show", head: -6 }] },
    { id: 3, o: "man2", at: [-3.9, 0, 0.3], beats: [{ f: 0, expr: "neutral", pose: "climb", facing: -1 }] },
  ],
  2: [
    { id: 1, o: "reis", at: walkTo(L2a, L2b, S[1].a + 4, W("jail") - 4), walk: moving(L2a, L2b, S[1].a + 4, W("jail") - 4), beats: [{ f: S[1].a, expr: "smile_closed", prop: held("case") }, { f: W("jail"), expr: "whistle", prop: held("case"), head: 6 }, { f: W("embezzlement"), expr: "grin", pose: "hips", head: -5 }] },
    { id: 4, o: "guard", at: [-1.5, 0.48, 2.1], beats: [{ f: S[1].a, expr: "stern", facing: 1 }, { f: W("jail"), expr: "stern", look: 1, facing: 1 }] },
    { id: 5, o: "woman2", at: [-3.6, 0.14, -4.5], beats: [{ f: S[1].a, expr: "smile", facing: 1 }, { f: W("embezzlement"), expr: "shock", facing: 1 }] },
    { id: 6, o: "man", at: [3.7, 0.14, -6], beats: [{ f: S[1].a, expr: "neutral", facing: -1, prop: held("newspaper") }, { f: W("embezzlement"), expr: "nervous", facing: -1, prop: held("newspaper") }] },
    { id: 3, o: "man2", at: walkTo([-4.4, 0.14, -12], [-4.4, 0.14, 1], S[1].a, S[1].b), walk: moving([-4.4, 0.14, -12], [-4.4, 0.14, 1], S[1].a, S[1].b), beats: [{ f: S[1].a, expr: "neutral", prop: held("sack") }] },
  ],
  3: [
    { id: 1, o: "reis", at: DESK, beats: [{ f: S[2].a, expr: "smile_closed", prop: held("pen"), write: true, head: 6 }, { f: W("angola", 1), expr: "grin", prop: held("pen"), look: -1, head: -4 }, { f: W("forges"), expr: "grin", pose: "show" }, { f: W("consulates"), expr: "laugh", pose: "show", head: 5 }] },
  ],
  4: [
    { id: 1, o: "reis", at: walkTo(L4a, L4b, S[3].a, W("banknotes")), walk: moving(L4a, L4b, S[3].a, W("banknotes")), beats: [{ f: S[3].a, expr: "smile_closed", prop: held("statement") }] },
    { id: 6, o: "man", at: walkTo([-4.5, 0.14, -2], [-4.5, 0.14, -12], S[3].a, S[3].b), walk: moving([-4.5, 0.14, -2], [-4.5, 0.14, -12], S[3].a, S[3].b), beats: [{ f: S[3].a, expr: "neutral", prop: held("newspaper") }] },
    { id: 5, o: "woman2", at: [4.2, 0.14, -3], beats: [{ f: S[3].a, expr: "smile", facing: -1 }] },
  ],
  5: [
    { id: 7, o: "printer", at: PRN5, beats: [{ f: S[4].a, expr: "smile_closed", prop: held("note"), facing: -1 }, { f: W("notice"), expr: "nervous", pose: "show" }, { f: W("use"), expr: "shock", pose: "show" }, { f: W("worry"), expr: "nervous", facing: -1, look: -1 }, { f: W("print", 2), expr: "smile", pose: "hips" }] },
    { id: 1, o: "reis", at: REIS5, beats: [{ f: S[4].a, expr: "smile", facing: 1 }, { f: W("tells"), expr: "grin", pose: "shrug", facing: 1 }, { f: W("angola", 2), expr: "smile_closed", pose: "show" }, { f: W("print", 2), expr: "grin", pose: "hips", head: 5 }] },
    { id: 3, o: "man2", at: [-3.9, 0, 0.3], beats: [{ f: S[4].a, expr: "neutral", pose: "climb", facing: -1 }] },
  ],
  6: [
    { id: 1, o: "reis", at: DESK, beats: [{ f: S[5].a, expr: "grin", prop: held("cash") }, { f: W("shares"), expr: "smile_closed", pose: "show" }, { f: W("bury"), expr: "whistle", pose: "show", head: 6 }] },
    { id: 6, o: "man", at: [-0.95, 0, -2.2], beats: [{ f: S[5].a, expr: "smile", prop: held("note"), facing: 1 }] },
    { id: 5, o: "woman2", at: [0.95, 0, -2.4], beats: [{ f: S[5].a, expr: "smile_closed", prop: held("note"), facing: -1 }] },
  ],
  7: [
    { id: 8, o: "official", at: INSP, beats: [{ f: S[6].a, expr: "stern", prop: held("glass"), head: 4 }, { f: W("paper") - 4, expr: "stern", pose: "show" }, { f: W("printing", 1), expr: "nervous", pose: "show" }, { f: W("plates", 2), expr: "shock", pose: "show" }] },
  ],
  8: [
    { id: 3, o: "man2", at: [0.15, 0, -5.0], beats: [{ f: S[7].a, expr: "smile", prop: held("key"), facing: -1 }, { f: W("key", 1), expr: "smile_closed", pose: "hips", facing: -1 }] },
    { id: 6, o: "man", at: walkTo(M8a, M8b, W("copy") - 10, W("key", 3) - 4), walk: moving(M8a, M8b, W("copy") - 10, W("key", 3) - 4), beats: [{ f: S[7].a, expr: "neutral", facing: 1 }, { f: W("key", 1), expr: "grin", prop: held("key"), facing: 1 }, { f: W("key", 3), expr: "laugh", prop: held("key"), head: 6 }] },
  ],
  9: [
    { id: 6, o: "man", at: [1.15, 0.14, -4.5], beats: [{ f: S[8].a, expr: "smile_closed", prop: held("cash"), facing: 1 }, { f: W("twins"), expr: "nervous", facing: 1, look: 1 }] },
    { id: 5, o: "woman2", at: walkTo([-4.2, 0.14, -8], [-4.2, 0.14, 2], S[8].a, S[8].b), walk: moving([-4.2, 0.14, -8], [-4.2, 0.14, 2], S[8].a, S[8].b), beats: [{ f: S[8].a, expr: "smile_closed" }] },
    { id: 9, o: "clerk", at: CHG, beats: [{ f: S[8].a, expr: "neutral", prop: held("note") }, { f: W("two") - 4, expr: "stern", pose: "show" }, { f: W("suspicious"), expr: "nervous", pose: "show", head: 5 }, { f: W("twins"), expr: "shock", pose: "show" }] },
  ],
  10: [
    { id: 10, o: "judge", at: [0, 1.5, 1.3], beats: [{ f: S[9].a, expr: "stern", prop: ["hammer", 1] }, { f: W("years") - 6, expr: "stern", prop: ["hammer", 0] }, { f: W("years"), expr: "stern", prop: ["hammer", 1], head: 5 }] },
    { id: 1, o: "reis", at: [0.85, 0, -2.2], beats: [{ f: S[9].a, expr: "nervous", facing: 1, look: 1 }, { f: W("years"), expr: "shock", pose: "panic" }] },
  ],
  11: [
    { id: 7, o: "printer", at: PRN11, beats: [{ f: S[10].a, expr: "nervous", prop: held("bag"), facing: -1 }, { f: W("600") - 4, expr: "pained", pose: "show" }, { f: W("real", 4), expr: "dazed", pose: "show", head: 6 }] },
    { id: 8, o: "official", at: [-0.6, 0, -1.5], beats: [{ f: S[10].a, expr: "smile_closed", pose: "hips", facing: 1 }, { f: W("real", 4), expr: "grin", pose: "hips", facing: 1 }] },
  ],
};

// ---------------- the papers they hold ----------------
/** street lamp tops (sets.ts lays them out the same way) */
const GLOWS: V3[] = [];
for (let z = -46; z <= 30; z += 19) for (const sx of [-1, 1]) GLOWS.push([sx * 6, 3.85, z - 7]);
const halo = (p: Pen) => {
  const g = p.g, r = g.createRadialGradient(64, 64, 2, 64, 64, 62);
  r.addColorStop(0, "rgba(255,226,150,0.85)"); r.addColorStop(0.25, "rgba(255,200,110,0.35)"); r.addColorStop(1, "rgba(255,180,90,0)");
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
};
const BANK_GREEN = "#b9d3a6", INKC = "#241726";
const txt = (p: Pen, s: string, x: number, y: number, size: number, col = INKC, font = "Georgia, serif") => {
  const g = p.g; g.fillStyle = col; g.font = `900 ${size}px ${font}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y);
};
/** a 500 escudo note, 520 x 260: portrait oval, value, serial; optional red ring round the serial, ANGOLA overprint */
const escNote = (serial: string, ring = false, angola = false) => (p: Pen) => {
  p.poly([[10, 10], [510, 10], [510, 250], [10, 250]], BANK_GREEN, 8);
  p.poly([[26, 26], [494, 26], [494, 234], [26, 234]], null, 3);
  p.ell(120, 130, 62, 78, "#e9e2c4", 4); p.ell(120, 112, 26, 30, "#7d9a72", 0); p.ell(120, 178, 46, 30, "#7d9a72", 0);
  txt(p, "BANCO DE PORTUGAL", 330, 60, 30); txt(p, "500", 350, 128, 76, "#2d5a3a"); txt(p, "ESCUDOS", 350, 178, 30, "#2d5a3a");
  txt(p, serial, 340, 218, 24, "#7a2820", "Arial, sans-serif");
  if (ring) { const g = p.g; g.strokeStyle = "#d4202a"; g.lineWidth = 7; g.beginPath(); g.ellipse(340, 218, 112, 24, 0, 0, 7); g.stroke(); }
  if (angola) { const g = p.g; g.save(); g.translate(260, 130); g.rotate(-0.32); g.fillStyle = "rgba(200,30,40,0.85)"; g.font = "900 82px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ANGOLA", 0, 0); g.restore(); }
};
const SERIAL = "Nº 1C 29341";
const small = (p: Pen) => { p.poly([[6, 6], [254, 6], [254, 124], [6, 124]], BANK_GREEN, 5); p.ell(60, 65, 30, 38, "#e9e2c4", 3); txt(p, "500", 170, 62, 44, "#2d5a3a"); };
/** the contract, 420 x 560: heading, lines, signature, up to three consulate stamps */
const contract = (stamps: number, signed: boolean) => (p: Pen) => {
  p.poly([[10, 10], [410, 10], [410, 550], [10, 550]], "#fbf4d8", 8);
  txt(p, "CONTRACT", 210, 64, 52); txt(p, "BANCO DE PORTUGAL", 210, 118, 28, "#2f3d5a"); txt(p, "notes for ANGOLA", 210, 156, 26, "#7a2820");
  for (let i = 0; i < 6; i++) p.stroke([[50, 200 + i * 34], [370, 200 + i * 34]], 4, "#b8ad94");
  if (signed) p.stroke([[60, 440], [90, 410], [110, 450], [140, 405], [165, 445], [200, 420], [230, 438]], 6, "#1f3a8a");
  const cols = ["#c8302a", "#2f5fae", "#6a3a8a"];
  for (let i = 0; i < stamps; i++) {
    const x = 120 + i * 100, y = 495 - (i % 2) * 20, g = p.g;
    g.strokeStyle = cols[i]; g.lineWidth = 7; g.beginPath(); g.arc(x, y, 40, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, 28, 0, 7); g.stroke();
    g.fillStyle = cols[i]; g.font = "900 22px Arial, sans-serif"; g.textAlign = "center"; g.fillText("★", x, y + 8);
  }
};
/** a Bank of Portugal share, 460 x 320 */
const share = (p: Pen) => {
  p.poly([[10, 10], [450, 10], [450, 310], [10, 310]], "#f3e6c4", 8);
  p.poly([[30, 30], [430, 30], [430, 290], [30, 290]], null, 4);
  txt(p, "BANCO DE PORTUGAL", 230, 82, 34, "#2f3d5a"); txt(p, "SHARE", 230, 150, 62, "#7a2820");
  p.ell(230, 238, 36, 36, "#d4a73c", 4); txt(p, "★", 230, 240, 30, "#7a5a1a");
};
/** the inspector's checklist, 420 x 520: each line gets a green REAL; at the end a red ALL REAL across it */
const checklist = (n: number, all: boolean) => (p: Pen) => {
  p.poly([[20, 30], [400, 30], [400, 510], [20, 510]], "#b98a52", 8);
  p.poly([[44, 60], [376, 60], [376, 490], [44, 490]], "#fbf4d8", 5);
  p.poly([[160, 14], [260, 14], [260, 56], [160, 56]], "#8d949c", 5);
  txt(p, "IS IT FAKE?", 210, 110, 42);
  ["PAPER", "INK", "PRINTING"].forEach((s, i) => {
    const y = 200 + i * 90; txt(p, s, 140, y, 34, INKC, "Arial, sans-serif");
    if (i < n) { const g = p.g; g.strokeStyle = "#2d8a3a"; g.lineWidth = 6; g.strokeRect(250, y - 26, 104, 52); txt(p, "REAL", 302, y, 32, "#2d8a3a", "Arial, sans-serif"); }
  });
  if (all) { const g = p.g; g.save(); g.translate(210, 300); g.rotate(-0.35); g.strokeStyle = "#d4202a"; g.lineWidth = 10; g.strokeRect(-170, -48, 340, 96); g.fillStyle = "#d4202a"; g.font = "900 68px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ALL REAL", 0, 4); g.restore(); }
};
/** two notes with one serial, 560 x 420 */
const twins = (ring: boolean) => (p: Pen) => {
  const g = p.g;
  g.save(); g.translate(10, 10); escNote(SERIAL, ring)(p); g.restore();
  g.save(); g.translate(30, 160); escNote(SERIAL, ring)(p); g.restore();
};
/** the bill: a sack with a label, 360 x 420 */
const bill = (p: Pen) => {
  p.ell(180, 270, 150, 140, "#c9a668", 8); p.poly([[130, 120], [230, 120], [210, 150], [150, 150]], "#9d7c44", 6);
  p.poly([[60, 220], [300, 220], [300, 300], [60, 300]], "#fbf4d8", 6); txt(p, "£600,000", 180, 262, 42, "#7a2820", "Arial, sans-serif");
};

const addFx = (id: number, f: number, out: Stage) => {
  const push = (key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, extra: Partial<Stage["fx"][number]> = {}) =>
    out.fx.push({ key, cw, ch, draw, x, y, z, w, h, ...extra });
  const pop = (a: number, n = 5) => smooth((f - a) / n);
  const t = f / FPS;
  /** a paper held out in both hands by the person standing at c */
  const hold = (key: string, cw: number, ch: number, draw: (p: Pen) => void, c: V3, w: number, from: number) => {
    const k = 0.6 + 0.4 * pop(from, 5);
    const h = w * ch / cw; // the top edge stays below the chin
    push(key, cw, ch, draw, c[0], c[1] + 1.3 - h / 2, c[2] - 0.2, w * k, h * k);
  };
  if (id === 1) {
    for (let i = 0; i < 9; i++) { // notes thrown out of the press toward the lens
      const u = ((f / 34) + hh(i, 2)) % 1;
      push("esc", 260, 130, small, -0.4 + 1.6 * hh(i, 3) - 0.8 * u, 1.7 + 0.5 * Math.sin(u * 3) - 0.6 * u * u, 0.9 - 4.6 * u, 0.32, 0.16, { rot: i + u * 5 });
    }
    if (f >= W("note") - 4) hold("note1", 520, 260, escNote(SERIAL), REIS1, 0.62, W("note") - 4);
  }
  if (id === 3 && f >= W("forges")) {
    const n = (f >= W("three") ? 1 : 0) + (f >= W("foreign") ? 1 : 0) + (f >= W("consulates") ? 1 : 0);
    hold(`contract${n}${f >= W("signatures") ? "s" : ""}`, 420, 560, contract(n, f >= W("signatures")), DESK, 0.5, W("forges"));
  }
  if (id === 5) {
    if (f >= W("notice") && f < W("worry")) hold("noteSerial", 520, 260, escNote(SERIAL, f >= W("serial")), PRN5, 0.62, W("notice"));
    if (f >= W("angola", 2) && f < W("print", 2)) hold("noteAngola", 520, 260, escNote(SERIAL, false, true), REIS5, 0.62, W("angola", 2));
    if (f >= W("print", 2) - 6) for (let i = 0; i < 12; i++) { // sheets streaming off the presses
      const u = ((f / 22) + hh(i, 5)) % 1, px = i % 2 ? 0 : -5.2;
      push("esc", 260, 130, small, px - 0.9 + 1.8 * hh(i, 6), 1.9 + 1.2 * u, 1.3 - 2.2 * u, 0.3, 0.15, { rot: i * 1.7 + u * 6 });
    }
  }
  if (id === 6 && f >= W("shares")) hold("share", 460, 320, share, DESK, 0.6, W("shares"));
  if (id === 7 && f >= W("paper") - 4) {
    const DESK = INSP;
    const n = (f >= W("paper") ? 1 : 0) + (f >= W("ink") ? 1 : 0) + (f >= W("printing", 1) ? 1 : 0), all = f >= W("plates", 2);
    hold(`check${n}${all ? "a" : ""}`, 420, 520, checklist(n, all), DESK, 0.5, W("paper") - 4);
  }
  if (id === 9 && f >= W("two") - 4) { const k = 0.6 + 0.4 * pop(W("two") - 4, 5); push(`twins${f >= W("twins") ? "r" : ""}`, 560, 420, twins(f >= W("twins")), CHG[0] - 0.3, 1.36, CHG[2] - 1.15, 0.56 * k, 0.42 * k); } // held out over the counter
  if (id === 11) {
    if (f >= W("600") - 4) hold("bill", 360, 420, bill, PRN11, 0.5, W("600") - 4);
    if (f >= W("printing", 2)) { const u = q(((f - W("printing", 2)) / 18) % 1, 30); push(`puff${u}`, 300, 300, (p) => fxPuff(p, u), PRN11[0] + 0.05, 2.35 + 0.3 * u, PRN11[2] - 0.1, 0.7, 0.7, { soft: true }); }
  }
  if (id === 1 || id === 5 || id === 11) for (const [px, pz] of [[0, 1.2], [-5.2, 1.6]] as const) for (let i = 0; i < 3; i++) { // steam off the presses
    const u = q(((t * (id === 5 && f >= W("print", 2) ? 0.9 : 0.45)) + i / 3 + hh(px * 7 + i, 4)) % 1, 30);
    push(`steam${u}`, 300, 300, (p) => fxPuff(p, u), px + 0.4 * Math.sin(i * 2.1), 2.35 + 1.6 * u, pz + 0.2, 0.9 + 0.9 * u, 0.9 + 0.9 * u, { soft: true });
  }
  if (SHOTS[id - 1].light === "night" && SHOTS[id - 1].set === "street") { // warm halos round the street lamps and the kiosk window
    for (const g of GLOWS) push("glow", 128, 128, halo, g[0], g[1], g[2], 1.6, 1.6, { soft: true });
    if (id === 9) push("glowK", 128, 128, halo, 2.6, 1.85, -3.9, 3.2, 2.2, { soft: true });
  }
  void t;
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
