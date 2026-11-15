// The places of The Emu War: the North End street with the tank closing it and a streetcar on its rails, and a plain hearing room.
// Street houses come from the template; furniture is Kenney CC0. Signs are illustrative; the wave is animated in world.ts.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad, kitClone, Kit, house } from "./build";
import { ctex, rep, planksHD, beamHD, stoneHD, cobbleHD, grassHD } from "./paint";
import { twoTone } from "./shade";

const type = (g: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, col: string, font = "Georgia, serif") => {
  g.fillStyle = col; g.font = `900 ${size}px ${font}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y);
};
const wallTex = (key: string, cols: string[], patch = true, grout = "rgba(40,50,48,0.5)", bh = 64, bw = 128) => ctex(`wall|${key}`, 1024, 1024, (g, r) => {
  const rows = Math.ceil(1024 / bh), colsN = Math.ceil(1024 / bw) + 1;
  for (let row = 0; row < rows; row++) for (let c = -1; c < colsN; c++) {
    g.fillStyle = cols[Math.floor(r() * cols.length) % cols.length];
    g.fillRect(c * bw + (row % 2) * (bw / 2), row * bh, bw, bh);
  }
  g.strokeStyle = grout; g.lineWidth = 3;
  for (let row = 0; row <= rows; row++) {
    g.beginPath(); g.moveTo(0, row * bh); g.lineTo(1024, row * bh); g.stroke();
    for (let c = -1; c < colsN; c++) { const x = c * bw + (row % 2) * (bw / 2); g.beginPath(); g.moveTo(x, row * bh); g.lineTo(x, row * bh + bh); g.stroke(); }
  }
  for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(70,50,40,${0.04 + r() * 0.1})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 30 + r() * 90, 20 + r() * 60, r() * 3, 0, 7); g.fill(); }
  if (patch) { g.fillStyle = "rgba(255,226,92,0.42)"; g.beginPath(); g.moveTo(0, 560); g.lineTo(760, 170); g.lineTo(980, 170); g.lineTo(980, 330); g.lineTo(0, 840); g.closePath(); g.fill(); }
});
const sign = (key: string, w: number, h: number, px: number, bg: string, lines: [string, number, number, string][]) => {
  const W = Math.round(w * px), H = Math.round(h * px);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: ctex(`sign|${key}`, W, H, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = "#241726"; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10);
    for (const [s, y, size, col] of lines) type(g, s, W / 2, y, size, col);
  }), color: 0xe4e4e4 }));
  m.rotation.y = Math.PI;
  return m;
};
/** the office map: Portugal and Angola on one sheet, with a dotted line between them */
const mapTex = () => ctex("angolaMap", 800, 600, (g) => {
  g.fillStyle = "#ead9ad"; g.fillRect(0, 0, 800, 600);
  g.fillStyle = "#7fb7c9"; g.fillRect(24, 24, 752, 552);
  g.fillStyle = "#9cc279";
  g.beginPath(); g.moveTo(150, 90); g.lineTo(230, 80); g.lineTo(240, 150); g.lineTo(215, 230); g.lineTo(160, 236); g.lineTo(140, 160); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(470, 300); g.lineTo(640, 290); g.lineTo(690, 360); g.lineTo(660, 520); g.lineTo(520, 540); g.lineTo(480, 440); g.lineTo(440, 360); g.closePath(); g.fill();
  g.setLineDash([16, 14]); g.strokeStyle = "#b5302a"; g.lineWidth = 7; g.beginPath(); g.moveTo(230, 210); g.quadraticCurveTo(330, 330, 470, 390); g.stroke(); g.setLineDash([]);
  type(g, "PORTUGAL", 190, 270, 34, "#241726"); type(g, "ANGOLA", 570, 420, 46, "#241726");
  g.strokeStyle = "#241726"; g.lineWidth = 12; g.strokeRect(6, 6, 788, 588);
});
/** a patterned rug: field, border, a medallion, worn spots */
const rugTex = (key: string, field: string, border: string, motif: string) => ctex(`rug|${key}`, 1024, 704, (g, r) => {
  g.fillStyle = border; g.fillRect(0, 0, 1024, 704);
  g.fillStyle = field; g.fillRect(70, 70, 884, 564);
  g.strokeStyle = motif; g.lineWidth = 10; g.strokeRect(96, 96, 832, 512); g.strokeRect(30, 30, 964, 644);
  for (let i = 0; i < 26; i++) { g.fillStyle = motif; g.beginPath(); const x = 50 + (i % 13) * 77, y = i < 13 ? 50 : 654; g.moveTo(x, y - 14); g.lineTo(x + 14, y); g.lineTo(x, y + 14); g.lineTo(x - 14, y); g.fill(); }
  g.beginPath(); g.ellipse(512, 352, 190, 130, 0, 0, 7); g.fill(); g.fillStyle = field; g.beginPath(); g.ellipse(512, 352, 120, 80, 0, 0, 7); g.fill();
  g.fillStyle = motif; g.beginPath(); g.ellipse(512, 352, 50, 34, 0, 0, 7); g.fill();
  for (let i = 0; i < 2400; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.07})`; g.fillRect(r() * 1024, r() * 704, 3, 3); }
});
/** a window's view: sky, rooftops, chimneys */
const viewTex = (key: string, sky: string[], roof: string) => ctex(`view|${key}`, 512, 640, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 640); gr.addColorStop(0, sky[0]); gr.addColorStop(1, sky[1]); g.fillStyle = gr; g.fillRect(0, 0, 512, 640);
  for (let i = 0; i < 9; i++) { const x = i * 64 - 20, h = 180 + r() * 160; g.fillStyle = i % 2 ? roof : "#6d5a63"; g.fillRect(x, 640 - h, 70, h); g.fillStyle = "#4a3d48"; g.fillRect(x + 20, 640 - h - 40, 14, 40);
    for (let k = 0; k < 4; k++) { g.fillStyle = r() > 0.5 ? "#ffd27a" : "#3a3242"; g.fillRect(x + 10 + (k % 2) * 30, 640 - h + 30 + Math.floor(k / 2) * 50, 14, 22); } }
});
const clockTex = () => ctex("clock", 256, 256, (g) => {
  g.fillStyle = "#f4ecd6"; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = "#241726"; g.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; g.fillStyle = "#241726"; g.fillRect(128 + Math.sin(a) * 92 - 4, 128 - Math.cos(a) * 92 - 4, 8, 8); }
  g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 60); g.moveTo(128, 128); g.lineTo(178, 150); g.stroke();
});
const between = (a: THREE.Vector3, b: THREE.Vector3, r: number, seg = 10) => {
  const gm = new THREE.CylinderGeometry(r, r, a.distanceTo(b), seg);
  return gm.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5),
    new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()), V(1, 1, 1)));
};
const ground = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);
const T = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);

