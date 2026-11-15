// Cast, acting beats and the boards for The Man Who Ignored the Alarm (Short 14). Every beat is tied to a spoken word. The people are generic
// cartoons (no likenesses): Stanislav Petrov, a duty officer and a general. Plain and respectful. Text lives on boards.
import * as THREE from "three";
import { Pen, Expr, FrontOpts, Outfit, Pose, Prop, SideOpts, SKINS } from "./toon";
import { CamInfo, FPS, LEAD, Stage, Who, blob, findSun, hh, lidAt, person, q, setLight, viewOf } from "./cast";
import { SHOTS, V3, at, smooth, SIDE, BX, BOOM } from "./story";

const SUN = new THREE.Vector3();
const O: Record<string, Outfit> = {
  pet: { jacket: "#6a7a4a", pants: "#4a5238", boots: "#2a2a30", hat: "cap", cap: "#4a5a34", skin: SKINS[1], belt: "#2a2a30" },
  off: { jacket: "#6a7a4a", pants: "#4a5238", boots: "#2a2a30", hat: "hair", hair: "#3a2a24", glasses: true, skin: SKINS[0] },
  gen: { jacket: "#4a5a3a", pants: "#3a3a4a", boots: "#2a2a30", hat: "cap", cap: "#3a4a2a", moustache: "#5a4a3a", build: "stout", skin: SKINS[2], tie: "#c8a43a" },
};
type Beat = { f: number; expr?: Expr; prop?: Prop; pose?: Pose | null; tilt?: number; head?: number; facing?: -1 | 0 | 1; look?: number; write?: boolean };
type Role = { id: number; o: keyof typeof O; at: V3 | ((f: number) => V3); from?: number; until?: number; beats: Beat[]; walk?: V3 | ((f: number) => V3 | null); scale?: number; roll?: number | ((f: number) => number); shut?: boolean | ((f: number) => boolean); mode?: FrontOpts["mode"] };
const S = SHOTS;
const W = at;

const MAN: V3 = [0.2, 0, -0.4];
const man = (id: number, e: Expr, pose?: Pose, more: Beat[] = [], at3: V3 = MAN): Role => ({ id: 1, o: "pet", at: at3, beats: [{ f: S[id - 1].a, expr: e, pose, facing: 1 }, ...more] });
const gen = (id: number, e: Expr, pose?: Pose, more: Beat[] = []): Role => ({ id: 2, o: "gen", at: [-1.0, 0, -0.5], beats: [{ f: S[id - 1].a, expr: e, pose, facing: 1 }, ...more] });

const CAST: Record<number, Role[]> = {
  1: [man(1, "neutral", "pockets")],
  2: [man(2, "neutral", "pockets", [{ f: W("missiles"), expr: "nervous", pose: "pockets", facing: 1 }])],
  3: [man(3, "stern", "hips")],
  4: [man(4, "neutral", "pockets")],
  5: [man(5, "smile_closed", "hips")],
  6: [man(6, "neutral", "pockets")],
  7: [man(7, "neutral", "pockets")],
  8: [man(8, "shock", "panic", [], [0.3, 0, -1.2])],
  9: [man(9, "nervous", "panic")],
  10: [man(10, "shock", "panic")],
  11: [man(11, "stern", "shrug")],
  12: [man(12, "neutral", "pockets"), gen(12, "stern", "hips")],
  13: [man(13, "nervous", "shrug")],
  14: [man(14, "stern", "hips")],
  15: [man(15, "stern", "pockets")],
  16: [man(16, "nervous", "pockets")],
  17: [], 18: [], 19: [], 20: [],
  21: [man(21, "pained", "pockets", [], [0.2, 0, -0.9])],
  22: [man(22, "neutral", "pockets"), gen(22, "stern", "hips")],
  23: [man(23, "neutral", "hips"), gen(23, "neutral", "pockets")],
  24: [man(24, "pained", "shrug"), gen(24, "neutral", "hips")],
  25: [man(25, "neutral", "pockets")],
  26: [man(26, "smile_closed", "hips")],
};

