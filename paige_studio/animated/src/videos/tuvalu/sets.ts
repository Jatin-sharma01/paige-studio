// The places of Tuvalu Sold Two Letters: a tiny sand island with palms in a wide sea (and a scatter of smaller islets), and a plain office with a desk
// and a computer. The screen and the signs are illustrative. Furniture is Kenney CC0.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad, kitClone, Kit } from "./build";
import { ctex, rep, beamHD } from "./paint";

const type = (g: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, col: string, font = "Arial, sans-serif") => {
  g.fillStyle = col; g.font = `900 ${size}px ${font}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y);
};
const between = (a: THREE.Vector3, b: THREE.Vector3, r: number, seg = 8) => {
  const gm = new THREE.CylinderGeometry(r * 0.8, r, a.distanceTo(b), seg);
  return gm.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5),
    new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()), V(1, 1, 1)));
};
const ground = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);

/** warm sand with soft ripples and a few darker patches: nothing finer than a few pixels, so it does not shimmer */
const sandTex = () => ctex("sandP", 1024, 1024, (g, r) => {
  g.fillStyle = "#e9d49a"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "190,150,90" : "255,240,190"},${0.05 + r() * 0.09})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 50 + r() * 150, 10 + r() * 24, r() * 0.6, 0, 7); g.fill(); }
});
/** the computer screen: a browser bar and a video page with a play button */
const screenTex = () => ctex("tvScreen", 512, 320, (g) => {
  g.fillStyle = "#f3efe4"; g.fillRect(0, 0, 512, 320);
  g.fillStyle = "#cfd6df"; g.fillRect(0, 0, 512, 56);
  g.fillStyle = "#ffffff"; g.beginPath(); g.roundRect(24, 10, 464, 36, 18); g.fill();
  type(g, "watch-this.tv", 256, 29, 26, "#2f3d5a");
  g.fillStyle = "#1c2230"; g.fillRect(40, 84, 432, 200);
  g.fillStyle = "#e5342a"; g.beginPath(); g.arc(256, 184, 54, 0, 7); g.fill();
  g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(238, 156); g.lineTo(238, 212); g.lineTo(286, 184); g.closePath(); g.fill();
  g.strokeStyle = "#241726"; g.lineWidth = 8; g.strokeRect(4, 4, 504, 312);
});
const wallTexOffice = () => ctex("officeWall", 1024, 1024, (g, r) => {
  g.fillStyle = "#cfe0dc"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(80,110,110,${0.03 + r() * 0.05})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 60 + r() * 140, 30 + r() * 70, 0, 0, 7); g.fill(); }
});
const floorTexOffice = () => ctex("officeFloor", 1024, 1024, (g, r) => {
  const rows = 6, h = 1024 / rows;
  for (let i = 0; i < rows; i++) {
    let x = -r() * 300;
    while (x < 1024) { const w = 380 + r() * 360; g.fillStyle = ["#a8794a", "#a0714a", "#b0804e", "#9a6a42"][Math.floor(r() * 4)]; g.fillRect(x, i * h, w, h); g.fillStyle = "rgba(70,40,25,0.22)"; g.fillRect(x, i * h, 3, h); x += w; }
    g.fillStyle = "rgba(70,40,25,0.28)"; g.fillRect(0, i * h, 1024, 4);
  }
});
const mapTex = () => ctex("pacificMap", 640, 400, (g) => {
  g.fillStyle = "#7fb7c9"; g.fillRect(0, 0, 640, 400);
  g.fillStyle = "#9cc279"; for (const [x, y, r] of [[120, 120, 20], [190, 150, 12], [250, 110, 9], [420, 260, 14], [470, 300, 8], [330, 220, 10], [545, 150, 18], [300, 320, 7]]) { g.beginPath(); g.ellipse(x, y, r * 1.5, r, 0.3, 0, 7); g.fill(); }
  g.strokeStyle = "#241726"; g.lineWidth = 10; g.strokeRect(5, 5, 630, 390);
  g.fillStyle = "#d4202a"; g.beginPath(); g.arc(420, 260, 11, 0, 7); g.fill();
});

export type Sets = {
  groups: Record<string, THREE.Group>;
  clockHands: THREE.Object3D[]; winDay: THREE.Object3D; winNight: THREE.Object3D; policeSign: THREE.Object3D; birds: THREE.Group[];
};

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
  const trunk = lam("palmTrunk", () => ({ color: "#8a6a4a" })), leaf = lam("palmLeaf", () => ({ color: "#4f9a58" })), leaf2 = lam("palmLeaf2", () => ({ color: "#6bb060" }));
  const sand = lam("sandL", () => ({ map: rep(sandTex(), 4, 4) })), wet = lam("wetSandL", () => ({ color: "#c9b27c" }));

  // ---- the island: a sand disc with a low rim, palms, and a scatter of smaller islets in the sea ----
  const island = mk("island"), b = new Batch();
  const disc = (x: number, z: number, r: number) => {
    b.add(new THREE.CylinderGeometry(r * 0.92, r, 0.5, 44).translate(x, -0.25, z), wet);
    b.add(new THREE.CylinderGeometry(r * 0.9, r * 0.92, 0.06, 44).translate(x, -0.02, z), sand);
  };
  const palm = (x: number, z: number, h: number, lean: number, yaw: number, seed: number) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 4; i++) { const k = i / 4; pts.push(V(x + Math.sin(yaw) * lean * k * k, h * k, z + Math.cos(yaw) * lean * k * k)); }
    for (let i = 0; i < 4; i++) b.add(between(pts[i], pts[i + 1], 0.2 - i * 0.025), trunk);
    const top = pts[4];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + seed, dx = Math.cos(a), dz = Math.sin(a), len = 2.7 + 0.5 * Math.sin(i * 2.1 + seed);
      const tip = V(top.x + dx * len, top.y - 0.9 - 0.2 * (i % 3), top.z + dz * len), mid = V(top.x + dx * len * 0.55, top.y + 0.35, top.z + dz * len * 0.55);
      const px = -dz * 0.42, pz = dx * 0.42;
      const mat = i % 2 ? leaf : leaf2;
      for (const [p, q2, r2] of [[top, V(mid.x + px, mid.y, mid.z + pz), tip], [top, tip, V(mid.x + px, mid.y, mid.z + pz)], [top, V(mid.x - px, mid.y, mid.z - pz), tip], [top, tip, V(mid.x - px, mid.y, mid.z - pz)]] as const) {
        const gm = new THREE.BufferGeometry().setFromPoints([p, q2, r2]); gm.computeVertexNormals(); b.add(gm, mat);
      }
    }
  };
  disc(0, 4, 13);
  palm(-4.2, 4.0, 5.2, 1.2, 0.8, 0.2); palm(4.8, 5.6, 6.0, -1.4, 2.2, 1.1); palm(-8.0, 1.0, 5.6, 1.4, 4.0, 2.0); palm(8.4, 0.4, 5.0, -1.1, 5.1, 0.6); palm(0.8, 9.0, 6.4, 0.8, 1.5, 3.1);
  const islets: [number, number, number, number][] = [[34, 70, 7, 2], [-46, 96, 9, 2], [66, 48, 5, 1], [-30, 44, 4.5, 1], [12, 140, 8, 2], [-84, 150, 10, 3], [96, 120, 8, 2], [-8, 56, 3.2, 1]];
  for (const [x, z, r, n] of islets) { disc(x, z, r); for (let i = 0; i < n; i++) palm(x + (i - 0.5) * r * 0.5, z + (i % 2) * r * 0.3, 4 + i, 0.8 * (i % 2 ? 1 : -1), i * 1.7 + x, i + x * 0.01); }
  b.build(island, false);
  // gulls over the island (the world flies them)
  const birds: THREE.Group[] = [];
  for (let i = 0; i < 9; i++) {
    const g = new THREE.Group();
    for (const sg of [-1, 1]) {
      const wg = new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(sg * 0.45, 0.06, -0.12), V(sg * 0.25, 0, 0.2)]); wg.computeVertexNormals();
      const w = new THREE.Mesh(wg, new THREE.MeshBasicMaterial({ color: i % 3 ? "#f4ecdc" : "#c8d0e0", side: THREE.DoubleSide })); w.name = sg < 0 ? "wl" : "wr"; g.add(w);
    }
    g.scale.setScalar(1.6); birds.push(g); island.add(g);
  }

  // ---- the office: wall colour, boards, a rug, a big desk with a computer, a map of the Pacific ----
  const room = mk("office"), rb = new Batch();
  const W = 3.4, H = 4.6, D = 2.2;
  const wall = lam("officeWallP", () => ({ map: wallTexOffice() })), floor = lam("officeFloorP", () => ({ map: rep(floorTexOffice(), 2, 2) }));
  const ceil = lam("officeCeilP", () => ({ color: "#efe9dc" }));
  rb.add(quad(V(W, 0, D), V(-W, 0, D), V(-W, H, D), V(W, H, D), 1, 1), wall);
  rb.add(quad(V(-W, 0, D), V(-W, 0, -30), V(-W, H, -30), V(-W, H, D), 3, 1), wall);
  rb.add(quad(V(W, 0, -30), V(W, 0, D), V(W, H, D), V(W, H, -30), 3, 1), wall);
  rb.add(ground(-W, W, -30, D, W / 2, (D + 30) / 4), floor);
  rb.add(quad(V(-W, H, D), V(W, H, D), V(W, H, -30), V(-W, H, -30), 1, 1), ceil);
  rb.add(boxGeo(V(-W, 0, 1.55), V(W, 0.95, D), 2), lam("officePanel", () => ({ color: "#6f93a0" })));
  rb.add(boxGeo(V(-W, 0.95, 2.12), V(W, 1.02, D)), lam("officeTrim", () => ({ color: "#b98a52" })));
  rb.build(room, false);
  place(room, "desk", 1.0, 0.3, 0, 1.4, Math.PI); place(room, "chairDesk", 1.1, 0.3, 0, 0.5, Math.PI);
  place(room, "lampSquareTable", 0.5, -0.5, 1.0, 1.4, 0); place(room, "bookcaseClosedDoors", 2.1, 2.9, 0, 0.2, -Math.PI / 2);
  place(room, "pottedPlant", 0.8, -2.8, 0, 1.7, 0);
  // the computer on the desk: a slim monitor with a screen, a stand and a keyboard
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.64, 0.05), new THREE.MeshLambertMaterial({ color: "#2e2a36" })); frame.position.set(0.3, 1.42, 1.5); room.add(frame);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.55), new THREE.MeshBasicMaterial({ map: screenTex(), color: 0xe8e8e8 })); screen.rotation.y = Math.PI; screen.position.set(0.3, 1.42, 1.473); room.add(screen);
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, 0.05), new THREE.MeshLambertMaterial({ color: "#2e2a36" })); stand.position.set(0.3, 1.0, 1.5); room.add(stand);
  const kb = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 0.18), new THREE.MeshLambertMaterial({ color: "#d8d4ca" })); kb.position.set(0.3, 0.99, 1.15); room.add(kb);
  const map = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.94), new THREE.MeshBasicMaterial({ map: mapTex(), color: 0xe0e0e0 })); map.rotation.y = Math.PI; map.position.set(-1.8, 2.7, 2.1); room.add(map);

  const dummy = () => { const o = new THREE.Object3D(); o.visible = false; root.add(o); return o; };
  return { groups, clockHands: [], winDay: dummy(), winNight: dummy(), policeSign: dummy(), birds };
};
void beamHD;
