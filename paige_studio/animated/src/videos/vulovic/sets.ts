// The places of The Flight Attendant Who Fell: the open sky with cloud puffs, an airliner cabin, a snowy spruce wood with a wreck half buried, and a hospital ward.
// The DC-9 is a generic airliner, not a drawing of the real aircraft. Signs and cards are illustrative.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad, Kit } from "./build";
import { ctex, rep } from "./paint";

const type = (g: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, col: string) => {
  g.fillStyle = col; g.font = `900 ${size}px Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y);
};
const ground = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);
const snowTex = () => ctex("snowP", 1024, 1024, (g, r) => {
  g.fillStyle = "#eef3fa"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 80; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "170,190,220" : "255,255,255"},${0.06 + r() * 0.1})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 60 + r() * 160, 12 + r() * 30, r() * 0.5, 0, 7); g.fill(); }
});
const cabinWall = () => ctex("cabinWall", 1024, 1024, (g, r) => {
  g.fillStyle = "#e9e4d6"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 20; i++) { g.fillStyle = `rgba(120,110,90,${0.03 + r() * 0.04})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 60 + r() * 120, 30 + r() * 60, 0, 0, 7); g.fill(); }
});
const wardWall = () => ctex("wardWall", 1024, 1024, (g, r) => {
  g.fillStyle = "#d8ebe4"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 20; i++) { g.fillStyle = `rgba(90,130,120,${0.03 + r() * 0.04})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 60 + r() * 120, 30 + r() * 60, 0, 0, 7); g.fill(); }
});
const carpet = () => ctex("cabinCarpet", 512, 512, (g, r) => {
  g.fillStyle = "#3a4f78"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.03 + r() * 0.04})`; g.fillRect(r() * 512, r() * 512, 40 + r() * 80, 10); }
});
const floorTile = () => ctex("wardFloor", 512, 512, (g) => {
  g.fillStyle = "#e6ece8"; g.fillRect(0, 0, 512, 512); g.strokeStyle = "rgba(120,140,130,0.5)"; g.lineWidth = 4;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.moveTo(0, i * 128); g.lineTo(512, i * 128); g.stroke(); }
});

export type Sets = {
  groups: Record<string, THREE.Group>;
  clockHands: THREE.Object3D[]; winDay: THREE.Object3D; winNight: THREE.Object3D; policeSign: THREE.Object3D; birds: THREE.Group[];
  planeA: THREE.Group; planeB: THREE.Group;
};

