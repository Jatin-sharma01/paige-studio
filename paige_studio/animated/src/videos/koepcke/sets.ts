// The places of The Girl Who Landed in the Jungle (Short 12): open sky, a thunderstorm with the airliner, the cabin, the Amazon rainforest with a creek and a hut.
// The airliner is a generic turboprop-style liner, not a drawing of the real aircraft. Signs and cards are illustrative.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad, Kit } from "./build";
import { ctex, rep } from "./paint";

const ground = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);
const mossTex = () => ctex("mossP", 1024, 1024, (g, r) => {
  g.fillStyle = "#4f7a3a"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "30,70,40" : "120,150,60"},${0.08 + r() * 0.12})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 30 + r() * 120, 10 + r() * 40, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(90,60,38,${0.1 + r() * 0.15})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 14 + r() * 50, 4 + r() * 12, r() * 3, 0, 7); g.fill(); }
});
const cabinWall = () => ctex("cabinWall", 1024, 1024, (g, r) => {
  g.fillStyle = "#e9e4d6"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 20; i++) { g.fillStyle = `rgba(120,110,90,${0.03 + r() * 0.04})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 60 + r() * 120, 30 + r() * 60, 0, 0, 7); g.fill(); }
});
const carpet = () => ctex("cabinCarpet", 512, 512, (g, r) => {
  g.fillStyle = "#3a4f78"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.03 + r() * 0.04})`; g.fillRect(r() * 512, r() * 512, 40 + r() * 80, 10); }
});

export type Sets = {
  groups: Record<string, THREE.Group>;
  clockHands: THREE.Object3D[]; winDay: THREE.Object3D; winNight: THREE.Object3D; policeSign: THREE.Object3D; birds: THREE.Group[];
  planeA: THREE.Group; planeB: THREE.Group; seats: THREE.Group; bats: THREE.Group[];
};

const hash = (i: number, n: number) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };

