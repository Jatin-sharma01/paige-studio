// The places of the Poyais short: a London dock with a sailing ship, a London street, the land office, a jungle coast with
// tents and graves, a French court and a cathedral in Caracas. Street houses come from the template; furniture is Kenney CC0.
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
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: ctex(`sign|${key}`, W, H, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = "#241726"; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10);
    for (const [s, y, size, col] of lines) type(g, s, W / 2, y, size, col);
  }), color: 0xe4e4e4 }));
};
/** the country on paper: the guidebook's map, with its capital and its golden rivers */
const mapTex = () => ctex("poyaisMap", 800, 600, (g, r) => {
  g.fillStyle = "#ead9ad"; g.fillRect(0, 0, 800, 600);
  g.fillStyle = "#7fb7c9"; g.fillRect(0, 0, 800, 150);
  g.fillStyle = "#9cc279"; g.beginPath(); g.moveTo(0, 150);
  for (let x = 0; x <= 800; x += 40) g.lineTo(x, 150 + Math.sin(x * 0.02) * 20 + r() * 10);
  g.lineTo(800, 600); g.lineTo(0, 600); g.closePath(); g.fill();
  g.strokeStyle = "#e0ad26"; g.lineWidth = 9;
  for (const x0 of [180, 410, 640]) { g.beginPath(); g.moveTo(x0, 170); g.bezierCurveTo(x0 + 80, 280, x0 - 90, 380, x0 + 30, 590); g.stroke(); }
  g.fillStyle = "#b5302a"; g.beginPath(); g.arc(410, 300, 14, 0, 7); g.fill();
  type(g, "ST JOSEPH", 410, 340, 36, "#241726");
  type(g, "POYAIS", 400, 76, 74, "#241726");
  g.strokeStyle = "#241726"; g.lineWidth = 12; g.strokeRect(6, 6, 788, 588);
});
const between = (a: THREE.Vector3, b: THREE.Vector3, r: number, seg = 10) => {
  const gm = new THREE.CylinderGeometry(r, r, a.distanceTo(b), seg);
  return gm.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5),
    new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()), V(1, 1, 1)));
};
const ground = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);
const T = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);

export type Sets = { groups: Record<string, THREE.Group>; counter: THREE.Group; cottage: THREE.Group; ship: THREE.Group; shipFar: THREE.Group; soldSign: THREE.Object3D; graves: THREE.Group; waterY: number };

