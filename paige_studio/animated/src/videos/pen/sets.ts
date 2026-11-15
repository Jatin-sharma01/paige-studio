// The places of the animated cold open: a warm office with two towers of signed pages, a long hall that ends at a closed door marked CONGRESS,
// a wall of four doors (courts, budget, veto, removal), and the Capitol at dusk. Furniture is Kenney CC0; everything else is boxes and paint.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad, kitClone, Kit } from "./build";
import { ctex, rep, planksHD, beamHD, stoneHD, cobbleHD, grassHD } from "./paint";
import { twoTone } from "./shade";

const type = (g: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, col: string, font = "Georgia, serif") => {
  g.fillStyle = col; g.font = `900 ${size}px ${font}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y);
};
const wallTex = (key: string, cols: string[], grout = "rgba(40,50,48,0.5)", bh = 64, bw = 128) => ctex(`wall|${key}`, 1024, 1024, (g, r) => {
  const rows = Math.ceil(1024 / bh), colsN = Math.ceil(1024 / bw) + 1;
  for (let row = 0; row < rows; row++) for (let c = -1; c < colsN; c++) {
    g.fillStyle = cols[Math.floor(r() * cols.length) % cols.length];
    g.fillRect(c * bw + (row % 2) * (bw / 2), row * bh, bw, bh);
  }
  g.strokeStyle = grout; g.lineWidth = 3;
  for (let row = 0; row <= rows; row++) { g.beginPath(); g.moveTo(0, row * bh); g.lineTo(1024, row * bh); g.stroke(); }
  for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(70,50,40,${0.04 + r() * 0.1})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 30 + r() * 90, 20 + r() * 60, r() * 3, 0, 7); g.fill(); }
});
const sign = (key: string, w: number, h: number, px: number, bg: string, lines: [string, number, number, string][]) => {
  const W = Math.round(w * px), H = Math.round(h * px);
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: ctex(`sign|${key}`, W, H, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = "#241726"; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10);
    for (const [s, y, size, col] of lines) type(g, s, W / 2, y, size, col);
  }), color: 0xe4e4e4 }));
};
/** a stack of signed pages: cream with thin lines every few centimetres */
const pagesTex = () => ctex("pagesStack", 128, 512, (g, r) => {
  g.fillStyle = "#f3ecd6"; g.fillRect(0, 0, 128, 512);
  for (let y = 0; y < 512; y += 8) { g.fillStyle = `rgba(120,110,90,${0.18 + r() * 0.2})`; g.fillRect(0, y, 128, 2); }
  for (let y = 0; y < 512; y += 64) { g.fillStyle = "rgba(160,40,40,0.55)"; g.fillRect(0, y + 3, 128, 3); }
});
const ground = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);
const between = (a: THREE.Vector3, b: THREE.Vector3, r: number, seg = 10) => {
  const gm = new THREE.CylinderGeometry(r, r, a.distanceTo(b), seg);
  return gm.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5),
    new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()), V(1, 1, 1)));
};
const T = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);

export type Sets = {
  groups: Record<string, THREE.Group>;
  towerA: THREE.Mesh; towerB: THREE.Mesh;
  doors: THREE.Group[]; stamp: THREE.Group; plate: THREE.Mesh; scalesBeam: THREE.Group; congressDoor: THREE.Group;
  govPlate: THREE.Group; driver: THREE.Group; fedLeaf: THREE.Group;
};
export const DOOR_X = [3.6, 1.2, -1.2, -3.6]; // the camera looks down +z, so +x is on its left: courts first from the left
export const DOORS_Z = 8;

export const buildSets = (root: THREE.Object3D, kit: Kit): Sets => {
  const M = {
    wood: lam("woodP", () => ({ map: beamHD() })), plank: lam("plankP", () => ({ map: planksHD() })), cream: lam("creamP", () => ({ color: "#efe3c6" })), red: lam("redP", () => ({ color: "#a83a30" })),
    dark: lam("darkP", () => ({ color: "#2e2a36" })), navy: lam("navyP", () => ({ color: "#27365e" })), gold: lam("goldP", () => ({ color: "#d9b23a" })), marble: lam("marbleP", () => ({ color: "#e6e1d4" })),
    stone: lam("stoneP", () => ({ map: stoneHD("penStone", ["#d8d0bd", "#cfc7b2", "#ddd5c2", "#c8bfa9"], "#9c937f") })), green: lam("greenP", () => ({ color: "#3f6a44" })),
    brass: lam("brassP", () => ({ color: "#c79a2e" })), paper: lam("paperP", () => ({ map: pagesTex() })), white: lam("whiteP", () => ({ color: "#f5f1e6" })),
    glow: new THREE.MeshBasicMaterial({ color: "#fff0b8" }), windowGlow: new THREE.MeshBasicMaterial({ color: "#ffd77a" }),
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
  const roomGeo = (B: Batch, wall: THREE.Material, floor: THREE.Material, ceil: THREE.Material, w: number, h: number, z0: number, z1: number) => {
    B.add(quad(V(w, 0, z1), V(-w, 0, z1), V(-w, h, z1), V(w, h, z1), 1, 1), wall);
    B.add(quad(V(-w, 0, z1), V(-w, 0, z0), V(-w, h, z0), V(-w, h, z1), (z1 - z0) / 4, 1), wall);
    B.add(quad(V(w, 0, z0), V(w, 0, z1), V(w, h, z1), V(w, h, z0), (z1 - z0) / 4, 1), wall);
    B.add(ground(-w, w, z0, z1, w / 2, (z1 - z0) / 4), floor);
    B.add(quad(V(-w, h, z0), V(w, h, z0), V(w, h, z1), V(-w, h, z1), 1, 1), ceil);
  };
  const ceil = lam("ceilP", () => ({ color: "#efe9dc" }));

  // ---- the office: desk, lamp, bookcase, windows with gold drapes, a flag; two towers of pages grow beside the desk ----
  const desk = mk("desk"), o = new Batch();
  const wall = lam("wallOfficeP", () => ({ map: wallTex("officeP", ["#d9bd8a", "#d1b47f", "#e0c593", "#cdaf79"]) }));
  roomGeo(o, wall, lam("floorOfficeP", () => ({ map: rep(planksHD(), 2, 2) })), ceil, 5.5, 3.8, -30, 2);
  for (const x of [-3.4, 0, 3.4]) { // tall windows with warm light, and drapes either side
    o.add(quad(V(x + 0.8, 0.5, 1.96), V(x - 0.8, 0.5, 1.96), V(x - 0.8, 3.1, 1.96), V(x + 0.8, 3.1, 1.96), 1, 1), M.windowGlow);
    o.add(boxGeo(V(x - 1.2, 0.3, 1.8), V(x - 0.86, 3.4, 1.95)), M.gold); o.add(boxGeo(V(x + 0.86, 0.3, 1.8), V(x + 1.2, 3.4, 1.95)), M.gold);
  }
  o.add(boxGeo(V(-0.1, 0, 1.0), V(0.1, 2.6, 1.2)), M.brass); // flag pole in the corner, flag as a plane
  o.build(desk, false);
  const flagMesh = () => new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.85), new THREE.MeshBasicMaterial({ map: ctex("penFlag", 260, 170, (g) => {
    for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? "#f5f1e6" : "#b5302a"; g.fillRect(0, i * (170 / 13), 260, 170 / 13 + 1); }
    g.fillStyle = "#27365e"; g.fillRect(0, 0, 110, 92);
    g.fillStyle = "#f5f1e6"; for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) g.fillRect(10 + x * 17, 8 + y * 16, 6, 6);
  }), side: THREE.DoubleSide, color: 0xe4e4e4 }));
  const flag = flagMesh();
  flag.position.set(0.55, 2.2, 1.1); flag.rotation.y = Math.PI; desk.add(flag);
  place(desk, "desk", 0.92, 0.6, 0, -0.7, Math.PI, false);
  place(desk, "chairDesk", 1.15, 0.05, 0, 0.45, Math.PI, false);
  place(desk, "bookcaseClosed", 2.3, 3.4, 0, 1.55, Math.PI, false);
  place(desk, "bookcaseClosed", 2.3, -4.2, 0, 1.55, Math.PI, false);
  place(desk, "lampSquareTable", 0.5, 1.1, 0.92, -0.85, 0, false);
  place(desk, "pottedPlant", 0.8, -2.3, 0, 1.4, 0, false);
  place(desk, "coatRackStanding", 1.9, 2.2, 0, 1.2, 0, false);
  const tower = (x: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), M.paper);
    m.position.set(x, 0, -0.9); m.scale.set(0.9, 0.01, 0.65); m.castShadow = true; m.receiveShadow = true; desk.add(m);
    return m;
  };
  const towerA = tower(-1.5), towerB = tower(2.8);

  // ---- the hall: marble floor, panelled walls, lamps, side doors for the agencies, a closed door marked CONGRESS at the far end ----
  const hall = mk("hall"), h = new Batch();
  const marble = lam("hallFloorP", () => ({ map: ctex("hallFloor", 512, 512, (g) => {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? "#d8d2c4" : "#b9b2a2"; g.fillRect(x * 64, y * 64, 64, 64); }
  }) }));
  const hallWall = lam("hallWallP", () => ({ map: wallTex("hallW", ["#c9b78f", "#c1af86", "#d0bf97"], "rgba(60,50,40,0.35)", 96, 192) }));
  roomGeo(h, hallWall, marble, ceil, 1.7, 3.6, -8, 28);
  for (const sx of [-1, 1]) for (let z = -2; z <= 24; z += 6) { // lamps along the ceiling and wall panels
    h.add(boxGeo(V(sx * 0.5 - 0.3, 3.5, z - 0.3), V(sx * 0.5 + 0.3, 3.6, z + 0.3)), M.glow);
    h.add(boxGeo(V(sx * 1.66, 0.0, z - 0.3), V(sx * 1.7, 1.1, z + 0.3)), M.wood);
  }
  h.build(hall, false);
  const AGENCY = ["TREASURY", "DEFENSE", "HEALTH", "EDUCATION", "ENERGY", "LABOR", "STATE", "HOUSING"];
  AGENCY.forEach((n, i) => {
    const sx = i % 2 ? 1 : -1, z = 3 + Math.floor(i / 2) * 6.2;
    const d = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.2, 1.1), lam("agencyDoorP", () => ({ color: "#5b3a24" })));
    d.position.set(sx * 1.67, 1.1, z); hall.add(d);
    const pl = sign("ag" + n, 0.8, 0.22, 200, "#f7f0dc", [[n, 56, 34, "#241726"]]); pl.rotation.y = sx > 0 ? -Math.PI / 2 : Math.PI / 2; pl.position.set(sx * 1.63, 2.5, z); hall.add(pl);
  });
  const congressDoor = new THREE.Group();
  const big = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.0, 0.15), lam("congDoorP", () => ({ color: "#4a2f1e" }))); big.position.set(0, 1.5, 27.6); congressDoor.add(big);
  const cp = sign("congress", 2.2, 0.5, 200, "#f7f0dc", [["CONGRESS", 52, 66, "#241726"]]); cp.rotation.y = Math.PI; cp.position.set(0, 3.25, 27.5); congressDoor.add(cp);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), M.brass); knob.position.set(0.9, 1.4, 27.45); congressDoor.add(knob);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.white); dome.position.set(0, 3.6, 27.5); congressDoor.add(dome);
  hall.add(congressDoor);

  // ---- the four doors: courts, budget, veto, removal. Each opens on its word onto a little room with its own prop ----
  const doors = mk("doors"), dv = new Batch();
  const dwall = lam("doorsWallP", () => ({ map: wallTex("doorsW", ["#d3c19a", "#cbb88f", "#dac9a3"], "rgba(60,50,40,0.35)", 96, 192) }));
  roomGeo(dv, dwall, marble, ceil, 6.4, 3.8, -12, DOORS_Z + 6);
  // the wall of doorways: pillars between four openings (x -4.55..-2.65 etc.), a lintel above
  const wallZ = DOORS_Z;
  const gaps = [...DOOR_X].sort((p, q) => p - q).map((x) => [x - 0.95, x + 0.95] as const);
  let xPrev = -6.4;
  for (const [a, b] of gaps) { dv.add(boxGeo(V(xPrev, 0, wallZ - 0.2), V(a, 3.8, wallZ + 0.2)), dwall); xPrev = b; }
  dv.add(boxGeo(V(xPrev, 0, wallZ - 0.2), V(6.4, 3.8, wallZ + 0.2)), dwall);
  for (const x of DOOR_X) dv.add(boxGeo(V(x - 0.95, 2.7, wallZ - 0.2), V(x + 0.95, 3.8, wallZ + 0.2)), dwall);
  // the little rooms behind: a back wall, side walls, a warm light each
  for (const x of DOOR_X) {
    dv.add(quad(V(x + 1, 0, wallZ + 5), V(x - 1, 0, wallZ + 5), V(x - 1, 2.8, wallZ + 5), V(x + 1, 2.8, wallZ + 5)), M.cream);
    dv.add(quad(V(x - 1, 0, wallZ + 5), V(x - 1, 0, wallZ), V(x - 1, 2.8, wallZ), V(x - 1, 2.8, wallZ + 5)), M.cream);
    dv.add(quad(V(x + 1, 0, wallZ), V(x + 1, 0, wallZ + 5), V(x + 1, 2.8, wallZ + 5), V(x + 1, 2.8, wallZ)), M.cream);
    dv.add(boxGeo(V(x - 0.5, 2.78, wallZ + 2), V(x + 0.5, 2.82, wallZ + 3)), M.glow);
  }
  dv.build(doors, false);
  const names = ["COURTS", "BUDGET", "VETO", "REMOVAL"];
  DOOR_X.forEach((x, i) => {
    const pl = sign("dr" + names[i], 1.7, 0.42, 220, "#27365e", [[names[i], 52, 52, "#f7f0dc"]]); pl.rotation.y = Math.PI; pl.position.set(x, 3.25, wallZ - 0.22); doors.add(pl);
  });
  const doorGroups: THREE.Group[] = DOOR_X.map((x) => {
    const g = new THREE.Group(); g.position.set(x - 0.95, 0, wallZ - 0.1);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.7, 0.1).translate(0.95, 1.35, 0), lam("leafP", () => ({ color: "#6a4630" }))); leaf.castShadow = true; g.add(leaf);
    const k = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), M.brass); k.position.set(1.65, 1.3, -0.08); g.add(k);
    doors.add(g); return g;
  });
  // courts: two columns and a pair of scales on a plinth
  const [x0, x1, x2, x3] = DOOR_X, bz = wallZ + 2.1;
  for (const dx of [-0.65, 0.65]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.6, 14), M.marble); c.position.set(x0 + dx, 1.3, bz + 1.2); c.castShadow = true; doors.add(c); }
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.8, 0.5), M.marble); plinth.position.set(x0, 0.4, bz); doors.add(plinth);
  const scalesBeam = new THREE.Group(); scalesBeam.position.set(x0, 1.65, bz);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.85, 8), M.brass); post.position.set(0, -0.42, 0); scalesBeam.add(post);
  const beam = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.05, 0.05), M.brass); scalesBeam.add(beam);
  for (const sx of [-0.55, 0.55]) { const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.05, 0.06, 14), M.gold); pan.position.set(sx, -0.38, 0); scalesBeam.add(pan);
    scalesBeam.add(Object.assign(new THREE.Mesh(between(V(sx, 0, 0), V(sx, -0.36, 0), 0.008, 4), M.brass))); }
  doors.add(scalesBeam);
  // budget: a ledger on a table and a round vault door behind it
  const tb = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 0.7), M.wood); tb.position.set(x1, 0.85, bz); doors.add(tb);
  for (const [sx, sz] of [[-0.5, -0.28], [0.5, -0.28], [-0.5, 0.28], [0.5, 0.28]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.85, 0.06).translate(0, 0.42, 0), M.wood); l.position.set(x1 + sx, 0, bz + sz); doors.add(l); }
  const book = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.07, 0.5), M.green); book.position.set(x1, 0.93, bz - 0.02); doors.add(book);
  const vault = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.22, 28).rotateX(Math.PI / 2), M.dark); vault.position.set(x1, 1.5, wallZ + 4.85); doors.add(vault);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.04, 8, 24), M.brass); wheel.position.set(x1, 1.5, wallZ + 4.7); doors.add(wheel);
  // veto: a bill on a table and a big red stamp that comes down on "veto"
  const tv = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 0.7), M.wood); tv.position.set(x2, 0.85, bz); doors.add(tv);
  const bill = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.012, 0.8).translate(0, 0.006, 0), M.white); bill.position.set(x2, 0.89, bz); doors.add(bill);
  const stamp = new THREE.Group(); stamp.position.set(x2, 1.6, bz);
  stamp.add(Object.assign(new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.14, 0.26).translate(0, -0.07, 0), M.red)));
  stamp.add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.36, 10).translate(0, 0.18, 0), M.wood));
  stamp.add(new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8).translate(0, 0.38, 0), M.red));
  doors.add(stamp);
  // removal: an empty chair and a name plate on the wall that comes off on "power"
  place(doors, "chairDesk", 1.15, x3, 0, bz + 0.5, Math.PI, true);
  const plate = sign("namePlate", 0.7, 0.2, 200, "#d9b23a", [["NAME", 56, 42, "#241726"]]); plate.rotation.y = Math.PI; plate.position.set(x3, 1.9, wallZ + 4.95); doors.add(plate);


  // ---- the dock: planks, a warehouse, and stacks of crates stamped TARIFF ----
  const dock = mk("dock"), dk = new Batch();
  dk.add(boxGeo(V(-45, -1.2, -30), V(45, 0, 16), 3), M.plank);
  dk.add(ground(-120, 120, 16, 90, 20, 10, -1.2), lam("dockWaterP", () => ({ color: "#4f7f9b" })));
  dk.add(boxGeo(V(-40, 0, 9), V(40, 9, 13)), lam("wareP2", () => ({ map: wallTex("ware2", ["#8e5a44", "#845239", "#996350"], "rgba(30,20,20,0.4)", 80, 160) })));
  for (const x of [-18, -6, 6, 18]) dk.add(boxGeo(V(x - 2.4, 0, 8.9), V(x + 2.4, 5, 9.05)), M.dark); // big warehouse doors
  const crate = lam("crateP2", () => ({ map: planksHD() }));
  const stamps: THREE.Mesh[] = [];
  let ci = 0;
  for (let zi = 0; zi < 3; zi++) for (let xi = -5; xi <= 5; xi++) {
    const x = xi * 1.35 + (zi % 2) * 0.5, z = 1.5 + zi * 1.6, hgt = 1 + ((xi + zi * 3 + 8) % 3);
    for (let y = 0; y < hgt; y++) {
      dk.add(boxGeo(V(x - 0.6, y * 1.2, z - 0.6), V(x + 0.6, y * 1.2 + 1.2, z + 0.6)), crate);
      if (zi === 0 && (ci++ % 2 === 0)) { const st = sign("tariffStamp", 0.9, 0.34, 220, "#f7f0dc", [["TARIFF", 56, 54, "#b5302a"]]); st.rotation.y = Math.PI; st.position.set(x, y * 1.2 + 0.62, z - 0.62); stamps.push(st); }
    }
  }
  dk.build(dock);
  stamps.forEach((s2) => dock.add(s2));

  // ---- the Supreme Court: wide steps, eight columns, a pediment ----
  const court = mk("court"), cb = new Batch();
  cb.add(ground(-90, 90, -20, 120, 20, 20, 0), lam("courtPlazaP", () => ({ map: rep(cobbleHD(), 8, 8) })));
  for (let i = 0; i < 8; i++) cb.add(boxGeo(V(-12 + i * 0.3, 0, 22 - i * 1.0 - 6), V(12 - i * 0.3, 0.28 * (i + 1), 30)), M.marble);
  cb.add(boxGeo(V(-11, 2.2, 22), V(11, 3, 34)), M.marble);
  for (let i = 0; i < 8; i++) cb.add(new THREE.CylinderGeometry(0.62, 0.68, 7, 16).translate(0, 6.2, 0), M.marble, T(-9.4 + i * 2.7, 0, 23.2));
  cb.add(boxGeo(V(-11, 9.6, 22), V(11, 11, 34)), M.marble);
  const ped = new THREE.Shape(); ped.moveTo(-11, 0); ped.lineTo(11, 0); ped.lineTo(0, 3.2); ped.closePath();
  cb.add(new THREE.ExtrudeGeometry(ped, { depth: 1.2, bevelEnabled: false }).translate(0, 11, 21.6), M.marble);
  cb.add(boxGeo(V(-11, 3, 30), V(11, 11, 34)), M.stone);
  cb.build(court);

  // ---- an office door in a corridor wall: a name plate on it, a chair seen from behind through the opening ----
  const fed = mk("fedoor"), fb = new Batch();
  roomGeo(fb, dwall, marble, ceil, 5.5, 3.6, -8, 12);
  const fz = 6;
  fb.add(boxGeo(V(-5.5, 0, fz - 0.2), V(-0.7, 3.6, fz + 0.2)), dwall); fb.add(boxGeo(V(0.7, 0, fz - 0.2), V(5.5, 3.6, fz + 0.2)), dwall); fb.add(boxGeo(V(-0.7, 2.5, fz - 0.2), V(0.7, 3.6, fz + 0.2)), dwall);
  fb.add(quad(V(0.7, 0, fz + 5), V(-0.7, 0, fz + 5), V(-0.7, 2.6, fz + 5), V(0.7, 2.6, fz + 5)), M.cream);
  fb.add(quad(V(-0.7, 0, fz + 5), V(-0.7, 0, fz), V(-0.7, 2.6, fz), V(-0.7, 2.6, fz + 5)), M.cream);
  fb.add(quad(V(0.7, 0, fz), V(0.7, 0, fz + 5), V(0.7, 2.6, fz + 5), V(0.7, 2.6, fz)), M.cream);
  fb.add(boxGeo(V(-0.4, 2.58, fz + 1.5), V(0.4, 2.62, fz + 2.5)), M.glow);
  fb.build(fed, false);
  place(fed, "chairDesk", 1.15, 0, 0, fz + 2.2, 0, true); // seen from behind
  const fedLeaf = new THREE.Group(); fedLeaf.position.set(-0.7, 0, fz - 0.1);
  const fleaf = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.5, 0.1).translate(0.7, 1.25, 0), lam("leafP", () => ({ color: "#6a4630" }))); fleaf.castShadow = true; fedLeaf.add(fleaf); fed.add(fedLeaf);
  const govPlate = new THREE.Group(); govPlate.position.set(1.45, 1.75, fz - 0.24); // pivots on its top-left screw
  const gp = sign("govPlate", 1.3, 0.36, 220, "#d9b23a", [["GOVERNOR", 80, 58, "#241726"]]); gp.rotation.y = Math.PI; gp.position.set(-0.65, -0.18, 0); govPlate.add(gp); fed.add(govPlate);
  for (const sx of [1.45, 0.15]) { const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 8).rotateX(Math.PI / 2), M.brass); sc.position.set(sx, 1.87, fz - 0.21); fed.add(sc); }
  const driver = new THREE.Group();
  driver.add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 8).rotateX(Math.PI / 2).translate(0, 0, 0.15), M.brass));
  driver.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.22, 10).rotateX(Math.PI / 2).translate(0, 0, 0.4), M.red));
  fed.add(driver);

  // ---- the chamber: benches in rows, a rostrum, flags; the board is an effect card so its words can change ----
  const chamber = mk("chamber"), ch = new Batch();
  const carpet = lam("chamberCarpetP", () => ({ color: "#2f4a7a" }));
  roomGeo(ch, wall, carpet, ceil, 8, 6, -10, 12);
  for (let r = 0; r < 5; r++) for (const sx of [-1, 1]) {
    ch.add(boxGeo(V(sx * 1.4 + (sx > 0 ? 0 : -6.2), 0.25 * r, 2 + r * 1.5), V(sx * 1.4 + (sx > 0 ? 6.2 : 0), 0.25 * r + 0.55, 2.7 + r * 1.5)), M.wood);
    ch.add(boxGeo(V(sx * 1.4 + (sx > 0 ? 0 : -6.2), 0.25 * r + 0.55, 2.55 + r * 1.5), V(sx * 1.4 + (sx > 0 ? 6.2 : 0), 0.25 * r + 0.9, 2.7 + r * 1.5)), M.dark);
  }
  ch.add(boxGeo(V(-1.6, 0, 9), V(1.6, 1.4, 10.4)), M.wood); ch.add(boxGeo(V(-1.2, 1.4, 9.3), V(1.2, 2.4, 10.2)), M.wood);
  ch.add(boxGeo(V(-3.2, 4.2, 11.9), V(3.2, 4.3, 12)), M.gold);
  ch.build(chamber, false);
  for (const x of [-6.5, 6.5]) { const fl = flagMesh(); fl.position.set(x, 3.4, 11.5); fl.rotation.y = Math.PI; chamber.add(fl); }

  // ---- Capitol at dusk: steps, a long front, a drum with columns, a dome on top, lit windows ----
  const dusk = mk("dusk"), d = new Batch();
  d.add(ground(-120, 120, -30, 120, 30, 30, 0), lam("duskLawnP", () => ({ map: rep(grassHD(), 10, 10) })));
  d.add(ground(-9, 9, -30, 34, 3, 16, 0.02), lam("duskPaveP", () => ({ map: rep(cobbleHD(), 3, 14) })));
  for (let i = 0; i < 5; i++) d.add(boxGeo(V(-13 + i * 0.4, 0, 30 - i * 1.2 - 4.6), V(13 - i * 0.4, 0.3 * (i + 1), 38)), M.stone); // wide steps up to the front
  d.add(boxGeo(V(-11, 1.5, 36), V(11, 11, 46)), M.stone);
  for (const sx of [-1, 1]) d.add(boxGeo(V(sx * 11, 1.5, 38), V(sx * 36, 9, 46)), M.stone);
  for (let i = -5; i <= 5; i++) d.add(new THREE.CylinderGeometry(0.42, 0.46, 9.5, 14).translate(0, 5.9, 0), M.marble, T(i * 1.9, 0, 35.4)); // front columns
  d.add(boxGeo(V(-11.2, 10.9, 34.6), V(11.2, 11.6, 46)), M.stone);
  d.add(new THREE.CylinderGeometry(7.8, 8, 5, 40).translate(0, 14, 41), M.stone);
  for (let i = 0; i < 28; i++) { const a = (i / 28) * 6.283; d.add(new THREE.CylinderGeometry(0.22, 0.24, 4.3, 8).translate(Math.cos(a) * 7.9, 14.1, 41 + Math.sin(a) * 7.9), M.marble); }
  const prof: THREE.Vector2[] = [[7.6, 0], [7.9, 1.0], [7.1, 3.0], [5.6, 5.6], [3.6, 8.4], [1.8, 10.4], [0.7, 11.7], [0.35, 12.7], [0.0, 13.2]].map(([x, y]) => new THREE.Vector2(x, y));
  d.add(new THREE.LatheGeometry(prof, 44).translate(0, 16.4, 41), M.white);
  d.add(new THREE.CylinderGeometry(0.1, 0.12, 2.2, 8).translate(0, 30.5, 41), M.brass);
  for (const sx of [-1, 1]) for (let i = 0; i < 9; i++) for (let r = 0; r < 2; r++) d.add(boxGeo(V(sx * (14 + i * 2.4), 3.4 + r * 3, 37.9), V(sx * (14 + i * 2.4) + 1.0, 5.6 + r * 3, 38.1)), M.windowGlow);
  for (let i = 0; i < 6; i++) d.add(boxGeo(V(-9 + i * 3.4, 3.5, 35.9), V(-8 + i * 3.4, 6.6, 36.1)), M.windowGlow);
  d.build(dusk, false);
  return { groups, towerA, towerB, doors: doorGroups, stamp, plate, scalesBeam, congressDoor, govPlate, driver, fedLeaf };
};
void twoTone;