export const buildSets = (root: THREE.Object3D, _kit: Kit): Sets => {
  const groups: Record<string, THREE.Group> = {};
  const mk = (n: string) => { const g = new THREE.Group(); g.visible = false; root.add(g); groups[n] = g; return g; };
  const white = lam("planeWhite", () => ({ color: "#f2f1ee" })), stripe = lam("planeStripe", () => ({ color: "#c8302a" })), metal = lam("trolleyMetal", () => ({ color: "#aeb4bc" }));
  const dark = lam("planeDark", () => ({ color: "#3a3a46" })), char = lam("planeChar", () => ({ color: "#4a3f3c" }));
  const puff = lam("cloudPuff", () => ({ color: "#fbfcff" }));

  // ---- the sky: cloud puffs through a tall column (so the camera passing them shows the speed), and the airliner in two halves ----
  const sky = mk("sky"), sb = new Batch();
  for (let i = 0; i < 90; i++) {
    const h = (n: number) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };
    const x = -50 + h(1) * 100, y = 70 - i * 2.1 + h(2) * 3, z = 26 + h(3) * 60, s2 = 2.5 + h(4) * 4;
    sb.add(new THREE.SphereGeometry(1, 14, 10).scale(s2 * 1.8, s2 * 0.7, s2).translate(x, y, z), puff);
    sb.add(new THREE.SphereGeometry(1, 14, 10).scale(s2, s2 * 0.6, s2 * 0.8).translate(x + s2, y - s2 * 0.1, z - 1), puff);
  }
  sb.build(sky, false);
  const plane = (back: boolean) => {
    const g = new THREE.Group(), b = new Batch();
    const x0 = back ? -1 : 0, x1 = back ? 0 : 1;
    // the fuselage runs along x; the front half is x < 0, the tail half x > 0
    b.add(new THREE.CylinderGeometry(1.5, 1.5, 9, 20).rotateZ(Math.PI / 2).translate(back ? 4.5 : -4.5, 0, 0), white);
    b.add(new THREE.CylinderGeometry(1.52, 1.52, 0.5, 20).rotateZ(Math.PI / 2).translate(back ? 3 : -3, 0, 0), stripe);
    if (back) { b.add(boxGeo(V(6.2, 1.2, -0.12), V(8.6, 4.4, 0.12)), stripe); b.add(boxGeo(V(6.6, 2.6, -2.6), V(8.8, 2.9, 2.6)), white); }
    else { b.add(new THREE.ConeGeometry(1.5, 2.4, 20).rotateZ(Math.PI / 2).translate(-10.2, 0, 0), white); b.add(boxGeo(V(-6.5, -0.3, -7.5), V(-2.5, 0.1, 7.5)), white); }
    b.add(boxGeo(V(back ? 3.5 : -5.5, -1.4, -0.5), V(back ? 4.5 : -4.5, -0.8, 0.5)), dark);
    void x0; void x1; void char;
    b.build(g, false);
    return g;
  };
  const planeA = plane(false), planeB = plane(true);
  planeA.visible = planeB.visible = false;
  planeA.position.set(0, 0, 30); planeB.position.set(0, 0, 30);
  sky.add(planeA, planeB);
  const birds: THREE.Group[] = [];

  // ---- the snowy wood: white ground, spruces, a wreck half buried, a snowbank ----
  const wood = mk("wood"), wb = new Batch();
  const snow = lam("snowL", () => ({ map: rep(snowTex(), 6, 6) })), spruce = lam("spruceL", () => ({ color: "#2f5a4a" })), spruce2 = lam("spruceL2", () => ({ color: "#3f7a60" }));
  const sn = lam("snowCap", () => ({ color: "#f4f8ff" })), trunk = lam("spruceTrunk", () => ({ color: "#5a4234" }));
  wb.add(ground(-220, 220, -40, 240, 50, 60), snow);
  const tree = (x: number, z: number, h: number) => {
    wb.add(new THREE.CylinderGeometry(0.25, 0.35, 1.4, 8).translate(x, 0.7, z), trunk);
    for (let k = 0; k < 4; k++) { const rr = (2.1 - k * 0.45) * h / 6, y = 1.2 + k * h * 0.2; wb.add(new THREE.ConeGeometry(rr, h * 0.3, 10).translate(x, y + h * 0.15, z), k % 2 ? spruce2 : spruce); wb.add(new THREE.ConeGeometry(rr * 0.8, h * 0.12, 10).translate(x, y + h * 0.27, z), sn); }
  };
  for (let i = 0; i < 70; i++) {
    const h = (n: number) => { const v = Math.sin(i * 91.7 + n * 211.3) * 43758.5453; return v - Math.floor(v); };
    const x = -40 + h(1) * 80, z = -2 + h(2) * 70;
    if (Math.abs(x) < 5 && z < 9) continue;
    tree(x, z, 5 + h(3) * 4);
  }
  wb.add(new THREE.SphereGeometry(1, 20, 12).scale(3.2, 1.1, 2.2).translate(2.6, 0.1, 3.4), sn);       // the snowbank
  wb.add(new THREE.SphereGeometry(1, 20, 12).scale(2.0, 0.7, 1.4).translate(-1.0, 0.0, 5.4), sn);
  wb.add(new THREE.CylinderGeometry(1.0, 1.0, 3.2, 16, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(0.4).translate(-3.0, 0.5, 2.6), white);  // the wreck: half a fuselage section
  wb.add(boxGeo(V(-1.4, 0.0, 4.6), V(-0.8, 0.5, 5.2)), char);
  wb.add(boxGeo(V(-5.6, 0.0, 3.2), V(-4.8, 0.7, 4.0)), metal);
  wb.build(wood, false);

  // ---- the cabin: a narrow tube, two rows of seats either side of the aisle, windows, overhead bins, a trolley ----
  const cabin = mk("cabin"), cb = new Batch();
  const W = 2.6, H = 2.6, D = 2.6;
  const wall = lam("cabinWallP", () => ({ map: cabinWall() })), floor = lam("cabinCarpetP", () => ({ map: rep(carpet(), 2, 12) }));
  cb.add(quad(V(W, 0, D), V(-W, 0, D), V(-W, H, D), V(W, H, D), 1, 1), wall);
  cb.add(quad(V(-W, 0, D), V(-W, 0, -30), V(-W, H, -30), V(-W, H, D), 8, 1), wall);
  cb.add(quad(V(W, 0, -30), V(W, 0, D), V(W, H, D), V(W, H, -30), 8, 1), wall);
  cb.add(ground(-W, W, -30, D, 1, 8), floor);
  cb.add(quad(V(-W, H, D), V(W, H, D), V(W, H, -30), V(-W, H, -30), 1, 1), lam("cabinCeil", () => ({ color: "#f1ede2" })));
  const seatM = lam("seatBlue", () => ({ color: "#4a68a8" })), seatB = lam("seatBack", () => ({ color: "#3f5894" }));
  for (const z of [0.3, 1.2, 2.1]) for (const sx of [-1, 1]) {
    const xa = sx * 0.55, xb = sx * 2.2;
    cb.add(boxGeo(V(Math.min(xa, xb), 0.0, z - 0.3), V(Math.max(xa, xb), 0.5, z + 0.3)), seatM);
    cb.add(boxGeo(V(Math.min(xa, xb), 0.5, z + 0.18), V(Math.max(xa, xb), 1.35, z + 0.3)), seatB);
  }
  for (const sx of [-1, 1]) cb.add(boxGeo(V(sx * 2.0, 1.9, -30), V(sx * 2.6, 2.4, D)), lam("cabinBin", () => ({ color: "#ddd8c8" })));
  cb.build(cabin, false);
  const winM = new THREE.MeshBasicMaterial({ color: "#bfdcf5" });
  for (const sx of [-1, 1]) for (const z of [-3.6, -2.4, -1.2, 0, 1.2, 2.0]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.5), winM); w.rotation.y = sx > 0 ? -Math.PI / 2 : Math.PI / 2; w.position.set(sx * (W - 0.02), 1.3, z); cabin.add(w); }
  const trolley = new Batch();
  trolley.add(boxGeo(V(0.5, 0.0, -0.1), V(1.1, 0.95, 0.7)), metal); trolley.add(boxGeo(V(0.5, 0.95, -0.1), V(1.1, 1.0, 0.7)), dark);
  trolley.build(cabin, false);

  // ---- the ward: pale walls, tiled floor, a bed with a pillow, a monitor ----
  const ward = mk("ward"), rb = new Batch();
  const wallW = lam("wardWallP", () => ({ map: wardWall() })), floorW = lam("wardFloorP", () => ({ map: rep(floorTile(), 3, 8) }));
  rb.add(quad(V(3.4, 0, 2.4), V(-3.4, 0, 2.4), V(-3.4, 3.2, 2.4), V(3.4, 3.2, 2.4), 1, 1), wallW);
  rb.add(quad(V(-3.4, 0, 2.4), V(-3.4, 0, -30), V(-3.4, 3.2, -30), V(-3.4, 3.2, 2.4), 6, 1), wallW);
  rb.add(quad(V(3.4, 0, -30), V(3.4, 0, 2.4), V(3.4, 3.2, 2.4), V(3.4, 3.2, -30), 6, 1), wallW);
  rb.add(ground(-3.4, 3.4, -30, 2.4, 1, 8), floorW);
  rb.add(quad(V(-3.4, 3.2, 2.4), V(3.4, 3.2, 2.4), V(3.4, 3.2, -30), V(-3.4, 3.2, -30), 1, 1), lam("wardCeil", () => ({ color: "#f3f6f4" })));
  rb.add(boxGeo(V(-0.4, 0.3, 0.3), V(2.4, 0.6, 1.5)), lam("bedFrame", () => ({ color: "#aab4bc" })));
  rb.add(boxGeo(V(-0.4, 0.6, 0.3), V(2.4, 0.78, 1.5)), lam("bedSheet", () => ({ color: "#f7f7fb" })));
  rb.add(boxGeo(V(-0.4, 0.78, 0.5), V(0.3, 0.95, 1.3)), lam("pillow", () => ({ color: "#ffffff" })));
  rb.add(boxGeo(V(-0.5, 0.0, 0.2), V(-0.4, 1.4, 0.3)), metal); rb.add(boxGeo(V(2.4, 0.0, 0.2), V(2.5, 1.4, 0.3)), metal);
  rb.build(ward, false);
  const mon = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.45), new THREE.MeshBasicMaterial({ map: ctex("heartMon", 256, 160, (g) => {
    g.fillStyle = "#10201c"; g.fillRect(0, 0, 256, 160); g.strokeStyle = "#5fe39a"; g.lineWidth = 5; g.beginPath(); g.moveTo(10, 90);
    for (let x = 10; x < 250; x += 60) { g.lineTo(x + 20, 90); g.lineTo(x + 28, 40); g.lineTo(x + 36, 120); g.lineTo(x + 44, 90); g.lineTo(x + 60, 90); } g.stroke();
    type(g, "BP", 224, 24, 24, "#5fe39a"); g.strokeStyle = "#241726"; g.lineWidth = 8; g.strokeRect(4, 4, 248, 152);
  }), color: 0xdddddd }));
  mon.rotation.y = Math.PI; mon.position.set(1.0, 1.7, 2.35); ward.add(mon);

  const dummy = () => { const o = new THREE.Object3D(); o.visible = false; root.add(o); return o; };
  return { groups, clockHands: [], winDay: dummy(), winNight: dummy(), policeSign: dummy(), birds, planeA, planeB };
};