// ---------------- the cards ----------------
const INKC = "#241726";
const txt = (p: Pen, s: string, x: number, y: number, size: number, col = INKC, font = "Arial, sans-serif") => {
  const g = p.g; g.fillStyle = col; g.font = `900 ${size}px ${font}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y);
};
const star = (p: Pen, cx: number, cy: number, r1: number, r2: number, n: number, fill: string) => {
  const g = p.g; g.fillStyle = fill; g.strokeStyle = INKC; g.lineWidth = 6; g.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * 6.283, r = i % 2 ? r2 : r1; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
  g.closePath(); g.fill(); g.stroke();
};
const tick = (p: Pen, x: number, y: number, col = "#2a9a4a") => p.stroke([[x - 22, y], [x - 6, y + 20], [x + 26, y - 24]], 11, col);
const cross = (p: Pen, x: number, y: number) => { p.stroke([[x - 20, y - 20], [x + 20, y + 20]], 10, "#d4202a"); p.stroke([[x + 20, y - 20], [x - 20, y + 20]], 10, "#d4202a"); };
/** a burst with a question mark: 260 x 260 */
const burst = (ch: string) => (p: Pen) => { star(p, 130, 130, 124, 70, 8, "#ffd25a"); txt(p, ch, 130, 134, 120, "#d4202a"); };
/** a calendar page: 420 x 260 */
const calendar = (month: string, year: string) => (p: Pen) => { p.poly([[10, 10], [410, 10], [410, 250], [10, 250]], "#fbf4d8", 8); p.poly([[10, 10], [410, 10], [410, 80], [10, 80]], "#d4202a", 8); txt(p, month, 210, 46, 52, "#fbf4d8"); txt(p, year, 210, 164, year.length > 4 ? 80 : 110, INKC); };
/** a plain two-line board: 360 x 180 */
const lines2 = (a: string, b: string, sa = 52, sb = 40, col = "#3a4a6a") => (p: Pen) => { p.poly([[10, 10], [350, 10], [350, 170], [10, 170]], "#fbf4d8", 8); txt(p, a, 180, 62, sa, col); txt(p, b, 180, 122, sb, INKC); };
/** a clock showing a quarter past eight: 280 x 280 */
const clock = (p: Pen) => {
  p.poly([[10, 10], [270, 10], [270, 270], [10, 270]], "#fbf4d8", 8); p.ell(140, 140, 100, 100, "#ffffff", 8);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; p.stroke([[140 + Math.sin(a) * 84, 140 - Math.cos(a) * 84], [140 + Math.sin(a) * 94, 140 - Math.cos(a) * 94]], 5, INKC); }
  p.stroke([[140, 140], [140 + Math.sin(2.88) * 60, 140 - Math.cos(2.88) * 60]], 9, INKC);   // hour hand near 8
  p.stroke([[140, 140], [140 + Math.sin(1.57) * 84, 140 - Math.cos(1.57) * 84]], 6, "#d4202a");  // minute hand at 15
  txt(p, "8:15", 140, 250, 30, INKC);
};
/** the distance: 420 x 200 */
const distance = (p: Pen) => { p.poly([[10, 10], [410, 10], [410, 190], [10, 190]], "#fbf4d8", 8); txt(p, "3 km", 210, 88, 96, "#7a2820"); txt(p, "from the blast", 210, 158, 34, INKC); };
/** an ear with sound waves: 300 x 260 */
const ear = (p: Pen) => {
  p.poly([[10, 10], [290, 10], [290, 250], [10, 250]], "#fbf4d8", 8);
  const g = p.g; g.fillStyle = "#f0c8a0"; g.strokeStyle = INKC; g.lineWidth = 8; g.beginPath(); g.ellipse(150, 120, 52, 80, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.arc(150, 120, 24, 0.6, 5.0); g.stroke();
  p.stroke([[40, 60], [70, 90], [50, 120], [80, 150]], 7, "#d4202a"); p.stroke([[260, 60], [230, 90], [250, 120], [220, 150]], 7, "#d4202a");
  txt(p, "EARDRUMS", 150, 222, 34, INKC);
};
/** a body outline, the left side burned: 300 x 280 */
const burned = (p: Pen) => {
  p.poly([[10, 10], [290, 10], [290, 270], [10, 270]], "#fbf4d8", 8);
  p.ell(150, 62, 30, 30, "#f0c8a0", 7); p.poly([[100, 100], [200, 100], [210, 210], [90, 210]], "#f0c8a0", 7);
  p.poly([[150, 100], [200, 100], [210, 210], [150, 210]], "#d4482a", 0);   // his left is on the right of the picture
  p.ell(150, 62, 30, 30, "rgba(0,0,0,0)", 7); p.stroke([[150, 100], [150, 210]], 3, INKC);
  txt(p, "LEFT SIDE", 150, 244, 30, INKC);
};
/** an eye in a white glare: 300 x 220 */
const glare = (p: Pen) => {
  p.poly([[10, 10], [290, 10], [290, 210], [10, 210]], "#fbf4d8", 8); star(p, 150, 100, 92, 40, 12, "#ffffff");
  p.ell(150, 100, 46, 26, "#ffffff", 7); p.ell(150, 100, 14, 14, INKC, 4); txt(p, "BLINDED, FOR A WHILE", 150, 186, 22, INKC);
};
/** one bomb, one city: 420 x 240 */
const oneBomb = (p: Pen) => {
  p.poly([[10, 10], [410, 10], [410, 230], [10, 230]], "#fbf4d8", 8);
  p.ell(90, 120, 44, 44, "#2a2a32", 7); p.stroke([[110, 80], [130, 54], [150, 52]], 6, "#6a4a32");
  p.stroke([[160, 120], [230, 120]], 9, INKC); p.poly([[230, 100], [254, 120], [230, 140]], INKC, 4);
  for (let i = 0; i < 12; i++) p.poly([[270 + (i % 4) * 34, 70 + Math.floor(i / 4) * 40], [296 + (i % 4) * 34, 70 + Math.floor(i / 4) * 40], [296 + (i % 4) * 34, 100 + Math.floor(i / 4) * 40], [270 + (i % 4) * 34, 100 + Math.floor(i / 4) * 40]], "#c8b898", 4);
  txt(p, "1 BOMB   =   1 CITY", 210, 204, 30, INKC);
};
/** a word in red: 360 x 180 */
const shout = (s: string) => (p: Pen) => { p.poly([[10, 10], [350, 10], [350, 170], [10, 170]], "#fbf4d8", 8); txt(p, s, 180, 92, 74, "#d4202a"); };
/** the rings: 3 km from the centre, the office on the ring: 512 x 512 (drawn flat on the ground) */
const ring = (p: Pen) => {
  const g = p.g; g.strokeStyle = "#d4202a"; g.lineWidth = 14; g.setLineDash([36, 22]); g.beginPath(); g.arc(256, 256, 236, 0, 7); g.stroke(); g.setLineDash([]);
  star(p, 256, 256, 64, 30, 10, "#ffd25a");
  p.stroke([[256, 256], [256, 20]], 8, INKC); txt(p, "3 km", 330, 120, 54, "#7a2820");
};
/** a diagram board: the blast in the middle, the office on the ring: 420 x 260 */
const diagram = (p: Pen) => {
  p.poly([[10, 10], [410, 10], [410, 250], [10, 250]], "#fbf4d8", 8);
  const g = p.g; g.strokeStyle = "#d4202a"; g.lineWidth = 8; g.setLineDash([18, 12]); g.beginPath(); g.arc(160, 130, 90, 0, 7); g.stroke(); g.setLineDash([]);
  star(p, 160, 130, 30, 14, 9, "#ffd25a"); p.ell(250, 130, 12, 12, "#3a4a6a", 4); txt(p, "OFFICE", 340, 130, 32, "#3a4a6a"); txt(p, "3 km", 160, 232, 36, "#7a2820");
};
/** a tick and the word unhurt: 360 x 180 */
const unhurt = (p: Pen) => { p.poly([[10, 10], [350, 10], [350, 170], [10, 170]], "#fbf4d8", 8); tick(p, 70, 90); txt(p, "UNHURT", 220, 92, 56, "#2a7a3a"); };
/** the register of survivors: 420 x 260 */
const register = (p: Pen) => {
  p.poly([[10, 10], [410, 10], [410, 250], [10, 250]], "#fbf4d8", 8); txt(p, "SURVIVOR RECORD", 210, 44, 34, INKC);
  txt(p, "NAGASAKI", 150, 120, 44, "#3a4a6a"); tick(p, 340, 120);
  txt(p, "HIROSHIMA", 150, 196, 44, "#8a8498"); cross(p, 340, 196);
};
/** the certificate: both cities ticked: 420 x 280 */
const certificate = (p: Pen) => {
  p.poly([[10, 10], [410, 10], [410, 270], [10, 270]], "#fbf4d8", 9); txt(p, "RECOGNISED", 210, 52, 46, "#7a2820"); txt(p, "AS A SURVIVOR OF", 210, 94, 28, INKC);
  txt(p, "HIROSHIMA", 140, 156, 38, "#3a4a6a"); tick(p, 350, 156); txt(p, "NAGASAKI", 140, 218, 38, "#3a4a6a"); tick(p, 350, 218);
};
/** a satellite: 360 x 200 */
const satellite = (p: Pen) => {
  p.poly([[10, 10], [350, 10], [350, 190], [10, 190]], "#fbf4d8", 8);
  p.poly([[150, 70], [210, 70], [210, 130], [150, 130]], "#e0b650", 7);
  p.poly([[30, 90], [140, 90], [140, 110], [30, 110]], "#2b4fa8", 6); p.poly([[220, 90], [330, 90], [330, 110], [220, 110]], "#2b4fa8", 6);
  txt(p, "SATELLITES", 180, 160, 34, INKC);
};
/** a radar with nothing on it: 300 x 280 */
const radar = (p: Pen) => {
  p.poly([[10, 10], [290, 10], [290, 270], [10, 270]], "#fbf4d8", 8); p.ell(150, 120, 90, 90, "#1d8a5e", 8); p.ell(150, 120, 55, 55, "rgba(0,0,0,0)", 4); p.stroke([[150, 120], [215, 70]], 6, "#d8f4e0");
  txt(p, "RADAR: NOTHING", 150, 240, 22, INKC);
};
/** a crowd of missiles beside five: 420 x 260 */
const compare = (p: Pen) => {
  p.poly([[10, 10], [410, 10], [410, 250], [10, 250]], "#fbf4d8", 8);
  for (let i = 0; i < 24; i++) p.poly([[26 + (i % 8) * 24, 50 + Math.floor(i / 8) * 40], [40 + (i % 8) * 24, 50 + Math.floor(i / 8) * 40], [40 + (i % 8) * 24, 78 + Math.floor(i / 8) * 40], [26 + (i % 8) * 24, 78 + Math.floor(i / 8) * 40]], "#d4202a", 3);
  txt(p, "HUNDREDS", 110, 28, 26, INKC); txt(p, "VS", 250, 130, 30, "#7a2820");
  for (let i = 0; i < 5; i++) p.poly([[290 + i * 22, 100], [304 + i * 22, 100], [304 + i * 22, 130], [290 + i * 22, 130]], "#3a4a6a", 3);
  txt(p, "5", 345, 190, 60, "#3a4a6a");
};
/** the red button that was not his to press: 360 x 200 */
const noLaunch = (p: Pen) => {
  p.poly([[10, 10], [350, 10], [350, 190], [10, 190]], "#fbf4d8", 8); p.ell(110, 100, 56, 56, "#d4202a", 8); cross(p, 110, 100);
  txt(p, "CAN'T", 252, 70, 36, INKC); txt(p, "LAUNCH", 252, 122, 36, INKC);
};
/** a coin: 300 x 220 */
const reward = (cross2: boolean) => (p: Pen) => {
  p.poly([[10, 10], [290, 10], [290, 210], [10, 210]], "#fbf4d8", 8); p.ell(150, 100, 70, 70, "#e8c24a", 8); txt(p, "REWARD", 150, 100, 30, INKC);
  if (cross2) { p.stroke([[80, 30], [220, 170]], 14, "#d4202a"); p.stroke([[220, 30], [80, 170]], 14, "#d4202a"); }
};
/** the quote: 460 x 260 */
const quote = (p: Pen) => {
  p.poly([[10, 10], [450, 10], [450, 250], [10, 250]], "#fbf4d8", 8); txt(p, "\u201CI WAS SIMPLY", 230, 84, 50, INKC); txt(p, "DOING MY JOB.\u201D", 230, 150, 50, INKC);
  txt(p, "Stanislav Petrov", 230, 218, 28, "#7a2820");
};
/** sun, cloud, satellite and arrows: 420 x 260 */
const sunCloud = (p: Pen) => {
  p.poly([[10, 10], [410, 10], [410, 250], [10, 250]], "#fbf4d8", 8);
  star(p, 70, 70, 44, 24, 12, "#ffd25a"); p.ell(190, 150, 60, 30, "#ffffff", 7); p.ell(230, 135, 40, 26, "#ffffff", 7);
  p.poly([[330, 170], [380, 170], [380, 205], [330, 205]], "#e0b650", 6); p.stroke([[310, 188], [330, 188]], 6, "#2b4fa8"); p.stroke([[380, 188], [400, 188]], 6, "#2b4fa8");
  p.stroke([[100, 90], [160, 130]], 7, "#ffb020"); p.stroke([[240, 130], [320, 180]], 7, "#ffb020");
  txt(p, "SUN + HIGH CLOUDS", 210, 232, 26, INKC);
};

const POLE = 300; // pole length in drawing pixels below a board
const addFx = (id: number, f: number, out: Stage) => {
  const pop = (a: number, n = 5) => smooth((f - a) / n);
  /** an opaque board on a pole standing on the ground at base (nothing behind shows through it) */
  const board = (key: string, cw: number, ch: number, draw: (p: Pen) => void, base: V3, w: number, from: number) => {
    const k = 0.55 + 0.45 * pop(from, 5), H = (ch + POLE) * w / cw;
    out.fx.push({ key: key + "|pole", cw, ch: ch + POLE, draw: (p: Pen) => { p.stroke([[cw / 2, ch - 40], [cw / 2, ch + POLE]], 16, "#6a4a32"); draw(p); },
      x: base[0], y: base[1] + H * k / 2, z: base[2] + 0.05, w: w * k, h: H * k });
  };
  const beside = (p: V3, n = 1): V3 => [p[0] + SIDE * BX * n, p[1], p[2]];
  /** an opaque card floating in the air (no pole), centred at c */
  const air = (key: string, cw: number, ch: number, draw: (p: Pen) => void, c: V3, w: number, from: number) => {
    const k = 0.55 + 0.45 * pop(from, 5);
    out.fx.push({ key, cw, ch, draw, x: c[0], y: c[1], z: c[2], w: w * k, h: w * k * ch / cw });
  };
  if (id === 1) board("alarm", 360, 180, shout("ALARM!"), beside(MAN), 0.9, S[0].a);
  if (id === 2) board("us", 360, 180, lines2("AMERICA", "FIRED?", 56, 52), beside(MAN), 0.9, S[1].a);
  if (id === 3) board("duty", 360, 180, lines2("ONE MAN", "ON DUTY", 52, 52), beside(MAN), 0.9, S[2].a);
  if (id === 4) board("cal", 420, 260, calendar("26 SEPT", "1983"), beside(MAN), 0.9, S[3].a);
  if (id === 5) board("nm", 360, 180, lines2("STANISLAV", "PETROV", 46, 52), beside(MAN), 0.9, S[4].a);
  if (id === 6) board("bunk", 360, 180, lines2("BUNKER", "near Moscow", 56, 38), beside(MAN), 0.9, S[5].a);
  if (id === 7) board("sat", 360, 200, satellite, beside(MAN, 1.0), 1.0, S[6].a);
  if (id === 9) board("one", 360, 180, lines2("1", "MISSILE", 96, 40), beside(MAN), 0.9, S[8].a);
  if (id === 10) board("four", 360, 180, lines2("+ 4", "MORE", 90, 44), beside(MAN), 0.9, S[9].a);
  if (id === 11) board("nol", 360, 200, noLaunch, beside(MAN, 1.0), 1.0, S[10].a);
  if (id === 12) board("job", 360, 180, lines2("JOB:", "REPORT WARNINGS", 52, 27), beside(MAN, 1.0), 0.95, S[11].a);
  if (id === 13) board("q", 260, 260, burst("?"), beside(MAN), 0.8, S[12].a);
  if (id === 14) board("cmp", 420, 260, compare, beside(MAN, 1.0), 1.05, S[13].a);
  if (id === 15) board("rad", 300, 280, radar, beside(MAN), 0.9, S[14].a);
  if (id === 16) board("new", 360, 180, lines2("NEW SYSTEM", "not trusted", 40, 36), beside(MAN, 1.0), 0.95, S[15].a);
  if (id === 17) air("nm17", 360, 180, lines2("NOT", "MISSILES", 56, 52), [0, 11.8, 13.4], 7.0, S[16].a);
  if (id === 18) air("sun18", 360, 180, lines2("SUNLIGHT", "(just the sun)", 56, 34), [-22, 33, 57], 14, S[17].a);
  if (id === 19) air("dia19", 420, 260, sunCloud, [0, 11.8, 13.4], 8.6, S[18].a);
  if (id === 20 && f >= BOOM - 4) air("fl20", 260, 260, burst("!"), [0, 11.2, 13.4], 5.6, BOOM - 4);
  if (id === 21) out.fx.push({ key: "glint21", cw: 260, ch: 260, draw: burst(""), x: 2.3, y: 1.45, z: 2.6, w: 1.2, h: 1.2 });
  if (id === 21) board("wind", 360, 180, lines2("SUN OFF A", "WINDSCREEN", 40, 44), beside(MAN, 1.0), 0.9, S[20].a);
  if (id === 22) board("rep", 360, 180, lines2("REPRIMAND", "for paperwork", 46, 38), beside(MAN, 1.0), 0.95, S[21].a);
  if (id === 23) board("rw", 300, 220, reward(false), beside(MAN, 1.0), 0.95, S[22].a);
  if (id === 24) board("rw2", 300, 220, reward(true), beside(MAN, 1.0), 0.95, S[23].a);
  if (id === 25) board("y98", 360, 180, lines2("1998", "the world learns", 96, 28), beside(MAN, 1.0), 0.95, S[24].a);
  if (id === 26) air("quo", 460, 260, quote, [0.2, 2.35, -0.8], 1.8, S[25].a);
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
    const fo: FrontOpts = { mode: r.mode ?? (dir ? "stroll" : "stand"), expr: b.expr ?? "neutral", look: b.look ?? 0, blink, prop: b.prop ?? null, facing: b.facing ?? 0, tilt: b.tilt, headTilt: b.head,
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
