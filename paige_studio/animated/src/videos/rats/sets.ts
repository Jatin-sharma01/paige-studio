// The places of the rat short, built like the first short's sets: colonial Hanoi street, a French bathroom, the sewer, the
// bounty office and a rat farm. Houses come from the template; bathroom and office furniture are Kenney CC0 models.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad, kitClone, Kit, house } from "./build";
import { ctex, rep, planksHD, beamHD, stoneHD, cobbleHD, grassHD } from "./paint";
import { twoTone } from "./shade";

const type = (g: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, col: string, font = "Arial, sans-serif") => {
  g.fillStyle = col; g.font = `900 ${size}px ${font}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y);
};
/** coloured wall blocks, with a slanted patch of window light */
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
  if (patch) {
    g.fillStyle = "rgba(255,226,92,0.42)"; g.beginPath();
    g.moveTo(0, 560); g.lineTo(760, 170); g.lineTo(980, 170); g.lineTo(980, 330); g.lineTo(0, 840); g.closePath(); g.fill();
  }
});
const floorTex = (key: string, a: string, b: string, n = 4) => ctex(`floor|${key}`, 512, 512, (g) => {
  const s = 512 / n;
  for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) { g.fillStyle = (x + y) % 2 ? a : b; g.fillRect(x * s, y * s, s, s); }
  g.strokeStyle = "rgba(30,30,50,0.5)"; g.lineWidth = 3;
  for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, 512); g.moveTo(0, i * s); g.lineTo(512, i * s); g.stroke(); }
});
const sign = (key: string, w: number, h: number, px: number, bg: string, lines: [string, number, number, string][]) => {
  const W = Math.round(w * px), H = Math.round(h * px);
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: ctex(`sign|${key}`, W, H, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = "#241726"; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10);
    for (const [s, y, size, col] of lines) type(g, s, W / 2, y, size, col);
  }), color: 0xe4e4e4 }));
};
const between = (a: THREE.Vector3, b: THREE.Vector3, r: number, seg = 10) => {
  const gm = new THREE.CylinderGeometry(r, r, a.distanceTo(b), seg);
  return gm.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5),
    new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()), V(1, 1, 1)));
};
const ground = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);
const T = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);

export type Sets = { groups: Record<string, THREE.Group>; pile: THREE.Mesh; strikeSign: THREE.Object3D; pipeLeak: THREE.Object3D; newspaper: THREE.Mesh; cart: THREE.Group; yellowFlag: THREE.Object3D };

export const buildSets = (root: THREE.Object3D, kit: Kit): Sets => {
  const iron = twoTone(new THREE.MeshPhongMaterial({ color: "#3d414c", specular: "#8a8a8a", shininess: 60 }), 0.15);
  const steel = twoTone(new THREE.MeshPhongMaterial({ color: "#8a8f98", specular: "#b0b0b0", shininess: 45 }), 0.15);
  const M = {
    wood: lam("woodR", () => ({ map: beamHD() })), plank: lam("plankR", () => ({ map: planksHD() })), cream: lam("creamR", () => ({ color: "#efe3c6" })), red: lam("redR", () => ({ color: "#b5453a" })),
    green: lam("greenR", () => ({ color: "#4d7a4a" })), dark: lam("darkR", () => ({ color: "#2e2a36" })), thatch: lam("thatchR", () => ({ color: "#c9a85e" })), bamboo: lam("bambooR", () => ({ color: "#a9a24a" })), brown: lam("brownR", () => ({ color: "#6d4a33" })),
  };
  const groups: Record<string, THREE.Group> = {};
  const mk = (n: string) => { const g = new THREE.Group(); g.visible = false; root.add(g); groups[n] = g; return g; };
  const place = (g: THREE.Group, name: string, h: number, x: number, y: number, z: number, yaw = 0, shadow = true) => {
    const o = kitClone(kit, name, h);
    if (!o) throw new Error(`missing model ${name}`);
    o.position.set(x, y, z); o.rotation.y = yaw;
    o.traverse((c) => { if ((c as THREE.Mesh).isMesh) { c.castShadow = shadow; c.receiveShadow = true; } });
    g.add(o);
  };

  // ---- street: a road of cobbles, stone pavements, colonial houses on both sides, trees, lamps, the open manhole ----
  const street = mk("street"), s = new Batch();
  const cob = lam("cobR", () => ({ map: cobbleHD() })), pave = lam("paveR", () => ({ map: stoneHD("paveR", ["#c9bfae", "#c0b5a4", "#d2c8b7", "#b8ad9c"], "#8f8474") }));
  s.add(ground(-5.5, 5.5, -160, 80, 5, 60), cob);
  for (const sx of [-1, 1]) {
    s.add(sx < 0 ? boxGeo(V(-8.5, 0, -160), V(-5.5, 0.14, 80), 2) : boxGeo(V(5.5, 0, -160), V(8.5, 0.14, 80), 2), pave);
    s.add(sx < 0 ? ground(-200, -8.5, -200, 120, 40, 60) : ground(8.5, 200, -200, 120, 40, 60), lam("grassR", () => ({ map: rep(grassHD(), 6, 6) })));
  }
  s.add(ground(-200, 200, 80, 300, 40, 40), lam("grassR", () => ({ map: rep(grassHD(), 6, 6) })));
  let si = 0;
  for (let z = -92; z <= 44; z += 15.5) {
    for (const sx of [-1, 1]) {
      const h = 8.4 + (si % 3) * 1.4, w = 12.5, d = 10;
      house(s, sx * 14, z, sx > 0 ? -Math.PI / 2 : Math.PI / 2, w, d, h, si % 6);
      si++;
    }
  }
  house(s, 0, 56, Math.PI, 20, 10, 12, 2); // the street ends at a bigger building
  for (let z = -46; z <= 30; z += 19) for (const sx of [-1, 1]) {
    place(street, "tree_oak", 7.5 + (Math.abs(z) % 3), sx * 7.2, 0.14, z + (sx > 0 ? 7 : 0));
    s.add(between(V(sx * 6, 0.14, z - 7), V(sx * 6, 3.6, z - 7), 0.05, 8), iron);
    s.add(new THREE.CylinderGeometry(0.2, 0.13, 0.42, 8), M.cream, T(sx * 6, 3.8, z - 7));
  }
  // the manhole, open, with its cover beside it, and an iron ladder going in
  s.add(new THREE.CylinderGeometry(0.72, 0.72, 0.04, 28), iron, T(1.5, 0.02, -7));
  s.add(new THREE.CylinderGeometry(0.6, 0.6, 0.05, 28), M.dark, T(1.5, 0.03, -7));
  s.add(new THREE.CylinderGeometry(0.72, 0.72, 0.06, 28), steel, new THREE.Matrix4().compose(V(2.8, 0.1, -7.4), new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), 0.14), V(1, 1, 1)));
  // pipes stacked by the road: a new sewer's leftovers
  for (const [x, z] of [[-3.8, -9], [-4.5, -9.4], [-4.1, -8.2]] as const) s.add(new THREE.CylinderGeometry(0.42, 0.42, 2.6, 20).rotateZ(Math.PI / 2), steel, T(x, 0.42 + (z === -8.2 ? 0.7 : 0), z));
  s.add(boxGeo(V(3.6, 0, -11.5), V(4.6, 0.8, -10.7), 1), lam("crateR", () => ({ map: planksHD() })));
  s.add(boxGeo(V(3.8, 0.8, -11.3), V(4.4, 1.3, -10.9), 1), lam("crateR", () => ({ map: planksHD() })));
  s.build(street);
  const strikeSign = new THREE.Group();
  const board = sign("strike", 1.3, 0.8, 300, "#f7f0dc", [["STRIKE", 120, 84, "#b5302a"]]); board.rotation.y = Math.PI; board.position.y = 2.65; strikeSign.add(board);
  strikeSign.add(new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.4, 0.06).translate(0, 1.2, 0.02), M.wood));
  strikeSign.position.set(1.25, 0, -8.5); strikeSign.visible = false; street.add(strikeSign);
  // the smugglers' cart: crates of rats going up the road
  const cart = new THREE.Group(), c0 = new Batch();
  c0.add(boxGeo(V(-0.9, 0.55, -1.4), V(0.9, 0.7, 1.4), 1, true), M.plank);
  for (const [x, z, h] of [[-0.45, -0.7, 0.6], [0.45, -0.7, 0.6], [-0.45, 0.4, 0.6], [0.45, 0.4, 0.5]] as const) c0.add(boxGeo(V(x - 0.38, 0.7, z - 0.4), V(x + 0.38, 0.7 + h, z + 0.4), 0.6, true), lam("crateR", () => ({ map: planksHD() })));
  for (const sx of [-1, 1]) c0.add(new THREE.CylinderGeometry(0.5, 0.5, 0.08, 20).rotateZ(Math.PI / 2), M.brown, T(sx * 1, 0.5, 0.2));
  for (const sx of [-1, 1]) c0.add(between(V(sx * 0.6, 0.6, -1.4), V(sx * 0.6, 0.9, -2.8), 0.04, 6), M.wood);
  c0.build(cart); cart.visible = false; street.add(cart);
  const yellowFlag = new THREE.Group();
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.6), new THREE.MeshBasicMaterial({ color: "#e0b82e", side: THREE.DoubleSide })); fl.position.set(0.48, 3.1, 0); yellowFlag.add(fl);
  yellowFlag.add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.4).translate(0, 1.7, 0), M.wood));
  yellowFlag.position.set(-2.4, 0.14, -2.5); yellowFlag.visible = false; street.add(yellowFlag);

  // ---- bathroom ----
  const bath = mk("bath"), b = new Batch();
  const tile = lam("wallBath", () => ({ map: wallTex("bath", ["#dcebe3", "#d2e4da", "#e5f1ea"], true, "rgba(40,60,60,0.45)", 96, 96) }));
  const roomGeo = (B: Batch, wall: THREE.Material, floor: THREE.Material, ceil: THREE.Material, w: number, h: number, d: number) => {
    B.add(quad(V(w, 0, d), V(-w, 0, d), V(-w, h, d), V(w, h, d), 1, 1), wall);
    B.add(quad(V(-w, 0, d), V(-w, 0, -30), V(-w, h, -30), V(-w, h, d), 3, 1), wall);
    B.add(quad(V(w, 0, -30), V(w, 0, d), V(w, h, d), V(w, h, -30), 3, 1), wall);
    B.add(ground(-w, w, -30, d, w / 2, (d + 30) / 4), floor);
    B.add(quad(V(-w, h, d), V(w, h, d), V(w, h, -30), V(-w, h, -30), 1, 1), ceil);
  };
  const ceil = lam("ceilR", () => ({ color: "#efe9dc" }));
  roomGeo(b, tile, lam("floorBath", () => ({ map: floorTex("bath", "#2e2a36", "#efe3c6", 8) })), ceil, 3.2, 3.2, 1.3);
  b.add(between(V(0.5, 1.65, 1.2), V(0.5, 3.2, 1.2), 0.04, 8), steel); // the pipe up to the cistern
  b.add(boxGeo(V(-0.35, 2.25, 1.0), V(0.35, 2.75, 1.28), 0, true), M.wood); // high cistern
  b.build(bath, false);
  place(bath, "toilet", 0.86, 0, 0, 0.75, Math.PI, false);
  place(bath, "bathroomSink", 1.0, 1.45, 0, 0.95, Math.PI, false);
  place(bath, "bathroomMirror", 0.8, 1.45, 1.25, 1.2, Math.PI, false);
  place(bath, "bathtub", 0.65, -2.1, 0, 0.3, Math.PI, false);
  const pipeLeak = new THREE.Group();
  pipeLeak.add(new THREE.Mesh(between(V(-1.5, 0.9, 1.1), V(1.5, 0.9, 1.1), 0.07), steel)); pipeLeak.visible = false; bath.add(pipeLeak);
  const newspaper = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.1), new THREE.MeshBasicMaterial()); newspaper.visible = false; bath.add(newspaper);

  // ---- sewer: a brick pipe with a walkway, a channel of dark water and hanging lamps ----
  const sewer = mk("sewer"), w = new Batch();
  const brickT = lam("brickSewer", () => ({ map: rep(ctex("sewerBrick", 1024, 1024, (g, r) => {
    const bh = 42, bw = 104;
    for (let row = 0; row < 25; row++) for (let c = -1; c < 11; c++) {
      g.fillStyle = ["#7c5a47", "#6e4e3e", "#86624c", "#5f4438"][Math.floor(r() * 4)]; g.fillRect(c * bw + (row % 2) * 52, row * bh, bw, bh);
    }
    g.strokeStyle = "rgba(25,18,24,0.75)"; g.lineWidth = 4;
    for (let row = 0; row <= 25; row++) { g.beginPath(); g.moveTo(0, row * bh); g.lineTo(1024, row * bh); g.stroke(); for (let c = -1; c < 11; c++) { const x = c * bw + (row % 2) * 52; g.beginPath(); g.moveTo(x, row * bh); g.lineTo(x, row * bh + bh); g.stroke(); } }
    for (let i = 0; i < 30; i++) { const x = r() * 1024, y = r() * 1024; const gr = g.createLinearGradient(x, y, x, y + 200); gr.addColorStop(0, "rgba(40,70,50,0.5)"); gr.addColorStop(1, "rgba(40,70,50,0)"); g.fillStyle = gr; g.fillRect(x, y, 8 + r() * 26, 200); }
  }), 8, 2), side: THREE.BackSide }));
  const tube = new THREE.CylinderGeometry(3, 3, 80, 40, 1, true).rotateX(Math.PI / 2);
  w.add(tube, brickT, T(0, 2.2, 10));
  w.add(ground(-2.75, -1, -30, 50, 1, 30, 0.02), lam("walkR", () => ({ map: stoneHD("walkR", ["#6c655c", "#625b53", "#756e64"], "#3f3a35") })));
  w.add(ground(1, 2.75, -30, 50, 1, 30, 0.02), lam("walkR", () => ({ map: stoneHD("walkR", ["#6c655c", "#625b53", "#756e64"], "#3f3a35") })));
  w.add(ground(-1, 1, -30, 50, 1, 8, -0.28), lam("sewerWater", () => ({ map: ctex("sewerWaterT", 512, 512, (g, r) => {
    g.fillStyle = "#2f5a4c"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(${150 + r() * 60},${200 + r() * 40},170,${0.18 + r() * 0.3})`; g.lineWidth = 2 + r() * 3; const x = r() * 512, y = r() * 512, l = 20 + r() * 90; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 8, x + l, y); g.stroke(); }
  }) })));
  w.add(new THREE.CircleGeometry(3.2, 32).rotateY(Math.PI), M.dark, T(0, 2.2, 49.5));
  for (let z = -22; z < 48; z += 7) {
    w.add(boxGeo(V(-1.04, -0.3, z - 40), V(-1, 0.03, z + 40)), M.dark);
    w.add(boxGeo(V(1, -0.3, z - 40), V(1.04, 0.03, z + 40)), M.dark);
    w.add(between(V(0, 5.2, z), V(0, 3.9, z), 0.025, 6), iron);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.2, 0.8) })); lamp.position.set(0, 3.8, z); sewer.add(lamp);
  }
  for (const [x, z] of [[-1.9, -2], [2, 1.5]] as const) w.add(boxGeo(V(x - 0.3, 0, z - 0.3), V(x + 0.3, 0.6, z + 0.3), 0.6), lam("crateR", () => ({ map: planksHD() })));
  w.build(sewer, false);

  // ---- bounty office ----
  const office = mk("office"), o = new Batch();
  const greenWall = lam("wallOfficeR", () => ({ map: wallTex("officeR", ["#d9c98f", "#cfbf85", "#e0d098", "#c8b87e"]) }));
  roomGeo(o, greenWall, lam("floorOfficeR", () => ({ map: rep(planksHD(), 2, 2) })), ceil, 5.5, 3.6, 2);
  o.build(office, false);
  place(office, "desk", 0.92, 0.6, 0, -0.7, Math.PI, false);
  place(office, "chairDesk", 1.15, 0.05, 0, 0.45, Math.PI, false);
  place(office, "bookcaseClosed", 2.3, 2.7, 0, 1.55, Math.PI, false);
  place(office, "lampSquareTable", 0.5, -0.8, 0.92, -0.85, 0, false);
  place(office, "sideTableDrawers", 0.8, -1.45, 0, 1.55, Math.PI, false);
  place(office, "pottedPlant", 0.8, -1.45, 0.8, 1.55, 0, false);
  place(office, "coatRackStanding", 1.9, 2.1, 0, 0.3, 0, false);
  place(office, "trashcan", 0.5, 1.8, 0, -1.2, 0, false);
  place(office, "cardboardBoxClosed", 0.55, -2.3, 0, -0.2, 0.4, false);
  const notice = sign("bounty", 1.5, 1.0, 300, "#f7f0dc", [["BOUNTY", 74, 66, "#7a2820"], ["1 CENT", 170, 72, "#241726"], ["PER RAT TAIL", 244, 42, "#241726"]]);
  notice.rotation.y = Math.PI; notice.position.set(0, 2.55, 1.95); office.add(notice);
  const pile = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), lam("tailsR", () => ({ map: ctex("tailPile", 512, 512, (g, r) => {
    g.fillStyle = "#a8705f"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1500; i++) {
      const x = r() * 512, y = r() * 512, a = r() * 6.28, l = 14 + r() * 24;
      g.strokeStyle = ["#d99d8e", "#b77868", "#e3b0a0", "#8e5a4e"][i % 4]; g.lineWidth = 2 + r() * 1.5; g.lineCap = "round";
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 10, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
  }) })));
  pile.position.set(-1.5, 0, -1.7); pile.visible = false; office.add(pile);

  // ---- farm: fields at the edge of the city, bamboo pens, a thatched hut ----
  const farm = mk("farm"), f = new Batch();
  const farmGrass = lam("grassFarm", () => ({ map: rep(grassHD(), 6, 6) })) as THREE.MeshLambertMaterial; farmGrass.color.set("#8f9f96");
  f.add(ground(-200, 200, -200, 200, 40, 40), farmGrass);
  for (const [cx, cz] of [[-2, -3.2], [2, -3.2], [-2, 1.5], [2, 1.5], [0, 6.5]] as const) {
    const hw = 1.75, hd = 1.9;
    for (let i = -3; i <= 3; i++) for (const [sx, sz] of [[i / 3, -1], [i / 3, 1], [-1, i / 3], [1, i / 3]] as const)
      f.add(between(V(cx + sx * hw, 0, cz + sz * hd), V(cx + sx * hw, 0.72, cz + sz * hd), 0.035, 6), M.bamboo);
    for (const y of [0.3, 0.62]) for (const [a, c] of [[[-1, -1], [1, -1]], [[-1, 1], [1, 1]], [[-1, -1], [-1, 1]], [[1, -1], [1, 1]]] as const)
      f.add(between(V(cx + a[0] * hw, y, cz + a[1] * hd), V(cx + c[0] * hw, y, cz + c[1] * hd), 0.03, 6), M.bamboo);
    f.add(ground(cx - hw, cx + hw, cz - hd, cz + hd, 1, 1, 0.02), lam("dirtR", () => ({ color: "#8a6f4e" })));
  }
  // thatched hut behind the pens
  f.add(boxGeo(V(-4, 0, 13), V(4, 2.6, 19), 2, true), lam("hutWallR", () => ({ color: "#b89a6c" })));
  const roofG = new THREE.ConeGeometry(6.6, 3, 4).rotateY(Math.PI / 4).scale(1, 1, 0.72);
  f.add(roofG, M.thatch, T(0, 4.1, 16));
  f.add(boxGeo(V(-0.6, 0, 12.96), V(0.6, 2, 13)), M.dark);
  for (let i = 0; i < 26; i++) f.add(between(V(-14 + i * 1.1, 0, 30 + Math.sin(i * 1.9) * 2), V(-14 + i * 1.1, 6 + (i % 4), 30 + Math.sin(i * 1.9) * 2), 0.09, 6), M.bamboo); // a bamboo stand
  f.build(farm);
  for (const [x, z, h] of [[-13, 8, 8], [14, 10, 9], [-22, 18, 11], [22, 24, 10], [8, 34, 12], [-8, 38, 10]] as const) place(farm, "tree_oak", h, x, 0, z);

  return { groups, pile, strikeSign, pipeLeak, newspaper, cart, yellowFlag };
};