export const buildSets = (root: THREE.Object3D, kit: Kit): Sets => {
  const iron = twoTone(new THREE.MeshPhongMaterial({ color: "#3d414c", specular: "#8a8a8a", shininess: 60 }), 0.15);
  const M = {
    wood: lam("woodP", () => ({ map: beamHD() })), plank: lam("plankP", () => ({ map: planksHD() })), cream: lam("creamP", () => ({ color: "#efe3c6" })), red: lam("redP", () => ({ color: "#a83a30" })),
    green: lam("greenP", () => ({ color: "#3f6a44" })), dark: lam("darkP", () => ({ color: "#2e2a36" })), hull: lam("hullP", () => ({ color: "#5c3a26" })), stripe: lam("stripeP", () => ({ color: "#e0c070" })), sail: new THREE.MeshBasicMaterial({ color: "#e9dfc4", side: THREE.DoubleSide }),
    rope: lam("ropeP", () => ({ color: "#3a2c20" })), sand: lam("sandP", () => ({ color: "#d9c28a" })), canvas: lam("tentP", () => ({ color: "#d6ccb0", side: THREE.DoubleSide })), trunk: lam("palmP", () => ({ color: "#7a5c3a" })), frond: lam("frondP", () => ({ color: "#3f8a44", side: THREE.DoubleSide })), plaster: lam("plasterP", () => ({ color: "#ecdcc0" })), trim: lam("trimP", () => ({ color: "#b98a52" })),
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
  const roomGeo = (B: Batch, wall: THREE.Material, floor: THREE.Material, ceil: THREE.Material, w: number, h: number, d: number) => {
    B.add(quad(V(w, 0, d), V(-w, 0, d), V(-w, h, d), V(w, h, d), 1, 1), wall);
    B.add(quad(V(-w, 0, d), V(-w, 0, -30), V(-w, h, -30), V(-w, h, d), 3, 1), wall);
    B.add(quad(V(w, 0, -30), V(w, 0, d), V(w, h, d), V(w, h, -30), 3, 1), wall);
    B.add(ground(-w, w, -30, d, w / 2, (d + 30) / 4), floor);
    B.add(quad(V(-w, h, d), V(w, h, d), V(w, h, -30), V(-w, h, -30), 1, 1), ceil);
  };
  const ceil = lam("ceilP", () => ({ color: "#efe9dc" }));

  /** a three-masted sailing ship, bow toward +x, keel at y = 0 */
  const ship = (name: string) => {
    const g = new THREE.Group(), b = new Batch();
    const prof = new THREE.Shape();
    prof.moveTo(-11, 3.8); prof.lineTo(-10, 0.6); prof.lineTo(8, 0.4); prof.lineTo(12.5, 3.2); prof.lineTo(8, 2.6); prof.lineTo(-7, 2.6); prof.lineTo(-7.2, 3.8); prof.closePath();
    const hull = new THREE.ExtrudeGeometry(prof, { depth: 4.4, bevelEnabled: false, curveSegments: 8, steps: 1 }); hull.translate(0, 0, -2.2);
    const pos = hull.attributes.position;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), k = clamp(1 - Math.max(0, (x - 5) / 7.5) ** 1.6, 0.05, 1) * (x < -7 ? 0.9 : 1); pos.setZ(i, pos.getZ(i) * k); }
    hull.computeVertexNormals();
    b.add(hull, M.hull);
    b.add(boxGeo(V(-9.6, 2.0, -2.26), V(8.2, 2.3, -2.2)), M.stripe); b.add(boxGeo(V(-9.6, 2.0, 2.2), V(8.2, 2.3, 2.26)), M.stripe);
    b.add(boxGeo(V(-7, 2.5, -2.1), V(8, 2.62, 2.1), 2), M.plank);
    for (const [x, h, sw] of [[-5.5, 12, 4.2], [0.5, 15, 5.2], [6, 11.5, 3.8]] as const) {
      b.add(between(V(x, 2.6, 0), V(x, 2.6 + h, 0), 0.17), M.wood);
      for (const [yy, w0] of [[h * 0.42, sw], [h * 0.75, sw * 0.72]] as const) {
        b.add(between(V(x, 2.6 + yy + 2.6, -w0), V(x, 2.6 + yy + 2.6, w0), 0.07), M.wood);
        const s = new THREE.PlaneGeometry(2 * w0 * 0.96, 3.1, 10, 4), p = s.attributes.position;
        for (let i = 0; i < p.count; i++) p.setZ(i, 0.9 * Math.cos((p.getX(i) / (w0 * 1.05)) * 1.4) * Math.cos((p.getY(i) / 1.7) * 1.4));
        s.computeVertexNormals(); s.rotateY(Math.PI / 2);
        b.add(s, M.sail, T(x + 0.05, 2.6 + yy + 1.1, 0));
      }
      for (const sx of [-1, 1]) b.add(between(V(x, 2.6 + h - 1, 0), V(x + 1.6, 2.7, sx * 2.1), 0.025, 5), M.rope);
    }
    b.build(g); void name; return g;
  };
  const clamp = (x: number, a: number, c: number) => Math.max(a, Math.min(c, x));

  // ---- harbour: a London dock, crates, a counter, and the ship alongside ----
  const harbour = mk("harbour"), h = new Batch();
  h.add(boxGeo(V(-60, -2, -40), V(60, 0, 0.6), 3), M.plank);
  for (let x = -60; x <= 60; x += 4) h.add(new THREE.CylinderGeometry(0.2, 0.22, 3.6, 10), M.wood, T(x, -1.1, 0.7));
  h.add(ground(-60, 60, -40, -14, 20, 8, 0.02), lam("cobP", () => ({ map: cobbleHD() })));
  for (const [x, z, s] of [[3.4, -10, 1], [4.5, -9.3, 0.8], [3.8, -9.1, 0.6], [-4.4, -11, 0.9], [-5.3, -10.3, 0.7]] as const) h.add(boxGeo(V(x - s / 2, 0, z - s / 2), V(x + s / 2, s, z + s / 2), 1), lam("crateP", () => ({ map: planksHD() })));
  for (const [x, z] of [[-6.5, -5], [6.5, -6]] as const) { h.add(new THREE.CylinderGeometry(0.42, 0.42, 1.05, 16).translate(0, 0.52, 0), M.trim, T(x, 0, z)); h.add(new THREE.CylinderGeometry(0.26, 0.3, 0.9, 12).translate(0, 0.45, 0), iron, T(x * 0.8, 0, 0.2)); }
  // the exchange counter on the dock, with its sign
  const counter = new THREE.Group(), cb = new Batch();
  cb.add(boxGeo(V(-1.9, 0, -4.4), V(1.1, 1.05, -3.7), 0, true), M.wood);
  cb.add(boxGeo(V(-1.95, 1.05, -4.45), V(1.15, 1.12, -3.65), 0, true), M.cream);
  for (const sx of [-1.8, 1]) cb.add(between(V(sx, 1.1, -3.8), V(sx, 3, -3.8), 0.05), M.wood);
  cb.build(counter); harbour.add(counter); counter.visible = false;
  // warehouses behind the crowd of masts
  for (let i = -5; i <= 5; i++) { h.add(boxGeo(V(i * 14 - 6, 0, -44), V(i * 14 + 6, 9 + (i % 3) * 2, -36)), lam("wareP", () => ({ map: rep(wallTex("ware", ["#8e5a44", "#845239", "#996350"], false), 2, 2) }))); }
  h.build(harbour);
  const bank = sign("bank", 2.8, 0.7, 300, "#f7f0dc", [["BANK OF POYAIS", 110, 68, "#7a2820"]]); bank.rotation.y = Math.PI; bank.position.set(-0.4, 2.85, -3.82); counter.add(bank);
  const sA = ship("near"); sA.position.set(1, -2.5, 8.2); sA.rotation.y = 0.07; harbour.add(sA);
  const sB = ship("far"); sB.scale.setScalar(0.8); sB.position.set(-34, -2, 40); sB.rotation.y = -0.2; harbour.add(sB);

  // ---- street: London houses, a land office with a sign, steps for the prince ----
  const london = mk("london"), s = new Batch();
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
  house(s, 0, 8.6, Math.PI, 13, 10, 11, 2); // the land office closes the street
  for (let i = 0; i < 3; i++) s.add(boxGeo(V(-3 + i * 0.3, 0, -0.1 - (2 - i) * 0.4), V(3 - i * 0.3, 0.16 * (i + 1), 3)), pave); // steps
  for (let z = -46; z <= 30; z += 19) for (const sx of [-1, 1]) { s.add(between(V(sx * 6, 0.14, z - 7), V(sx * 6, 3.6, z - 7), 0.05, 8), iron); s.add(new THREE.CylinderGeometry(0.2, 0.13, 0.42, 8), M.cream, T(sx * 6, 3.8, z - 7)); }
  for (const [x, z] of [[3.9, -7], [-3.9, -7.5]] as const) s.add(boxGeo(V(x - 0.4, 0, z - 0.4), V(x + 0.4, 0.8, z + 0.4), 1), lam("crateP", () => ({ map: planksHD() })));
  s.build(london);
  const land = sign("landOffice", 4.6, 0.95, 280, "#2f4a3a", [["POYAIS LAND OFFICE", 134, 52, "#f7e9b0"]]); land.rotation.y = Math.PI; land.position.set(0, 4.3, 3.4); london.add(land);
  // the old house for the brochure line: a plain cottage with a sold sign
  const cottage = new THREE.Group(), cott = new Batch();
  cott.add(boxGeo(V(-3.6, 0, -3.8), V(0.4, 3, -1.2), 2, true), lam("cottP", () => ({ map: rep(wallTex("cott", ["#c9a27a", "#bd9770", "#d2ad85"], false), 1, 1) })));
  cott.add(new THREE.ConeGeometry(3.1, 1.7, 4).rotateY(Math.PI / 4).scale(1, 1, 0.68), M.red, T(-1.6, 3.85, -2.5));
  cott.add(boxGeo(V(-2, 0, -3.84), V(-1.2, 1.9, -3.8)), M.dark);
  cott.build(cottage); cottage.visible = false; london.add(cottage);
  const soldSign = new THREE.Group();
  const sold = sign("sold", 1.3, 0.75, 300, "#f7f0dc", [["SOLD", 118, 114, "#b5302a"]]); sold.rotation.y = Math.PI; sold.position.y = 1.6; soldSign.add(sold);
  soldSign.add(new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.6, 0.07).translate(0, 0.8, 0.08), M.wood));
  soldSign.position.set(-1.85, 0.14, -5.4); soldSign.visible = false; london.add(soldSign);

  // ---- land office ----
  const office = mk("office"), o = new Batch();
  const wall = lam("wallOfficeP", () => ({ map: wallTex("officeP", ["#c9a06e", "#c09766", "#d1a875", "#b98f5f"]) }));
  roomGeo(o, wall, lam("floorOfficeP", () => ({ map: rep(planksHD(), 2, 2) })), ceil, 5.5, 3.6, 2);
  o.build(office, false);
  place(office, "desk", 0.92, 0.6, 0, -0.7, Math.PI, false);
  place(office, "chairDesk", 1.15, 0.05, 0, 0.45, Math.PI, false);
  place(office, "bookcaseClosed", 2.3, 2.7, 0, 1.55, Math.PI, false);
  place(office, "lampSquareTable", 0.5, -0.8, 0.92, -0.85, 0, false);
  place(office, "sideTableDrawers", 0.8, -1.5, 0, 1.55, Math.PI, false);
  place(office, "pottedPlant", 0.8, -1.5, 0.8, 1.55, 0, false);
  place(office, "coatRackStanding", 1.9, 2.3, 0, 0.3, 0, false);
  place(office, "cardboardBoxClosed", 0.55, -2.4, 0, -0.2, 0.4, false);
  const map = new THREE.Mesh(new THREE.PlaneGeometry(2, 1.5), new THREE.MeshBasicMaterial({ map: mapTex(), color: 0xe8e8e8 }));
  map.rotation.y = Math.PI; map.position.set(0.5, 2.25, 1.95); office.add(map);

  // ---- jungle: a beach, a wall of trees, the sea behind the camera's view of the ship; tents, graves ----
  const jungle = mk("jungle"), j = new Batch();
  j.add(ground(-120, 120, -80, 6, 30, 20, 0.0), lam("sandTexP", () => ({ map: rep(ctex("sandT", 512, 512, (g, r) => {
    g.fillStyle = "#d9c28a"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${90 + r() * 80},${70 + r() * 60},${40 + r() * 40},${0.08 + r() * 0.2})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 5, 2 + r() * 3); }
  }), 6, 6) })));
  // palms: a curved trunk and a crown of fronds
  const palm = (B: Batch, x: number, z: number, hh: number, lean: number) => {
    const top = V(x + lean, hh, z);
    for (let i = 0; i < 8; i++) {
      const u0 = i / 8, u1 = (i + 1) / 8, a = V(x + lean * u0 * u0, hh * u0, z), c = V(x + lean * u1 * u1, hh * u1, z);
      B.add(between(a, c, 0.26 - 0.13 * u0, 8), M.trunk);
    }
    for (let k = 0; k < 8; k++) {
      const ang = (k / 8) * 6.283, L = hh * 0.42, f = new THREE.PlaneGeometry(L, 0.9, 6, 1), p = f.attributes.position;
      for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + L / 2) / L; p.setY(i, p.getY(i) * (1 - u * 0.75)); p.setZ(i, 0); p.setX(i, u * L); p.setZ(i, p.getY(i)); p.setY(i, 0.5 * Math.sin(u * 2.2) - 1.1 * u * u); }
      f.computeVertexNormals(); f.rotateY(ang);
      B.add(f, M.frond, T(top.x, top.y, top.z));
    }
  };
  for (const [x, z, hh, l] of [[-6.5, 2, 9, 1.2], [6.8, 3, 8, -1.3], [-11, -1, 10, 1], [11.5, 0, 9, -1], [-15, 4, 8, 0.8], [16, 4, 9, -0.8], [3, 8, 10, 0.6], [-3, 9, 9, -0.6], [-21, 3, 10, 1], [22, 3, 9, -1]] as const) palm(j, x, z, hh, l);
  j.add(ground(-120, 120, 6, 120, 40, 30, 0.02), lam("jungleFloorP", () => ({ color: "#3f6a34" })));
  // the settlers' camp: canvas tents
  const tent = (B: Batch, x: number, z: number, w: number, yaw: number) => {
    const g = new THREE.BufferGeometry(), hw = w / 2, hh = 1.5, d = 1.4;
    g.setAttribute("position", new THREE.Float32BufferAttribute([-hw, 0, -d, hw, 0, -d, 0, hh, -d, -hw, 0, d, 0, hh, d, hw, 0, d, -hw, 0, -d, 0, hh, -d, 0, hh, d, -hw, 0, -d, 0, hh, d, -hw, 0, d, hw, 0, -d, hw, 0, d, 0, hh, d, hw, 0, -d, 0, hh, d, 0, hh, -d], 3));
    g.computeVertexNormals();
    B.add(g, M.canvas, new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z));
  };
  for (const [x, z, w, y] of [[-2.8, 0.5, 2.4, 0.2], [2.9, 1.5, 2.6, -0.2], [-11, -3, 2.2, 0.5], [6.5, -1.2, 2.2, -0.5], [-7.5, 2.5, 2.4, 0.1]] as const) tent(j, x, z, w, y);
  // the chest, and a campfire ring gone cold
  j.add(boxGeo(V(0.1, 0, -3.8), V(1, 0.55, -3.2), 0, true), M.hull);
  j.add(boxGeo(V(0.06, 0.25, -3.84), V(1.04, 0.33, -3.16), 0, true), M.stripe);
  j.build(jungle);
  for (const [n, hh, x, z] of [["tree_oak", 11, -9, 9], ["tree_fat", 10, 9, 10], ["tree_oak", 13, -16, 12], ["tree_detailed", 12, 16, 14], ["tree_oak", 12, 0, 14], ["tree_fat", 13, -25, 12], ["tree_oak", 14, 26, 12], ["tree_detailed", 12, -5, 19], ["tree_oak", 13, 7, 20], ["tree_fat", 11, -32, 16], ["plant_bushLarge", 2.4, -4, 5], ["plant_bushLarge", 2.2, 4.5, 5.5], ["plant_bushDetailed", 1.8, -9.5, 4], ["plant_bushDetailed", 1.9, 9, 4.4]] as const) place(jungle, n, hh, x, 0, z);
  const graves = new THREE.Group(), gb = new Batch();
  for (let i = 0; i < 12; i++) {
    const x = -8.2 + (i % 4) * 1.5, z = -1 + Math.floor(i / 4) * 1.5;
    gb.add(boxGeo(V(x - 0.05, 0, z - 0.04), V(x + 0.05, 0.85, z + 0.04)), M.wood);
    gb.add(boxGeo(V(x - 0.27, 0.52, z - 0.04), V(x + 0.27, 0.62, z + 0.04)), M.wood);
    gb.add(new THREE.SphereGeometry(0.6, 12, 8).scale(0.75, 0.22, 1.2), M.sand, T(x, 0, z - 0.75));
  }
  gb.build(graves); graves.visible = false; jungle.add(graves);
  const shipFar = ship("anchored"); shipFar.scale.setScalar(0.45); shipFar.position.set(4, -0.8, -48); shipFar.rotation.y = 2.8; jungle.add(shipFar);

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
  const tri = sign("tribunal", 3.4, 0.8, 280, "#f7f0dc", [["TRIBUNAL", 114, 90, "#241726"]]); tri.rotation.y = Math.PI; tri.position.set(0, 4.72, 2.9); court.add(tri);
  place(court, "bench", 0.8, -2.6, 0, -2.2, 0, false); place(court, "bench", 0.8, 2.6, 0, -3.2, 0, false);

  // ---- cathedral: a white Spanish colonial front, twin towers, steps and palms in the sunset ----
  const cathedral = mk("cathedral"), k = new Batch();
  k.add(ground(-150, 150, -150, 80, 40, 40), cob);
  const plaster = M.plaster;
  k.add(boxGeo(V(-9, 0, 4), V(9, 12, 18), 0, true), plaster);
  for (const sx of [-1, 1]) {
    k.add(boxGeo(V(sx * 8.6 - 2.5, 0, 3.6), V(sx * 8.6 + 2.5, 20, 8.6), 0, true), plaster);
    k.add(new THREE.ConeGeometry(2.4, 3.2, 4).rotateY(Math.PI / 4), M.red, T(sx * 8.6, 21.6, 6.1));
    for (const yy of [8, 13, 17]) k.add(boxGeo(V(sx * 8.6 - 0.7, yy, 3.55), V(sx * 8.6 + 0.7, yy + 2, 3.6)), M.dark);
    k.add(boxGeo(V(sx * 8.6 - 2.7, 11.5, 3.45), V(sx * 8.6 + 2.7, 12.1, 8.8)), M.trim);
    k.add(boxGeo(V(sx * 8.6 - 2.7, 18.6, 3.45), V(sx * 8.6 + 2.7, 19.1, 8.8)), M.trim);
  }
  k.add(boxGeo(V(-1.9, 0, 3.95), V(1.9, 5, 4)), M.dark);
  k.add(boxGeo(V(-2.4, 5, 3.9), V(2.4, 5.5, 4.1)), M.trim);
  k.add(new THREE.CircleGeometry(1.3, 24).rotateY(Math.PI), M.trim, T(0, 8.3, 3.94));
  k.add(boxGeo(V(-0.12, 12, 4.4), V(0.12, 15, 4.65)), M.dark); k.add(boxGeo(V(-0.9, 13.8, 4.4), V(0.9, 14.1, 4.65)), M.dark);
  for (let i = 0; i < 5; i++) k.add(boxGeo(V(-6.2 + i * 0.2, 0, -2 + i * 0.9), V(6.2 - i * 0.2, 0.2 * (i + 1), 4)), lam("stepP", () => ({ map: stoneHD("stepP", ["#d6cbb6", "#cec3ae", "#ded3be"], "#9a8f7a") })));
  for (const [x, z, hh, l] of [[-15, -3, 11, 1], [15, -3, 10, -1], [-22, 2, 12, 1], [22, 3, 11, -1], [-13, -14, 9, 0.8], [13.5, -13, 10, -0.8]] as const) palm(k, x, z, hh, l);
  k.add(ground(-150, 150, 18, 200, 40, 30, 0.01), lam("grassP", () => ({ map: rep(grassHD(), 6, 6) })));
  k.build(cathedral);
  for (const [xx, zz, hh] of [[-30, 26, 14], [30, 24, 16], [0, 32, 15]] as const) place(cathedral, "tree_oak", hh, xx, 0, zz);

  return { groups, counter, cottage, ship: sA, shipFar, soldSign, graves, waterY: -0.9 };
};