/** wide floor boards in a few warm tones with faint gaps: nothing finer than a few pixels, so it does not shimmer when the camera moves */
const softPlanks = (key: string, tones: string[]) => ctex(`softPlanks|${key}`, 1024, 1024, (g, r) => {
  const rows = 6, h = 1024 / rows;
  for (let i = 0; i < rows; i++) {
    let x = -r() * 300;
    while (x < 1024) { const w = 380 + r() * 360; g.fillStyle = tones[Math.floor(r() * tones.length) % tones.length]; g.fillRect(x, i * h, w, h); g.fillStyle = "rgba(70,40,25,0.22)"; g.fillRect(x, i * h, 3, h); x += w; }
    g.fillStyle = "rgba(70,40,25,0.28)"; g.fillRect(0, i * h, 1024, 4);
  }
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(120,70,40,${0.03 + r() * 0.05})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 60 + r() * 140, 6 + r() * 10, 0, 0, 7); g.fill(); }
});
/** a rug with a wide border and one ring: no diamonds or worn spots, which shimmer when the camera moves */
const softRug = (key: string, field: string, border: string, line: string) => ctex(`softRug|${key}`, 1024, 704, (g) => {
  g.fillStyle = border; g.fillRect(0, 0, 1024, 704);
  g.fillStyle = field; g.fillRect(90, 90, 844, 524);
  g.strokeStyle = line; g.lineWidth = 14; g.strokeRect(56, 56, 912, 592);
  g.fillStyle = line; g.beginPath(); g.ellipse(512, 352, 170, 120, 0, 0, 7); g.fill(); g.fillStyle = field; g.beginPath(); g.ellipse(512, 352, 112, 76, 0, 0, 7); g.fill();
  g.fillStyle = line; g.beginPath(); g.ellipse(512, 352, 44, 30, 0, 0, 7); g.fill();
});
/** the wall calendar: December 1963, the days crossed off from the 28th */
const calendarTex = () => ctex("calendar1963", 512, 640, (g) => {
  g.fillStyle = "#f6efdc"; g.fillRect(0, 0, 512, 640);
  g.fillStyle = "#b5302a"; g.fillRect(0, 0, 512, 110);
  type(g, "DECEMBER 1963", 256, 56, 52, "#fff4dc", "Arial, sans-serif");
  ["S", "M", "T", "W", "T", "F", "S"].forEach((d, i) => type(g, d, 40 + i * 72, 140, 30, "#241726", "Arial, sans-serif"));
  // 1 Dec 1963 was a Sunday
  for (let day = 1; day <= 31; day++) {
    const col = (day - 1 + 0) % 7, row = Math.floor((day - 1) / 7), x = 40 + col * 72, y = 200 + row * 76;
    type(g, String(day), x, y, 34, "#241726", "Arial, sans-serif");
    if (day >= 28) { g.strokeStyle = "#d4202a"; g.lineWidth = 8; g.beginPath(); g.moveTo(x - 26, y - 26); g.lineTo(x + 26, y + 26); g.moveTo(x + 26, y - 26); g.lineTo(x - 26, y + 26); g.stroke(); }
  }
  g.strokeStyle = "#241726"; g.lineWidth = 10; g.strokeRect(5, 5, 502, 630);
});
const clockFaceTex = () => ctex("clockFace", 256, 256, (g) => {
  g.fillStyle = "#f4ecd6"; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = "#241726"; g.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; g.fillStyle = "#241726"; g.fillRect(128 + Math.sin(a) * 92 - 4, 128 - Math.cos(a) * 92 - 4, 8, 8); }
});
const gymLinesTex = () => ctex("gymLines", 1024, 1024, (g) => {
  g.clearRect(0, 0, 1024, 1024); g.strokeStyle = "#f4efe6"; g.lineWidth = 10;
  g.strokeRect(60, 40, 904, 944); g.beginPath(); g.moveTo(60, 512); g.lineTo(964, 512); g.stroke();
  g.beginPath(); g.arc(512, 512, 120, 0, 7); g.stroke(); g.strokeRect(352, 40, 320, 300); g.beginPath(); g.arc(512, 340, 120, 0, Math.PI); g.stroke();
  g.strokeRect(352, 684, 320, 300); g.beginPath(); g.arc(512, 684, 120, Math.PI, 0); g.stroke();
});
const backglassTex = () => ctex("backglass", 512, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#2a1d6a"); gr.addColorStop(1, "#d4543a"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) { g.fillStyle = ["#ffe27a", "#ff7ab0", "#7ae0ff"][i % 3]; g.beginPath(); g.arc(r() * 512, r() * 512, 3 + r() * 9, 0, 7); g.fill(); }
  g.fillStyle = "#ffe27a"; g.beginPath(); g.arc(256, 300, 120, 0, 7); g.fill(); g.fillStyle = "#d4543a"; g.fillRect(120, 300, 272, 120);
  type(g, "SKY KING", 256, 90, 84, "#fff4dc", "Arial, sans-serif"); type(g, "PINBALL", 256, 170, 52, "#7ae0ff", "Arial, sans-serif");
  g.strokeStyle = "#241726"; g.lineWidth = 14; g.strokeRect(7, 7, 498, 498);
});
const fieldTex = () => ctex("pinField", 512, 768, (g, r) => {
  g.fillStyle = "#2a1d6a"; g.fillRect(0, 0, 512, 768);
  for (let i = 0; i < 14; i++) { g.fillStyle = ["#ffe27a", "#ff7ab0", "#7ae0ff"][i % 3]; g.beginPath(); g.arc(60 + r() * 392, 60 + r() * 520, 18 + r() * 24, 0, 7); g.fill(); g.strokeStyle = "#fff4dc"; g.lineWidth = 6; g.stroke(); }
  g.strokeStyle = "#fff4dc"; g.lineWidth = 10; g.beginPath(); g.moveTo(40, 600); g.lineTo(190, 700); g.moveTo(472, 600); g.lineTo(322, 700); g.stroke();
});
const boardTex = () => ctex("fairBoard", 512, 384, (g) => {
  g.fillStyle = "#f7f0dc"; g.fillRect(0, 0, 512, 384); g.strokeStyle = "#241726"; g.lineWidth = 10; g.strokeRect(5, 5, 502, 374);
  type(g, "SLEEP", 256, 90, 100, "#2f3d5a", "Arial, sans-serif"); g.fillStyle = "#d4202a"; g.fillRect(70, 150, 372, 12);
  for (let i = 0; i < 11; i++) { g.fillStyle = i < 3 ? "#e8a23a" : "#3f7fb5"; g.fillRect(50 + i * 38, 330 - (i + 2) * 12, 28, (i + 2) * 12); }
});

