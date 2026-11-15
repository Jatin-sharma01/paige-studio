// The places of The Man Who Sold the Eiffel Tower: a Paris street (the police station closes it, the tower stands far behind) and a hotel room.
// Street houses come from the template; furniture is Kenney CC0. Signs are illustrative.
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
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: ctex(`sign|${key}`, W, H, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = "#241726"; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10);
    for (const [s, y, size, col] of lines) type(g, s, W / 2, y, size, col);
  }), color: 0xe4e4e4 }));
  m.rotation.y = Math.PI;
  return m;
};
/** the office map: Portugal and Angola on one sheet, with a dotted line between them */
const mapTex = () => ctex("angolaMap", 800, 600, (g) => {
  g.fillStyle = "#ead9ad"; g.fillRect(0, 0, 800, 600);
  g.fillStyle = "#7fb7c9"; g.fillRect(24, 24, 752, 552);
  g.fillStyle = "#9cc279";
  g.beginPath(); g.moveTo(150, 90); g.lineTo(230, 80); g.lineTo(240, 150); g.lineTo(215, 230); g.lineTo(160, 236); g.lineTo(140, 160); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(470, 300); g.lineTo(640, 290); g.lineTo(690, 360); g.lineTo(660, 520); g.lineTo(520, 540); g.lineTo(480, 440); g.lineTo(440, 360); g.closePath(); g.fill();
  g.setLineDash([16, 14]); g.strokeStyle = "#b5302a"; g.lineWidth = 7; g.beginPath(); g.moveTo(230, 210); g.quadraticCurveTo(330, 330, 470, 390); g.stroke(); g.setLineDash([]);
  type(g, "PORTUGAL", 190, 270, 34, "#241726"); type(g, "ANGOLA", 570, 420, 46, "#241726");
  g.strokeStyle = "#241726"; g.lineWidth = 12; g.strokeRect(6, 6, 788, 588);
});
/** a patterned rug: field, border, a medallion, worn spots */
const rugTex = (key: string, field: string, border: string, motif: string) => ctex(`rug|${key}`, 1024, 704, (g, r) => {
  g.fillStyle = border; g.fillRect(0, 0, 1024, 704);
  g.fillStyle = field; g.fillRect(70, 70, 884, 564);
  g.strokeStyle = motif; g.lineWidth = 10; g.strokeRect(96, 96, 832, 512); g.strokeRect(30, 30, 964, 644);
  for (let i = 0; i < 26; i++) { g.fillStyle = motif; g.beginPath(); const x = 50 + (i % 13) * 77, y = i < 13 ? 50 : 654; g.moveTo(x, y - 14); g.lineTo(x + 14, y); g.lineTo(x, y + 14); g.lineTo(x - 14, y); g.fill(); }
  g.beginPath(); g.ellipse(512, 352, 190, 130, 0, 0, 7); g.fill(); g.fillStyle = field; g.beginPath(); g.ellipse(512, 352, 120, 80, 0, 0, 7); g.fill();
  g.fillStyle = motif; g.beginPath(); g.ellipse(512, 352, 50, 34, 0, 0, 7); g.fill();
  for (let i = 0; i < 2400; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.07})`; g.fillRect(r() * 1024, r() * 704, 3, 3); }
});
/** a window's view: sky, rooftops, chimneys */
const viewTex = (key: string, sky: string[], roof: string) => ctex(`view|${key}`, 512, 640, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 640); gr.addColorStop(0, sky[0]); gr.addColorStop(1, sky[1]); g.fillStyle = gr; g.fillRect(0, 0, 512, 640);
  for (let i = 0; i < 9; i++) { const x = i * 64 - 20, h = 180 + r() * 160; g.fillStyle = i % 2 ? roof : "#6d5a63"; g.fillRect(x, 640 - h, 70, h); g.fillStyle = "#4a3d48"; g.fillRect(x + 20, 640 - h - 40, 14, 40);
    for (let k = 0; k < 4; k++) { g.fillStyle = r() > 0.5 ? "#ffd27a" : "#3a3242"; g.fillRect(x + 10 + (k % 2) * 30, 640 - h + 30 + Math.floor(k / 2) * 50, 14, 22); } }
});
const clockTex = () => ctex("clock", 256, 256, (g) => {
  g.fillStyle = "#f4ecd6"; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = "#241726"; g.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; g.fillStyle = "#241726"; g.fillRect(128 + Math.sin(a) * 92 - 4, 128 - Math.cos(a) * 92 - 4, 8, 8); }
  g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 60); g.moveTo(128, 128); g.lineTo(178, 150); g.stroke();
});
const between = (a: THREE.Vector3, b: THREE.Vector3, r: number, seg = 10) => {
  const gm = new THREE.CylinderGeometry(r, r, a.distanceTo(b), seg);
  return gm.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5),
    new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()), V(1, 1, 1)));
};
const ground = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);
const T = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);

/** wide floor boards in a few warm tones with faint gaps: nothing finer than a few pixels, so it does not shimmer when the camera moves */
const softPlanks = (key: string, tones: string[]) => ctex(`softPlanks|${key}`, 1024, 1024, (g, r) => {
  const rows = 6, h = 1024 / rows;
  for (let i = 0; i < rows; i++) {
    let x = -r() * 300;
    while (x < 1024) { const w = 380 + r() * 360; g.fillStyle = tones[Math.floor(r() * tones.length) % tones.length]; g.fillRect(x, i * h, w, h); g.fillStyle = "rgba(70,40,25,0.22)"; g.fillRect(x, i * h, 3, h); x += w; }
    g.fillStyle = "rgba(70,40,25,0.28)"; g.fillRect(0, i * h, 1024, 4);
  }
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(120,70,40,${0.03 + r() * 0.05})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 60 + r() * 140, 6 + r() * 10, 0, 0, 7); g.fill(); }
});
/** a rug with a wide border and one ring: no diamonds or worn spots, which shimmer when the camera moves */
const softRug = (key: string, field: string, border: string, line: string) => ctex(`softRug|${key}`, 1024, 704, (g) => {
  g.fillStyle = border; g.fillRect(0, 0, 1024, 704);
  g.fillStyle = field; g.fillRect(90, 90, 844, 524);
  g.strokeStyle = line; g.lineWidth = 14; g.strokeRect(56, 56, 912, 592);
  g.fillStyle = line; g.beginPath(); g.ellipse(512, 352, 170, 120, 0, 0, 7); g.fill(); g.fillStyle = field; g.beginPath(); g.ellipse(512, 352, 112, 76, 0, 0, 7); g.fill();
  g.fillStyle = line; g.beginPath(); g.ellipse(512, 352, 44, 30, 0, 0, 7); g.fill();
});
/** the wall calendar: December 1963, the days crossed off from the 28th */
const calendarTex = () => ctex("calendar1963", 512, 640, (g) => {
  g.fillStyle = "#f6efdc"; g.fillRect(0, 0, 512, 640);
  g.fillStyle = "#b5302a"; g.fillRect(0, 0, 512, 110);
  type(g, "DECEMBER 1963", 256, 56, 52, "#fff4dc", "Arial, sans-serif");
  ["S", "M", "T", "W", "T", "F", "S"].forEach((d, i) => type(g, d, 40 + i * 72, 140, 30, "#241726", "Arial, sans-serif"));
  // 1 Dec 1963 was a Sunday
  for (let day = 1; day <= 31; day++) {
    const col = (day - 1 + 0) % 7, row = Math.floor((day - 1) / 7), x = 40 + col * 72, y = 200 + row * 76;
    type(g, String(day), x, y, 34, "#241726", "Arial, sans-serif");
    if (day >= 28) { g.strokeStyle = "#d4202a"; g.lineWidth = 8; g.beginPath(); g.moveTo(x - 26, y - 26); g.lineTo(x + 26, y + 26); g.moveTo(x + 26, y - 26); g.lineTo(x - 26, y + 26); g.stroke(); }
  }
  g.strokeStyle = "#241726"; g.lineWidth = 10; g.strokeRect(5, 5, 502, 630);
});
const clockFaceTex = () => ctex("clockFace", 256, 256, (g) => {
  g.fillStyle = "#f4ecd6"; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = "#241726"; g.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; g.fillStyle = "#241726"; g.fillRect(128 + Math.sin(a) * 92 - 4, 128 - Math.cos(a) * 92 - 4, 8, 8); }
});
const gymLinesTex = () => ctex("gymLines", 1024, 1024, (g) => {
  g.clearRect(0, 0, 1024, 1024); g.strokeStyle = "#f4efe6"; g.lineWidth = 10;
  g.strokeRect(60, 40, 904, 944); g.beginPath(); g.moveTo(60, 512); g.lineTo(964, 512); g.stroke();
  g.beginPath(); g.arc(512, 512, 120, 0, 7); g.stroke(); g.strokeRect(352, 40, 320, 300); g.beginPath(); g.arc(512, 340, 120, 0, Math.PI); g.stroke();
  g.strokeRect(352, 684, 320, 300); g.beginPath(); g.arc(512, 684, 120, Math.PI, 0); g.stroke();
});
const backglassTex = () => ctex("backglass", 512, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#2a1d6a"); gr.addColorStop(1, "#d4543a"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) { g.fillStyle = ["#ffe27a", "#ff7ab0", "#7ae0ff"][i % 3]; g.beginPath(); g.arc(r() * 512, r() * 512, 3 + r() * 9, 0, 7); g.fill(); }
  g.fillStyle = "#ffe27a"; g.beginPath(); g.arc(256, 300, 120, 0, 7); g.fill(); g.fillStyle = "#d4543a"; g.fillRect(120, 300, 272, 120);
  type(g, "SKY KING", 256, 90, 84, "#fff4dc", "Arial, sans-serif"); type(g, "PINBALL", 256, 170, 52, "#7ae0ff", "Arial, sans-serif");
  g.strokeStyle = "#241726"; g.lineWidth = 14; g.strokeRect(7, 7, 498, 498);
});
const fieldTex = () => ctex("pinField", 512, 768, (g, r) => {
  g.fillStyle = "#2a1d6a"; g.fillRect(0, 0, 512, 768);
  for (let i = 0; i < 14; i++) { g.fillStyle = ["#ffe27a", "#ff7ab0", "#7ae0ff"][i % 3]; g.beginPath(); g.arc(60 + r() * 392, 60 + r() * 520, 18 + r() * 24, 0, 7); g.fill(); g.strokeStyle = "#fff4dc"; g.lineWidth = 6; g.stroke(); }
  g.strokeStyle = "#fff4dc"; g.lineWidth = 10; g.beginPath(); g.moveTo(40, 600); g.lineTo(190, 700); g.moveTo(472, 600); g.lineTo(322, 700); g.stroke();
});
const boardTex = () => ctex("fairBoard", 512, 384, (g) => {
  g.fillStyle = "#f7f0dc"; g.fillRect(0, 0, 512, 384); g.strokeStyle = "#241726"; g.lineWidth = 10; g.strokeRect(5, 5, 502, 374);
  type(g, "SLEEP", 256, 90, 100, "#2f3d5a", "Arial, sans-serif"); g.fillStyle = "#d4202a"; g.fillRect(70, 150, 372, 12);
  for (let i = 0; i < 11; i++) { g.fillStyle = i < 3 ? "#e8a23a" : "#3f7fb5"; g.fillRect(50 + i * 38, 330 - (i + 2) * 12, 28, (i + 2) * 12); }
});

/** striped hotel wallpaper: wide, soft stripes (nothing fine, so it does not shimmer) */
const wallpaperTex = () => ctex("hotelPaper", 1024, 1024, (g, r) => {
  g.fillStyle = "#d8c7a0"; g.fillRect(0, 0, 1024, 1024);
  for (let x = 0; x < 1024; x += 128) { g.fillStyle = "rgba(150,70,70,0.30)"; g.fillRect(x + 36, 0, 56, 1024); }
  for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(110,80,50,${0.03 + r() * 0.05})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 50 + r() * 120, 30 + r() * 80, 0, 0, 7); g.fill(); }
});
/** a tower of iron strut: 4 splayed legs, three stages, a spire; far away, so only its outline matters */
const buildTower = (parent: THREE.Object3D, iron: THREE.Material, x: number, z: number, scale: number) => {
  const t = new THREE.Group(), b = new Batch();
  const stage = (y0: number, h0: number, y1: number, h1: number, w = 0.5) => {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(between(V(sx * h0, y0, sz * h0), V(sx * h1, y1, sz * h1), w, 6), iron);
    for (const [ax, az, bx, bz] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]] as const) {
      b.add(between(V(ax * h1, y1, az * h1), V(bx * h1, y1, bz * h1), w * 0.8, 6), iron);
      b.add(between(V(ax * h0, y0, az * h0), V(bx * h1, y1, bz * h1), w * 0.35, 5), iron);   // cross bracing
      b.add(between(V(bx * h0, y0, bz * h0), V(ax * h1, y1, az * h1), w * 0.35, 5), iron);
    }
  };
  stage(0, 13, 24, 8.5, 0.7); stage(24, 8.5, 48, 4.2, 0.5); stage(48, 4.2, 78, 1.1, 0.35);
  b.add(between(V(0, 78, 0), V(0, 96, 0), 0.3, 6), iron);
  for (const y of [24, 48]) b.add(boxGeo(V(-9.5 + (y === 48 ? 4.5 : 0), y - 0.5, -9.5 + (y === 48 ? 4.5 : 0)), V(9.5 - (y === 48 ? 4.5 : 0), y + 0.6, 9.5 - (y === 48 ? 4.5 : 0))), iron);
  b.build(t, false); t.position.set(x, 0, z); t.scale.set(scale * 1.5, scale, scale * 1.5); parent.add(t);
};

export type Sets = {
  groups: Record<string, THREE.Group>;
  clockHands: THREE.Object3D[]; winDay: THREE.Object3D; winNight: THREE.Object3D; policeSign: THREE.Object3D; birds: THREE.Group[];
};

export const buildSets = (root: THREE.Object3D, kit: Kit): Sets => {
  const M = {
    wood: lam("woodP", () => ({ map: beamHD() })), cream: lam("creamP", () => ({ color: "#efe3c6" })), red: lam("redP", () => ({ color: "#a83a30" })),
    dark: lam("darkP", () => ({ color: "#2e2a36" })), trim: lam("trimP", () => ({ color: "#b98a52" })), white: lam("whiteP", () => ({ color: "#f7f1e4" })),
    blue: lam("blueP", () => ({ color: "#3f6f9a" })), brass: lam("brassP", () => ({ color: "#d4a73c" })),
  };
  const iron = lam("towerIron", () => ({ color: "#5a4a5e" }));
  const groups: Record<string, THREE.Group> = {};
  const mk = (n: string) => { const g = new THREE.Group(); g.visible = false; root.add(g); groups[n] = g; return g; };
  const place = (g: THREE.Object3D, name: string, h: number, x: number, y: number, z: number, yaw = 0, shadow = true) => {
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
  const clockHands: THREE.Object3D[] = [];

  // ---- the Paris street: houses both sides, the police station closing the street, the tower far behind it ----
  const street = mk("street"), s = new Batch();
  const cob = lam("cobP2", () => ({ map: cobbleHD() })), pave = lam("paveP", () => ({ map: stoneHD("paveP", ["#b4ab9c", "#aba293", "#bcb3a4", "#a39a8b"], "#7f7666") }));
  s.add(ground(-5.5, 5.5, -160, 80, 5, 60), cob);
  for (const sx of [-1, 1]) {
    s.add(sx < 0 ? boxGeo(V(-8.5, 0, -160), V(-5.5, 0.14, 80), 2) : boxGeo(V(5.5, 0, -160), V(8.5, 0.14, 80), 2), pave);
    s.add(sx < 0 ? ground(-200, -8.5, -200, 160, 40, 60) : ground(8.5, 200, -200, 160, 40, 60), lam("grassP", () => ({ map: rep(grassHD(), 6, 6) })));
  }
  let si = 0;
  for (let z = -92; z <= 44; z += 15.5) for (const sx of [-1, 1]) { house(s, sx * 14, z, sx > 0 ? -Math.PI / 2 : Math.PI / 2, 12.5, 10, 8.4 + (si % 3) * 1.4, si % 7); si++; }
  house(s, 0, 8.6, Math.PI, 13, 10, 11, 2);                       // the police station: the building at the end, with steps
  for (let i = 0; i < 3; i++) s.add(boxGeo(V(-3 + i * 0.3, 0, -0.1 - (2 - i) * 0.4), V(3 - i * 0.3, 0.16 * (i + 1), 3)), pave);
  s.build(street);
  const policeSign = sign("police", 3.6, 0.9, 280, "#3f66a8", [["POLICE", 128, 120, "#fbf4e0"]]); policeSign.position.set(0, 4.3, 3.4); street.add(policeSign);
  buildTower(street, iron, 0, 125, 1.0);
  // pigeons over the street: two wings each, flapping (the street is never still)
  const birds: THREE.Group[] = [];
  for (let i = 0; i < 9; i++) {
    const g = new THREE.Group();
    for (const sg of [-1, 1]) {
      const wg = new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(sg * 0.45, 0.06, -0.12), V(sg * 0.25, 0, 0.2)]); wg.computeVertexNormals();
      const w = new THREE.Mesh(wg, new THREE.MeshBasicMaterial({ color: i % 3 ? "#f4ecdc" : "#c8d0e0", side: THREE.DoubleSide })); w.name = sg < 0 ? "wl" : "wr"; g.add(w);
    }
    g.scale.setScalar(1.6); birds.push(g); street.add(g);
  }

  // ---- the hotel room: striped wallpaper, a big desk, a window onto the street ----
  const room = mk("hotel"), rb = new Batch();
  roomGeo(rb, lam("wallHotelP", () => ({ map: wallpaperTex() })), lam("floorHotelP", () => ({ map: rep(softPlanks("hotel", ["#a8794a", "#a0714a", "#b0804e", "#9a6a42"]), 2, 2) })), ceil, 3.4, 4.6, 2.2);
  rb.add(ground(-1.7, 1.7, -2.0, 1.5, 1, 1, 0.006), lam("rugHotelP", () => ({ map: softRug("hotel", "#c0624e", "#4a6aa8", "#ecd070") })));
  rb.add(boxGeo(V(-3.4, 0, 1.55), V(3.4, 0.95, 2.2), 2), lam("panelHotelP", () => ({ color: "#b0704e" })));
  rb.add(boxGeo(V(-3.4, 0.95, 2.12), V(3.4, 1.02, 2.2)), M.trim);
  rb.add(boxGeo(V(-1.7, 1.35, 2.1), V(-0.3, 2.85, 2.18)), M.trim);
  rb.build(room, false);
  const winDay = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.3), new THREE.MeshBasicMaterial({ map: viewTex("hotelDay", ["#b8d0ec", "#f2d6a6"], "#8a5a50") }));
  winDay.rotation.y = Math.PI; winDay.position.set(-1.0, 2.15, 2.095); room.add(winDay);
  const winNight = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.3), new THREE.MeshBasicMaterial({ map: viewTex("hotelNight", ["#2a2a6a", "#5a4a8a"], "#2a2848"), color: 0xc8c8ff }));
  winNight.rotation.y = Math.PI; winNight.position.set(-1.0, 2.15, 2.095); room.add(winNight);
  place(room, "desk", 1.0, 0.3, 0, 1.4, Math.PI, false); place(room, "chairDesk", 1.1, 0.3, 0, 0.5, Math.PI, false);
  place(room, "lampSquareTable", 0.5, -0.1, 1.0, 1.4, 0, false); place(room, "bookcaseClosedDoors", 2.1, 2.9, 0, 0.2, -Math.PI / 2, false);
  place(room, "pottedPlant", 0.8, -2.8, 0, 1.7, 0, false); place(room, "bench", 0.8, -2.6, 0, -0.2, Math.PI / 2, false);
  const frame = sign("hotelSign", 1.4, 0.5, 260, "#3a2a2a", [["HOTEL", 84, 80, "#d9b23a"]]); frame.position.set(1.9, 2.6, 2.1); room.add(frame);

  return { groups, clockHands, winDay, winNight, policeSign, birds };
};
