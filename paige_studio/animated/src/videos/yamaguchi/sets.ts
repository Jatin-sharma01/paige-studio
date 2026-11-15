// The places of The Man Who Survived Both Bombs (Short 13): a harbour city street, an office with a window, an air-raid shelter, and the blast cloud in the distance.
// Plain and respectful: the blast is a white flash and a cloud far away; nobody is shown hurt. The city is generic; signs and cards are illustrative.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad, kitClone, Kit } from "./build";
import { ctex, rep } from "./paint";

const ground = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);
const pave = () => ctex("paveP", 1024, 1024, (g, r) => {
  g.fillStyle = "#b7aa90"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 140; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "90,80,64" : "230,220,196"},${0.05 + r() * 0.1})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 20 + r() * 90, 6 + r() * 26, r() * 3, 0, 7); g.fill(); }
});
const officeWall = () => ctex("officeWall", 1024, 1024, (g, r) => {
  g.fillStyle = "#e4d9bf"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 24; i++) { g.fillStyle = `rgba(120,100,70,${0.03 + r() * 0.05})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 60 + r() * 120, 30 + r() * 60, 0, 0, 7); g.fill(); }
});
const plank = () => ctex("officeFloor", 512, 512, (g, r) => {
  g.fillStyle = "#9a7a54"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(60,40,20,${0.1 + r() * 0.1})`; g.fillRect(0, i * 64, 512, 4); }
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,230,180,${0.04 + r() * 0.05})`; g.fillRect(r() * 512, r() * 512, 60 + r() * 100, 6); }
});
const concrete = () => ctex("shelterWall", 1024, 1024, (g, r) => {
  g.fillStyle = "#7a7a86"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "40,40,52" : "170,170,184"},${0.05 + r() * 0.08})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 40 + r() * 120, 20 + r() * 50, 0, 0, 7); g.fill(); }
});

export type Sets = {
  groups: Record<string, THREE.Group>;
  clockHands: THREE.Object3D[]; winDay: THREE.Object3D; winNight: THREE.Object3D; policeSign: THREE.Object3D; birds: THREE.Group[];
  atom: THREE.Group;
};
const hash = (i: number, n: number) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };

export const buildSets = (root: THREE.Object3D, kit: Kit): Sets => {
  const groups: Record<string, THREE.Group> = {};
  const mk = (n: string) => { const g = new THREE.Group(); g.visible = false; root.add(g); groups[n] = g; return g; };
  const place = (g: THREE.Object3D, name: string, h: number, x: number, y: number, z: number, yaw = 0) => {
    const o = kitClone(kit, name, h);
    if (!o) throw new Error(`missing model ${name}`);
    o.position.set(x, y, z); o.rotation.y = yaw;
    o.traverse((c) => { if ((c as THREE.Mesh).isMesh) { c.castShadow = false; c.receiveShadow = true; } });
    g.add(o);
  };
  const dark = lam("yDark", () => ({ color: "#3a3a46" }));

  // ---- the harbour city: a street, rows of low houses with dark tiled roofs, water and hills behind, a crane ----
  const city = mk("city"), cb = new Batch();
  const paved = lam("paveL", () => ({ map: rep(pave(), 10, 10) })), road = lam("roadL", () => ({ color: "#7a7468" }));
  const wallA = lam("houseA", () => ({ color: "#e0d2b0" })), wallB = lam("houseB", () => ({ color: "#c8b898" })), wallC = lam("houseC", () => ({ color: "#d8c4b0" }));
  const roofA = lam("roofA", () => ({ color: "#4e4e60" })), roofB = lam("roofB", () => ({ color: "#6a4a42" }));
  const water = lam("yWater", () => ({ color: "#4a7f9a" })), hill = lam("yHill", () => ({ color: "#4f8a48" })), hill2 = lam("yHill2", () => ({ color: "#3e7a44" }));
  cb.add(ground(-260, 260, -40, 120, 40, 40), paved);
  cb.add(ground(-3.2, 3.2, -40, 120, 1, 14, 0.02), road);
  for (let i = 0; i < 70; i++) {
    const side = i % 2 ? 1 : -1, row = Math.floor(i / 2), z = 3 + row * 3.4 + hash(i, 1) * 1.2, x = side * (6 + hash(i, 2) * 3 + (row % 3) * 4.5), w = 2.6 + hash(i, 3) * 1.8, d = 2.6 + hash(i, 4) * 1.6, h = 2.4 + hash(i, 5) * 2.6;
    const wm = i % 3 === 0 ? wallA : i % 3 === 1 ? wallB : wallC;
    cb.add(boxGeo(V(x - w / 2, 0, z - d / 2), V(x + w / 2, h, z + d / 2)), wm);
    cb.add(new THREE.ConeGeometry(Math.max(w, d) * 0.78, 1.5, 4).rotateY(Math.PI / 4).translate(x, h + 0.75, z), i % 2 ? roofA : roofB);
  }
  cb.add(ground(-400, 400, 128, 400, 1, 1, -0.15), water);                       // the harbour
  for (let i = 0; i < 7; i++) cb.add(new THREE.ConeGeometry(34 + hash(i, 6) * 18, 30 + hash(i, 7) * 22, 12).translate(-190 + i * 62 + hash(i, 8) * 20, 14, 150 + hash(i, 9) * 40), i % 2 ? hill : hill2);   // hills
  cb.add(boxGeo(V(-18, 0, 112), V(-16, 14, 114)), dark); cb.add(boxGeo(V(-18, 13, 100), V(-16, 14.6, 116)), dark); cb.add(boxGeo(V(-18, 12, 100), V(-17.6, 14, 112)), dark); // a dock crane
  cb.build(city, false);
  // the blast cloud, far off: a stem and a cap of puffs (grows in world.ts)
  const atom = new THREE.Group(), ab = new Batch();
  const smokeA = lam("smokeA", () => ({ color: "#d9c3a8" })), smokeB = lam("smokeB", () => ({ color: "#bb9876" })), smokeC = lam("smokeC", () => ({ color: "#8c7a70" }));
  ab.add(new THREE.CylinderGeometry(3.4, 6.5, 60, 14).translate(0, 30, 0), smokeB);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283, r = 10 + hash(i, 1) * 5; ab.add(new THREE.SphereGeometry(1, 12, 9).scale(11, 8, 11).translate(Math.cos(a) * r, 64 + hash(i, 2) * 8, Math.sin(a) * r), i % 2 ? smokeA : smokeC); }
  ab.add(new THREE.SphereGeometry(1, 14, 10).scale(18, 12, 18).translate(0, 70, 0), smokeA);
  ab.add(new THREE.SphereGeometry(1, 12, 9).scale(15, 6, 15).translate(0, 54, 0), smokeC);
  ab.build(atom, false);
  atom.position.set(0, 0, 105); atom.visible = false;
  city.add(atom);

  // ---- the office: plain walls, a plank floor, a desk and chair, a bookcase, a window on the back wall ----
  const office = mk("office"), ob = new Batch();
  const W = 2.8, H = 2.7, D = 2.6;
  const wallM = lam("officeWallP", () => ({ map: officeWall() })), floorM = lam("officeFloorP", () => ({ map: rep(plank(), 3, 8) }));
  ob.add(quad(V(W, 0, D), V(-W, 0, D), V(-W, H, D), V(W, H, D), 1, 1), wallM);
  ob.add(quad(V(-W, 0, D), V(-W, 0, -30), V(-W, H, -30), V(-W, H, D), 6, 1), wallM);
  ob.add(quad(V(W, 0, -30), V(W, 0, D), V(W, H, D), V(W, H, -30), 6, 1), wallM);
  ob.add(ground(-W, W, -30, D, 1, 8), floorM);
  ob.add(quad(V(-W, H, D), V(W, H, D), V(W, H, -30), V(-W, H, -30), 1, 1), lam("officeCeil", () => ({ color: "#f1ede2" })));
  ob.build(office, false);
  place(office, "desk", 0.85, -1.9, 0, 1.6, Math.PI);
  place(office, "chairDesk", 1.0, -1.9, 0, 0.6, 0);
  place(office, "bookcaseClosed", 2.0, 2.2, 0, 2.2, Math.PI);
  place(office, "lampRoundFloor", 1.5, 2.3, 0, 0.2, 0);
  place(office, "pottedPlant", 1.0, -2.4, 0, -1.2, 0);
  const win = (col: string) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.4), new THREE.MeshBasicMaterial({ color: col })); m.rotation.y = Math.PI; m.position.set(0.1, 1.7, D - 0.03); office.add(m); return m; };
  const winDay = win("#bfdcf5"), winNight = win("#ffffff");
  winNight.position.z = D - 0.05; winNight.visible = false;
  const frame = new Batch(); const fr = lam("winFrame", () => ({ color: "#6a5a48" }));
  frame.add(boxGeo(V(-0.95, 1.0, D - 0.08), V(1.15, 1.06, D - 0.02)), fr); frame.add(boxGeo(V(-0.95, 2.34, D - 0.08), V(1.15, 2.4, D - 0.02)), fr);
  frame.add(boxGeo(V(-0.95, 1.0, D - 0.08), V(-0.89, 2.4, D - 0.02)), fr); frame.add(boxGeo(V(1.09, 1.0, D - 0.08), V(1.15, 2.4, D - 0.02)), fr); frame.add(boxGeo(V(0.1, 1.0, D - 0.08), V(0.16, 2.4, D - 0.02)), fr);
  frame.build(office, false);

  // ---- the air-raid shelter: low concrete room, two benches, one hanging lamp ----
  const shelter = mk("shelter"), sb = new Batch();
  const sw = lam("shelterWallP", () => ({ map: concrete() })), sf = lam("shelterFloor", () => ({ color: "#5a5a62" }));
  const SW = 2.4, SH = 2.2, SD = 2.4;
  sb.add(quad(V(SW, 0, SD), V(-SW, 0, SD), V(-SW, SH, SD), V(SW, SH, SD), 1, 1), sw);
  sb.add(quad(V(-SW, 0, SD), V(-SW, 0, -30), V(-SW, SH, -30), V(-SW, SH, SD), 6, 1), sw);
  sb.add(quad(V(SW, 0, -30), V(SW, 0, SD), V(SW, SH, SD), V(SW, SH, -30), 6, 1), sw);
  sb.add(ground(-SW, SW, -30, SD, 1, 8), sf);
  sb.add(quad(V(-SW, SH, SD), V(SW, SH, SD), V(SW, SH, -30), V(-SW, SH, -30), 1, 1), sw);
  sb.add(boxGeo(V(-0.04, 1.6, 0.4), V(0.04, SH, 0.48)), dark);
  sb.add(new THREE.SphereGeometry(0.16, 10, 8).translate(0, 1.5, 0.44), lam("shelterBulb", () => ({ color: "#ffe9a8" })));
  sb.build(shelter, false);
  place(shelter, "bench", 0.55, 1.5, 0, 1.7, Math.PI);
  place(shelter, "bench", 0.55, -1.5, 0, 1.7, Math.PI);

  return { groups, clockHands: [], winDay, winNight, policeSign: new THREE.Object3D(), birds: [], atom };
};