const wheatTex = () => ctex("wheatField", 1024, 1024, (g, r) => {
  g.fillStyle = "#c2b670"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "rgba(150,150,90,0.28)" : "rgba(220,205,130,0.28)"; g.fillRect(0, i * 128, 1024, 128); }   // wide soft rows, nothing fine
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(160,100,50,${0.05 + r() * 0.08})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 60 + r() * 140, 20 + r() * 50, 0, 0, 7); g.fill(); }
});

/** an emu: a shaggy brown body, a long blue-grey neck, a small head and beak, two long legs. Legs swing in world.ts. */
export const makeEmu = () => {
  const g = new THREE.Group();
  const fur = twoTone(new THREE.MeshLambertMaterial({ color: "#9a7050" })), neck = twoTone(new THREE.MeshLambertMaterial({ color: "#8aa4c4" })), leg = twoTone(new THREE.MeshLambertMaterial({ color: "#c0a088" }));
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10).scale(0.8, 0.85, 1.25), fur); body.position.y = 1.0; g.add(body);
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8).scale(0.9, 0.8, 0.9), fur); tail.position.set(0, 1.05, -0.62); g.add(tail);
  const neckG = new THREE.Group(); neckG.name = "neck"; neckG.position.set(0, 1.3, 0.5); g.add(neckG);
  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.9, 8).translate(0, 0.45, 0), neck); stalk.rotation.x = 0.35; neckG.add(stalk);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8).scale(0.9, 0.9, 1.4), neck); head.position.set(0, 0.92, 0.3); neckG.add(head);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 6).rotateX(Math.PI / 2), lam("beakP", () => ({ color: "#3a2a22" }))); beak.position.set(0, 0.9, 0.46); neckG.add(beak);
  for (const sx of [-1, 1]) {
    const lg = new THREE.Group(); lg.name = sx < 0 ? "legL" : "legR"; lg.position.set(sx * 0.2, 0.9, 0.0);
    const th = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.9, 6).translate(0, -0.45, 0), leg); lg.add(th);
    const ft = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.3).translate(0, -0.9, 0.08), leg); lg.add(ft);
    g.add(lg);
  }
  return g;
};
const luger = () => { // a Lewis gun on a tripod, pointing along +z: barrel with its cooling jacket, a flat pan magazine on top
  const g = new THREE.Group(), gm = lam("gunP", () => ({ color: "#4a4a58" })), gm2 = lam("gunP2", () => ({ color: "#6a6a78" }));
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.2, 10).rotateX(Math.PI / 2), gm2); barrel.position.set(0, 0.75, 0.45); g.add(barrel);
  const jacket = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.8, 10).rotateX(Math.PI / 2), gm); jacket.position.set(0, 0.75, 0.2); g.add(jacket);
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.5), gm); body.position.set(0, 0.75, -0.2); g.add(body);
  const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.07, 18), gm2); pan.position.set(0, 0.95, -0.05); g.add(pan);
  for (const a of [0, 2.1, 4.2]) { const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 6), gm); lg.position.set(Math.sin(a) * 0.25, 0.4, 0.1 + Math.cos(a) * 0.25); lg.rotation.set(Math.cos(a) * 0.3, 0, -Math.sin(a) * 0.3); g.add(lg); }
  return g;
};

