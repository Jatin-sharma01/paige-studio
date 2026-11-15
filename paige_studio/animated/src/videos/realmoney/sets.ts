// The places of The Real Fake Money: one street (Lisbon by day, London for the printer, a night street for the locksmith),
// one office dressed three ways (Reis's desk, his bank, a money changer), the printing works with its press, and a court.
// Street houses come from the template; furniture is Kenney CC0. The signs are illustrative, not records.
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

export type Sets = {
  groups: Record<string, THREE.Group>;
  prison: THREE.Object3D; waterlow: THREE.Object3D; cottage: THREE.Group;
  map: THREE.Object3D; bankSign: THREE.Object3D; cambio: THREE.Object3D; contractDesk: THREE.Group;
  rollers: THREE.Object3D[]; stacks: THREE.Object3D[]; kiosk: THREE.Group; glows: THREE.Vector3[];
};

export const buildSets = (root: THREE.Object3D, kit: Kit): Sets => {
  const iron = twoTone(new THREE.MeshPhongMaterial({ color: "#3d414c", specular: "#8a8a8a", shininess: 60 }), 0.15);
  const steel = twoTone(new THREE.MeshPhongMaterial({ color: "#7d8590", specular: "#bbbbbb", shininess: 80 }), 0.15);
  const M = {
    wood: lam("woodP", () => ({ map: beamHD() })), cream: lam("creamP", () => ({ color: "#efe3c6" })), red: lam("redP", () => ({ color: "#a83a30" })),
    green: lam("greenP", () => ({ color: "#3f6a44" })), dark: lam("darkP", () => ({ color: "#2e2a36" })), trim: lam("trimP", () => ({ color: "#b98a52" })),
    notes: lam("notesP", () => ({ color: "#9fbf8f" })), paperEdge: lam("edgeP", () => ({ color: "#efe8d2" })), brass: lam("brassP", () => ({ color: "#d4a73c" })),
  };
  const groups: Record<string, THREE.Group> = {};
  const mk = (n: string) => { const g = new THREE.Group(); g.visible = false; root.add(g); groups[n] = g; return g; };
  const place = (g: THREE.Object3D, name: string, h: number, x: number, y: number, z: number, yaw = 0, shadow = true) => {
    const o = kitClone(kit, name, h);
    if (!o) throw new Error(`missing model ${name}`);
    o.position.set(x, y, z); o.rotation.y = yaw;
    o.traverse((c) => { if ((c as THREE.Mesh).isMesh) { c.castShadow = shadow; c.receiveShadow = true; } });
    g.add(o);
  };
  const roomGeo = (B: Batch, wall: THREE.Material, floor: THREE.Material, ceil: THREE.Material, w: number, h: number, d: number) => {
    B.add(quad(V(w, 0, d), V(-w, 0, d), V(-w, h, d), V(w, h, d), 1, 1), wall);
    B.add(quad(V(-w, 0, d), V(-w, 0, -30), V(-w, h, -30), V(-w, h, d), 3, 1), wall);
    B.add(quad(V(w, 0, -30), V(w, 0, d), V(w, h, d), V(w, h, -30), 3, 1), wall);
    B.add(ground(-w, w, -30, d, w / 2, (d + 30) / 4), floor);
    B.add(quad(V(-w, h, d), V(w, h, d), V(w, h, -30), V(-w, h, -30), 1, 1), ceil);
  };
  const ceil = lam("ceilP", () => ({ color: "#efe9dc" }));

  // ---- street: houses both sides, one building closing the street with steps; its sign changes with the city ----
  const street = mk("street"), s = new Batch();
  const cob = lam("cobP2", () => ({ map: cobbleHD() })), pave = lam("paveP", () => ({ map: stoneHD("paveP", ["#b4ab9c", "#aba293", "#bcb3a4", "#a39a8b"], "#7f7666") }));
  s.add(ground(-5.5, 5.5, -160, 80, 5, 60), cob);
  for (const sx of [-1, 1]) {
    s.add(sx < 0 ? boxGeo(V(-8.5, 0, -160), V(-5.5, 0.14, 80), 2) : boxGeo(V(5.5, 0, -160), V(8.5, 0.14, 80), 2), pave);
    s.add(sx < 0 ? ground(-200, -8.5, -200, 120, 40, 60) : ground(8.5, 200, -200, 120, 40, 60), lam("grassP", () => ({ map: rep(grassHD(), 6, 6) })));
  }
  let si = 0;
  for (let z = -92; z <= 44; z += 15.5) for (const sx of [-1, 1]) {
    house(s, sx * 14, z, sx > 0 ? -Math.PI / 2 : Math.PI / 2, 12.5, 10, 8.4 + (si % 3) * 1.4, si % 7); si++;
  }
  house(s, 0, 8.6, Math.PI, 13, 10, 11, 2);
  for (let i = 0; i < 3; i++) s.add(boxGeo(V(-3 + i * 0.3, 0, -0.1 - (2 - i) * 0.4), V(3 - i * 0.3, 0.16 * (i + 1), 3)), pave);
  for (let z = -46; z <= 30; z += 19) for (const sx of [-1, 1]) { s.add(between(V(sx * 6, 0.14, z - 7), V(sx * 6, 3.6, z - 7), 0.05, 8), iron); s.add(new THREE.CylinderGeometry(0.2, 0.13, 0.42, 8), M.cream, T(sx * 6, 3.8, z - 7)); }
  for (const [x, z] of [[3.9, -7], [-3.9, -7.5]] as const) s.add(boxGeo(V(x - 0.4, 0, z - 0.4), V(x + 0.4, 0.8, z + 0.4), 1), lam("crateP", () => ({ map: planksHD() })));
  s.build(street);
  const prison = sign("prison", 3.4, 0.9, 280, "#3a3a44", [["PRISON", 128, 120, "#efe7cf"]]); prison.position.set(0, 4.3, 3.4); street.add(prison);
  const waterlow = sign("waterlow", 4.8, 0.95, 280, "#2f3d5a", [["WATERLOW & SONS", 134, 70, "#f7e9b0"]]); waterlow.position.set(0, 4.3, 3.4); street.add(waterlow);
  // the house the locksmith's key opens
  const cottage = new THREE.Group(), cott = new Batch();
  cott.add(boxGeo(V(-3.6, 0, -3.8), V(0.4, 3, -1.2), 2, true), lam("cottP", () => ({ map: rep(wallTex("cott", ["#c9a27a", "#bd9770", "#d2ad85"], false), 1, 1) })));
  cott.add(new THREE.ConeGeometry(3.1, 1.7, 4).rotateY(Math.PI / 4).scale(1, 1, 0.68), M.red, T(-1.6, 3.85, -2.5));
  cott.add(boxGeo(V(-2, 0, -3.84), V(-1.2, 1.9, -3.8)), M.dark);
  cott.add(new THREE.SphereGeometry(0.06, 10, 8), M.brass, T(-1.32, 0.95, -3.87));
  cott.build(cottage); cottage.visible = false; street.add(cottage);

  // ---- office: Reis's desk, then his bank, then the money changer's counter ----
  const office = mk("office"), o = new Batch();
  const wall = lam("wallOfficeP", () => ({ map: wallTex("officeP", ["#c9a06e", "#c09766", "#d1a875", "#b98f5f"]) }));
  roomGeo(o, wall, lam("floorOfficeP", () => ({ map: rep(planksHD(), 2, 2) })), ceil, 5.5, 3.6, 2);
  o.build(office, false);
  const contractDesk = new THREE.Group(); office.add(contractDesk);
  place(contractDesk, "desk", 0.92, 0.6, 0, -0.7, Math.PI, false);
  place(office, "chairDesk", 1.15, 0.05, 0, 0.45, Math.PI, false);
  place(office, "bookcaseClosed", 2.3, 2.7, 0, 1.55, Math.PI, false);
  place(contractDesk, "lampSquareTable", 0.5, -0.8, 0.92, -0.85, 0, false);
  place(office, "sideTableDrawers", 0.8, -1.5, 0, 1.55, Math.PI, false);
  place(office, "pottedPlant", 0.8, -1.5, 0.8, 1.55, 0, false);
  place(office, "coatRackStanding", 1.9, 2.3, 0, 0.3, 0, false);
  // dressing: rug, panelling, a window onto the rooftops, a clock, books, lamps, papers on the desk
  const od = new Batch();
  od.add(ground(-1.9, 2.1, -3.2, 0.9, 1, 1, 0.006), lam("rugP", () => ({ map: rugTex("office", "#8a2f2a", "#2f3d5a", "#d9b23a") })));
  od.add(boxGeo(V(-5.5, 0, 1.92), V(5.5, 1.15, 1.99)), lam("panelP", () => ({ map: rep(beamHD(), 4, 1), color: "#8a6040" })));
  od.add(boxGeo(V(-5.5, 1.15, 1.88), V(5.5, 1.22, 1.99)), M.trim);
  for (const sx of [-1, 1]) od.add(boxGeo(V(sx * 5.42 - 0.07, 0, -6), V(sx * 5.42 + 0.07, 1.15, 1.9)), lam("panelP2", () => ({ map: rep(beamHD(), 4, 1), color: "#8a6040" })));
  od.add(boxGeo(V(-3.75, 1.35, 1.9), V(-2.05, 3.25, 1.98)), M.trim);
  od.add(boxGeo(V(-2.94, 1.35, 1.86), V(-2.86, 3.25, 1.9)), M.trim); od.add(boxGeo(V(-3.75, 2.26, 1.86), V(-2.05, 2.34, 1.9)), M.trim);
  od.add(boxGeo(V(0.2, 0.925, -0.95), V(0.75, 0.94, -0.6)), M.paperEdge); od.add(boxGeo(V(0.25, 0.94, -0.9), V(0.7, 0.955, -0.62)), M.cream);
  od.add(new THREE.CylinderGeometry(0.05, 0.06, 0.09, 12), M.dark, T(1.05, 0.97, -0.75));
  od.build(office, false);
  const view = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 1.76), new THREE.MeshBasicMaterial({ map: viewTex("office", ["#9cc6ec", "#f2d6a6"], "#8a5a50") }));
  view.rotation.y = Math.PI; view.position.set(-2.9, 2.3, 1.895); office.add(view);
  const clock = new THREE.Mesh(new THREE.CircleGeometry(0.32, 32), new THREE.MeshBasicMaterial({ map: clockTex(), color: 0xe8e8e8 }));
  clock.rotation.y = Math.PI; clock.position.set(2.6, 2.85, 1.9); office.add(clock);
  place(office, "bookcaseOpen", 2.0, -4.6, 0, 1.4, Math.PI, false);
  for (const yy of [0.62, 1.12, 1.6]) place(office, "books", 0.3, -4.6, yy, 1.45, Math.PI, false);
  place(office, "lampRoundFloor", 1.7, -1.3, 0, 1.2, 0, false);
  place(office, "lampWall", 0.4, 1.6, 2.1, 1.9, Math.PI, false);
  place(office, "plantSmall1", 0.32, 1.2, 0.92, -0.55, 0, false);
  place(office, "bookcaseClosedDoors", 2.1, 4.4, 0, 1.5, Math.PI, false);
  const map =new THREE.Mesh(new THREE.PlaneGeometry(2, 1.5), new THREE.MeshBasicMaterial({ map: mapTex(), color: 0xe8e8e8 }));
  map.rotation.y = Math.PI; map.position.set(0.5, 2.25, 1.95); office.add(map);
  const bankSign = sign("bam", 3.2, 1.1, 280, "#2f4a3a", [["BANCO ANGOLA", 110, 92, "#f7e9b0"], ["E METRÓPOLE", 220, 80, "#f7e9b0"]]); bankSign.position.set(0.5, 2.3, 1.95); office.add(bankSign);
  const cambio = sign("cambio", 2.6, 0.9, 280, "#7a2820", [["CÂMBIO", 128, 130, "#f7e9b0"]]); cambio.position.set(0.5, 2.4, 1.95); office.add(cambio);

  // ---- printing works: brick hall, two presses with turning rollers, stacks of finished notes ----
  const works = mk("works"), w = new Batch();
  const brick = lam("brickP", () => ({ map: rep(wallTex("works", ["#b9785c", "#ad6c52", "#c48266", "#a1644b"], false, "rgba(60,40,32,0.5)"), 2, 1) }));
  roomGeo(w, brick, lam("floorWorksP", () => ({ map: stoneHD("worksFloor", ["#9a9184", "#918878", "#a39a8b"], "#6f6658") })), lam("ceilWorksP", () => ({ color: "#9a8474" })), 9, 6.5, 4);
  for (const x of [-6, 0, 6]) w.add(boxGeo(V(x - 0.25, 0, 3.4), V(x + 0.25, 6.5, 4)), M.wood);
  for (const x of [-4.5, 4.5]) for (const y of [2.6, 4.6]) { w.add(boxGeo(V(x - 1.1, y - 0.1, 3.9), V(x + 1.1, y + 1.5, 3.95)), M.dark); w.add(boxGeo(V(x - 0.04, y, 3.85), V(x + 0.04, y + 1.4, 3.88)), M.dark); }
  const rollers: THREE.Object3D[] = [];
  const press = (x: number, z: number) => {
    const g = new THREE.Group(), b = new Batch();
    b.add(boxGeo(V(-1.4, 0, -0.8), V(1.4, 1.0, 0.8), 0, true), iron);                 // base
    for (const sx of [-1, 1]) b.add(boxGeo(V(sx * 1.25 - 0.12, 1.0, -0.7), V(sx * 1.25 + 0.12, 2.3, 0.7), 0, true), iron); // side frames
    b.add(boxGeo(V(-1.4, 0.95, -1.9), V(1.4, 1.05, -0.8), 0, true), M.wood);           // feed table
    b.add(boxGeo(V(-0.9, 1.05, -1.7), V(0.9, 1.18, -1.0)), M.paperEdge);             // paper waiting
    b.add(boxGeo(V(-1.4, 0.7, 0.8), V(1.4, 0.8, 1.9), 0, true), M.wood);              // delivery table
    b.add(boxGeo(V(-0.85, 0.8, 1.0), V(0.85, 0.98, 1.7)), M.notes);                  // printed sheets
    b.build(g);
    for (const [y, zz, r] of [[1.75, -0.15, 0.42], [1.45, 0.45, 0.3]] as const) {
      const rl = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 2.4, 24).rotateZ(Math.PI / 2), steel);
      rl.position.set(0, y, zz); rl.castShadow = true; g.add(rl); rollers.push(rl);
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.06, r * 1.7, 0.08), iron); spoke.position.set(1.3, 0, 0); rl.add(spoke);
    }
    const fly = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.07, 10, 32).rotateY(Math.PI / 2), iron); fly.position.set(1.5, 1.75, -0.15); g.add(fly); rollers.push(fly);
    const hub = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.5, 0.08), iron); fly.add(hub);
    g.position.set(x, 0, z); works.add(g);
  };
  press(0, 1.2); press(-5.2, 1.6);
  const stacks: THREE.Object3D[] = [];
  for (const [x, z] of [[2.7, -0.6], [3.5, 0.2], [2.9, 0.9], [-2.6, -0.4], [-3.3, 0.6]] as const) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1, 0.45).translate(0, 0.5, 0), M.notes);
    st.position.set(x, 0, z); st.castShadow = true; works.add(st); stacks.push(st);
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1, 0.47).translate(0, 0.5, 0).scale(1, 0.08, 1), M.paperEdge); band.position.y = 0.46; st.add(band);
  }
  // dressing: a line shaft under the roof driving the presses by belts, girders, pipes, paper rolls, crates and barrels
  w.add(between(V(-9, 5.3, 1.4), V(9, 5.3, 1.4), 0.09, 12), steel);
  for (const x of [-5.2, 0]) { w.add(boxGeo(V(x + 1.42, 1.75, -0.2), V(x + 1.5, 5.3, -0.1)), M.dark); w.add(boxGeo(V(x + 1.52, 1.75, 0.0), V(x + 1.6, 5.3, 0.1)), M.dark); }
  for (const z of [-6, -2, 2]) w.add(boxGeo(V(-9, 6.1, z - 0.18), V(9, 6.5, z + 0.18)), iron);
  for (const y of [0.4, 0.75]) w.add(between(V(-9, y + 1.8, 3.85), V(9, y + 1.8, 3.85), 0.07, 8), lam("pipeP", () => ({ color: "#7a4a32" })));
  for (const [x, z] of [[-7.6, -1.5], [-7.6, -0.2], [-7.0, 1.2], [7.4, -2.6], [7.9, -1.2]] as const) w.add(new THREE.CylinderGeometry(0.42, 0.42, 1.3, 20).rotateZ(Math.PI / 2), M.paperEdge, T(x, 0.42, z));
  for (const [x, z] of [[6.6, 2.6], [7.4, 2.4], [7.0, 3.2]] as const) w.add(new THREE.CylinderGeometry(0.35, 0.32, 0.95, 16).translate(0, 0.47, 0), lam("barrelP", () => ({ map: beamHD() })), T(x, 0, z));
  for (const [x, z, sz] of [[-7.4, 2.8, 0.9], [-6.5, 3.1, 0.7], [-7.0, 2.7, 0.55]] as const) w.add(boxGeo(V(x - sz / 2, 0, z - sz / 2), V(x + sz / 2, sz, z + sz / 2), 1), lam("crateW", () => ({ map: planksHD() })));
  w.add(ground(-2.2, 2.2, -1.2, 0.2, 1, 1, 0.006), lam("oilP", () => ({ color: "#6f6658", transparent: true, opacity: 0.5 })));
  w.build(works, false);
  const clock2 = new THREE.Mesh(new THREE.CircleGeometry(0.55, 32), new THREE.MeshBasicMaterial({ map: clockTex(), color: 0xe8e8e8 }));
  clock2.rotation.y = Math.PI; clock2.position.set(3.2, 4.2, 3.94); works.add(clock2);
  const wview = new THREE.Mesh(new THREE.PlaneGeometry(2, 1.4), new THREE.MeshBasicMaterial({ map: viewTex("works", ["#a8cdef", "#e9dcc0"], "#7d4c38") }));
  for (const x of [-4.5, 4.5]) for (const y of [3.3, 5.3]) { const v2 = wview.clone(); v2.rotation.y = Math.PI; v2.position.set(x, y, 3.885); works.add(v2); }
  const wsign = sign("worksSign", 4.2, 0.8, 280, "#2f3d5a", [["WATERLOW & SONS", 112, 70, "#f7e9b0"]]); wsign.position.set(0, 5.2, 3.9); works.add(wsign);
  for (const x of [-3, 3]) { const lamp = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.4, 16, 1, true), iron); lamp.position.set(x, 4.8, 0.5); works.add(lamp); w.add(between(V(x, 5, 0.5), V(x, 6.5, 0.5), 0.02, 5), iron); }
  place(works, "cardboardBoxClosed", 0.55, 4.2, 0, -1.4, 0.4);
  place(works, "bench", 0.8, 4.6, 0, -2.8, 0.3, false);

  // ---- court ----
  const court = mk("court"), c = new Batch();
  const cwall = lam("wallCourtP", () => ({ map: wallTex("courtP", ["#7a5a6a", "#705262", "#836272"], false, "rgba(30,20,30,0.45)") }));
  roomGeo(c, cwall, lam("floorCourtP", () => ({ map: rep(planksHD(), 2, 2) })), ceil, 7, 5.4, 3);
  c.add(boxGeo(V(-3.4, 0, 0.6), V(3.4, 1.5, 1.8), 0, true), M.wood);
  c.add(boxGeo(V(-3.5, 1.5, 0.5), V(3.5, 1.6, 1.9), 0, true), M.trim);
  c.add(boxGeo(V(-1.1, 1.5, 1.8), V(1.1, 4.2, 2.1), 0, true), M.red);
  for (const x of [-4.4, 4.4]) c.add(new THREE.CylinderGeometry(0.34, 0.34, 5.4, 18).translate(0, 2.7, 0), M.cream, T(x, 0, 2.4));
  c.add(boxGeo(V(2.1, 0, -1.2), V(3.4, 1.05, -0.9), 0, true), M.wood);
  c.build(court, false);
  const tri = sign("tribunal", 3.4, 0.8, 280, "#f7f0dc", [["TRIBUNAL", 114, 90, "#241726"]]); tri.position.set(0, 4.72, 2.9); court.add(tri);
  place(court, "bench", 0.8, -2.6, 0, -2.2, 0, false); place(court, "bench", 0.8, 2.6, 0, -3.2, 0, false);


  // ---- the money changer's kiosk on the night street (shown only in its shot): a booth with a lit window and sign ----
  const kiosk = new THREE.Group(), kb = new Batch();
  const kx = 2.6, kz = -3, kw = 1.2, kd = 0.8;
  const green = lam("kioskP", () => ({ color: "#2f5a44" }));
  kb.add(boxGeo(V(kx - kw, 0.14, kz - kd), V(kx + kw, 1.05, kz + kd), 1, true), green);                       // counter wall
  kb.add(boxGeo(V(kx - kw - 0.05, 1.05, kz - kd - 0.12), V(kx + kw + 0.05, 1.12, kz + kd), 0, true), M.wood);  // counter top
  for (const sx of [-1, 1]) kb.add(boxGeo(V(kx + sx * kw - 0.12, 1.05, kz - kd), V(kx + sx * kw + 0.12, 2.6, kz + kd), 0, true), green);
  kb.add(boxGeo(V(kx - kw, 1.05, kz + kd - 0.1), V(kx + kw, 2.6, kz + kd), 0, true), green);                  // back wall
  kb.add(boxGeo(V(kx - kw - 0.25, 2.6, kz - kd - 0.3), V(kx + kw + 0.25, 2.78, kz + kd + 0.1), 0, true), M.dark); // roof
  kb.add(boxGeo(V(kx - kw - 0.05, 2.4, kz - kd - 0.06), V(kx + kw + 0.05, 2.6, kz - kd)), M.trim);
  kb.build(kiosk);
  const inner = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.5), new THREE.MeshBasicMaterial({ map: viewTex("kioskBack", ["#e8b56a", "#c98a4a"], "#8a5a3a"), color: new THREE.Color(1.1, 0.95, 0.75) }));
  inner.rotation.y = Math.PI; inner.position.set(kx, 1.82, kz + kd - 0.12); kiosk.add(inner);
  const ks = sign("kioskSign", 2.2, 0.55, 300, "#7a2820", [["CÂMBIO", 84, 96, "#ffe9a8"]]); ks.position.set(kx, 3.05, kz - kd - 0.32); kiosk.add(ks);
  kiosk.visible = false; street.add(kiosk);
  const glows: THREE.Vector3[] = [];
  for (let z = -46; z <= 30; z += 19) for (const sx of [-1, 1]) glows.push(V(sx * 6, 3.85, z - 7));

  // ---- the Bank of Portugal's vault: stone room, round vault door, shelves of money bags, one lamp over the table ----
  const vault = mk("vault"), vb = new Batch();
  const stone = lam("vaultStoneP", () => ({ map: rep(stoneHD("vaultStone", ["#8d8a96", "#84818c", "#96939f", "#7c7984"], "#55525c"), 2, 1) }));
  roomGeo(vb, stone, lam("vaultFloorP", () => ({ map: rep(stoneHD("vaultFloor", ["#a39a8b", "#9a9184", "#aba293", "#918878"], "#6f6658"), 3, 3) })), lam("vaultCeilP", () => ({ color: "#4a4652" })), 6, 3.6, 2.4);
  const door = new THREE.Group();
  const steelD = twoTone(new THREE.MeshPhongMaterial({ color: "#a7adb6", specular: "#ffffff", shininess: 90 }), 0.15);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.32, 48).rotateX(Math.PI / 2), steelD); door.add(disc);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.12, 12, 48), iron); door.add(rim);
  for (let i = 0; i < 3; i++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.3, 0.08), M.brass); sp.rotation.z = (i / 3) * Math.PI; sp.position.z = -0.24; door.add(sp); }
  const hubV = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.2, 20).rotateX(Math.PI / 2), M.brass); hubV.position.z = -0.24; door.add(hubV);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283, bolt = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), M.brass); bolt.position.set(Math.cos(a) * 1.18, Math.sin(a) * 1.18, -0.17); door.add(bolt); }
  door.position.set(-2.4, 1.6, 2.2); door.rotation.y = 0.5; vault.add(door);
  for (const x of [2.0, 4.2]) {
    vb.add(boxGeo(V(x - 0.9, 0, 1.7), V(x + 0.9, 3.0, 2.3), 1, true), M.wood);
    for (const y of [0.55, 1.3, 2.05]) {
      vb.add(boxGeo(V(x - 0.85, y - 0.05, 1.6), V(x + 0.85, y, 2.2)), M.trim);
      for (let k = 0; k < 4; k++) vb.add(new THREE.SphereGeometry(0.2, 12, 10).scale(1, 1.15, 0.9), lam("moneyBagP", () => ({ color: "#c9a668" })), T(x - 0.6 + k * 0.4, y + 0.22, 1.9));
    }
  }
  vb.add(boxGeo(V(-0.9, 0, -1.6), V(0.9, 0.86, -0.7), 1, true), M.wood);                                   // inspection table
  vb.add(boxGeo(V(-0.95, 0.86, -1.65), V(0.95, 0.92, -0.65), 0, true), lam("feltP", () => ({ color: "#2f5a44" })));
  for (let i = 0; i < 4; i++) vb.add(boxGeo(V(-0.7 + i * 0.32, 0.92, -1.35 + (i % 2) * 0.12), V(-0.45 + i * 0.32, 0.935, -1.2 + (i % 2) * 0.12)), M.notes);
  vb.build(vault, false);
  place(vault, "lampSquareTable", 0.5, 0.65, 0.92, -1.0, 0, false);
  place(vault, "bookcaseClosedDoors", 2.0, -5.0, 0, 1.6, Math.PI, false);
  const vlamp = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.35, 16, 1, true), iron); vlamp.position.set(0, 2.9, -1.1); vault.add(vlamp);
  const vcord = new THREE.Mesh(between(V(0, 3.05, -1.1), V(0, 3.6, -1.1), 0.015, 5), iron); vault.add(vcord);
  const vtag = sign("vaultSign", 2.6, 0.6, 280, "#2f3d5a", [["BANCO DE PORTUGAL", 92, 70, "#f7e9b0"]]); vtag.position.set(2.8, 3.25, 2.3); vault.add(vtag);

  return { groups, prison, waterlow, cottage, map, bankSign, cambio, contractDesk, rollers, stacks, kiosk, glows };
};
