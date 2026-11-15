// The places of The Town That Could Not Stop Dancing (Short 17): a half-timbered street in Strasbourg, a meadow with a chapel on a hill, a records room. Built to SHORT_METHOD.md.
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
  /** show, hide and pop the things of shot id at frame f (signs on their words, falling leaflets, stamps) */
  anim: (id: number, f: number, a: number) => void;
};

/** a sign with lines of text, each shrunk until it fits: [text, px, colour] */
const board = (key: string, w: number, h: number, lines: [string, number, string][], bg = "#fbf1d6", edge = "rgba(60,40,30,0.7)") => {
  const cw = Math.round(w * 220), ch = Math.round(h * 220);
  return sign(key, w, h, cw, ch, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, cw, ch); g.strokeStyle = edge; g.lineWidth = 8; g.strokeRect(4, 4, cw - 8, ch - 8);
    lines.forEach(([s, px, col], i) => {
      let size = px; g.font = `900 ${size}px Arial, sans-serif`;
      while (g.measureText(s).width > cw - 36 && size > 12) { size -= 2; g.font = `900 ${size}px Arial, sans-serif`; }
      text(g, s, cw / 2, (ch * (i + 1)) / (lines.length + 1), size, col);
    });
  });
};
/** a rubber stamp: red bordered word on nothing */
const stamp = (key: string, w: number, h: number, word: string, col = "#c4202a") => {
  const cw = Math.round(w * 200), ch = Math.round(h * 200);
  return sign(key, w, h, cw, ch, (g) => {
    g.save(); g.translate(cw / 2, ch / 2); g.rotate(-0.12);
    let size = 120; g.font = `900 ${size}px Arial, sans-serif`;
    while (g.measureText(word).width > cw - 70 && size > 14) { size -= 2; g.font = `900 ${size}px Arial, sans-serif`; }
    g.fillStyle = "rgba(251,241,214,0.92)"; g.fillRect(-cw / 2 + 12, -ch / 2 + 12, cw - 24, ch - 24);
    g.strokeStyle = col; g.lineWidth = 12; g.strokeRect(-cw / 2 + 16, -ch / 2 + 16, cw - 32, ch - 32);
    g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(word, 0, 6);
    g.restore();
  });
};
/** a navy nameplate with a gold name (and a smaller second line) */
const plate = (key: string, w: number, l1: string, l2?: string) => {
  const h = l2 ? 0.62 : 0.42;
  return board(key, w, h, l2 ? [[l1, 70, "#fbf1d6"], [l2, 40, "#e8c45a"]] : [[l1, 70, "#e8c45a"]], "#2a3a6a", "#e8c45a");
};
const crossObj = (col = "#fbf4e4") => {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: col });
  const a = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.1, 0.14), m); a.position.y = 0.55;
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.14, 0.14), m); b.position.y = 0.8;
  g.add(a, b); return g;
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

  type Pop = { ids: number[]; obj: THREE.Object3D; f0: number; f1: number; slam: boolean; s: number };
  const POPS: Pop[] = [];
  const pop = (g: THREE.Object3D, ids: number[], obj: THREE.Object3D, x: number, y: number, z: number, f0: number, o: { f1?: number; slam?: boolean; s?: number; rz?: number } = {}) => {
    obj.position.set(x, y, z); if (o.rz) obj.rotation.z = o.rz; g.add(obj);
    POPS.push({ ids, obj, f0, f1: o.f1 ?? 1e9, slam: !!o.slam, s: o.s ?? 1 });
    return obj;
  };

  // =============================== 1. the street in Strasbourg: half-timbered houses ===============================
  const timber = (v: number) => ctex("timber" + v, 256, 256, (g, r) => {
    g.fillStyle = ["#f0dcb0", "#e8c890", "#f4e4c0", "#e0b888"][v % 4]; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "#5a3a22"; g.lineWidth = 12;
    g.strokeRect(6, 6, 244, 244); g.beginPath(); g.moveTo(128, 6); g.lineTo(128, 250); g.moveTo(6, 128); g.lineTo(250, 128); g.moveTo(6, 128); g.lineTo(128, 6); g.moveTo(250, 128); g.lineTo(128, 6); g.stroke();
    for (const [x, y] of [[34, 150], [160, 150], [34, 30], [160, 30]]) { g.fillStyle = "#3a5a8a"; g.fillRect(x, y, 62, 74); g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(x, y, 62, 18); g.strokeStyle = "#5a3a22"; g.lineWidth = 6; g.strokeRect(x, y, 62, 74); }
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(120,80,40,${0.04 + r() * 0.06})`; g.fillRect(r() * 256, r() * 256, 10 + r() * 30, 3); }
  });
  const street = mk("street"), sb = new Batch();
  sb.add(ground(-4, 4, -20, 120, 6, 60), lam("stCob", () => ({ map: rep(cobbles(), 1, 1) })));
  for (const side of [-1, 1]) for (let i = 0; i < 14; i++) {
    const z0 = -14 + i * 7.2, z1 = z0 + 7, h = 6.5 + hash(i + (side > 0 ? 30 : 0), 1) * 3, x = side * 4;
    const m = new THREE.MeshBasicMaterial({ map: timber(i + (side > 0 ? 2 : 0)) });
    const q = side > 0 ? quad(V(x, 0, z0), V(x, 0, z1), V(x, h, z1), V(x, h, z0), 1, 1) : quad(V(x, 0, z1), V(x, 0, z0), V(x, h, z0), V(x, h, z1), 1, 1);
    const mesh = new THREE.Mesh(q, m); street.add(mesh);
    bx(sb, M("stBlock" + (i % 3), ["#e8d8b0", "#dcc698", "#f0e0bc"][i % 3]), Math.min(x, x + side * 8), 0, z0, Math.max(x, x + side * 8), h, z1);
    sb.add(new THREE.ConeGeometry(5.6, 3.4, 4).rotateY(Math.PI / 4).scale(1, 1, 0.9).translate(x + side * 4, h + 1.7, (z0 + z1) / 2), M("stRoof" + (i % 3), ["#b8503a", "#9a4030", "#c86a44"][i % 3]));
  }
  bx(sb, M("stTower", "#d8c8a8"), -4, 0, 90, 4, 28, 98); sb.add(new THREE.ConeGeometry(6, 10, 4).rotateY(Math.PI / 4).translate(0, 33, 94), M("stSpire", "#6a3a3a"));
  sb.build(street, false);
  // shot 1: the date and the city
  pop(street, [1], board("bnJuly", 2.4, 1.0, [["JULY", 52, "#2a2a36"], ["1518", 110, "#8a2a20"]]), 0, 4.2, 9.0, at("1518"));
  pop(street, [1], board("bnStras", 3.0, 0.9, [["STRASBOURG", 100, "#2a3a6a"]]), 0, 3.0, 9.0, at("strasbourg"));
  // shot 2: the name, no music, a week
  pop(street, [2], plate("plTroff", 2.4, "FRAU TROFFEA", "REPORTEDLY"), 0, 3.0, 8.0, at("frau"), { f1: at("danced") });
  const nm = new THREE.Group();
  nm.add(board("bnNoMusic", 2.2, 0.9, [["NO MUSIC", 100, "#2a2a36"]]));
  pop(street, [2], nm, 0, 4.1, 8.0, at("music"), { f1: at("danced") });
  pop(street, [2], board("bnWeek", 2.4, 0.9, [["ABOUT", 46, "#2a2a36"], ["A WEEK", 90, "#8a2a20"]]), 0, 3.3, 8.0, at("danced"), { f1: at("sleep") });
  pop(street, [2], board("bnSleep", 1.6, 0.8, [["ZZZ", 100, "#2a3a6a"]]), 0, 1.7, 7.4, at("sleep"));
  // shot 3: thirty, august
  pop(street, [3], board("bn30", 2.0, 1.0, [["30+", 130, "#8a2a20"]]), 0, 4.1, 9.0, at("thirty"), { f1: at("august") });
  pop(street, [3], board("bnAug", 2.6, 1.0, [["AUGUST", 70, "#2a2a36"], ["1518", 80, "#8a2a20"]]), 0, 4.1, 9.0, at("august"));
  // shot 4: fifty to four hundred; day and night
  pop(street, [4], board("bn50400", 3.0, 1.0, [["50 TO 400", 110, "#8a2a20"]]), 0, 4.2, 10.0, at("fifty"));
  const sun = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), basic("#ffd23a")); sun.rotation.y = Math.PI;
  const moon = new THREE.Mesh(new THREE.CircleGeometry(0.45, 24), basic("#dfe6f8")); moon.rotation.y = Math.PI;
  pop(street, [4], sun, 1.7, 3.6, 10.0, at("day")); pop(street, [4], moon, -1.7, 3.6, 10.0, at("night"));
  // shot 5: the physician
  pop(street, [5], plate("plDoc", 1.5, "PHYSICIAN"), 1.0, 2.9, 7.0, at("physicians"));
  pop(street, [5], board("bnDance", 1.7, 0.8, [["DANCE!", 100, "#8a2a20"]]), 1.0, 3.8, 7.0, at("dance", 2), { slam: true });
  // shot 6: musicians and strong men
  pop(street, [6], plate("plMus", 1.5, "MUSICIANS"), -1.0, 2.9, 7.0, at("musicians"));
  pop(street, [6], plate("plStr", 1.5, "STRONG MEN"), 1.0, 2.9, 7.0, at("strongmen"));
  // shot 10: mass hysteria, hunger, disease
  pop(street, [10], board("bnHyst", 2.8, 1.1, [["MASS", 60, "#2a2a36"], ["HYSTERIA", 90, "#8a2a20"]]), 0, 4.3, 9.0, at("mass"));
  pop(street, [10], board("bnHunger", 1.4, 0.7, [["HUNGER", 70, "#2a2a36"]]), 1.0, 2.5, 6.8, at("hunger"));
  pop(street, [10], board("bnDisease", 1.4, 0.7, [["DISEASE", 70, "#2a2a36"]]), -1.0, 2.5, 6.8, at("disease"));

  // =============================== 2. the meadow: a chapel on a hill, crosses, a rye field ===============================
  const meadow = mk("meadow"), mb = new Batch();
  mb.add(ground(-120, 120, -20, 160, 24, 30), lam("mdGrass", () => ({ map: rep(grass(), 1, 1) })));
  mb.add(ground(-1.4, 1.4, -2, 26, 1, 4, 0.02), M("mdPath", "#c8a878"));
  mb.add(ell(15, 3.4, 13, 0, -0.4, 30), M("mdHill", "#7ac040"));
  bx(mb, M("chWall", "#f4ead0"), -2.6, 2.9, 25, 2.6, 6.4, 30); bx(mb, M("chDoor", "#4a2a1f"), -0.7, 2.9, 24.9, 0.7, 4.9, 25.05);
  mb.add(new THREE.ConeGeometry(4.2, 3.2, 4).rotateY(Math.PI / 4).translate(0, 8.0, 27.5), M("chRoof", "#b8503a"));
  bx(mb, M("chCross", "#fbf4e4"), -0.1, 9.4, 27.4, 0.1, 11.0, 27.6); bx(mb, M("chCross", "#fbf4e4"), -0.6, 10.3, 27.4, 0.6, 10.5, 27.6);
  for (let i = 0; i < 40; i++) { const x = (hash(i, 5) - 0.5) * 120, z = 10 + hash(i, 6) * 90; if (Math.abs(x) < 6) continue; mb.add(cyl(0.2, 0.15, 2.6, x, 0, z, 6), M("mdTrunk", "#6a4a2a")); mb.add(ell(1.8, 1.4, 1.8, x, 3.2, z), M("mdTree" + (i % 2), i % 2 ? "#5aa83a" : "#7ac040")); }
  mb.build(meadow, false);
  // shot 7: the shrine
  pop(meadow, [7], board("bnVitus", 3.0, 1.1, [["SHRINE OF", 54, "#2a2a36"], ["SAINT VITUS", 90, "#2a3a6a"]]), 0, 4.2, 14.0, at("saint"));
  pop(meadow, [7], board("bnHoly", 2.2, 0.8, [["HOLY WATER", 80, "#2a6aa8"]]), 0, 3.0, 14.0, at("holy"));
  // shot 8: the crosses
  pop(meadow, [8], board("bnClaim", 3.0, 1.2, [["SOME CLAIM:", 56, "#2a2a36"], ["UP TO 15 A DAY", 80, "#8a2a20"]]), 0, 3.9, 12.0, at("claim"));
  const x8 = at("claim");
  for (let i = 0; i < 15; i++) { const c = crossObj(); pop(meadow, [8], c, -2.0 + (i % 5) * 1.0, 0, 7 + Math.floor(i / 5) * 1.6, x8 + 14 + i * 3, { s: 0.9 }); }
  // shot 11: the rye field, Waller, the sick
  const rye = new THREE.Group(); meadow.add(rye);
  const rb = new Batch();
  for (let i = 0; i < 260; i++) { const x = -5 + hash(i, 1) * 10, z = 7.6 + hash(i, 2) * 7; bx(rb, M("rye" + (i % 3), ["#e8c040", "#d8a830", "#f0d050"][i % 3]), x, 0, z, x + 0.04, 0.55 + hash(i, 3) * 0.3, z + 0.04); rb.add(ell(0.06, 0.2, 0.06, x + 0.02, 0.75 + hash(i, 3) * 0.3, z + 0.02), M("ryeEar", "#c88a20")); }
  rb.build(rye, false);
  pop(meadow, [11], board("bnFungus", 1.8, 0.9, [["FUNGUS", 66, "#2a2a36"], ["ON RYE", 76, "#8a2a20"]]), 0.5, 3.1, 8.0, at("fungus"), { f1: at("waller") });
  pop(meadow, [11], plate("plWaller", 1.8, "JOHN WALLER", "HISTORIAN"), -0.9, 2.9, 6.6, at("waller"));
  pop(meadow, [11], board("bnNoDance", 2.2, 1.0, [["NO DANCING", 64, "#8a2a20"], ["FOR DAYS", 58, "#2a2a36"]]), 0.2, 4.1, 8.0, at("dance", 3));
  // shot 12: September
  pop(meadow, [12], board("bnSept", 2.6, 1.0, [["SEPTEMBER", 70, "#2a2a36"], ["1518", 90, "#8a2a20"]]), 0, 4.6, 12.0, at("september"));
  A.push((id) => { rye.visible = id === 11; });

  // =============================== 3. a room: the city records ===============================
  const room = mk("room"), rmb = new Batch();
  rmb.add(ground(-9, 9, -6, 12, 8, 8), lam("rmFloor", () => ({ map: rep(planks(), 1, 1) })));
  rmb.add(quad(V(9, 0, 10), V(-9, 0, 10), V(-9, 6, 10), V(9, 6, 10), 6, 1), lam("rmWall", () => ({ map: rep(wallpaper("#d8c8a0", "#c4b088"), 1, 1) })));
  rmb.add(quad(V(-9, 0, 10), V(-9, 0, -6), V(-9, 6, -6), V(-9, 6, 10), 4, 1), lam("rmWallS", () => ({ map: rep(wallpaper("#d8c8a0", "#c4b088"), 1, 1) })));
  rmb.add(quad(V(9, 0, -6), V(9, 0, 10), V(9, 6, 10), V(9, 6, -6), 4, 1), lam("rmWallS2", () => ({ map: rep(wallpaper("#d8c8a0", "#c4b088"), 1, 1) })));
  bx(rmb, M("rcDesk", "#6a4a2a"), -2.0, 0, 5.2, 2.0, 0.95, 6.4);
  bx(rmb, M("rcBook", "#8a2a20"), -0.9, 0.95, 5.4, 0.9, 1.05, 6.2); bx(rmb, M("rcPages", "#f4ecd0"), -0.85, 1.05, 5.45, 0.85, 1.1, 6.15);
  for (let row = 0; row < 3; row++) for (let i = 0; i < 12; i++) bx(rmb, M("bk" + ((i + row) % 6), ["#c4402a", "#2a6ab0", "#e0a030", "#4a8a4a", "#8a4a8a", "#e0603a"][(i + row) % 6]), -2.9 + i * 0.5, 1.1 + row * 1.0, 9.5, -2.6 + i * 0.5, 1.9 + row * 1.0, 9.9);
  rmb.build(room, false);
  pop(room, [9], board("bnRecords", 2.6, 1.0, [["CITY RECORDS", 80, "#2a2a36"], ["1518", 80, "#8a2a20"]]), 0, 3.5, 6.8, at("records"));
  pop(room, [9], stamp("stNoDeaths", 1.7, 0.7, "NO DEATHS"), 0, 1.55, 5.0, at("death"), { slam: true });

  A.push((id, f) => {
    for (const p of POPS) {
      const on = p.ids.includes(id) && f >= p.f0 && f < p.f1;
      p.obj.visible = on;
      if (!on) continue;
      const k = f - p.f0;
      p.obj.scale.setScalar(p.s * (p.slam ? 1 + 0.8 * Math.pow(Math.max(0, 1 - k / 6), 2) : 1 + 0.3 * Math.pow(Math.max(0, 1 - k / 8), 2)));
    }
  });
  return { groups, anim: (id, f, a) => A.forEach((fn) => fn(id, f, a)) };
};