export type Sets = {
  groups: Record<string, THREE.Group>;
  emus: THREE.Group[]; guns: THREE.Group[]; crates: THREE.Mesh[]; dam: THREE.Group; clockHands: THREE.Object3D[]; winDay: THREE.Object3D; winNight: THREE.Object3D;
};

export const buildSets = (root: THREE.Object3D, kit: Kit): Sets => {
  const groups: Record<string, THREE.Group> = {};
  const mk = (n: string) => { const g = new THREE.Group(); g.visible = false; root.add(g); groups[n] = g; return g; };
  const place = (g: THREE.Object3D, name: string, h: number, x: number, y: number, z: number, yaw = 0) => {
    const o = kitClone(kit, name, h);
    if (!o) throw new Error(`missing model ${name}`);
    o.position.set(x, y, z); o.rotation.y = yaw; g.add(o);
  };
  void place;
  const clockHands: THREE.Object3D[] = [];
  const field = mk("field"), b = new Batch();
  b.add(ground(-400, 400, -80, 600, 40, 60), lam("wheatP", () => ({ map: wheatTex() })));
  // a farm track and fence along the left, a shed, scrub
  b.add(ground(-1.6, 1.6, -80, 500, 1, 40, 0.03), lam("trackP", () => ({ color: "#b49a74" }))); // 3 cm above the field: at the same height the two floors fought each other and the ground flickered under the soldiers
  for (let z = -10; z < 120; z += 6) b.add(boxGeo(V(-8.1, 0, z - 0.05), V(-8.0, 1.2, z + 0.05), 1), lam("postP", () => ({ color: "#7a5a3a" })));
  b.add(boxGeo(V(-8.1, 0.9, -10), V(-8.0, 0.98, 120)), lam("postP", () => ({ color: "#7a5a3a" }))); b.add(boxGeo(V(-8.1, 0.5, -10), V(-8.0, 0.58, 120)), lam("postP", () => ({ color: "#7a5a3a" })));
  b.add(boxGeo(V(-22, 0, 40), V(-14, 3.2, 48), 2), lam("shedP", () => ({ color: "#b4784e" })));
  b.add(new THREE.ConeGeometry(7, 2.2, 4).rotateY(Math.PI / 4).scale(1.2, 1, 1), lam("shedRoofP", () => ({ color: "#8a8a98" })), new THREE.Matrix4().makeTranslation(-18, 4.3, 44));
  for (let i = 0; i < 28; i++) { const x = -90 + (i * 41) % 180, z = 80 + (i * 67) % 260; b.add(new THREE.SphereGeometry(1.6 + (i % 3) * 0.6, 8, 6).scale(1.4, 0.7, 1), lam("scrubP", () => ({ color: i % 2 ? "#6a8a4e" : "#8a7a4a" })), new THREE.Matrix4().makeTranslation(x, 0.5, z)); }
  for (let i = 0; i < 10; i++) { const x = 36 + (i * 17) % 44, z = 6 + (i * 13) % 40; b.add(new THREE.SphereGeometry(0.9 + (i % 3) * 0.3, 8, 6).scale(1.3, 0.8, 1), lam("scrubP2", () => ({ color: "#7a9a58" })), new THREE.Matrix4().makeTranslation(-x * 0.3 + 6, 0.35, z)); }
  b.build(field);
  // the dam: a bank of earth round a pool of water
  const dam = new THREE.Group();
  const bank = new THREE.Mesh(new THREE.TorusGeometry(6.0, 1.2, 8, 28).rotateX(Math.PI / 2).scale(1.2, 1, 1), lam("damBankP", () => ({ color: "#b68a56" }))); bank.position.y = 0.3; dam.add(bank);
  const water = new THREE.Mesh(new THREE.CircleGeometry(5.8, 28).rotateX(-Math.PI / 2).scale(1.2, 1, 1), new THREE.MeshBasicMaterial({ color: "#5aa8d8" })); water.position.y = 0.12; dam.add(water);
  dam.position.set(4, 0, 22); field.add(dam);
  const emus: THREE.Group[] = [];
  for (let i = 0; i < 72; i++) { const e = makeEmu(); e.visible = false; e.scale.setScalar(1.5 + 0.15 * ((i * 7) % 5) / 5); emus.push(e); field.add(e); }
  const guns = [luger(), luger()]; guns.forEach((g) => { g.visible = false; field.add(g); });
  const crates: THREE.Mesh[] = [];
  for (let i = 0; i < 10; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.35, 0.34), lam("crateAmmoP", () => ({ color: i % 2 ? "#8a7a4a" : "#7a6a3a" }))); c.visible = false; crates.push(c); field.add(c); }
  return { groups, emus, guns, crates, dam, clockHands, winDay: new THREE.Object3D(), winNight: new THREE.Object3D() };
};