export const buildSets = (root: THREE.Object3D, _kit: Kit): Sets => {
  const groups: Record<string, THREE.Group> = {};
  const mk = (n: string) => { const g = new THREE.Group(); g.visible = false; root.add(g); groups[n] = g; return g; };
  const white = lam("planeWhite", () => ({ color: "#f2f1ee" })), stripe = lam("planeStripe", () => ({ color: "#c8302a" })), metal = lam("trolleyMetal", () => ({ color: "#aeb4bc" }));
  const dark = lam("planeDark", () => ({ color: "#3a3a46" }));
  const puff = lam("cloudPuff", () => ({ color: "#fbfcff" })), stormPuff = lam("stormPuff", () => ({ color: "#6a6f8c" })), stormDark = lam("stormDark", () => ({ color: "#3e4260" }));

  // ---- the open sky (day) and the storm: a tall column of cloud puffs, so the camera passing them shows the speed ----
  const cloudColumn = (g: THREE.Group, a: THREE.Material, b: THREE.Material, count: number) => {
    const sb = new Batch();
    for (let i = 0; i < count; i++) {
      const x = -50 + hash(i, 1) * 100, y = 70 - i * 2.1 + hash(i, 2) * 3, z = 26 + hash(i, 3) * 60, s2 = 2.5 + hash(i, 4) * 4, m = i % 3 === 0 ? b : a;
      sb.add(new THREE.SphereGeometry(1, 14, 10).scale(s2 * 1.8, s2 * 0.7, s2).translate(x, y, z), m);
      sb.add(new THREE.SphereGeometry(1, 14, 10).scale(s2, s2 * 0.6, s2 * 0.8).translate(x + s2, y - s2 * 0.1, z - 1), m);
    }
    sb.build(g, false);
  };
  cloudColumn(mk("sky"), puff, puff, 90);
  const storm = mk("storm");
  cloudColumn(storm, stormPuff, stormDark, 90);

  // ---- the airliner in two halves, in the storm ----
  const plane = (back: boolean) => {
    const g = new THREE.Group(), b = new Batch();
    b.add(new THREE.CylinderGeometry(1.5, 1.5, 9, 20).rotateZ(Math.PI / 2).translate(back ? 4.5 : -4.5, 0, 0), white);
    b.add(new THREE.CylinderGeometry(1.52, 1.52, 0.5, 20).rotateZ(Math.PI / 2).translate(back ? 3 : -3, 0, 0), stripe);
    if (back) { b.add(boxGeo(V(6.2, 1.2, -0.12), V(8.6, 4.4, 0.12)), stripe); b.add(boxGeo(V(6.6, 2.6, -2.6), V(8.8, 2.9, 2.6)), white); }
    else { b.add(new THREE.ConeGeometry(1.5, 2.4, 20).rotateZ(Math.PI / 2).translate(-10.2, 0, 0), white); b.add(boxGeo(V(-6.5, -0.3, -7.5), V(-2.5, 0.1, 7.5)), white); }
    b.add(boxGeo(V(back ? 3.5 : -5.5, -1.4, -0.5), V(back ? 4.5 : -4.5, -0.8, 0.5)), dark);
    b.build(g, false);
    return g;
  };
  const planeA = plane(false), planeB = plane(true);
  planeA.visible = planeB.visible = false;
  planeA.position.set(0, 0, 30); planeB.position.set(0, 0, 30);
  storm.add(planeA, planeB);

  // ---- a row of three seats (it falls, it spins) ----
  const seats = new THREE.Group(), stb = new Batch();
  const seatM = lam("seatBlue", () => ({ color: "#4a68a8" })), seatB = lam("seatBack", () => ({ color: "#3f5894" }));
  stb.add(boxGeo(V(-0.95, -0.25, -0.3), V(0.95, 0.05, 0.3), 0, true), seatM);
  stb.add(boxGeo(V(-0.95, 0.05, 0.12), V(0.95, 0.85, 0.3), 0, true), seatB);
  for (const x of [-0.5, 0.5]) stb.add(boxGeo(V(x - 0.02, 0.05, -0.3), V(x + 0.02, 0.4, 0.12)), dark);
  stb.build(seats, false);
  seats.visible = false; root.add(seats);

  // ---- the rainforest: green floor, tall trunks with big crowns, ferns, a creek that widens into a river, a hut ----
  const jungle = mk("jungle"), jb = new Batch();
  const moss = lam("mossL", () => ({ map: rep(mossTex(), 8, 8) })), trunk = lam("jTrunk", () => ({ color: "#7a5a3a" }));
  const leafA = lam("jLeafA", () => ({ color: "#3f9a3a" })), leafB = lam("jLeafB", () => ({ color: "#6ac048" })), leafC = lam("jLeafC", () => ({ color: "#2a7a38" }));
  const fern = lam("jFern", () => ({ color: "#5aa84a" })), water = lam("jWater", () => ({ color: "#3a7088" })), wood = lam("hutWood", () => ({ color: "#8a6a44" })), thatch = lam("hutRoof", () => ({ color: "#c8a45a" }));
  jb.add(ground(-220, 220, -40, 260, 40, 60), moss);
  const tree = (x: number, z: number, h: number, k: number) => {
    jb.add(new THREE.CylinderGeometry(0.28, 0.42, h, 8).translate(x, h / 2, z), trunk);
    for (let n = 0; n < 4; n++) {
      const ox = (hash(k, 10 + n) - 0.5) * 4, oz = (hash(k, 20 + n) - 0.5) * 4, r = 3.0 + hash(k, 30 + n) * 2.4, m = n % 3 === 0 ? leafA : n % 3 === 1 ? leafB : leafC;
      jb.add(new THREE.SphereGeometry(1, 12, 9).scale(r * 1.3, r * 0.8, r * 1.3).translate(x + ox, h - 0.5 + (n % 2) * 1.2, z + oz), m);
    }
  };
  for (let i = 0; i < 150; i++) {
    const x = -46 + hash(i, 1) * 92, z = -6 + hash(i, 2) * 120;
    if (x > -6 && x < 13 && z < 27) continue; // the clearing the shots stand in, and the camp
    if (z > -2 && z < 4) continue; // the creek runs across
    tree(x, z, 11 + hash(i, 3) * 6, i);
  }
  for (let i = 0; i < 70; i++) {
    const x = -14 + hash(i, 7) * 28, z = -3 + hash(i, 8) * 40;
    if (z > 0.6 && z < 3.4) continue;
    if (x > -2 && x < 11 && z > 8 && z < 24) continue; // the camp stays clear
    jb.add(new THREE.ConeGeometry(0.7 + hash(i, 9) * 0.5, 1.1 + hash(i, 5) * 0.8, 6).translate(x, 0.5, z), fern);
  }
  jb.add(quad(V(-60, 0.02, 2.7), V(60, 0.02, 2.7), V(60, 0.02, 1.2), V(-60, 0.02, 1.2), 1, 1), water);           // the creek, across the view
  jb.add(quad(V(-60, 0.03, 60), V(60, 0.03, 60), V(60, 0.03, 36), V(-60, 0.03, 36), 1, 1), water);             // the river it joins, far behind
  // the hut of the lumberjacks' camp
  jb.add(boxGeo(V(5.0, 0, 20), V(8.6, 2.2, 23.2)), wood);
  jb.add(new THREE.ConeGeometry(3.4, 1.6, 4).rotateY(Math.PI / 4).translate(6.8, 3.0, 21.6), thatch);
  jb.add(boxGeo(V(6.4, 0, 19.9), V(7.2, 1.5, 20.05)), dark);
  jb.add(boxGeo(V(9.2, 0, 21), V(9.6, 1.0, 21.4)), wood); jb.add(boxGeo(V(9.8, 0, 22.2), V(10.2, 0.8, 22.6)), wood);
  jb.build(jungle, false);

  // ---- the cabin: a narrow tube, rows of seats either side of the aisle, windows, overhead bins ----
  const cabin = mk("cabin"), cb = new Batch();
  const W = 2.6, H = 2.6, D = 2.6;
  const wall = lam("cabinWallP", () => ({ map: cabinWall() })), floor = lam("cabinCarpetP", () => ({ map: rep(carpet(), 2, 12) }));
  cb.add(quad(V(W, 0, D), V(-W, 0, D), V(-W, H, D), V(W, H, D), 1, 1), wall);
  cb.add(quad(V(-W, 0, D), V(-W, 0, -30), V(-W, H, -30), V(-W, H, D), 8, 1), wall);
  cb.add(quad(V(W, 0, -30), V(W, 0, D), V(W, H, D), V(W, H, -30), 8, 1), wall);
  cb.add(ground(-W, W, -30, D, 1, 8), floor);
  cb.add(quad(V(-W, H, D), V(W, H, D), V(W, H, -30), V(-W, H, -30), 1, 1), lam("cabinCeil", () => ({ color: "#f1ede2" })));
  for (const z of [0.3, 1.2, 2.1]) for (const sx of [-1, 1]) {
    const xa = sx * 0.55, xb = sx * 2.2;
    cb.add(boxGeo(V(Math.min(xa, xb), 0.0, z - 0.3), V(Math.max(xa, xb), 0.5, z + 0.3)), seatM);
    cb.add(boxGeo(V(Math.min(xa, xb), 0.5, z + 0.18), V(Math.max(xa, xb), 1.35, z + 0.3)), seatB);
  }
  for (const sx of [-1, 1]) cb.add(boxGeo(V(sx * 2.0, 1.9, -30), V(sx * 2.6, 2.4, D)), lam("cabinBin", () => ({ color: "#ddd8c8" })));
  cb.build(cabin, false);
  const winM = new THREE.MeshBasicMaterial({ color: "#bfdcf5" });
  for (const sx of [-1, 1]) for (const z of [-3.6, -2.4, -1.2, 0, 1.2, 2.0]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.5), winM); w.rotation.y = sx > 0 ? -Math.PI / 2 : Math.PI / 2; w.position.set(sx * (W - 0.02), 1.3, z); cabin.add(w); }
  void metal;

  // ---- bats over the jungle at dusk (flat dark cut-outs that flap) ----
  const bats: THREE.Group[] = [];
  const batM = new THREE.MeshBasicMaterial({ color: "#2a2230", side: THREE.DoubleSide });
  const wingShape = new THREE.Shape();
  [[0, 0.05], [0.15, 0.24], [0.5, 0.3], [0.95, 0.18], [0.78, 0.04], [0.64, 0.12], [0.46, -0.04], [0.3, 0.06], [0.14, -0.1], [0, -0.1]].forEach(([x, y], k) => (k ? wingShape.lineTo(x, y) : wingShape.moveTo(x, y)));
  for (let i = 0; i < 9; i++) {
    const g = new THREE.Group();
    const wing = (sx: number, name: string) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(wingShape), batM); m.scale.x = sx; const p = new THREE.Group(); p.add(m); p.name = name; return p; };
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6).scale(1, 0.9, 1.6), batM), wing(-1, "wl"), wing(1, "wr"));
    g.scale.setScalar(0.8); g.visible = false; jungle.add(g); bats.push(g);
  }

  const dummy = () => { const o = new THREE.Object3D(); o.visible = false; root.add(o); return o; };
  return { groups, clockHands: [], winDay: dummy(), winNight: dummy(), policeSign: dummy(), birds: [], planeA, planeB, seats, bats };
};
