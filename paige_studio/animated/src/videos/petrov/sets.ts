// The places of The Man Who Ignored the Alarm (Short 14): a control room with a big screen, the sky above the clouds with a satellite and the sun,
// and a plain street with a car. Plain and respectful: nobody is shown hurt. The rooms and the street are generic; cards are illustrative.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad, kitClone, Kit } from "./build";
import { ctex, rep } from "./paint";

const ground = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);
const pave = () => ctex("paveP", 1024, 1024, (g, r) => {
  g.fillStyle = "#b7aa90"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 140; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "90,80,64" : "230,220,196"},${0.05 + r() * 0.1})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 20 + r() * 90, 6 + r() * 26, r() * 3, 0, 7); g.fill(); }
});
const bunkerWall = () => ctex("bunkerWall", 1024, 1024, (g, r) => {
  g.fillStyle = "#8fa296"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 24; i++) { g.fillStyle = `rgba(40,70,60,${0.04 + r() * 0.06})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 60 + r() * 120, 30 + r() * 60, 0, 0, 7); g.fill(); }
  g.fillStyle = "rgba(30,50,44,0.35)"; g.fillRect(0, 640, 1024, 8);
});
const floorTex = () => ctex("bunkerFloor", 512, 512, (g, r) => {
  g.fillStyle = "#6f7d74"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(30,40,34,${0.1 + r() * 0.1})`; g.fillRect(0, i * 64, 512, 4); }
  for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(230,240,230,${0.04 + r() * 0.05})`; g.fillRect(r() * 512, r() * 512, 60 + r() * 100, 6); }
});

export type Sets = {
  groups: Record<string, THREE.Group>;
  clockHands: THREE.Object3D[]; winDay: THREE.Object3D; winNight: THREE.Object3D; policeSign: THREE.Object3D; birds: THREE.Group[];
  atom: THREE.Group; glint: THREE.Object3D;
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
  const dark = lam("pDark", () => ({ color: "#3a3a46" }));

  // ---- a plain street with a car (the sun-off-a-windscreen picture) ----
  const city = mk("city"), cb = new Batch();
  const paved = lam("paveL", () => ({ map: rep(pave(), 10, 10) })), road = lam("roadL", () => ({ color: "#7a7468" }));
  const wallA = lam("houseA", () => ({ color: "#e0d2b0" })), wallB = lam("houseB", () => ({ color: "#c8b898" })), wallC = lam("houseC", () => ({ color: "#d8c4b0" }));
  const roofA = lam("roofA", () => ({ color: "#8a4e50" })), roofB = lam("roofB", () => ({ color: "#6a4a42" }));
  const hill = lam("pHill", () => ({ color: "#4f8a48" })), hill2 = lam("pHill2", () => ({ color: "#3e7a44" }));
  cb.add(ground(-260, 260, -40, 120, 40, 40), paved);
  cb.add(ground(-3.2, 3.2, -40, 120, 1, 14, 0.02), road);
  for (let i = 0; i < 70; i++) {
    const side = i % 2 ? 1 : -1, row = Math.floor(i / 2), z = 6 + row * 3.4 + hash(i, 1) * 1.2, x = side * (7 + hash(i, 2) * 3 + (row % 3) * 4.5), w = 2.6 + hash(i, 3) * 1.8, d = 2.6 + hash(i, 4) * 1.6, h = 2.4 + hash(i, 5) * 2.6;
    const wm = i % 3 === 0 ? wallA : i % 3 === 1 ? wallB : wallC;
    cb.add(boxGeo(V(x - w / 2, 0, z - d / 2), V(x + w / 2, h, z + d / 2)), wm);
    cb.add(new THREE.ConeGeometry(Math.max(w, d) * 0.78, 1.5, 4).rotateY(Math.PI / 4).translate(x, h + 0.75, z), i % 2 ? roofA : roofB);
  }
  for (let i = 0; i < 7; i++) cb.add(new THREE.ConeGeometry(34 + hash(i, 6) * 18, 30 + hash(i, 7) * 22, 12).translate(-190 + i * 62 + hash(i, 8) * 20, 14, 150 + hash(i, 9) * 40), i % 2 ? hill : hill2);
  // the car: long side towards the camera's left, nose towards the lens, a bright windscreen
  const carBody = lam("carBody", () => ({ color: "#3a68b8" })), carTop = lam("carTop", () => ({ color: "#2f549a" })), tyre = lam("carTyre", () => ({ color: "#1f1f26" }));
  cb.add(boxGeo(V(1.6, 0.25, 2.4), V(3.0, 0.95, 5.4)), carBody);
  cb.add(boxGeo(V(1.7, 0.95, 3.1), V(2.9, 1.5, 4.7)), carTop);
  for (const [x, z] of [[1.55, 2.9], [3.05, 2.9], [1.55, 4.9], [3.05, 4.9]]) cb.add(new THREE.CylinderGeometry(0.34, 0.34, 0.2, 14).rotateZ(Math.PI / 2).translate(x, 0.34, z), tyre);
  cb.build(city, false);
  const wind = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.5), new THREE.MeshBasicMaterial({ color: "#f4fbff" }));
  wind.rotation.y = Math.PI; wind.position.set(2.3, 1.22, 3.08); city.add(wind);

  // ---- the control room: grey-green walls, a big screen on the back wall (green, then red), desks ----
  const bunker = mk("bunker"), ob = new Batch();
  const W = 2.8, H = 2.7, D = 2.6;
  const wallM = lam("bunkerWallP", () => ({ map: bunkerWall() })), floorM = lam("bunkerFloorP", () => ({ map: rep(floorTex(), 3, 8) }));
  ob.add(quad(V(W, 0, D), V(-W, 0, D), V(-W, H, D), V(W, H, D), 1, 1), wallM);
  ob.add(quad(V(-W, 0, D), V(-W, 0, -30), V(-W, H, -30), V(-W, H, D), 6, 1), wallM);
  ob.add(quad(V(W, 0, -30), V(W, 0, D), V(W, H, D), V(W, H, -30), 6, 1), wallM);
  ob.add(ground(-W, W, -30, D, 1, 8), floorM);
  ob.add(quad(V(-W, H, -30), V(W, H, -30), V(W, H, D), V(-W, H, D), 1, 1), lam("bunkerCeil", () => ({ color: "#7d8a82" })));
  ob.build(bunker, false);
  place(bunker, "desk", 0.85, -1.9, 0, 1.6, Math.PI);
  place(bunker, "chairDesk", 1.0, -1.9, 0, 0.6, 0);
  place(bunker, "desk", 0.85, 1.9, 0, 1.6, Math.PI);
  place(bunker, "chairDesk", 1.0, 1.9, 0, 0.6, 0);
  place(bunker, "lampRoundFloor", 1.5, 2.4, 0, 0.2, 0);
  place(bunker, "pottedPlant", 1.0, -2.4, 0, -1.2, 0);
  const win = (col: string) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.4), new THREE.MeshBasicMaterial({ color: col })); m.rotation.y = Math.PI; m.position.set(0.1, 1.7, D - 0.03); bunker.add(m); return m; };
  const winDay = win("#1d8a5e"), winNight = win("#ff2418");
  winNight.position.z = D - 0.05; winNight.visible = false;
  const frame = new Batch(); const fr = lam("scrFrame", () => ({ color: "#2a2a30" }));
  frame.add(boxGeo(V(-0.95, 0.98, D - 0.08), V(1.15, 1.06, D - 0.02)), fr); frame.add(boxGeo(V(-0.95, 2.34, D - 0.08), V(1.15, 2.42, D - 0.02)), fr);
  frame.add(boxGeo(V(-0.95, 0.98, D - 0.08), V(-0.87, 2.42, D - 0.02)), fr); frame.add(boxGeo(V(1.07, 0.98, D - 0.08), V(1.15, 2.42, D - 0.02)), fr);
  frame.build(bunker, false);

  // ---- the sky above the clouds: a cloud deck, a satellite, the sun ----
  const sky = mk("sky"), sb = new Batch();
  const cloudM = lam("deckCloud", () => ({ color: "#f6f8fd" })), cloudS = lam("deckCloudS", () => ({ color: "#c9d6ee" })), deck = lam("deckGround", () => ({ color: "#a9bfe0" }));
  sb.add(ground(-400, 400, -60, 400, 1, 1, -3), deck);
  for (let i = 0; i < 90; i++) sb.add(new THREE.SphereGeometry(1, 12, 9).scale(7 + hash(i, 1) * 9, 1.8 + hash(i, 2) * 2.4, 6 + hash(i, 3) * 8).translate(-80 + hash(i, 4) * 160, -1 + hash(i, 5) * 2.2, 8 + hash(i, 6) * 120), i % 3 ? cloudM : cloudS);
  const gold = lam("satGold", () => ({ color: "#ffe9a0" })), panel = lam("satPanel", () => ({ color: "#3a62c8" })), grey = lam("satGrey", () => ({ color: "#dfe3ea" })), rib = lam("satRib", () => ({ color: "#2a3f7a" }));
  sb.add(boxGeo(V(-0.9, 5.4, 13.3), V(0.9, 7.0, 15.0)), gold);
  sb.add(boxGeo(V(-4.0, 5.65, 13.9), V(-1.0, 6.85, 14.05)), panel); sb.add(boxGeo(V(1.0, 5.65, 13.9), V(4.0, 6.85, 14.05)), panel);
  for (const x of [-3.0, -2.0, 2.0, 3.0]) sb.add(boxGeo(V(x - 0.03, 5.65, 13.85), V(x + 0.03, 6.85, 14.1)), rib);
  sb.add(boxGeo(V(-1.0, 6.2, 13.95), V(1.0, 6.3, 14.05)), grey);
  sb.add(new THREE.SphereGeometry(0.75, 14, 10).scale(1, 0.45, 1).translate(0, 7.15, 13.6), grey);
  sb.build(sky, false);
  const sun = new THREE.Mesh(new THREE.SphereGeometry(4.2, 20, 14), new THREE.MeshBasicMaterial({ color: "#fff3b0" })); sun.position.set(-22, 24, 60); sky.add(sun);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(7.4, 20, 14), new THREE.MeshBasicMaterial({ color: "#ffe27a", transparent: true, opacity: 0.35, depthWrite: false })); halo.position.copy(sun.position); sky.add(halo);
  const glint = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.9, depthWrite: false }));
  glint.position.set(0, 6.2, 13.1); glint.visible = false; sky.add(glint);

  return { groups, clockHands: [], winDay, winNight, policeSign: new THREE.Object3D(), birds: [], atom: new THREE.Group(), glint };
};
