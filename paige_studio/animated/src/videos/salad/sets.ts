// The places of the short as static three.js groups, painted on canvases: the tank yard on the harbour, the cut-open
// tanks of the explanation, the office, the kitchen shelf, the exchange floor and the diner.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad, kitClone, Kit } from "./build";
import { ctex, rep, planksHD, beamHD, stoneHD } from "./paint";
import { twoTone } from "./shade";
import { TANK_H, TANK_R, V3 } from "./story";

// ---------------- painted textures ----------------
const type = (g: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, col: string, font = "Georgia, serif") => {
  g.fillStyle = col; g.font = `900 ${size}px ${font}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y);
};
/** riveted white tank plates with rust runs; `label` is painted on the side that faces -z */
const tankTex = (label: string, base = "#e8dcc0") => ctex(`tank|${label}|${base}`, 2048, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 2048, 1024);
  for (let row = 0; row < 5; row++) for (let col = 0; col < 12; col++) {
    const x = (col + (row % 2) * 0.5) * (2048 / 12), y = row * (1024 / 5);
    g.fillStyle = `rgba(${90 + r() * 30},${70 + r() * 20},${60 + r() * 20},${0.03 + r() * 0.06})`;
    g.fillRect(x, y, 2048 / 12, 1024 / 5);
  }
  g.strokeStyle = "rgba(55,42,48,0.78)"; g.lineWidth = 5;
  for (let row = 0; row <= 5; row++) { const y = row * (1024 / 5); g.beginPath(); g.moveTo(0, y); g.lineTo(2048, y); g.stroke(); }
  g.lineWidth = 4;
  for (let row = 0; row < 5; row++) for (let col = 0; col <= 12; col++) {
    const x = (col + (row % 2) * 0.5) * (2048 / 12), y = row * (1024 / 5);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 1024 / 5); g.stroke();
  }
  g.fillStyle = "rgba(55,42,48,0.55)";
  for (let row = 0; row <= 5; row++) for (let i = 0; i < 80; i++) { g.beginPath(); g.arc((i + 0.5) * (2048 / 80), row * (1024 / 5) + 9, 3.2, 0, 7); g.fill(); }
  for (let i = 0; i < 46; i++) { // rust runs down from the seams
    const x = r() * 2048, y = Math.floor(r() * 5) * (1024 / 5), l = 40 + r() * 170;
    const gr = g.createLinearGradient(x, y, x, y + l);
    gr.addColorStop(0, `rgba(160,84,44,${0.3 + r() * 0.4})`); gr.addColorStop(1, "rgba(160,84,44,0)");
    g.fillStyle = gr; g.fillRect(x, y, 4 + r() * 13, l);
  }
  for (let i = 0; i < 18; i++) { // patched plates
    g.fillStyle = `rgba(120,108,100,${0.16 + r() * 0.2})`; const x = r() * 2048, y = r() * 1024, w = 40 + r() * 110, h = 26 + r() * 60; g.fillRect(x, y, w, h);
    g.strokeStyle = "rgba(50,40,44,0.6)"; g.lineWidth = 3; g.strokeRect(x, y, w, h);
  }
  const b = g.createLinearGradient(0, 860, 0, 1024); b.addColorStop(0, "rgba(90,70,60,0)"); b.addColorStop(1, "rgba(70,52,48,0.5)");
  g.fillStyle = b; g.fillRect(0, 860, 2048, 164);
  if (label) {
    g.save(); g.translate(1024, 512); g.scale(0.727, 1);
    const lines = label.split(" ");
    lines.forEach((s, i) => type(g, s, 0, (i - (lines.length - 1) / 2) * 190, 190, "#b5302a"));
    g.strokeStyle = "#b5302a"; g.lineWidth = 12; const bw = lines.length > 1 ? 640 : 420, bh = lines.length * 190 + 50; g.strokeRect(-bw / 2, -bh / 2, bw, bh);
    g.restore();
  }
});
const concrete = () => ctex("concreteS", 1024, 1024, (g, r) => {
  g.fillStyle = "#b8ad9c"; g.fillRect(0, 0, 1024, 1024);
  for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) {
    g.fillStyle = `rgba(${120 + r() * 60},${110 + r() * 50},${100 + r() * 50},${0.1 + r() * 0.16})`;
    g.fillRect(x * 256, y * 256, 256, 256);
  }
  for (let i = 0; i < 9; i++) {
    g.fillStyle = `rgba(52,42,58,${0.12 + r() * 0.2})`; g.beginPath();
    g.ellipse(r() * 1024, r() * 1024, 20 + r() * 90, 10 + r() * 40, r() * 3, 0, 7); g.fill();
  }
  g.strokeStyle = "rgba(50,40,52,0.75)"; g.lineWidth = 4;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 256, 0); g.lineTo(i * 256, 1024); g.moveTo(0, i * 256); g.lineTo(1024, i * 256); g.stroke(); }
  g.lineWidth = 2.5;
  for (let i = 0; i < 12; i++) { // cracks
    let x = r() * 1024, y = r() * 1024; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 80; y += (r() - 0.5) * 80; g.lineTo(x, y); }
    g.stroke();
  }
});
/** painted cross section of a tank: forty feet of seawater under two feet of oil, to scale */
const sectionTex = () => ctex("section", 1024, 1170, (g, r) => {
  const oilH = 1170 * (2 / 42);
  const w = g.createLinearGradient(0, oilH, 0, 1170);
  w.addColorStop(0, "#2f9fe6"); w.addColorStop(0.5, "#1c6fd0"); w.addColorStop(1, "#123f9e");
  g.fillStyle = w; g.fillRect(0, oilH, 1024, 1170);
  g.strokeStyle = "rgba(170,225,255,0.55)"; g.lineWidth = 5;
  for (let i = 0; i < 34; i++) { // soft wave marks
    const x = r() * 1024, y = oilH + 40 + r() * 1080, l = 40 + r() * 90;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 12, x + l, y); g.stroke();
  }
  for (let i = 0; i < 5; i++) { // light shafts falling through the water
    const x = 100 + i * 200 + r() * 70, sh = g.createLinearGradient(0, oilH, 0, 1000); sh.addColorStop(0, "rgba(190,235,255,0.28)"); sh.addColorStop(1, "rgba(190,235,255,0)");
    g.fillStyle = sh; g.beginPath(); g.moveTo(x, oilH); g.lineTo(x + 70, oilH); g.lineTo(x + 170, 1000); g.lineTo(x + 20, 1000); g.closePath(); g.fill();
  }
  for (let i = 0; i < 40; i++) { // bubbles
    g.strokeStyle = "rgba(210,240,255,0.7)"; g.lineWidth = 3;
    g.beginPath(); g.arc(r() * 1024, oilH + 40 + r() * 1090, 4 + r() * 12, 0, 7); g.stroke();
  }
  const o = g.createLinearGradient(0, 0, 0, oilH);
  o.addColorStop(0, "#ffe27a"); o.addColorStop(1, "#f2b019");
  g.fillStyle = o; g.fillRect(0, 0, 1024, oilH);
  g.strokeStyle = "#241726"; g.lineWidth = 9;
  g.beginPath(); g.moveTo(0, oilH); g.lineTo(1024, oilH); g.stroke();
});
/** a room's wall: coloured blocks with a slanted patch of warm window light */
const wallTex = (key: string, cols: string[], patch = true) => ctex(`wall|${key}`, 1024, 1024, (g, r) => {
  const bh = 64, bw = 128;
  for (let row = 0; row < 16; row++) for (let c = -1; c < 9; c++) {
    g.fillStyle = cols[Math.floor(r() * cols.length) % cols.length];
    g.fillRect(c * bw + (row % 2) * 64, row * bh, bw, bh);
  }
  g.strokeStyle = "rgba(40,50,48,0.5)"; g.lineWidth = 3;
  for (let row = 0; row <= 16; row++) {
    g.beginPath(); g.moveTo(0, row * bh); g.lineTo(1024, row * bh); g.stroke();
    for (let c = -1; c < 9; c++) { const x = c * bw + (row % 2) * 64; g.beginPath(); g.moveTo(x, row * bh); g.lineTo(x, row * bh + bh); g.stroke(); }
  }
  if (patch) {
    g.fillStyle = "rgba(255,226,92,0.5)"; g.beginPath();
    g.moveTo(0, 560); g.lineTo(760, 170); g.lineTo(980, 170); g.lineTo(980, 330); g.lineTo(0, 840); g.closePath(); g.fill();
  }
});
const floorTex = (key: string, a: string, b: string) => ctex(`floor|${key}`, 512, 512, (g) => {
  for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) { g.fillStyle = (x + y) % 2 ? a : b; g.fillRect(x * 128, y * 128, 128, 128); }
  g.strokeStyle = "rgba(30,30,50,0.55)"; g.lineWidth = 3;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.moveTo(0, i * 128); g.lineTo(512, i * 128); g.stroke(); }
});
const signTex = (key: string, w: number, h: number, bg: string, lines: [string, number, number, string][]) => ctex(`sign|${key}`, w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = "#241726"; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12);
  for (const [s, y, size, col] of lines) type(g, s, w / 2, y, size, col, "Arial, sans-serif");
});
/** dressing bottle label: herbs and vinegar under oil once it has split; mixed cloudy when not */
const bottleTex = (split: boolean) => ctex(`bottle|${split}`, 512, 1024, (g, r) => {
  if (split) {
    const o = g.createLinearGradient(0, 180, 0, 500); o.addColorStop(0, "#ffe27a"); o.addColorStop(1, "#f0b224");
    g.fillStyle = o; g.fillRect(0, 0, 512, 500);
    const v = g.createLinearGradient(0, 500, 0, 1024); v.addColorStop(0, "#d8622f"); v.addColorStop(1, "#a53a22");
    g.fillStyle = v; g.fillRect(0, 500, 512, 524);
    g.fillStyle = "#241726"; g.fillRect(0, 494, 512, 12);
    for (let i = 0; i < 110; i++) { g.fillStyle = ["#2c6e2e", "#e8d9a8", "#7a3320"][i % 3]; g.beginPath(); g.arc(r() * 512, 620 + r() * 400, 3 + r() * 6, 0, 7); g.fill(); }
  } else {
    g.fillStyle = "#e9a24a"; g.fillRect(0, 0, 512, 1024);
    for (let i = 0; i < 300; i++) { g.fillStyle = ["#d8622f", "#ffe27a", "#2c6e2e", "#f4d28a"][i % 4]; g.beginPath(); g.arc(r() * 512, 60 + r() * 960, 3 + r() * 9, 0, 7); g.fill(); }
  }
});

// ---------------- pieces ----------------
const between = (a: THREE.Vector3, b: THREE.Vector3, r: number, seg = 12) => {
  const gm = new THREE.CylinderGeometry(r, r, a.distanceTo(b), seg);
  return gm.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5),
    new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()), V(1, 1, 1)));
};
const groundQuad = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);

export type Mats = ReturnType<typeof materials>;
const materials = () => ({
  iron: twoTone(new THREE.MeshPhongMaterial({ color: "#3d414c", specular: "#8a8a8a", shininess: 60 }), 0.15),
  steel: twoTone(new THREE.MeshPhongMaterial({ color: "#8a8f98", specular: "#b0b0b0", shininess: 45 }), 0.15),
  pipe: lam("pipeS", () => ({ color: "#b5563a" })),
  pipeB: lam("pipeB", () => ({ color: "#4e6f8c" })),
  roof: lam("tankRoof", () => ({ color: "#a79c8c" })),
  concrete: lam("concreteS", () => ({ map: rep(concrete(), 90, 90) })),
  base: lam("baseS", () => ({ map: stoneHD("baseS", ["#b7ac9c", "#ada292", "#c0b5a5", "#a89d8d"], "#857a6c") })),
  wood: lam("woodS", () => ({ map: beamHD() })),
  plank: lam("plankS", () => ({ map: planksHD() })),
  red: lam("redS", () => ({ color: "#c0453a" })),
  blue: lam("blueS", () => ({ color: "#3f6fb5" })),
  cream: lam("creamS", () => ({ color: "#efe3c6" })),
  green: lam("greenS", () => ({ color: "#5d7a3a" })),
  dark: lam("darkS", () => ({ color: "#2e2a36" })),
  barrel: lam("barrelS", () => ({ color: "#8f4a30" })),
  brickfar: lam("brickfarS", () => ({ color: "#a65c44" })),
});

/** one tank: wall, domed roof, concrete ring, walkway rail round the top */
const tank = (b: Batch, x: number, z: number, wall: THREE.Material, M: Mats, rail = true) => { // rail stops over the front of the tank
  const m = new THREE.Matrix4().makeTranslation(x, 0, z);
  const body = new THREE.CylinderGeometry(TANK_R, TANK_R, TANK_H, 56, 1, true); body.translate(0, TANK_H / 2, 0);
  b.add(body, wall, m);
  const dome = new THREE.CylinderGeometry(1.4, TANK_R + 0.08, 1.3, 56, 1); dome.translate(0, TANK_H + 0.65, 0);
  b.add(dome, M.roof, m);
  const ring = new THREE.CylinderGeometry(TANK_R + 0.7, TANK_R + 0.9, 0.35, 56, 1); ring.translate(0, 0.17, 0);
  b.add(ring, M.base, m);
  for (const y of [TANK_H * 0.2, TANK_H * 0.4, TANK_H * 0.6, TANK_H * 0.8]) {
    const hoop = new THREE.CylinderGeometry(TANK_R + 0.06, TANK_R + 0.06, 0.12, 56, 1, true); hoop.translate(0, y, 0);
    b.add(hoop, M.iron, m);
  }
  if (rail) for (let i = 0; i < 24; i++) {
    if (i >= 15 && i < 21) continue;
    const a = (i / 24) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    b.add(between(V(x + c * (TANK_R - 0.15), TANK_H + 0.4, z + s * (TANK_R - 0.15)), V(x + c * (TANK_R - 0.15), TANK_H + 1.5, z + s * (TANK_R - 0.15)), 0.035, 6), M.iron);
    const a2 = ((i + 1) / 24) * Math.PI * 2;
    b.add(between(V(x + c * (TANK_R - 0.15), TANK_H + 1.5, z + s * (TANK_R - 0.15)), V(x + Math.cos(a2) * (TANK_R - 0.15), TANK_H + 1.5, z + Math.sin(a2) * (TANK_R - 0.15)), 0.035, 6), M.iron);
  }
};
const ladder = (b: Batch, x: number, z: number, M: Mats) => {
  const nx = x / Math.hypot(x, z), nz = z / Math.hypot(x, z), tx = -nz, tz = nx;
  for (const s of [-1, 1]) b.add(between(V(x + tx * s * 0.28, 0.2, z + tz * s * 0.28), V(x + tx * s * 0.28, TANK_H + 1.4, z + tz * s * 0.28), 0.045, 6), M.iron);
  for (let y = 0.5; y < TANK_H + 1.2; y += 0.42) b.add(between(V(x - tx * 0.28, y, z - tz * 0.28), V(x + tx * 0.28, y, z + tz * 0.28), 0.03, 5), M.iron);
};
/** a stack of barrels 4 deep; rows gives the barrels per layer, bottom first */
const barrels = (g: THREE.Group, x: number, z: number, rows: number[], mat: THREE.Material, s = 1.1) => {
  const b = new Batch(), geo = new THREE.CylinderGeometry(0.55 * s, 0.55 * s, 1.2 * s, 16);
  rows.forEach((n, row) => {
    for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++)
      b.add(geo, mat, new THREE.Matrix4().makeTranslation(x + (i - (n - 1) / 2) * 1.16 * s, 0.6 * s + row * 1.2 * s, z + k * 1.16 * s));
  });
  b.build(g);
};

// ---------------- the sets ----------------
export type Sets = { groups: Record<string, THREE.Group>; mats: Mats; tubes: THREE.Mesh[]; bottleMixed: THREE.Object3D; bottleSplit: THREE.Object3D; stackLow: THREE.Group; stackHigh: THREE.Group; puddle: THREE.Mesh; paper: THREE.Mesh; valveWheel: THREE.Mesh; hatchLid: THREE.Mesh };

const room = (b: Batch, wall: THREE.Material, side: THREE.Material, floor: THREE.Material, ceil: THREE.Material, w: number, h: number, d: number) => {
  // back wall at z = d, side walls, floor, ceiling: open toward -z (the camera), walls do not shadow the room
  b.add(quad(V(w, 0, d), V(-w, 0, d), V(-w, h, d), V(w, h, d), 1, 1), wall);
  b.add(quad(V(-w, 0, d), V(-w, 0, -30), V(-w, h, -30), V(-w, h, d), 3, 1), side);
  b.add(quad(V(w, 0, -30), V(w, 0, d), V(w, h, d), V(w, h, -30), 3, 1), side);
  b.add(groundQuad(-w, w, -30, d, w / 2, (d + 30) / 4), floor);
  b.add(quad(V(-w, h, d), V(w, h, d), V(w, h, -30), V(-w, h, -30), 1, 1), ceil);
};
const desk = (b: Batch, x: number, z: number, w: number, M: Mats, top: THREE.Material = M.wood) => {
  b.add(boxGeo(V(x - w, 0.78, z - 0.55), V(x + w, 0.86, z + 0.55), 0, true), top);
  for (const sx of [-1, 1]) b.add(boxGeo(V(x + sx * w - 0.1, 0, z - 0.45), V(x + sx * w - 0.1 + 0.08 * sx + 0.08, 0.78, z + 0.45)), M.dark);
  b.add(boxGeo(V(x - w + 0.1, 0.25, z + 0.42), V(x + w - 0.1, 0.78, z + 0.48)), M.cream);
};

export const buildSets = (root: THREE.Object3D, kit: Kit): Sets => {
  const M = materials();
  /** a Kenney model: base at y, h metres tall, turned by yaw. shadow = false for rooms, which must not shade themselves. */
  const place = (g: THREE.Group, name: string, h: number, x: number, y: number, z: number, yaw = 0, shadow = true) => {
    const o = kitClone(kit, name, h);
    if (!o) throw new Error(`missing model ${name}`);
    o.position.set(x, y, z); o.rotation.y = yaw;
    o.traverse((c) => { if ((c as THREE.Mesh).isMesh) { c.castShadow = shadow; c.receiveShadow = true; } });
    g.add(o);
  };
  const groups: Record<string, THREE.Group> = {};
  const mk = (n: string) => { const g = new THREE.Group(); g.visible = false; root.add(g); groups[n] = g; return g; };

  // ---- yard ----
  const yard = mk("yard"), y = new Batch();
  y.add(groundQuad(-300, 300, -300, 70, 1, 1), M.concrete);
  const heroWall = lam("tankHero", () => ({ map: tankTex("SALAD OIL") }));
  const walls = ["No. 2", "No. 3", "No. 4", "No. 5", "No. 6", "No. 7", "No. 8"].map((n, i) => lam(`tank${i}`, () => ({ map: tankTex(n, ["#e8dcc0", "#dcd2bb", "#ecdfc0"][i % 3]) })));
  tank(y, 0, 0, heroWall, M);
  ([[-20, 3], [20, 3], [-30, 25], [-10, 25], [10, 25], [30, 25], [-20, 47]] as const).forEach(([x, z], i) => tank(y, x, z, walls[i], M, false));
  ladder(y, -3.55, -6.2, M);
  // the walkway hatch and the sample tube on top of the hero tank
  y.add(new THREE.CylinderGeometry(0.75, 0.75, 0.5, 16).translate(0, 0.25, 0), M.steel, new THREE.Matrix4().makeTranslation(-0.4, TANK_H + 1.0, -3));
  // valve at the foot of the hero tank
  y.add(between(V(0, 1.6, -6.6), V(0, 1.6, -8.5), 0.2), M.iron);
  y.add(new THREE.BoxGeometry(0.72, 0.72, 0.34), M.steel, new THREE.Matrix4().makeTranslation(0, 1.6, -8.25));
  // pipes along the yard
  for (const [a, c] of [[[-30, 0.5, -8.2], [30, 0.5, -8.2]], [[-14, 0.5, -8.2], [-14, 0.5, 3]], [[14, 0.5, -8.2], [14, 0.5, 3]], [[-30, 2.2, 14], [30, 2.2, 14]]] as [V3, V3][])
    y.add(between(V(...a), V(...c), 0.2), M.pipe);
  for (let x = -28; x <= 28; x += 7) { y.add(boxGeo(V(x - 0.14, 0, -8.32), V(x + 0.14, 0.34, -8.08)), M.iron); y.add(boxGeo(V(x - 0.1, 0, 13.7), V(x + 0.1, 2, 14.3)), M.iron); }
  // the far side: harbour wall, sheds, cranes, chimneys
  y.add(boxGeo(V(-300, -2, 70), V(300, 0.1, 72)), M.base);
  for (const [x, z, w, h, d] of [[-60, 40, 13, 9, 9], [55, 40, 15, 12, 9], [75, 10, 12, 8, 10], [-78, 10, 12, 11, 10]] as const) {
    y.add(boxGeo(V(x - w / 2, 0, z - d / 2), V(x + w / 2, h, z + d / 2)), M.brickfar);
    y.add(boxGeo(V(x - w / 2 - 0.3, h, z - d / 2 - 0.3), V(x + w / 2 + 0.3, h + 0.5, z + d / 2 + 0.3)), M.dark);
  }
  for (const [x, z, h] of [[-52, 56, 30], [64, 52, 26]] as const) y.add(new THREE.CylinderGeometry(1.1, 1.6, h, 16).translate(0, h / 2, 0), M.brickfar, new THREE.Matrix4().makeTranslation(x, 0, z));
  // skyline over the bay
  for (let i = 0; i < 26; i++) {
    const x = -340 + i * 27 + (i % 3) * 7, h = 22 + ((i * 37) % 60), w = 14 + (i % 4) * 4;
    y.add(boxGeo(V(x, -1, 560), V(x + w, h, 580)), M.dark);
  }
  // yard dressing: drums, crates, hoses, a lamp post, tank gauges, oil stains, a stair to the walkway on tank 2
  const crate = lam("crateS", () => ({ map: planksHD() }));
  const stain = new THREE.MeshBasicMaterial({ map: ctex("stains", 512, 512, (g, r) => {
    g.clearRect(0, 0, 512, 512);
    for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(40,30,50,${0.1 + r() * 0.26})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 14 + r() * 56, 8 + r() * 26, r() * 3, 0, 7); g.fill(); }
  }), transparent: true, depthWrite: false });
  for (const [x, z, s] of [[-3, -12, 7], [3.4, -15, 9], [-7, -17, 8], [8, -11, 7], [-12, -11, 10], [13, -13, 9]] as const) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s).rotateX(-Math.PI / 2), stain); m.position.set(x, 0.03, z); m.layers.enable(0); yard.add(m);
  }
  for (const [x, z] of [[6.5, -11], [7.7, -11.3], [7, -10], [-7.5, -11.6], [-8.6, -11]] as const)
    y.add(new THREE.CylinderGeometry(0.44, 0.44, 1.15, 16).translate(0, 0.575, 0), z < -11.2 ? M.blue : M.red, new THREE.Matrix4().makeTranslation(x, 0, z));
  for (const [x, z, s] of [[4.2, -12.6, 1.1], [5.2, -12.8, 0.8], [4.7, -12.7, 0.6], [-5.2, -14, 1]] as const)
    y.add(boxGeo(V(x - s / 2, 0, z - s / 2), V(x + s / 2, s, z + s / 2), 1), crate);
  for (const x of [-22, 22]) {
    y.add(between(V(x, 0, -12), V(x, 8, -12), 0.09, 8), M.iron);
    y.add(boxGeo(V(x - 0.5, 8, -12.2), V(x + 0.5, 8.25, -11.8), 0, true), M.dark);
  }
  y.add(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 20).rotateX(Math.PI / 2), M.cream, new THREE.Matrix4().makeTranslation(3.5, 4.2, -6.2)); // level gauge
  y.add(between(V(3.5, 0.8, -6.15), V(3.5, 4.1, -6.15), 0.04, 6), M.iron);
  for (let i = 0; i < 6; i++) { const a = -2.3 + i * 0.12; y.add(between(V(6 + i * 0.5, 0.06, -9.5 + Math.sin(a * 5) * 0.6), V(6.5 + i * 0.5, 0.06, -9.5 + Math.sin((a + 0.12) * 5) * 0.6), 0.07, 6), M.dark); } // a hose on the ground
  // the neighbours: factories, chimneys, a water tower, containers and small tanks
  for (const [n, h, x, z, yaw] of [["building-a", 16, -50, 20, 0.5], ["building-b", 14, 50, 18, -0.4], ["building-c", 18, -60, 44, 0.2], ["building-d", 15, 60, 42, -0.2], ["building-e", 20, -38, 64, 0],
    ["building-f", 14, 38, 64, 0.3], ["building-g", 17, 8, 68, 0], ["building-h", 12, -72, 6, 1.2], ["building-i", 13, 72, 6, -1.2], ["chimney-large", 30, -44, 54, 0], ["chimney-medium", 22, 50, 50, 0],
    ["chimney-small", 14, -30, 60, 0], ["water-tower", 20, 36, -10, 0], ["detail-tank-large", 7, -13, -15, 0.4], ["detail-tank", 4, 13, -13, 0], ["shipping-container-a", 2.6, 9, -22, 0.25],
    ["shipping-container-b", 2.6, -9, -24, 1.2], ["shipping-container-c", 2.6, -24, -18, 0.6]] as const) place(yard, n, h, x, 0, z, yaw);
  place(yard, "shipping-container-a", 2.6, -24, 2.6, -18, 0.7);
  place(yard, "cardboardBoxClosed", 0.7, -4.6, 0, -14, 0.3); place(yard, "cardboardBoxClosed", 0.55, -5.2, 0, -13.5, 1.1); place(yard, "cardboardBoxOpen", 0.5, -4.7, 0.7, -13.9, 0.8);
  // Allied's sign and hut
  const hut = lam("hutS", () => ({ map: stoneHD("hutS", ["#b9a58a", "#ad9a80", "#c2ae92"], "#8c7a64") }));
  y.add(boxGeo(V(14, 0, -22), V(21, 3.2, -16), 2), hut);
  y.add(boxGeo(V(13.6, 3.2, -22.4), V(21.4, 3.5, -15.6)), M.dark);
  y.build(yard);
  const hutSign = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 1), new THREE.MeshBasicMaterial({ map: signTex("allied", 1240, 200, "#f2e6c4", [["ALLIED CRUDE VEGETABLE OIL", 104, 64, "#7a2820"]]), color: 0xeeeeee }));
  hutSign.position.set(17.5, 2.5, -22.03); hutSign.rotation.y = Math.PI; yard.add(hutSign);
  // the government's count and Tino's receipts, side by side (shot 9)
  const stackLow = new THREE.Group(), stackHigh = new THREE.Group();
  barrels(stackLow, 2.15, -14.5, [3, 2], M.barrel, 0.8);
  barrels(stackHigh, -1.4, -14.5, [5, 5, 4, 4, 4, 3, 3, 3, 2, 2], M.barrel, 0.8);
  for (const [g, x, h, key, title, sub] of [[stackLow, 2.15, 3.2, "gov", "GOVERNMENT", "OIL IN THE U.S."], [stackHigh, -1.4, 10.9, "tino", "TINO'S", "RECEIPTS"]] as const) {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 0.95), new THREE.MeshBasicMaterial({ map: signTex(key, 920, 300, "#f7f0dc", [[title, 104, 92, "#7a2820"], [sub, 212, 58, "#241726"]]), color: 0xe8e8e8 }));
    s.position.set(x, h, -15); s.rotation.y = Math.PI; g.add(s);
    (g as THREE.Group).add(new THREE.Mesh(new THREE.BoxGeometry(0.14, h, 0.14).translate(0, h / 2, 0), M.wood).translateX(x).translateZ(-14.9));
    g.traverse((o) => { (o as THREE.Mesh).castShadow = true; });
    yard.add(g);
  }
  // seawater spreading over the yard (grows with the story)
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#3a8ad0" }));
  puddle.position.set(0, 0.04, -9.5); puddle.visible = false; yard.add(puddle);
  const valveWheel = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.05, 8, 20), M.red);
  for (const a of [0, Math.PI / 3, (2 * Math.PI) / 3]) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.05, 0.05), M.red); spoke.rotation.z = a; valveWheel.add(spoke);
  }
  valveWheel.add(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.12, 12).rotateX(Math.PI / 2), M.steel));
  valveWheel.position.set(0, 1.6, -8.55); yard.add(valveWheel);
  const hatchLid = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.08, 16), M.iron); hatchLid.position.set(0.5, TANK_H + 1.2, -3); hatchLid.rotation.z = 0.5; yard.add(hatchLid);

  // ---- cut: two opened tanks at night ----
  const cut = mk("cut"), c = new Batch();
  c.add(groundQuad(-300, 300, -300, 40, 1, 1), M.concrete);
  const tubes: THREE.Mesh[] = [];
  const secM = () => new THREE.MeshBasicMaterial({ map: sectionTex(), color: new THREE.Color(0.74, 0.78, 0.94) });
  for (const x of [0, 20]) {
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(TANK_R * 2, TANK_H), secM());
    plane.position.set(x, TANK_H / 2, 0); plane.rotation.y = Math.PI; cut.add(plane);
    const back = new THREE.CylinderGeometry(TANK_R, TANK_R, TANK_H, 40, 1, true, -Math.PI / 2, Math.PI); back.translate(0, TANK_H / 2, 0);
    c.add(back, heroWall, new THREE.Matrix4().makeTranslation(x, 0, 0));
    const dome = new THREE.CylinderGeometry(1.4, TANK_R + 0.08, 1.3, 40, 1, false, -Math.PI / 2, Math.PI); dome.translate(0, TANK_H + 0.65, 0);
    c.add(dome, M.roof, new THREE.Matrix4().makeTranslation(x, 0, 0));
    for (const s of [-1, 1]) c.add(boxGeo(V(x + s * TANK_R - 0.22, 0, -0.14), V(x + s * TANK_R + 0.22, TANK_H, 0.14), 0, true), M.iron);
    c.add(boxGeo(V(x - TANK_R - 0.22, TANK_H - 0.12, -0.14), V(x + TANK_R + 0.22, TANK_H + 0.22, 0.14), 0, true), M.iron);
    c.add(boxGeo(V(x - TANK_R - 0.5, 0, -0.5), V(x + TANK_R + 0.5, 0.4, 0.5), 2, true), M.base);
    // the hidden tube under the hatch, full of real oil, glowing
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, TANK_H - 0.5, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.35, 0.25) }));
    tube.position.set(x - 2.2, TANK_H / 2 + 0.15, -0.35); cut.add(tube); tubes.push(tube);
    c.add(new THREE.CylinderGeometry(0.75, 0.75, 0.4, 16).translate(0, 0.2, 0), M.steel, new THREE.Matrix4().makeTranslation(x - 2.2, TANK_H + 0.2, -0.35));
  }
  // the pipe between them, in front: oil pulses through it
  c.add(between(V(5.4, 3.2, -0.6), V(5.4, 3.2, -2.4), 0.34), M.pipeB);
  c.add(between(V(14.6, 3.2, -0.6), V(14.6, 3.2, -2.4), 0.34), M.pipeB);
  c.add(between(V(5.4, 3.2, -2.4), V(14.6, 3.2, -2.4), 0.34), M.pipeB);
  place(cut, "detail-tank", 2.8, 10, 0, -2.4);
  for (const [n, h, x, z] of [["building-a", 16, -46, 30], ["building-c", 18, 60, 30], ["building-e", 20, 18, 60], ["chimney-large", 30, -30, 50], ["chimney-medium", 22, 40, 54], ["water-tower", 20, 28, 12]] as const) place(cut, n, h, x, 0, z);
  for (const [x, z] of [[-24, 22], [24, 28], [46, 12], [-46, 30], [0, 34]] as const) tank(c, x, z, walls[0], M, false);
  c.build(cut);

  // ---- office ----
  const office = mk("office"), o = new Batch();
  const greenWall = lam("wallOffice", () => ({ map: wallTex("office", ["#8ccf9a", "#83c691", "#95d6a2", "#7ebf8c"]) }));
  const blueFloor = lam("floorOffice", () => ({ map: floorTex("office", "#7f9fcf", "#6f8fc2") }));
  const ceil = lam("ceilS", () => ({ color: "#efe9dc" }));
  room(o, greenWall, greenWall, blueFloor, ceil, 5.5, 3.6, 2);
  desk(o, 0, -0.7, 1.35, M);
  // filing cabinets and the steam pipe the report blames
  o.add(boxGeo(V(-4.4, 0, 1.2), V(-3.3, 2.1, 1.95)), M.steel);
  o.add(boxGeo(V(3.4, 0, 1.2), V(4.5, 2.1, 1.95)), M.steel);
  o.add(between(V(2.4, 0, 1.85), V(2.4, 3.6, 1.85), 0.1), M.pipe);
  o.add(new THREE.BoxGeometry(0.34, 0.2, 0.34), M.steel, new THREE.Matrix4().makeTranslation(2.4, 2.1, 1.85));
  // a clock like any office, a window onto the tanks
  const clock = new THREE.Mesh(new THREE.CircleGeometry(0.42, 40), new THREE.MeshBasicMaterial({ map: ctex("clock", 256, 256, (g) => {
    g.fillStyle = "#c0453a"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#fbf6e8"; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.fill();
    g.strokeStyle = "#241726"; g.lineWidth = 7; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 62); g.moveTo(128, 128); g.lineTo(176, 148); g.stroke();
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; g.beginPath(); g.moveTo(128 + 86 * Math.sin(a), 128 - 86 * Math.cos(a)); g.lineTo(128 + 98 * Math.sin(a), 128 - 98 * Math.cos(a)); g.stroke(); }
  }), color: 0xeeeeee }));
  clock.position.set(-1.6, 2.7, 1.97); clock.rotation.y = Math.PI; office.add(clock);
  // on the desk: a lamp, a stack, a phone; on the wall: a chart and a calendar; on the floor: a bin
  o.add(boxGeo(V(0.75, 0.86, -1.05), V(1.15, 0.97, -0.75), 0, true), M.cream);
  o.add(new THREE.CylinderGeometry(0.2, 0.16, 0.42, 14).translate(0, 0.21, 0), M.steel, new THREE.Matrix4().makeTranslation(1.9, 0, -1.2));
  for (const [x, z] of [[-3.85, 1.25], [3.95, 1.25]] as const) for (const yy of [0.5, 1.2, 1.9]) o.add(boxGeo(V(x - 0.25, yy - 0.04, z - 0.02), V(x + 0.25, yy + 0.04, z)), M.dark);
  o.build(office, false);
  place(office, "chairDesk", 1.15, 0.05, 0, 0.75, Math.PI, false);
  place(office, "bookcaseClosed", 2.3, 1.45, 0, 1.55, Math.PI, false);
  place(office, "lampSquareTable", 0.55, -0.95, 0.86, -0.9, 0, false);
  place(office, "radio", 0.28, 0.95, 0.86, -0.5, Math.PI, false);
  place(office, "sideTableDrawers", 0.8, -1.45, 0, 1.55, Math.PI, false);
  place(office, "pottedPlant", 0.8, -1.45, 0.8, 1.55, 0, false);
  place(office, "coatRackStanding", 1.9, 2.1, 0, 0.4, 0, false);
  place(office, "trashcan", 0.5, 1.9, 0, -1.2, 0, false);
  place(office, "cardboardBoxClosed", 0.55, -2.3, 0, -0.2, 0.4, false);
  place(office, "cardboardBoxClosed", 0.45, -2.3, 0.55, -0.2, 1, false);
  const wallCard = (key: string, w: number, h: number, px: number, py: number, draw: (g: CanvasRenderingContext2D) => void) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: ctex(key, Math.round(w * 400), Math.round(h * 400), draw), color: 0xd8d8d8 }));
    m.position.set(px, py, 1.965); m.rotation.y = Math.PI; office.add(m);
  };
  wallCard("calendar", 0.62, 0.8, 1.1, 2.55, (g) => {
    g.fillStyle = "#f7f0dc"; g.fillRect(0, 0, 248, 320); g.fillStyle = "#b5302a"; g.fillRect(0, 0, 248, 66); type(g, "1960", 124, 34, 44, "#fff", "Arial, sans-serif");
    g.strokeStyle = "#555"; g.lineWidth = 2; for (let x = 0; x <= 6; x++) for (let y = 0; y < 5; y++) g.strokeRect(10 + x * 32, 84 + y * 44, 32, 44);
  });
  wallCard("chart", 0.95, 0.72, -0.2, 2.65, (g) => {
    g.fillStyle = "#fbf4d8"; g.fillRect(0, 0, 380, 288); g.strokeStyle = "#241726"; g.lineWidth = 7; g.strokeRect(4, 4, 372, 280);
    g.lineWidth = 8; g.strokeStyle = "#2f6fb5"; g.beginPath(); g.moveTo(40, 240); g.lineTo(120, 190); g.lineTo(200, 200); g.lineTo(340, 70); g.stroke();
  });
  // the growing stack of receipts
  const paper = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1, 0.8).translate(0, 0.5, 0), lam("paperS", () => ({ map: ctex("paperStack", 256, 256, (g) => {
    g.fillStyle = "#fbf4d8"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "rgba(90,80,70,.55)"; g.lineWidth = 2;
    for (let i = 0; i < 28; i++) { g.beginPath(); g.moveTo(0, i * 9.2); g.lineTo(256, i * 9.2); g.stroke(); }
  }) })));
  paper.position.set(-0.85, 0, -1.5); paper.visible = false; paper.castShadow = true; office.add(paper);

  // ---- kitchen: tile wall, shelf, one bottle of dressing ----
  const kitchen = mk("kitchen"), k = new Batch();
  const tile = lam("wallKitchen", () => ({ map: wallTex("kitchen", ["#f3e7c2", "#efe2bb", "#f6ecca"], false) }));
  room(k, tile, tile, lam("floorKitchen", () => ({ map: floorTex("kitchen", "#c0453a", "#efe3c6") })), ceil, 3.5, 3.6, 0.5);
  k.add(boxGeo(V(-3.5, 0.92, -0.2), V(3.5, 1.02, 0.5), 0, true), M.plank);
  k.add(boxGeo(V(-3.5, 2.5, -0.2), V(3.5, 2.6, 0.5), 0, true), M.plank);
  for (const [x, col] of [[-1.3, M.red], [1.25, M.blue], [-2.2, M.green], [2.3, M.cream]] as const)
    k.add(new THREE.CylinderGeometry(0.2, 0.2, 0.5, 18).translate(0, 0.25, 0), col, new THREE.Matrix4().makeTranslation(x, 1.02, 0.15));
  for (const [x, yy, h, col] of [[-0.75, 1.02, 0.34, M.green], [0.8, 1.02, 0.42, M.cream], [-1.7, 2.6, 0.5, M.blue], [-0.6, 2.6, 0.38, M.red], [0.5, 2.6, 0.46, M.green], [1.7, 2.6, 0.36, M.blue]] as const)
    k.add(new THREE.CylinderGeometry(0.14, 0.14, h, 16).translate(0, h / 2, 0), col, new THREE.Matrix4().makeTranslation(x, yy, 0.2));
  k.add(boxGeo(V(-3.5, 0, -0.2), V(3.5, 0.92, 0.5), 2, true), M.wood);
  k.build(kitchen, false);
  place(kitchen, "toaster", 0.32, -0.62, 1.02, 0.15, Math.PI, false);
  place(kitchen, "plantSmall1", 0.42, 0.62, 1.02, 0.2, 0, false);
  place(kitchen, "books", 0.3, 1.0, 2.6, 0.15, Math.PI, false);
  const prof: THREE.Vector2[] = [[0, 0], [0.26, 0], [0.28, 0.04], [0.28, 0.72], [0.2, 0.92], [0.09, 1.08], [0.09, 1.26], [0.11, 1.28], [0.11, 1.38], [0, 1.38]].map(([a, b]) => new THREE.Vector2(a, b));
  const bottle = (split: boolean) => {
    const g = new THREE.LatheGeometry(prof, 32);
    const pa = g.attributes.position, ua = g.attributes.uv;
    for (let i = 0; i < pa.count; i++) ua.setY(i, pa.getY(i) / 1.38);
    const m = new THREE.Mesh(g, lam(`bottle${split}`, () => ({ map: bottleTex(split) }))); m.position.set(0, 1.02, 0.05); m.castShadow = true;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.12, 18), M.red); cap.position.y = 1.33; m.add(cap);
    kitchen.add(m); return m;
  };
  const bottleMixed = bottle(false), bottleSplit = bottle(true);

  // ---- exchange floor ----
  const exchange = mk("exchange"), e = new Batch();
  const stone = lam("wallExchange", () => ({ map: wallTex("exchange", ["#d9c29a", "#d2bb92", "#e0caa3"], false) }));
  room(e, stone, stone, lam("floorExchange", () => ({ map: floorTex("exchange", "#b5653f", "#a3573a") })), ceil, 9, 7.5, 4);
  e.add(boxGeo(V(-3.25, 1.2, 3.7), V(3.25, 7.2, 3.98)), M.dark);
  for (const x of [-4.4, 4.4]) e.add(new THREE.CylinderGeometry(0.42, 0.42, 7.5, 18).translate(0, 3.75, 0), M.cream, new THREE.Matrix4().makeTranslation(x, 0, 3.2));
  e.add(boxGeo(V(-3.4, 0, 1.5), V(3.4, 1.05, 2.3), 0, true), M.wood); // trading desk
  for (const [x, z] of [[-2.6, 1.9], [-0.9, 1.9], [0.9, 1.9], [2.6, 1.9]] as const) {
    e.add(boxGeo(V(x - 0.16, 1.05, z - 0.14), V(x + 0.16, 1.2, z + 0.14), 0, true), M.dark);
    e.add(boxGeo(V(x - 0.17, 1.24, z - 0.05), V(x + 0.17, 1.3, z + 0.05), 0, true), M.dark);
  }
  e.add(boxGeo(V(-9, 7.0, 3.3), V(9, 7.5, 4), 0, true), M.cream);
  for (const x of [-7.4, 7.4]) { // balcony posts and hanging lamps
    e.add(between(V(x, 5, 3.4), V(x, 7.5, 3.4), 0.05, 8), M.iron);
    e.add(new THREE.SphereGeometry(0.34, 16, 12), M.cream, new THREE.Matrix4().makeTranslation(x, 4.9, 3.4));
  }
  for (let i = 0; i < 26; i++) { // paper on the floor
    const a = i * 2.4, r0 = 1 + (i % 7) * 0.8;
    e.add(new THREE.PlaneGeometry(0.34, 0.24).rotateX(-Math.PI / 2).rotateY(a), M.cream, new THREE.Matrix4().makeTranslation(Math.cos(a) * r0, 0.02, -3 + Math.sin(a) * r0 * 0.7));
  }
  e.build(exchange, false);
  for (const [x, yaw] of [[-2.7, Math.PI], [2.7, Math.PI]] as const) {
    place(exchange, "desk", 0.85, x, 0, -0.5, yaw, false);
    place(exchange, "chairDesk", 1.05, x, 0, -1.3, 0, false);
    place(exchange, "radio", 0.28, x + 0.35, 0.85, -0.5, yaw, false);
  }
  place(exchange, "bookcaseOpen", 2.4, -3.75, 0, 3.05, Math.PI, false);
  place(exchange, "bookcaseOpen", 2.4, 3.75, 0, 3.05, Math.PI, false);
  place(exchange, "cardboardBoxOpen", 0.5, -2.2, 0, -3.8, 0.5, false);
  place(exchange, "trashcan", 0.5, 2.35, 0, -3.4, 0, false);

  // ---- diner ----
  const diner = mk("diner"), d = new Batch();
  const dw = lam("wallDiner", () => ({ map: wallTex("diner", ["#f2c9a0", "#ecc096", "#f5cfa8"]) }));
  room(d, dw, dw, lam("floorDiner", () => ({ map: floorTex("diner", "#2e2a36", "#efe3c6") })), ceil, 6, 3.6, 2);
  // cashier counter and register on the right of screen (screen right = -x looking +z)
  d.add(boxGeo(V(-2.8, 0, -0.5), V(-0.2, 1.05, 0.4), 0, true), M.red);
  d.add(boxGeo(V(-2.85, 1.05, -0.55), V(-0.15, 1.13, 0.45), 0, true), M.cream);
  d.add(boxGeo(V(-1.75, 1.13, -0.25), V(-1.05, 1.62, 0.25), 0, true), M.steel);
  d.add(boxGeo(V(-1.65, 1.62, -0.05), V(-1.15, 1.82, 0.2), 0, true), M.dark);
  // booths and tables on the left
  for (const z of [-4.5, -1.5]) {
    d.add(boxGeo(V(3.1, 0, z - 0.45), V(5, 0.72, z + 0.45), 0, true), M.cream);
    d.add(boxGeo(V(3.0, 0, z - 1.2), V(5.2, 1.25, z - 0.85), 0, true), M.red);
    d.add(boxGeo(V(3.0, 0, z + 0.85), V(5.2, 1.25, z + 1.2), 0, true), M.red);
  }
  d.add(new THREE.CylinderGeometry(0.16, 0.2, 0.08, 12), M.steel, new THREE.Matrix4().makeTranslation(4, 0.76, -1.5));
  for (const x of [-2.4, -0.6]) { // stools
    d.add(new THREE.CylinderGeometry(0.22, 0.22, 0.09, 16), M.red, new THREE.Matrix4().makeTranslation(x, 0.72, -1.05));
    d.add(between(V(x, 0, -1.05), V(x, 0.68, -1.05), 0.04, 8), M.steel);
  }
  for (const [x, z] of [[-2, -2], [1.2, -2.6], [-0.3, -5]] as const) { // hanging lamps
    d.add(between(V(x, 2.7, z), V(x, 3.6, z), 0.02, 6), M.dark);
    d.add(new THREE.ConeGeometry(0.28, 0.25, 18, 1, true), M.red, new THREE.Matrix4().makeTranslation(x, 2.62, z));
  }
  d.add(boxGeo(V(-3.5, 1.9, 1.85), V(-0.2, 3.0, 1.95)), M.dark); // menu board
  d.add(new THREE.CylinderGeometry(0.17, 0.17, 0.1, 14), M.cream, new THREE.Matrix4().makeTranslation(-2.3, 1.18, -0.05)); // a plate on the counter
  d.add(boxGeo(V(-2.72, 1.13, -0.45), V(-2.2, 1.45, -0.05), 0, true), M.cream); // pie case
  d.build(diner, false);
  place(diner, "kitchenFridge", 2.0, -2.5, 0, 1.45, Math.PI, false);
  place(diner, "kitchenCoffeeMachine", 0.42, -0.6, 1.13, -0.05, Math.PI, false);
  place(diner, "radio", 0.26, -2.05, 1.13, 0.25, Math.PI, false);
  place(diner, "tableCloth", 0.76, 1.75, 0, -0.1, 0, false);
  place(diner, "chair", 0.95, 1.05, 0, -0.1, -Math.PI / 2, false);
  place(diner, "chair", 0.95, 2.45, 0, -0.1, Math.PI / 2, false);
  place(diner, "pottedPlant", 1.3, 0.75, 0, 1.6, 0, false);
  place(diner, "coatRackStanding", 1.9, 2.6, 0, 1.5, 0, false);
  const menu = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 0.95), new THREE.MeshBasicMaterial({ map: ctex("menu", 1240, 380, (g) => {
    g.fillStyle = "#26303a"; g.fillRect(0, 0, 1240, 380); type(g, "HOT COFFEE   PIE   SOUP", 620, 110, 84, "#f7e9b0", "Arial, sans-serif"); type(g, "STEAK DINNER   DAILY SPECIAL", 620, 256, 74, "#ffffff", "Arial, sans-serif");
  }), color: 0xdddddd }));
  menu.position.set(-1.85, 2.45, 1.84); menu.rotation.y = Math.PI; diner.add(menu);

  return { groups, mats: M, tubes, bottleMixed, bottleSplit, stackLow, stackHigh, puddle, paper, valveWheel, hatchLid };
};
