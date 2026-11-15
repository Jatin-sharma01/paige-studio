// The places of The Corpse That Fooled Hitler (Short 15, rebuilt 10 Nov 2026 in the Rick style: many places, crowds, text in the world, a camera that travels).
// Nine places: a London street (dusk and night), a desk (macro), an intelligence office, a hall with a map table, the sea with a submarine, a Spanish beach at dawn,
// a Greek hillside road, a landing beach, a cemetery. Everything is plain and respectful; nothing graphic. Signs, papers and the map are drawn text in the world.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad, kitClone, Kit } from "./build";
import { ctex, rep } from "./paint";
import { at } from "./story";

const hash = (i: number, n: number) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };
const ground = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);
const cyl = (r0: number, r1: number, h: number, x: number, y: number, z: number, seg = 12) => new THREE.CylinderGeometry(r1, r0, h, seg).translate(x, y + h / 2, z);
const ell = (sx: number, sy: number, sz: number, x: number, y: number, z: number) => new THREE.SphereGeometry(1, 16, 12).scale(sx, sy, sz).translate(x, y, z);
const bx = (b: Batch, m: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1)), m);
/** a flat unlit sign in the world facing the camera (-z): drawn text on a canvas */
const sign = (key: string, w: number, h: number, cw: number, ch: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: ctex(key, cw, ch, (g) => draw(g)), side: THREE.DoubleSide, alphaTest: 0.5 }));
  m.rotation.y = Math.PI;
  return m;
};
const text = (g: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, col: string, font = "Arial, sans-serif") => { g.fillStyle = col; g.font = `900 ${size}px ${font}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y); };
const paper = (g: CanvasRenderingContext2D, w: number, h: number, col = "#fbf1d6") => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(60,40,30,0.7)"; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); };
const star = (g: CanvasRenderingContext2D, cx: number, cy: number, r1: number, r2: number, n: number, fill: string) => {
  g.fillStyle = fill; g.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * 6.283, r = i % 2 ? r2 : r1; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
  g.closePath(); g.fill();
};

const facade = (v: number) => ctex("facade" + v, 256, 256, (g, r) => {
  const bricks = ["#c4533a", "#d9753f", "#b8442f", "#e0a05a", "#a9503c"][v % 5];
  g.fillStyle = bricks; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "90,30,20" : "255,210,160"},${0.05 + r() * 0.08})`; g.fillRect(r() * 256, r() * 256, 18 + r() * 40, 5); }
  for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) {
    const lit = r() > 0.45;
    g.fillStyle = "#f0e4c8"; g.fillRect(14 + x * 82, 14 + y * 82, 56, 66);
    g.fillStyle = lit ? "#ffd070" : "#2b6aa8"; g.fillRect(19 + x * 82, 19 + y * 82, 46, 56);
    g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(19 + x * 82, 19 + y * 82, 46, 12);
  }
});
const grass = () => ctex("mGrass", 512, 512, (g, r) => {
  g.fillStyle = "#6fa84a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "30,90,40" : "210,240,120"},${0.35 + r() * 0.3})`; g.fillRect(r() * 512, r() * 512, 6 + r() * 10, 16 + r() * 30); }
});
const sand = () => ctex("mSand", 1024, 1024, (g, r) => {
  g.fillStyle = "#efc77e"; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 64) { g.strokeStyle = "rgba(150,80,40,0.8)"; g.lineWidth = 14; g.beginPath(); for (let x = 0; x <= 1024; x += 32) g.lineTo(x, y + 14 * Math.sin(x / 60 + y)); g.stroke(); }
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "200,120,70" : "255,236,190"},${0.05 + r() * 0.1})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 20 + r() * 90, 6 + r() * 20, r() * 3, 0, 7); g.fill(); }
});
const planks = () => ctex("mPlanks", 512, 512, (g, r) => {
  g.fillStyle = "#8f6a5c"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(30,15,30,${0.4 + r() * 0.2})`; g.fillRect(0, i * 64, 512, 4); }
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,220,170,${0.04 + r() * 0.05})`; g.fillRect(r() * 512, r() * 512, 60 + r() * 100, 6); }
  for (let i = 0; i < 36; i++) { g.strokeStyle = "rgba(30,15,30,0.6)"; g.lineWidth = 4; g.beginPath(); const y = r() * 512, x = r() * 512; g.moveTo(x, y); g.lineTo(x + 40 + r() * 120, y + (r() - 0.5) * 6); g.stroke(); }
  for (let i = 0; i < 5; i++) { g.strokeStyle = "rgba(30,15,30,0.4)"; g.lineWidth = 3; g.beginPath(); g.ellipse(r() * 512, r() * 512, 10 + r() * 8, 6, 0, 0, 7); g.stroke(); }
});
const cobbles = () => ctex("mCobble", 512, 512, (g, r) => {
  g.fillStyle = "#7a6470"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { g.fillStyle = `rgba(${r() > 0.5 ? "40,30,50" : "200,170,160"},${0.08 + r() * 0.12})`; g.beginPath(); g.ellipse(x * 32 + 16 + (y % 2) * 8, y * 32 + 16, 13, 10, 0, 0, 7); g.fill(); }
});
const wallpaper = (a: string, b: string) => ctex("wp" + a + b, 256, 256, (g, r) => {
  g.fillStyle = a; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 32) { g.fillStyle = b; g.fillRect(x, 0, 12, 256); }
  for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(40,30,60,${0.04 + r() * 0.06})`; g.fillRect(r() * 256, r() * 256, 3 + r() * 6, 3 + r() * 6); }
  g.fillStyle = "rgba(60,40,50,0.35)"; g.fillRect(0, 200, 256, 6); g.fillStyle = "rgba(60,40,50,0.18)"; g.fillRect(0, 206, 256, 50);
});
const waves = () => ctex("seaWaves", 512, 512, (g, r) => {
  g.fillStyle = "#1f8fc8"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 140; i++) { const x = r() * 512, y = r() * 512; g.strokeStyle = `rgba(${r() > 0.5 ? "255,255,255" : "10,70,130"},${0.5 + r() * 0.4})`; g.lineWidth = 12 + r() * 10; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 70, y - 30, x + 140, y); g.stroke(); }
});
const strata = (a: string, b: string) => ctex("strata" + a, 256, 256, (g, r) => {
  g.fillStyle = a; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 14 + r() * 10) { g.fillStyle = `rgba(${r() > 0.5 ? "70,20,30" : "255,220,170"},${0.4 + r() * 0.3})`; g.fillRect(0, y, 256, 6 + r() * 12); }
  for (let i = 0; i < 60; i++) { g.fillStyle = b; g.globalAlpha = 0.15; g.fillRect(r() * 256, r() * 256, 10 + r() * 24, 4); g.globalAlpha = 1; }
});
const gravel = () => ctex("gravelH", 512, 512, (g, r) => {
  g.fillStyle = "#c89a68"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "70,40,40" : "255,235,200"},${0.5 + r() * 0.4})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 12 + r() * 22, 8 + r() * 14, r() * 3, 0, 7); g.fill(); }
});
const mapTex = () => ctex("medMap", 1024, 512, (g, r) => {
  g.fillStyle = "#2a8fd0"; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 60; i++) { g.strokeStyle = "rgba(255,255,255,0.12)"; g.lineWidth = 3; g.beginPath(); g.arc(r() * 1024, r() * 512, 20 + r() * 40, 0, 3); g.stroke(); }
  g.fillStyle = "#e08a4a"; g.strokeStyle = "#7a3a20"; g.lineWidth = 6;
  const land = (pts: number[][]) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.stroke(); };
  land([[0, 0], [1024, 0], [1024, 60], [800, 90], [660, 70], [560, 110], [470, 80], [330, 100], [190, 70], [0, 90]]);   // Europe
  land([[0, 512], [1024, 512], [1024, 440], [840, 410], [700, 450], [500, 420], [320, 440], [150, 410], [0, 430]]);    // Africa
  land([[740, 90], [800, 120], [840, 220], [780, 250], [740, 200], [720, 140]]);                                       // Greece
  land([[420, 230], [450, 250], [440, 330], [410, 340], [400, 280]]);                                                  // Sardinia
  land([[560, 280], [640, 290], [660, 330], [580, 340]]);                                                              // Sicily
  text(g, "GREECE", 780, 190, 40, "#fbf1d6"); text(g, "SARDINIA", 425, 292, 28, "#fbf1d6"); text(g, "SICILY", 610, 314, 28, "#fbf1d6");
});

export type Sets = {
  groups: Record<string, THREE.Group>;
  clockHands: THREE.Object3D[]; winDay: THREE.Object3D; winNight: THREE.Object3D; policeSign: THREE.Object3D; birds: THREE.Group[];
  atom: THREE.Group;
  /** pose the moving things of shot id at frame f (items on the desk, the car, the submarine, boats, markers) */
  anim: (id: number, f: number, a: number) => void;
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
  const M = (k: string, col: string) => lam(k, () => ({ color: col }));
  const basic = (col: string) => new THREE.MeshBasicMaterial({ color: col });
  const A: ((id: number, f: number, a: number) => void)[] = [];

  // =============================== 1. the London street (dusk, then night) ===============================
  const street = mk("street"), sb = new Batch();
  const cob = lam("cobL", () => ({ map: rep(cobbles(), 6, 40) })), kerb = M("kerbL", "#d9bf94"), roofM = M("roofL", "#4a3548");
  sb.add(ground(-3.5, 3.5, -40, 170, 20, 140), cob);
  sb.add(ground(-9, -3.5, -40, 170, 1, 20, 0.14), kerb); sb.add(ground(3.5, 9, -40, 170, 1, 20, 0.14), kerb);
  for (const side of [-1, 1]) for (let i = 0; i < 22; i++) {
    const z0 = -30 + i * 9, z1 = z0 + 8.6, h = 8 + hash(i + (side > 0 ? 40 : 0), 1) * 6, x = side * 7;
    bx(sb, M("blk" + (i % 5), ["#8a3a2a", "#a0522d", "#7a3a30", "#b8683a", "#6a3a3a"][i % 5]), Math.min(x, x + side * 9), 0, z0, Math.max(x, x + side * 9), h, z1);
    bx(sb, roofM, Math.min(x, x + side * 9), h, z0, Math.max(x, x + side * 9), h + 0.8, z1);
    const m = new THREE.MeshBasicMaterial({ map: facade(i + (side > 0 ? 2 : 0)) });
    const q = side > 0 ? quad(V(x - 0.02, 0.15, z0), V(x - 0.02, 0.15, z1), V(x - 0.02, h, z1), V(x - 0.02, h, z0), 2, 2) : quad(V(x + 0.02, 0.15, z1), V(x + 0.02, 0.15, z0), V(x + 0.02, h, z0), V(x + 0.02, h, z1), 2, 2);
    const mesh = new THREE.Mesh(q, m); street.add(mesh);
  }
  const pole = M("poleL", "#2a2a36");
  for (let i = 0; i < 12; i++) for (const side of [-1, 1]) {
    const z = 4 + i * 14 + (side > 0 ? 7 : 0), x = side * 3.9; if (z > 20 && z < 30) continue;
    sb.add(cyl(0.09, 0.07, 4.6, x, 0.14, z), pole); sb.add(new THREE.BoxGeometry(0.9, 0.08, 0.08).translate(x - side * 0.4, 4.7, z), pole);
    const lampM = basic("#ffd37a"); const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), lampM); lamp.position.set(x - side * 0.8, 4.55, z); street.add(lamp);
  }
  // parked cars, a newsstand with a banner, a fire barrel, a crate of rat poison, a tall clock tower in the distance
  const car = (x: number, z: number, col: string, yaw = 0) => {
    const g = new THREE.Group(), b = new Batch(), body = M("car" + col, col), roof = M("carR" + col, "#2a2a36"), tyre = M("tyreL", "#1f1f26");
    bx(b, body, -0.9, 0.3, -2.1, 0.9, 1.0, 2.1); bx(b, roof, -0.8, 1.0, -0.9, 0.8, 1.5, 1.2);
    for (const [wx, wz] of [[-0.9, 1.3], [0.9, 1.3], [-0.9, -1.3], [0.9, -1.3]]) b.add(cyl(0.34, 0.34, 0.2, wx, 0.34, wz).rotateZ(Math.PI / 2), tyre);
    b.build(g, false);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), basic("#fff1b0")); hl.position.set(-0.55, 0.75, -2.1); g.add(hl);
    const hr = hl.clone(); hr.position.x = 0.55; g.add(hr);
    g.position.set(x, 0.02, z); g.rotation.y = yaw; street.add(g); return g;
  };
  car(-2.6, 40, "#c8402a", 0); car(2.6, 58, "#2a6ab0", 0); car(-2.6, 78, "#e0a030", 0);
  const mover = car(0.2, 120, "#1f1f2c", 0);              // the intelligence car that drives up in shot 7 (nose towards the lens)
  bx(sb, M("stand", "#7a4a2a"), -5.9, 0.14, 12, -4.4, 1.3, 15); bx(sb, M("standTop", "#c8402a"), -6.1, 1.3, 11.8, -4.2, 1.45, 15.2);
  bx(sb, M("barrel", "#3a3a46"), 3.3, 0.14, 28.2, 4.0, 1.0, 28.9);
  bx(sb, M("crate", "#e0b070"), 0.95, 0.14, 26.6, 2.0, 1.1, 27.7);
  bx(sb, M("tower", "#e0b878"), -18, 0, 100, -12, 40, 106); bx(sb, M("towerR", "#4a3a4a"), -17, 40, 101, -13, 44, 105);
  sb.build(street, false);
  // shot 1: a brick wall behind, the year on a banner, the man by the barrel, a crate that says what killed him
  const wall1 = new THREE.Mesh(new THREE.PlaneGeometry(16, 9), new THREE.MeshBasicMaterial({ map: rep(facade(3), 2.4, 1.1) })); wall1.rotation.y = Math.PI; wall1.position.set(2.1, 4.6, 30.2); street.add(wall1);
  const banner = sign("bannerNews", 2.4, 1.04, 512, 222, (g) => { paper(g, 512, 222, "#fbe8b0"); text(g, "LONDON", 256, 40, 46, "#2a2a36"); text(g, "1943", 256, 140, 150, "#8a2a20"); });
  banner.position.set(2.2, 3.7, 29.9); street.add(banner);
  const poisonSign = sign("poisonCrate", 1.0, 0.85, 300, 254, (g) => {
    paper(g, 300, 254, "#f4d84a");
    g.fillStyle = "#fbf4e4"; g.strokeStyle = "#2a2a36"; g.lineWidth = 7;
    g.beginPath(); g.arc(150, 62, 40, 0, 7); g.fill(); g.stroke();
    g.fillRect(128, 92, 44, 22); g.strokeRect(128, 92, 44, 22);
    g.fillStyle = "#2a2a36"; g.beginPath(); g.arc(134, 58, 10, 0, 7); g.arc(166, 58, 10, 0, 7); g.fill();
    g.lineWidth = 9; g.beginPath(); g.moveTo(88, 122); g.lineTo(212, 28); g.moveTo(88, 28); g.lineTo(212, 122); g.stroke();
    text(g, "RAT", 150, 158, 70, "#2a2a36"); text(g, "POISON", 150, 214, 62, "#c4202a");
  });
  poisonSign.position.set(1.475, 0.66, 26.57); street.add(poisonSign);
  const chalk = sign("nameBoard", 2.0, 1.5, 400, 300, (g) => { paper(g, 400, 300, "#f4ecd0"); text(g, "GLYNDWR", 200, 90, 70, "#2a2a36"); text(g, "MICHAEL", 200, 170, 70, "#2a2a36"); text(g, "LONDON, JANUARY", 200, 250, 36, "#8a2a20"); });
  chalk.position.set(2.2, 1.45, 23.0); street.add(chalk);
  const poleB = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.2, 0.1), new THREE.MeshBasicMaterial({ color: "#6a4a2a" })); poleB.position.set(2.2, 0.6, 23.1); street.add(poleB);
  const clock = new THREE.Mesh(new THREE.CircleGeometry(1.8, 24), new THREE.MeshBasicMaterial({ color: "#fff4c8" })); clock.rotation.y = Math.PI; clock.position.set(-15, 33, 99.9); street.add(clock);
  A.push((id, f, a) => {
    wall1.visible = banner.visible = poisonSign.visible = id === 1; chalk.visible = id === 3; poleB.visible = false;
    const pop = (f0: number, k: number) => (f >= f0 ? 1 + 0.35 * Math.pow(Math.max(0, 1 - (f - f0) / 9), 2) * k : 0.001);
    banner.scale.setScalar(id === 1 ? pop(at("1943"), 1) : 1);
    poisonSign.scale.setScalar(id === 1 ? pop(at("rat"), 1) : 1);
    chalk.scale.setScalar(id === 3 ? pop(at("glyndwr"), 1) : 1);
    mover.visible = id === 3; if (id === 3) mover.position.set(-0.9, 0.02, 70 - 40 * Math.max(0, Math.min(1, (a - 0.4) / 0.4)));
  });

  // =============================== 2. the desk (macro): papers, tickets, a photo, a ring, a briefcase ===============================
  const desk = mk("desk"), db = new Batch();
  const wood = lam("deskWood", () => ({ map: rep(planks(), 14, 7) })), wallC = lam("deskWallP", () => ({ map: rep(wallpaper("#9cc0da", "#7aa4c8"), 6, 2) })), floorC = lam("deskFloor", () => ({ map: rep(planks(), 26, 26) }));
  bx(db, wood, -3.4, 0.7, -0.4, 3.4, 0.86, 3.6);
  for (const [x, z] of [[-3.2, -0.2], [3.2, -0.2], [-3.2, 3.4], [3.2, 3.4]]) bx(db, wood, x - 0.1, 0, z - 0.1, x + 0.1, 0.7, z + 0.1);
  db.add(ground(-14, 14, -14, 14, 8, 8, 0), floorC);
  db.add(quad(V(14, 0, 9), V(-14, 0, 9), V(-14, 7, 9), V(14, 7, 9), 4, 1), wallC);
  db.add(quad(V(-14, 0, 9), V(-14, 0, -14), V(-14, 7, -14), V(-14, 7, 9), 4, 1), wallC);
  db.add(quad(V(14, 0, -14), V(14, 0, 9), V(14, 7, 9), V(14, 7, -14), 4, 1), wallC);
  db.build(desk, false);
  place(desk, "bookcaseClosed", 3.2, 6, 0, 8.5, Math.PI); place(desk, "bookcaseClosed", 3.2, -6, 0, 8.5, Math.PI); place(desk, "lampSquareTable", 0.6, -2.5, 0.86, 2.8, 0.3);
  const flagS = sign("flagSpain", 3.4, 2.2, 340, 220, (g) => { g.fillStyle = "#c4202a"; g.fillRect(0, 0, 340, 220); g.fillStyle = "#f4c824"; g.fillRect(0, 55, 340, 110); });
  flagS.position.set(0, 3.8, 8.9); desk.add(flagS);
  const hitler = sign("nameHitler", 1.2, 0.34, 360, 100, (g) => { g.fillStyle = "#2a2a36"; g.fillRect(0, 0, 360, 100); g.strokeStyle = "#e8c45a"; g.lineWidth = 6; g.strokeRect(4, 4, 352, 92); text(g, "HITLER", 180, 52, 66, "#e8c45a"); });
  hitler.position.set(0, 1.0, 3.3); desk.add(hitler);
  const item = (key: string, w: number, h: number, cw: number, ch: number, draw: (g: CanvasRenderingContext2D) => void) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: ctex(key, cw, ch, (g) => draw(g)), side: THREE.DoubleSide, alphaTest: 0.5 }));
    m.rotation.x = -Math.PI / 2; m.rotation.z = Math.PI; const grp = new THREE.Group(); grp.add(m); desk.add(grp); return grp;
  };
  const bill = item("billTailor", 1.0, 1.3, 400, 520, (g) => { paper(g, 400, 520); text(g, "TAILOR", 200, 60, 64, "#2a3a6a"); text(g, "BILL", 200, 130, 56, "#2a2a36"); for (let i = 0; i < 6; i++) { g.fillStyle = "rgba(60,40,30,0.5)"; g.fillRect(50, 190 + i * 38, 300, 8); } g.save(); g.translate(200, 420); g.rotate(-0.25); g.strokeStyle = "#c4202a"; g.lineWidth = 8; g.strokeRect(-130, -42, 260, 84); text(g, "OVERDUE", 0, 0, 56, "#c4202a"); g.restore(); });
  const idc = item("idMartin", 1.3, 0.84, 520, 340, (g) => { paper(g, 520, 340, "#e8dca8"); text(g, "IDENTITY CARD", 260, 40, 34, "#2a2a36"); g.fillStyle = "#9a8a6a"; g.fillRect(30, 80, 130, 170); text(g, "MAJOR", 340, 110, 40, "#2a2a36"); text(g, "WILLIAM MARTIN", 340, 168, 34, "#2a2a36"); text(g, "ROYAL MARINES", 340, 222, 32, "#8a2a20"); });
  const tix = [0, 1, 2].map((k) => item("tixStub" + k, 0.8, 0.42, 320, 168, (g) => { g.fillStyle = "#f4c824"; g.fillRect(0, 0, 320, 168); g.strokeStyle = "#8a2a20"; g.lineWidth = 8; g.strokeRect(6, 6, 308, 156); text(g, "THEATRE", 160, 60, 54, "#8a2a20"); text(g, "ADMIT ONE", 160, 120, 34, "#2a2a36"); }));
  const photoG = new THREE.Group(), photoM = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.85), new THREE.MeshBasicMaterial({ map: ctex("photoFiancee", 280, 340, (g) => { g.fillStyle = "#8a5a3a"; g.fillRect(0, 0, 280, 340); g.fillStyle = "#e8e0d0"; g.fillRect(18, 18, 244, 304); g.fillStyle = "#f0c8a0"; g.beginPath(); g.ellipse(140, 140, 56, 64, 0, 0, 7); g.fill(); g.fillStyle = "#3a2a24"; g.beginPath(); g.ellipse(140, 100, 62, 42, 0, 3.14, 6.28); g.fill(); g.fillStyle = "#c25a7a"; g.beginPath(); g.moveTo(60, 322); g.lineTo(90, 220); g.lineTo(190, 220); g.lineTo(220, 322); g.fill(); g.fillStyle = "#2a2a36"; g.fillRect(110, 130, 8, 8); g.fillRect(162, 130, 8, 8); g.strokeStyle = "#c4202a"; g.lineWidth = 6; g.beginPath(); g.arc(140, 170, 18, 0.2, 2.9); g.stroke(); }), side: THREE.DoubleSide }));
  photoM.position.y = 0.42; photoM.rotation.x = -0.18; photoG.add(photoM); desk.add(photoG);
  const receipt = item("receiptRing", 0.7, 1.0, 280, 400, (g) => { paper(g, 280, 400); text(g, "RECEIPT", 140, 44, 46, "#2a2a36"); g.strokeStyle = "#e8b82a"; g.lineWidth = 18; g.beginPath(); g.arc(140, 160, 56, 0, 7); g.stroke(); g.fillStyle = "#7ad0e8"; g.beginPath(); g.moveTo(140, 84); g.lineTo(166, 108); g.lineTo(140, 124); g.lineTo(114, 108); g.fill(); text(g, "ENGAGEMENT", 140, 280, 30, "#2a2a36"); text(g, "RING", 140, 322, 40, "#8a2a20"); });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.022, 8, 20), new THREE.MeshBasicMaterial({ color: "#f4c824" })); ring.rotation.x = Math.PI / 2 - 0.5; desk.add(ring);
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.05), new THREE.MeshBasicMaterial({ color: "#7ad0e8" })); desk.add(gem);
  const env = [0, 1].map((k) => item("letterEnv" + k, 0.9, 0.58, 360, 232, (g) => { paper(g, 360, 232, "#f4ecd0"); g.strokeStyle = "rgba(60,40,30,0.6)"; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(180, 120); g.lineTo(360, 0); g.stroke(); g.fillStyle = "#c4202a"; g.beginPath(); g.arc(180, 122, 22, 0, 7); g.fill(); text(g, k ? "TOP SECRET" : "SECRET", 180, 190, 34, "#8a2a20"); }));
  const cs = new THREE.Group(), caseM = M("briefcaseM", "#7a3a1a"), caseDark = M("briefcaseD", "#2a1a12");
  const cb = new Batch(); bx(cb, caseM, -0.5, 0, -0.34, 0.5, 0.3, 0.34); bx(cb, caseDark, -0.52, 0.12, -0.35, 0.52, 0.16, 0.35); bx(cb, caseDark, -0.1, 0.3, -0.03, 0.1, 0.34, 0.03); cb.build(cs, false);
  const links: THREE.Mesh[] = []; for (let i = 0; i < 12; i++) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.009, 6, 10), new THREE.MeshBasicMaterial({ color: "#d8dce6" })); l.rotation.y = (i % 2) * Math.PI / 2; links.push(l); cs.add(l); }
  const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.03, 8, 16), new THREE.MeshBasicMaterial({ color: "#d8dce6" })); cuff.rotation.x = Math.PI / 2; cs.add(cuff); desk.add(cs);
  const lens = new THREE.Group(); lens.add(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 8, 24), new THREE.MeshBasicMaterial({ color: "#3a2a24" })));
  const hand = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 6), new THREE.MeshBasicMaterial({ color: "#3a2a24" })); hand.position.set(0, -0.35, 0); lens.add(hand);
  const glassM = new THREE.Mesh(new THREE.CircleGeometry(0.19, 20), new THREE.MeshBasicMaterial({ color: "#bfe8ff", transparent: true, opacity: 0.45 })); lens.add(glassM); desk.add(lens);
  const handEnv = item("handoverEnv", 0.9, 0.58, 360, 232, (g) => { paper(g, 360, 232, "#f4ecd0"); g.fillStyle = "#c4202a"; g.beginPath(); g.arc(180, 122, 22, 0, 7); g.fill(); text(g, "PAPERS", 180, 190, 40, "#8a2a20"); });
  type Pl = [number, number, number];     // x, z, rotation
  const parts: Record<string, THREE.Object3D> = { bill, idc, t0: tix[0], t1: tix[1], t2: tix[2], photo: photoG, receipt, ring, e0: env[0], e1: env[1], case: cs };
  // each desk shot shows ONLY what its sentence names, laid out for a camera looking down on the desk; every item appears on its own word
  type Item = [string, number, Pl];       // part, frame it appears, place
  const LAY: Record<number, Item[]> = {
    2: [["bill", at("tailor's"), [0, 2.3, 0]]],
    5: [["idc", at("name", 2), [0, 3.0, 0]], ["case", at("chained"), [-0.3, 1.95, 0]], ["e0", at("letters"), [-0.45, 0.95, 0.05]], ["e1", at("letters"), [0.4, 1.0, -0.05]]],
    7: [["t0", 0, [-0.55, 0.9, 0]], ["t1", 0, [-0.55, 1.45, 0]], ["t2", 0, [-0.55, 2.0, 0]], ["photo", 0, [0.5, 2.0, 0]], ["receipt", 0, [0.5, 0.9, 0]]],
    8: [["t0", at("theatre"), [0.3, 3.1, 0.2]], ["t1", at("theatre"), [0.35, 2.9, -0.1]], ["t2", at("theatre"), [0.25, 2.7, 0.1]], ["photo", at("photo"), [-0.4, 2.3, 0.12]], ["receipt", at("receipt"), [0.45, 1.45, -0.1]]],
    9: [["t0", 0, [0.3, 3.1, 0.2]], ["t1", 0, [0.35, 2.9, -0.1]], ["t2", 0, [0.25, 2.7, 0.1]], ["photo", 0, [-0.4, 2.3, 0.12]], ["receipt", 0, [0.45, 1.45, -0.1]], ["bill", 0, [-0.45, 1.0, 0.15]]],
  };
  const pop2 = (f: number, f0: number) => (f < f0 ? 0.001 : 1 + 0.3 * Math.pow(Math.max(0, 1 - (f - f0) / 8), 2));
  A.push((id, f, a) => {
    const lay = LAY[id] ?? [];
    for (const [k, o] of Object.entries(parts)) {
      const it = lay.find((x) => x[0] === k);
      o.visible = !!it && it[1] >= 0 && f >= it[1];
      if (it) { const p = it[2]; o.position.set(p[0], 0.88 + (k === "ring" ? 0.03 : 0), p[1]); o.rotation.y = p[2]; o.scale.setScalar(pop2(f, it[1])); }
    }
    ring.visible = gem.visible = false;
    flagS.visible = id === 12;
    // the briefcase and its chain: the chain runs from the handle to an open cuff
    if (id === 5) { links.forEach((l, i) => { l.position.set(0.5 + i * 0.05, 0.16, 0.05); l.visible = f >= at("chained"); }); cuff.position.set(1.1, 0.14, 0.05); cuff.visible = f >= at("chained"); }
    // the magnifying glass hangs over the neat items in shot 7 (the German looks for a flaw)
    lens.visible = id === 7;
    lens.position.set(0.0, 1.5 + 0.03 * Math.sin(f * 0.15), 1.5); lens.rotation.x = -0.9; lens.rotation.z = 0.1 * Math.sin(f * 0.1);
    // the Spanish papers change hands: the envelope travels from the Spanish officer to the German one
    handEnv.visible = id === 12;
    if (id === 12) { handEnv.position.set(-1.4 + 2.8 * a, 1.35 + 0.35 * Math.sin(a * 3.14), 2.4); handEnv.rotation.x = -0.6; handEnv.rotation.y = 0.3 * a; }
    hitler.visible = id === 2; hitler.scale.setScalar(id === 2 ? pop2(f, at("hitler")) : 1);
  });
  // =============================== 3. the intelligence office: desks, clerks, a wall map ===============================
  const office = mk("office"), ob = new Batch();
  const oFloor = lam("offFloor", () => ({ map: rep(planks(), 20, 20) })), oWall = lam("offWallP", () => ({ map: rep(wallpaper("#e6d8b8", "#d2c29c"), 6, 2) })), oWall2 = M("offWall2", "#2a6aa8");
  ob.add(ground(-12, 12, -14, 24, 10, 10), oFloor);
  ob.add(quad(V(12, 0, 22), V(-12, 0, 22), V(-12, 6, 22), V(12, 6, 22), 6, 1), oWall);
  ob.add(quad(V(-12, 0, 22), V(-12, 0, -14), V(-12, 6, -14), V(-12, 6, 22), 6, 1), oWall2);
  ob.add(quad(V(12, 0, -14), V(12, 0, 22), V(12, 6, 22), V(12, 6, -14), 6, 1), oWall2);
  ob.add(quad(V(-12, 6, -14), V(12, 6, -14), V(12, 6, 22), V(-12, 6, 22), 1, 1), M("offCeil", "#f6ecd0"));
  for (let i = 0; i < 8; i++) { bx(ob, M("cab", "#6a7a8a"), -11.6, 0, -8 + i * 3.6, -10.8, 1.9, -7 + i * 3.6); bx(ob, M("cab", "#6a7a8a"), 10.8, 0, -8 + i * 3.6, 11.6, 1.9, -7 + i * 3.6); }
  ob.build(office, false);
  for (let r = 0; r < 4; r++) for (const x of [-6, -2.2, 2.2, 6]) { place(office, "desk", 0.85, x, 0, 3 + r * 4.2, Math.PI); place(office, "chairDesk", 1.0, x, 0, 2.0 + r * 4.2, 0); }
  place(office, "desk", 0.85, 0, 0, 1.2, Math.PI); place(office, "chairDesk", 1.0, 0.8, 0, 0.2, 0);
  const wallMap = new THREE.Mesh(new THREE.PlaneGeometry(10, 5), new THREE.MeshBasicMaterial({ map: mapTex() })); wallMap.rotation.y = Math.PI; wallMap.position.set(0, 3.0, 21.9); office.add(wallMap);
  const arrowG = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.0, 3), new THREE.MeshBasicMaterial({ color: "#e0202a" })); arrowG.rotation.z = Math.PI / 2; arrowG.position.set(-1.6, 3.64, 21.8); office.add(arrowG);
  const crossS = sign("crossSicily", 1.0, 1.0, 128, 128, (g) => { g.strokeStyle = "#e0202a"; g.lineWidth = 22; g.beginPath(); g.moveTo(14, 14); g.lineTo(114, 114); g.moveTo(114, 14); g.lineTo(14, 114); g.stroke(); });
  crossS.position.set(-1.0, 2.45, 21.8); office.add(crossS);
  for (const x of [-7, 0, 7]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 8), basic("#ffe39a")); l.position.set(x, 5.2, 6); office.add(l); const l2 = l.clone(); l2.position.z = 16; office.add(l2); }
  const plate = (key: string, l1: string, l2: string) => sign(key, 0.9, 0.45, 300, 150, (g) => { g.fillStyle = "#2a3a6a"; g.fillRect(0, 0, 300, 150); g.strokeStyle = "#e8c45a"; g.lineWidth = 6; g.strokeRect(4, 4, 292, 142); text(g, l1, 150, 48, 52, "#fbf1d6"); text(g, l2, 150, 108, l2.length > 9 ? 33 : 44, "#e8c45a"); });
  const plE = plate("plateEwen", "EWEN", "MONTAGU"), plC = plate("plateChol", "CHARLES", "CHOLMONDELEY");
  plE.position.set(0.45, 2.55, 2.8); plC.position.set(-0.6, 2.55, 2.4); office.add(plE, plC);
  A.push((id, f) => {
    arrowG.position.x = -1.7 + 0.18 * Math.sin(f * 0.25); arrowG.visible = id === 6; crossS.visible = id === 6;
    plE.visible = plC.visible = id === 4;
    const pp = (f0: number) => (f < f0 ? 0.001 : 1 + 0.3 * Math.pow(Math.max(0, 1 - (f - f0) / 8), 2));
    plE.scale.setScalar(pp(at("ewen"))); plC.scale.setScalar(pp(at("charles")));
  });

  // =============================== 4. the hall in Berlin: a long map table, tall windows, red drapes ===============================
  const hall = mk("hall"), hb = new Batch();
  const hFloor = lam("hallFloor", () => ({ map: rep(planks(), 26, 26) })), drape = M("drape", "#b3342c"), hallWall = lam("hallWallP", () => ({ map: rep(wallpaper("#9ab4d0", "#7e9ac0"), 8, 2) })), stone = M("hallCol", "#f2e4c4");
  hb.add(ground(-14, 14, -12, 34, 10, 10), hFloor);
  hb.add(quad(V(14, 0, 32), V(-14, 0, 32), V(-14, 10, 32), V(14, 10, 32), 6, 1), hallWall);
  hb.add(quad(V(-14, 0, 32), V(-14, 0, -12), V(-14, 10, -12), V(-14, 10, 32), 6, 1), hallWall);
  hb.add(quad(V(14, 0, -12), V(14, 0, 32), V(14, 10, 32), V(14, 10, -12), 6, 1), hallWall);
  hb.add(quad(V(-14, 10, -12), V(14, 10, -12), V(14, 10, 32), V(-14, 10, 32), 1, 1), M("hallCeil", "#8a5a3a"));
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { bx(hb, drape, s > 0 ? 13.7 : -14, 0, -6 + i * 6.5, s > 0 ? 14 : -13.7, 9.5, -4.6 + i * 6.5); bx(hb, stone, s * 13.4 - 0.4, 0, -3 + i * 6.5 - 0.4, s * 13.4 + 0.4, 9.5, -3 + i * 6.5 + 0.4); }
  bx(hb, M("tableW", "#4a2a1a"), -2.6, 0, -0.5, 2.6, 0.9, 24);
  hb.build(hall, false);
  const tableMap = new THREE.Mesh(new THREE.PlaneGeometry(24, 5).rotateX(-Math.PI / 2).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ map: mapTex() })); tableMap.position.set(0, 0.92, 11.75); hall.add(tableMap);
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) place(hall, "chair", 1.0, s * 3.3, 0, 2.5 + i * 4.2, s > 0 ? -Math.PI / 2 : Math.PI / 2);
  for (const x of [-9, -3, 3, 9]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(3, 6), new THREE.MeshBasicMaterial({ color: "#6ac0f0" })); w.rotation.y = Math.PI; w.position.set(x, 4.5, 31.9); hall.add(w); }
  const berlin = sign("berlinSign", 5, 1.2, 640, 150, (g) => { g.fillStyle = "#2a2a36"; g.fillRect(0, 0, 640, 150); text(g, "BERLIN", 320, 78, 96, "#f4c824"); }); berlin.position.set(0, 8.4, 31.8); hall.add(berlin);
  const markG = sign("tblGreece", 1.3, 0.55, 260, 110, (g) => { g.fillStyle = "#e0202a"; g.fillRect(0, 0, 260, 110); text(g, "GREECE", 130, 55, 54, "#fbf1d6"); });
  const markS = sign("tblSardinia", 1.5, 0.55, 300, 110, (g) => { g.fillStyle = "#e0202a"; g.fillRect(0, 0, 300, 110); text(g, "SARDINIA", 150, 55, 50, "#fbf1d6"); });
  hall.add(markG, markS);
  for (const x of [-6, 0, 6]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8), basic("#ffe39a")); l.position.set(x, 8.5, 12); hall.add(l); }
  A.push((id, f) => {
    // markers on the table map: Greece (right) and Sardinia (left); they pulse in the shot where the admiral is told to reinforce them
    markG.position.set(-0.9, 1.35 + 0.06 * Math.sin(f * 0.3), 12.4); markS.position.set(1.0, 1.35 + 0.06 * Math.sin(f * 0.3 + 1), 14.2);
    markG.visible = markS.visible = id === 13;
  });

  // =============================== 5. the sea: a submarine rises, a sailor crew, the Spanish coast far away ===============================
  const sea = mk("sea"), seb = new Batch();
  seb.add(ground(-900, 900, -80, 900, 160, 160, -0.2), lam("seaWP", () => ({ map: rep(waves(), 1, 1) })));
  for (let i = 0; i < 90; i++) seb.add(ell(1.6 + hash(i, 3) * 3, 0.03, 0.4 + hash(i, 4) * 0.6, -60 + hash(i, 1) * 120, -0.16, -20 + hash(i, 2) * 160), M("foam", "#e8f6ff"));
  for (let i = 0; i < 10; i++) seb.add(new THREE.ConeGeometry(30 + hash(i, 6) * 30, 24 + hash(i, 7) * 40, 5).translate(-300 + i * 70, 10, 330 + hash(i, 9) * 30), lam("rockS" + (i % 2), () => ({ map: strata(i % 2 ? "#c8503a" : "#e0804a", "#3a2030") })));
  for (let i = 0; i < 14; i++) { const x = -90 + i * 14; bx(seb, M("whiteH", "#fbf4e4"), x, 0, 280, x + 8, 5 + hash(i, 5) * 3, 288); bx(seb, M("roofO", "#e0702a"), x - 0.5, 5 + hash(i, 5) * 3, 280, x + 8.5, 6 + hash(i, 5) * 3, 288); }
  seb.build(sea, false);
  const sub = new THREE.Group(), subb = new Batch();
  subb.add(ell(7.5, 1.4, 1.5, 0, 0.2, 0), M("subHull", "#4a5a74"));
  bx(subb, M("subTower", "#3a4a64"), -1.6, 1.2, -0.7, 0.8, 3.0, 0.7); bx(subb, M("subTower", "#3a4a64"), -0.2, 3.0, -0.12, 0.2, 4.4, 0.12);
  bx(subb, M("deck", "#2a3448"), -6.5, 1.5, -0.5, 6.5, 1.6, 0.5);
  subb.build(sub, false);
  const hullSign = sign("p219", 1.6, 0.9, 256, 144, (g) => { g.fillStyle = "#3a4a64"; g.fillRect(0, 0, 256, 144); text(g, "SERAPH", 128, 72, 60, "#fbf1d6"); }); hullSign.position.set(-0.4, 2.1, -0.72); sub.add(hullSign);
  const canister = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 2.2, 12), new THREE.MeshLambertMaterial({ color: "#9aa4b4" })); canister.rotation.z = Math.PI / 2; sub.add(canister);
  sub.position.set(0, 0, 26); sea.add(sub);
  A.push((id, f, a) => {
    const rise = id === 10 ? Math.min(1, a * 1.6) : 1;
    sub.position.set(0, -3.2 + 3.4 * (1 - Math.pow(1 - rise, 3)), 26);
    sub.rotation.z = 0.02 * Math.sin(f * 0.1);
    // the canister slides off the deck and into the water in shot 22
    const slide = 0;
    canister.visible = id === 10;
    canister.position.set(-3.5 + slide * 0.5, 1.9, -0.3);
  });

  // =============================== 6. the Spanish beach at dawn: boats, white houses, red cliffs ===============================
  const beach = mk("beach"), bb = new Batch();
  const sandM = lam("beachSand", () => ({ map: rep(sand(), 10, 5) }));
  bb.add(ground(-200, 200, -40, 22, 50, 8), sandM);
  bb.add(ground(-900, 900, 22, 900, 160, 160, -0.15), lam("seaWP", () => ({ map: rep(waves(), 1, 1) })));
  for (let i = 0; i < 40; i++) bb.add(ell(2 + hash(i, 3) * 3, 0.03, 0.5, -50 + hash(i, 1) * 100, -0.1, 24 + hash(i, 2) * 40), M("foam", "#e8f6ff"));
  for (let i = 0; i < 12; i++) { const x = -40 + i * 7.5 + hash(i, 1) * 2, h = 4 + hash(i, 2) * 3; bx(bb, M("whiteH2", i % 3 ? "#fbf4e4" : "#f6d89a"), x, 0, -30, x + 6, h, -24); bx(bb, M("roofO2", "#d8602a"), x - 0.4, h, -30.4, x + 6.4, h + 0.9, -23.6); bx(bb, M("door", "#2a6aa8"), x + 2.4, 0, -24.05, x + 3.6, 2.2, -23.95); }
  for (let i = 0; i < 8; i++) bb.add(new THREE.ConeGeometry(18 + hash(i, 6) * 14, 22 + hash(i, 7) * 20, 5).translate(-120 + i * 36, 10, -80), lam("rockS" + (i % 2), () => ({ map: strata(i % 2 ? "#c8503a" : "#e0804a", "#3a2030") })));
  const boat = (x: number, z: number, col: string, yaw: number) => { bx(bb, M("boat" + col, col), x - 1.8, 0.1, z - 0.7, x + 1.8, 0.7, z + 0.7); bx(bb, M("boatW", "#fbf4e4"), x - 1.8, 0.7, z - 0.7, x + 1.8, 0.78, z + 0.7); void yaw; };
  boat(-6, 12, "#2a6ab0", 0); boat(9, 16, "#e0402a", 0); boat(-14, 20, "#f0b030", 0);
  for (let i = 0; i < 6; i++) bx(bb, M("net", "#6a4a2a"), -20 + i * 3, 0, 4, -19.9 + i * 3, 2.2, 4.1);
  bb.build(beach, false);
  const spainB = sign("spainBoard", 1.8, 0.8, 360, 160, (g) => { paper(g, 360, 160, "#f4c824"); g.fillStyle = "#c4202a"; g.fillRect(8, 8, 344, 30); g.fillRect(8, 122, 344, 30); text(g, "SPAIN", 180, 80, 80, "#2a2a36"); });
  spainB.position.set(3.0, 1.5, 21.0); beach.add(spainB);
  const spainP = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.2, 0.1), new THREE.MeshBasicMaterial({ color: "#6a4a2a" })); spainP.position.set(3.0, 0.6, 21.1); beach.add(spainP);
  A.push((id) => { spainB.visible = spainP.visible = id === 11; });
  const flagE = sign("flagBeach", 1.6, 1.0, 160, 100, (g) => { g.fillStyle = "#c4202a"; g.fillRect(0, 0, 160, 100); g.fillStyle = "#f4c824"; g.fillRect(0, 25, 160, 50); }); flagE.position.set(6, 3.2, -23.8); beach.add(flagE);

  // =============================== 7. the Greek hillside: a road, red rock, olive trees, trucks and tanks ===============================
  const hills = mk("hills"), hlb = new Batch();
  hlb.add(ground(-300, 300, -40, 400, 75, 55), lam("gravelP", () => ({ map: rep(gravel(), 1, 1) })));
  hlb.add(ground(-5, 5, -40, 400, 1, 1, 0.03), M("hillRoad", "#6a5a66"));
  for (let i = 0; i < 12; i++) { const x = (i % 2 ? 1 : -1) * (40 + hash(i, 1) * 90), z = 60 + i * 24; hlb.add(new THREE.ConeGeometry(40 + hash(i, 2) * 30, 50 + hash(i, 3) * 40, 5).translate(x, 22, z), lam("rockS" + (i % 3), () => ({ map: strata(["#c8503a", "#e0804a", "#a8402e"][i % 3], "#3a2030") }))); }
  hlb.add(new THREE.ConeGeometry(90, 80, 5).translate(-30, 38, 330), lam("rockS0", () => ({ map: strata("#c8503a", "#3a2030") })));
  for (let i = 0; i < 40; i++) { const x = (i % 2 ? 1 : -1) * (7 + hash(i, 4) * 26), z = -8 + hash(i, 5) * 160; hlb.add(cyl(0.18, 0.12, 1.5, x, 0, z, 6), M("trunk", "#6a4a2a")); hlb.add(ell(1.5, 1.0, 1.5, x, 2.0, z), M("olive", "#7a9a4a")); }
  const truck = (x: number, z: number) => { bx(hlb, M("truckB", "#6a7a4a"), x - 1.1, 0.5, z - 2.5, x + 1.1, 2.4, z + 0.6); bx(hlb, M("truckC", "#556a3a"), x - 1.1, 0.5, z + 0.6, x + 1.1, 2.0, z + 2.2); for (const [wx, wz] of [[-1.1, -1.6], [1.1, -1.6], [-1.1, 1.3], [1.1, 1.3]]) hlb.add(cyl(0.5, 0.5, 0.3, x + wx, 0.5, z + wz).rotateZ(Math.PI / 2), M("tyreH", "#22222a")); };
  const tank = (x: number, z: number) => { bx(hlb, M("tankB", "#7a7a52"), x - 1.4, 0.4, z - 2.3, x + 1.4, 1.5, z + 2.3); bx(hlb, M("tankT", "#6a6a44"), x - 0.9, 1.5, z - 1.0, x + 0.9, 2.3, z + 1.0); hlb.add(cyl(0.12, 0.12, 2.8, x, 1.9, z + 2.4).rotateX(Math.PI / 2), M("gun", "#3a3a3a")); bx(hlb, M("track", "#2a2a2e"), x - 1.7, 0.1, z - 2.4, x - 1.3, 0.9, z + 2.4); bx(hlb, M("track", "#2a2a2e"), x + 1.3, 0.1, z - 2.4, x + 1.7, 0.9, z + 2.4); };
  truck(2.2, 70); truck(-2.2, 96); tank(2.2, 40); tank(-2.2, 56); tank(2.2, 118);
  hlb.build(hills, false);
  const mkRoad = (key: string, word: string, size: number) => sign(key, 3.0, 1.2, 480, 192, (g) => { g.fillStyle = "#2a6aa8"; g.fillRect(0, 0, 480, 192); g.strokeStyle = "#fbf1d6"; g.lineWidth = 8; g.strokeRect(6, 6, 468, 180); text(g, word, 240, 96, size, "#fbf1d6"); });
  const rsG = mkRoad("greeceRoad", "GREECE", 100), rsS = mkRoad("sardiniaRoad", "SARDINIA", 84);
  rsG.position.set(-3.0, 3.6, 17); rsS.position.set(3.0, 3.6, 17); hills.add(rsG, rsS);
  for (const x of [-3.0, 3.0]) { const pl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.0, 0.14), new THREE.MeshBasicMaterial({ color: "#3a3a46" })); pl.position.set(x, 1.5, 17.1); hills.add(pl); }
  A.push((id, f) => { rsG.visible = rsS.visible = id === 14; const pp = (f0: number) => (f < f0 ? 0.001 : 1 + 0.3 * Math.pow(Math.max(0, 1 - (f - f0) / 8), 2)); if (id === 14) { rsG.scale.setScalar(pp(at("must"))); rsS.scale.setScalar(pp(at("must") + 6)); } });

  // =============================== 8. the landing beach: boats with ramps, ships, smoke ===============================
  const landing = mk("landing"), lb = new Batch();
  lb.add(ground(-300, 300, -20, 30, 70, 7), lam("landSand", () => ({ map: rep(sand(), 12, 4) })));
  lb.add(ground(-900, 900, 30, 900, 160, 160, -0.15), lam("seaWP", () => ({ map: rep(waves(), 1, 1) })));
  for (let i = 0; i < 60; i++) lb.add(ell(2 + hash(i, 3) * 3, 0.03, 0.5, -60 + hash(i, 1) * 120, -0.1, 32 + hash(i, 2) * 60), M("foam", "#e8f6ff"));
  const craft = (x: number, z: number) => { bx(lb, M("craftB", "#6a7a8a"), x - 1.6, 0, z - 3, x + 1.6, 1.6, z + 3); bx(lb, M("craftR", "#4a5a6a"), x - 1.2, 0.2, z - 3.9, x + 1.2, 1.4, z - 3); };
  for (const [x, z] of [[-8, 38], [-1, 33], [6, 40], [13, 35], [-15, 44]]) craft(x, z);
  for (let i = 0; i < 4; i++) { const x = -90 + i * 55, z = 150 + hash(i, 1) * 60; bx(lb, M("shipH", "#6a7488"), x, 0, z, x + 60, 12, z + 14); bx(lb, M("shipC", "#8a94a8"), x + 15, 12, z + 2, x + 45, 22, z + 12); bx(lb, M("funnel", "#3a3a4a"), x + 24, 22, z + 4, x + 29, 30, z + 9); }
  for (let i = 0; i < 6; i++) lb.add(new THREE.ConeGeometry(30 + hash(i, 6) * 20, 20 + hash(i, 7) * 20, 5).translate(-130 + i * 60, 9, -90), lam("rockS" + (i % 2), () => ({ map: strata(i % 2 ? "#c8503a" : "#e0804a", "#3a2030") })));
  lb.build(landing, false);
  const puffs: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: "#d8d0d8", transparent: true, opacity: 0.8, depthWrite: false })); p.position.set(-14 + i * 6, 3, 18 + (i % 3) * 3); landing.add(p); puffs.push(p); }
  A.push((id, f) => puffs.forEach((p, i) => { const k = (f * 0.03 + i * 0.4) % 1; p.scale.setScalar(0.8 + k * 3); p.position.y = 2 + k * 6; (p.material as THREE.MeshBasicMaterial).opacity = 0.8 * (1 - k); p.visible = false; }));

  const sicB = sign("sicilyBoard", 3.0, 1.4, 480, 224, (g) => { paper(g, 480, 224, "#f4ecd0"); text(g, "SICILY", 240, 80, 110, "#2a2a36"); text(g, "JULY", 240, 172, 64, "#c4202a"); });
  sicB.position.set(0, 2.2, 13); landing.add(sicB);
  const sicP = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.0, 0.14), new THREE.MeshBasicMaterial({ color: "#6a4a2a" })); sicP.position.set(0, 1.0, 13.1); landing.add(sicP);
  A.push((id, f) => { sicB.visible = sicP.visible = id === 15; sicB.scale.setScalar(id === 15 ? (f < at("sicily", 2) ? 0.001 : 1 + 0.3 * Math.pow(Math.max(0, 1 - (f - at("sicily", 2)) / 8), 2)) : 1); });

  // =============================== 9. the cemetery at Huelva: white stones, cypress trees, one stone with two names ===============================
  const cem = mk("cem"), cmb = new Batch();
  cmb.add(ground(-80, 80, -30, 120, 60, 90), lam("cemGrass", () => ({ map: rep(grass(), 8, 12) })));
  bx(cmb, M("cemWall", "#fbf1d6"), -40, 0, 70, 40, 3, 71); bx(cmb, M("cemWall", "#fbf1d6"), -40, 0, -26, -39, 3, 70); bx(cmb, M("cemWall", "#fbf1d6"), 39, 0, -26, 40, 3, 70);
  for (let r = 0; r < 7; r++) for (let c = 0; c < 9; c++) { if (r === 2 && c === 4) continue; const x = -16 + c * 4 + hash(r * 9 + c, 1) * 0.5, z = 17 + r * 7; bx(cmb, M("stoneW" + ((r + c) % 2), (r + c) % 2 ? "#fbf4e4" : "#e8dcc0"), x - 0.55, 0, z, x + 0.55, 1.5, z + 0.3); cmb.add(cyl(0.55, 0.55, 0.3, x, 1.5, z + 0.15).rotateX(Math.PI / 2).translate(0, -0.1, 0), M("stoneW" + ((r + c) % 2), (r + c) % 2 ? "#fbf4e4" : "#e8dcc0")); }
  for (let i = 0; i < 14; i++) { const x = (i % 2 ? 1 : -1) * (24 + hash(i, 1) * 10), z = 6 + i * 6; cmb.add(cyl(0.3, 0.2, 2, x, 0, z, 6), M("cyTrunk", "#5a3a2a")); cmb.add(new THREE.ConeGeometry(1.3, 9, 8).translate(x, 6, z), M("cypress", "#2f6a3a")); }
  bx(cmb, M("mainStone", "#3a3a44"), -1.3, 0, 12, 1.3, 2.8, 12.5); bx(cmb, M("mainBase", "#fbf1d6"), -1.6, 0, 11.6, 1.6, 0.35, 13.2);
  cmb.build(cem, false);
  const epitaph = sign("graveText", 2.3, 2.3, 460, 460, (g) => { g.fillStyle = "#3a3a44"; g.fillRect(0, 0, 460, 460); text(g, "GLYNDWR", 230, 90, 62, "#fbf1d6"); text(g, "MICHAEL", 230, 160, 62, "#fbf1d6"); text(g, "served as", 230, 240, 34, "#f4c824"); text(g, "MAJOR", 230, 300, 50, "#fbf1d6"); text(g, "WILLIAM MARTIN", 230, 360, 40, "#fbf1d6"); text(g, "RM", 230, 420, 40, "#fbf1d6"); });
  epitaph.position.set(0, 1.5, 11.95); cem.add(epitaph);
  const plq = sign("plaque1996", 1.6, 0.8, 320, 160, (g) => { paper(g, 320, 160, "#f4ecd0"); text(g, "1996", 160, 82, 100, "#c4202a"); });
  plq.position.set(-1.9, 0.8, 11.4); cem.add(plq);
  A.push((id, f) => { plq.visible = id === 16; plq.scale.setScalar(id === 16 ? (f < at("1996") ? 0.001 : 1 + 0.3 * Math.pow(Math.max(0, 1 - (f - at("1996")) / 8), 2)) : 1); });
  const flowers = new THREE.Group(); for (let i = 0; i < 7; i++) { const fl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), basic(["#e0402a", "#f4c824", "#fb8ac0"][i % 3])); fl.position.set(-1.0 + i * 0.33, 0.55, 11.3); flowers.add(fl); } cem.add(flowers);

  // =============================== clutter: small outlined things everywhere (Rick's frames are full of them) ===============================
  const PAL = ["#e0402a", "#2a6ab0", "#f4c824", "#4a9a4a", "#8a4a8a", "#e0803a", "#fbf1d6", "#2a2a36"];
  const pm = (i: number) => M("sc" + (i % PAL.length), PAL[i % PAL.length]);
  const SC = (g: THREE.Object3D, seed: number, n: number, x0: number, x1: number, z0: number, z1: number, gen: (b: Batch, x: number, z: number, i: number) => void) => {
    const b = new Batch();
    for (let i = 0; i < n; i++) gen(b, x0 + (x1 - x0) * hash(i, seed), z0 + (z1 - z0) * hash(i, seed + 9), i);
    b.build(g, false);
  };
  // street: bollards, bins, sandbags, benches, awnings
  SC(street, 31, 90, -6, 6, 2, 100, (b, x, z, i) => {
    const side = x > 0 ? 1 : -1, k = i % 5, ax = side * (3.8 + hash(i, 4) * 2.4);
    if (Math.abs(x) < 3.4) return;
    if (k === 0) b.add(cyl(0.16, 0.16, 0.9, ax, 0.14, z, 8), pm(i));
    else if (k === 1) { b.add(cyl(0.3, 0.26, 0.8, ax, 0.14, z, 10), M("bin", "#3a4a5a")); b.add(cyl(0.32, 0.32, 0.06, ax, 0.94, z, 10), M("binLid", "#2a2a36")); }
    else if (k === 2) for (let j = 0; j < 4; j++) b.add(ell(0.4, 0.18, 0.25, ax + (j % 2) * 0.5, 0.25 + Math.floor(j / 2) * 0.3, z), M("sandbag", "#c8a870"));
    else if (k === 3) { bx(b, M("benchS", "#7a4a2a"), ax - 0.6, 0.5, z, ax + 0.6, 0.56, z + 0.4); bx(b, M("benchL", "#2a2a36"), ax - 0.55, 0.14, z + 0.05, ax - 0.45, 0.5, z + 0.35); bx(b, M("benchL", "#2a2a36"), ax + 0.45, 0.14, z + 0.05, ax + 0.55, 0.5, z + 0.35); }
    else bx(b, pm(i + 2), side * 6.6 - (side > 0 ? 1.2 : 0), 2.6, z, side * 6.6 + (side > 0 ? 0 : 1.2), 2.9, z + 3.2);
  });
  // office and hall: files, paintings, vases, candles, goblets
  SC(office, 41, 40, -9, 9, 1, 18, (b, x, z, i) => { bx(b, pm(i), x, 0.86, z, x + 0.4, 0.86 + 0.06 + 0.05 * (i % 4), z + 0.3); });
  for (let i = 0; i < 6; i++) { const p = sign("paint" + i, 1.8, 1.2, 180, 120, (g) => { g.fillStyle = PAL[i % PAL.length]; g.fillRect(0, 0, 180, 120); g.fillStyle = PAL[(i + 3) % PAL.length]; g.beginPath(); g.arc(60 + i * 10, 60, 34, 0, 7); g.fill(); g.strokeStyle = "#3a2a1a"; g.lineWidth = 10; g.strokeRect(5, 5, 170, 110); }); p.position.set(-9 + i * 3.4, 3.4, 21.8); office.add(p); }
  SC(hall, 51, 40, -12, 12, 0, 30, (b, x, z, i) => { if (Math.abs(x) < 3.9 && z > -1 && z < 24) return; b.add(cyl(0.25, 0.2, 1.1, x, 0, z, 8), pm(i)); b.add(ell(0.28, 0.28, 0.28, x, 1.25, z), M("vase" + (i % 3), ["#f4c824", "#e0402a", "#4a9a4a"][i % 3])); });
  SC(hall, 52, 24, -1.8, 1.8, 0.0, 23.0, (b, x, z, i) => { const y = 0.9; if (i % 3 === 0) b.add(cyl(0.03, 0.03, 0.22, x, y, z, 6), M("candle", "#fbf1d6")); else if (i % 3 === 1) bx(b, pm(i), x, y, z, x + 0.3, y + 0.05, z + 0.2); else b.add(cyl(0.06, 0.06, 0.18, x, y, z, 8), M("goblet", "#f4c824")); });
  // sea: buoys, planks, whitecaps and far boats
  for (let i = 0; i < 6; i++) { const x = -80 + i * 34, z = 110 + hash(i, 5) * 80; const b2 = new Batch(); bx(b2, M("fboat", i % 2 ? "#e0402a" : "#2a6ab0"), x, 0, z, x + 6, 1.4, z + 2); bx(b2, M("mast", "#fbf1d6"), x + 2.8, 1.4, z + 0.9, x + 3.0, 7, z + 1.1); b2.add(new THREE.ConeGeometry(1.8, 5.5, 3).translate(x + 3.9, 4.2, z + 1), M("sailW", "#fbf1d6")); b2.build(sea, false); }
  // beach: rocks, crates, barrels, parasols, shells
  // landing: tank traps, crates, barbed posts, rocks
  SC(landing, 81, 110, -40, 40, -15, 28, (b, x, z, i) => {
    if (x > -20 && x < 20 && z > 0 && z < 26) return;
    const k = i % 4;
    if (k === 0) { bx(b, M("trap", "#4a4a52"), x - 0.8, 0, z - 0.08, x + 0.8, 0.14, z + 0.08); bx(b, M("trap", "#4a4a52"), x - 0.08, 0, z - 0.8, x + 0.08, 0.14, z + 0.8); bx(b, M("trap", "#4a4a52"), x - 0.08, 0, z - 0.08, x + 0.08, 1.1, z + 0.08); }
    else if (k === 1) bx(b, M("crateL", "#6a7a4a"), x, 0, z, x + 0.9, 0.9, z + 0.9);
    else if (k === 2) { b.add(cyl(0.04, 0.04, 1.2, x, 0, z, 6), M("postL", "#3a3a3e")); bx(b, M("wireL", "#2a2a2e"), x, 0.9, z, x + 1.6, 0.94, z + 0.04); }
    else b.add(ell(0.6 + hash(i, 2) * 0.8, 0.4, 0.5 + hash(i, 3) * 0.6, x, 0.1, z), M("rockL", "#7a6a7a"));
  });
  // hills: boulders, bushes, stone walls, fence posts
  SC(hills, 91, 160, -34, 34, 0, 200, (b, x, z, i) => {
    if (Math.abs(x) < 6) return;
    const k = i % 4;
    if (k === 0) b.add(ell(0.8 + hash(i, 2) * 1.4, 0.6 + hash(i, 3) * 0.8, 0.8 + hash(i, 4) * 1.2, x, 0.2, z), M("boulder" + (i % 3), ["#a8603a", "#8a4a3a", "#c8804a"][i % 3]));
    else if (k === 1) b.add(ell(1.1, 0.8, 1.1, x, 0.5, z), M("bush" + (i % 2), i % 2 ? "#6a9a4a" : "#8aaa4a"));
    else if (k === 2) bx(b, M("wallS", "#d8c8a8"), x, 0, z, x + 4, 0.9, z + 0.5);
    else b.add(cyl(0.06, 0.06, 1.4, x, 0, z, 6), M("fenceP", "#6a4a2a"));
  });
  // cemetery: crosses, flowers, small trees, slabs
  SC(cem, 101, 120, -38, 38, -20, 68, (b, x, z, i) => {
    if (Math.abs(x) < 6 && z > 0 && z < 22) return;
    const k = i % 4;
    if (k === 0) { bx(b, M("cross", "#fbf4e4"), x - 0.06, 0, z, x + 0.06, 1.1, z + 0.06); bx(b, M("cross", "#fbf4e4"), x - 0.3, 0.7, z, x + 0.3, 0.82, z + 0.06); }
    else if (k === 1) b.add(ell(0.2, 0.14, 0.2, x, 0.12, z), pm(i));
    else if (k === 2) { b.add(cyl(0.1, 0.1, 1.2, x, 0, z, 6), M("cyTrunk", "#5a3a2a")); b.add(ell(0.9, 0.9, 0.9, x, 1.6, z), M("shrub", "#4a8a4a")); }
    else bx(b, M("slab", "#e8dcc0"), x, 0, z, x + 0.9, 0.12, z + 1.6);
  });

  A.push(() => { /* reserved */ });
  const anim = (id: number, f: number, a: number) => { for (const fn of A) fn(id, f, a); };
  return { groups, clockHands: [], winDay: new THREE.Object3D(), winNight: new THREE.Object3D(), policeSign: new THREE.Object3D(), birds: [], atom: new THREE.Group(), anim };
};
