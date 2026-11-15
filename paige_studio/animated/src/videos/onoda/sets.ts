// The places of The Soldier Who Never Got the Order (Short 16): a boat and island, a jungle clearing, a room. Built to SHORT_METHOD.md: only what the voice says, signs pop on their words.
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
const sign = (key: string, w: number, h: number, cw: number, ch: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: ctex(key, cw, ch, (g, r) => draw(g, r)), side: THREE.DoubleSide, alphaTest: 0.5 }));
  m.rotation.y = Math.PI;
  return m;
};
const text = (g: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, col: string, font = "Arial, sans-serif") => { g.fillStyle = col; g.font = `900 ${size}px ${font}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y); };
const paper = (g: CanvasRenderingContext2D, w: number, h: number, col = "#fbf1d6") => {
  const m = Math.max(5, Math.round(Math.min(w, h) * 0.03));
  g.fillStyle = "#2a1a14"; g.fillRect(0, 0, w, h);
  g.fillStyle = col; g.fillRect(m, m, w - m * 3, h - m * 3);
  for (let i = 0; i < (w * h) / 700; i++) { g.fillStyle = `rgba(130,90,50,${0.05 + 0.08 * hash(i, 7)})`; g.fillRect(m + hash(i, 1) * (w - m * 3), m + hash(i, 2) * (h - m * 3), 2 + hash(i, 3) * 4, 2); }
  g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(m, m, w - m * 3, Math.max(4, h * 0.05));
};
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

/** a sign: painted planks (default), paper pinned up ("#f4ecd0"), or a brass nameplate ("#2a3a6a"); each line of text is shrunk until it fits: [text, px, colour] */
const WOODTXT: Record<string, string> = { "#2a2a36": "#fbf1d6", "#8a2a20": "#ffcf4a", "#2a6aa8": "#a8d8ff", "#2a3a6a": "#b8d0ff", "#c4202a": "#ff9a8a" };
const board = (key: string, w: number, h: number, lines: [string, number, string][], bg = "#fbf1d6", _edge = "") => {
  const cw = Math.round(w * 220), ch = Math.round(h * 220);
  const kind = bg === "#fbf1d6" ? "wood" : bg === "#2a3a6a" ? "plate" : "paper";
  return sign(key, w, h, cw, ch, (g) => {
    if (kind === "wood") {
      const m = 10, rows = Math.max(2, Math.round(ch / 110));
      g.fillStyle = "#2e1c10"; g.fillRect(0, 0, cw, ch);
      for (let i = 0; i < rows; i++) {
        const y0 = m + ((ch - 2 * m) * i) / rows, y1 = m + ((ch - 2 * m) * (i + 1)) / rows;
        g.fillStyle = i % 2 ? "#c08848" : "#cc9858"; g.fillRect(m, y0 + 2, cw - 2 * m, y1 - y0 - 4);
        for (let k = 0; k < 26; k++) { g.strokeStyle = `rgba(90,55,25,${0.18 + 0.25 * hash(k + i * 40, 3)})`; g.lineWidth = 2 + 3 * hash(k, 5); g.beginPath(); const gx = m + hash(k + i * 7, 1) * (cw - 2 * m), gy = y0 + 6 + hash(k + i * 9, 2) * (y1 - y0 - 12); g.moveTo(gx, gy); g.lineTo(gx + 40 + hash(k, 6) * 90, gy + (hash(k, 4) - 0.5) * 4); g.stroke(); }
      }
      g.strokeStyle = "#e8c088"; g.lineWidth = 3; g.strokeRect(m + 8, m + 8, cw - 2 * m - 16, ch - 2 * m - 16);
      for (const [x, y] of [[m + 18, m + 18], [cw - m - 18, m + 18], [m + 18, ch - m - 18], [cw - m - 18, ch - m - 18]]) { g.fillStyle = "#3a3a42"; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); g.fillStyle = "#b8b8c4"; g.beginPath(); g.arc(x - 2, y - 2, 2.5, 0, 7); g.fill(); }
    } else if (kind === "plate") {
      g.fillStyle = "#5a3e10"; g.fillRect(0, 0, cw, ch);
      g.fillStyle = "#d8b04a"; g.fillRect(8, 8, cw - 16, ch - 16);
      g.fillStyle = "#22305a"; g.fillRect(18, 18, cw - 36, ch - 36);
      g.fillStyle = "rgba(255,255,255,0.09)"; g.beginPath(); g.moveTo(18, 18); g.lineTo(cw * 0.55, 18); g.lineTo(18, ch * 0.7); g.closePath(); g.fill();
      for (const [x, y] of [[13, 13], [cw - 13, 13], [13, ch - 13], [cw - 13, ch - 13]]) { g.fillStyle = "#fff0b0"; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
    } else {
      paper(g, cw, ch, bg);
      g.fillStyle = "rgba(236,208,96,0.95)";
      for (const sx of [0.16, 0.8]) { g.save(); g.translate(cw * sx, 12); g.rotate(sx < 0.5 ? -0.5 : 0.5); g.fillRect(-26, -9, 52, 18); g.restore(); }
    }
    lines.forEach(([s, px, col], i) => {
      let size = px; g.font = `900 ${size}px Arial, sans-serif`;
      const room = cw - (kind === "paper" ? 44 : 64);
      while (g.measureText(s).width > room && size > 12) { size -= 2; g.font = `900 ${size}px Arial, sans-serif`; }
      const y = (ch * (i + 1)) / (lines.length + 1);
      g.textAlign = "center"; g.textBaseline = "middle";
      if (kind !== "paper") { g.lineJoin = "round"; g.lineWidth = size * 0.17; g.strokeStyle = kind === "plate" ? "#0a1020" : "#2e1c10"; g.strokeText(s, cw / 2, y); }
      g.fillStyle = kind === "wood" ? WOODTXT[col] ?? col : col; g.fillText(s, cw / 2, y);
    });
  });
};
/** a rubber stamp: red bordered word, double border, worn ink */
const stamp = (key: string, w: number, h: number, word: string, col = "#c4202a") => {
  const cw = Math.round(w * 200), ch = Math.round(h * 200);
  return sign(key, w, h, cw, ch, (g) => {
    g.save(); g.translate(cw / 2, ch / 2); g.rotate(-0.12);
    let size = 120; g.font = `900 ${size}px Arial, sans-serif`;
    while (g.measureText(word).width > cw - 80 && size > 14) { size -= 2; g.font = `900 ${size}px Arial, sans-serif`; }
    g.fillStyle = "rgba(251,241,214,0.96)"; g.fillRect(-cw / 2 + 12, -ch / 2 + 12, cw - 24, ch - 24);
    g.strokeStyle = col; g.lineWidth = 12; g.strokeRect(-cw / 2 + 16, -ch / 2 + 16, cw - 32, ch - 32);
    g.lineWidth = 4; g.strokeRect(-cw / 2 + 32, -ch / 2 + 32, cw - 64, ch - 64);
    g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(word, 0, 6);
    g.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 46; i++) { g.beginPath(); g.arc((hash(i, 1) - 0.5) * cw, (hash(i, 2) - 0.5) * ch, 1.5 + hash(i, 3) * 4, 0, 7); g.fill(); }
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

  /** a thing that appears on its spoken word (a little overshoot, or a slam for stamps) and leaves at f1 */
  type Pop = { ids: number[]; obj: THREE.Object3D; f0: number; f1: number; slam: boolean; s: number };
  const POPS: Pop[] = [];
  const pop = (g: THREE.Object3D, ids: number[], obj: THREE.Object3D, x: number, y: number, z: number, f0: number, o: { f1?: number; slam?: boolean; s?: number; rz?: number; nopost?: boolean } = {}) => {
    let node: THREE.Object3D = obj;
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh && mesh.geometry instanceof THREE.PlaneGeometry && !o.slam && !o.nopost && y > 1.5) {
      const { width, height } = mesh.geometry.parameters, grp = new THREE.Group(), len = y - height / 2 + 0.05;
      grp.add(obj); obj.position.set(0, 0, 0);
      for (const dx of width > 2.3 ? [-0.3 * width, 0.3 * width] : [0]) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.13, len, 0.1), basic("#5a3a1f")); p.position.set(dx, -height / 2 - len / 2 + 0.03, 0.09); grp.add(p);
      }
      node = grp;
    }
    node.position.set(x, y, z); if (o.rz) node.rotation.z = o.rz; g.add(node);
    POPS.push({ ids, obj: node, f0, f1: o.f1 ?? 1e9, slam: !!o.slam, s: o.s ?? 1 });
    return node;
  };

  // =============================== 1. the sea: a boat, a small island ===============================
  const isle = mk("isle"), ib = new Batch();
  ib.add(ground(-600, 600, -40, 400, 120, 120, -0.1), lam("isleSea", () => ({ map: rep(waves(), 1, 1) })));
  // the island: a sand mound with a hill and palms
  ib.add(ell(16, 1.1, 10, 0, -0.2, 22), lam("isleSand", () => ({ map: rep(sand(), 3, 3) })));
  ib.add(ell(6, 3.0, 5, -2, 0.6, 26), M("isleHill", "#5a8a3a"));
  const palm = (b: Batch, x: number, z: number, h: number, seed: number) => {
    b.add(cyl(0.2, 0.12, h, x, 0, z, 6), M("trunkP", "#8a5a3a"));
    for (let k = 0; k < 6; k++) { const a = (k / 6) * 6.283 + seed; b.add(new THREE.SphereGeometry(1, 8, 6).scale(2.4, 0.14, 0.8).translate(1.8, 0, 0).rotateY(a).translate(x, h + 0.1, z), M("leafP" + (k % 2), k % 2 ? "#3a8a3a" : "#5aa83a")); }
  };
  for (let i = 0; i < 9; i++) palm(ib, -10 + i * 2.6 + hash(i, 1), 20 + hash(i, 2) * 6, 3.4 + hash(i, 3) * 1.6, i);
  // the boat (the lieutenant stands in it)
  bx(ib, M("boatHull", "#9a6a3a"), -0.9, -0.7, 2.0, 0.9, 0.28, 6.4); bx(ib, M("boatRim", "#5a3a1f"), -1.0, 0.2, 2.0, 1.0, 0.34, 6.4);
  ib.add(cyl(0.05, 0.05, 3.1, 0.7, 0.3, 6.25, 6), M("mast", "#3a2a1f"));
  ib.build(isle, false);
  const bn1 = board("bnDec1944", 2.6, 1.0, [["DECEMBER", 52, "#2a2a36"], ["1944", 110, "#8a2a20"]]);
  pop(isle, [1], bn1, 0.7, 3.9, 6.0, at("1944"), { nopost: true });
  const ph = board("bnPhil", 3.8, 1.3, [["PHILIPPINES", 110, "#2a6aa8"]], "#fbf1d6");
  pop(isle, [1], ph, -1.4, 2.4, 13.5, at("philippines"), { nopost: true });
  const phPost = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.8, 0.2), basic("#6a4a2a")); phPost.position.set(-1.4, 0.9, 13.6); isle.add(phPost);

  // =============================== 2. the jungle clearing ===============================
  const jungle = mk("jungle"), jb = new Batch();
  jb.add(ground(-80, 80, -20, 120, 20, 40), lam("jgGrass", () => ({ map: rep(grass(), 1, 1) })));
  jb.add(ground(-2.6, 2.6, -2, 14, 1, 2, 0.02), M("jgDirt", "#b89a68"));
  for (let i = 0; i < 150; i++) {
    const x = (hash(i, 5) - 0.5) * 70, z = 6 + hash(i, 6) * 55;
    if (Math.abs(x) < 4.2 && z < 20) continue;
    if (i % 3) palm(jb, x, z, 3.2 + hash(i, 7) * 2.4, i);
    else jb.add(ell(1.3, 0.9, 1.3, x, 0.7, z), M("fern" + (i % 2), i % 2 ? "#6ab83a" : "#8ad048"));
  }
  for (let i = 0; i < 14; i++) jb.add(ell(0.9, 0.7, 0.9, (i % 2 ? 1 : -1) * (3.5 + hash(i, 8) * 1.5), 0.5, 2 + i * 1.1), M("fernN" + (i % 2), i % 2 ? "#5aa83a" : "#7ac040"));
  jb.build(jungle, false);
  const stake = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.5, 0.1), basic("#6a4a2a"));

  const J = jungle;
  // shot 2: the order, then the years
  const ord = board("bnNever", 2.7, 1.2, [["ORDERS", 50, "#2a2a36"], ["NEVER SURRENDER", 80, "#8a2a20"]]);
  pop(J, [2], ord, 0, 3.4, 7.4, at("orders"), { f1: at("twentynine") });
  const yrs = board("bn29", 2.7, 1.2, [["NEARLY", 50, "#2a2a36"], ["29 YEARS", 100, "#8a2a20"]]);
  pop(J, [2], yrs, 0, 3.4, 7.4, at("twentynine"));
  // shot 3: the name and the island
  pop(J, [3], plate("plOnoda", 2.2, "HIROO ONODA", "LIEUTENANT"), 0, 2.9, 7.0, at("hiroo"));
  pop(J, [3], board("bnLubang", 2.0, 0.8, [["LUBANG", 90, "#2a6aa8"]]), 0, 3.8, 7.0, at("lubang"));
  // shot 4: 1945 and the note
  pop(J, [4], board("bn1945", 2.0, 0.9, [["1945", 120, "#8a2a20"]]), 0, 3.8, 8.0, at("1945"));
  const noteS = board("bnNote", 1.8, 1.3, [["THE WAR", 62, "#2a2a36"], ["HAS ENDED", 62, "#2a2a36"]], "#f4ecd0");
  pop(J, [4], noteS, 0, 2.1, 7.6, at("note"), { nopost: true });
  const stakeN = stake.clone(); stakeN.position.set(0, 0.75, 7.7); J.add(stakeN);
  A.push((id) => { stakeN.visible = id === 4 || id === 5; });
  // shot 5: propaganda
  const noteS5 = board("bnNote5", 1.5, 1.1, [["THE WAR", 50, "#2a2a36"], ["HAS ENDED", 50, "#2a2a36"]], "#f4ecd0");
  pop(J, [5], noteS5, 0.9, 1.5, 7.4, 0, { nopost: true });
  pop(J, [5], stamp("stProp", 2.1, 0.9, "ALLIED PROPAGANDA"), 0.9, 1.6, 7.2, at("propaganda"), { slam: true });
  // shot 6: fake
  pop(J, [6], stamp("stFake", 2.2, 1.0, "FAKE"), 0, 2.5, 6.0, at("fake"), { slam: true });
  // shot 7: 1952 and trick
  pop(J, [7], board("bn1952", 2.0, 0.9, [["1952", 120, "#8a2a20"]]), 0, 3.7, 7.8, at("1952"));
  pop(J, [7], stamp("stTrick", 2.2, 1.0, "TRICK"), 0, 2.5, 6.0, at("trick"), { slam: true });
  // shot 8: 1950 over the one who surrenders
  pop(J, [8], board("bn1950", 1.4, 0.7, [["1950", 90, "#8a2a20"]]), 0.8, 2.7, 6.4, at("1950"));
  // shot 9: two crosses with their years
  for (const [yr, x, z] of [["1954", -0.9, 6.4], ["1972", 0.5, 8.4]] as [string, number, number][]) {
    const c = crossObj(); pop(J, [9], c, x, 0, z, at(yr));
    pop(J, [9], board("bn" + yr, 1.2, 0.6, [[yr, 80, "#8a2a20"]]), x, 2.0, z, at(yr));
  }
  // shot 10: Suzuki
  pop(J, [10], board("bn1974", 2.0, 0.9, [["1974", 120, "#8a2a20"]]), 0, 4.0, 9.0, at("1974", 1));
  pop(J, [10], plate("plSuzuki", 1.8, "NORIO SUZUKI", "TRAVELLER"), 0.7, 2.9, 8.0, at("norio"));
  pop(J, [10], board("bn4days", 1.5, 0.8, [["4 DAYS", 90, "#2a2a36"], ["SEARCHING", 40, "#8a2a20"]]), -0.9, 2.7, 8.0, at("four"));
  // shot 11: waiting for orders
  pop(J, [11], board("bnWait", 2.8, 1.3, [["WAITING FOR", 70, "#2a2a36"], ["ORDERS", 100, "#8a2a20"]]), 0, 3.4, 7.6, at("waiting"));
  // shot 13: the ninth of March, the order to stop
  pop(J, [13], board("bn9Mar", 2.4, 1.0, [["9 MARCH", 70, "#2a2a36"], ["1974", 100, "#8a2a20"]]), 0, 3.8, 7.6, at("ninth"));
  pop(J, [13], board("bnStop", 1.5, 1.1, [["ORDER:", 46, "#2a2a36"], ["STOP", 84, "#8a2a20"], ["FIGHTING", 38, "#2a2a36"]], "#f4ecd0"), 0.0, 2.5, 6.0, at("order", 2), { rz: 0.05, nopost: true });
  // falling leaflets (6), falling letters and photos (7)
  const mkCard = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, cw: number, ch: number) => void) => {
    const cw = Math.round(w * 400), ch = Math.round(h * 400);
    return sign(key, w, h, cw, ch, (g) => draw(g, cw, ch));
  };
  const fit = (g: CanvasRenderingContext2D, s: string, x: number, y: number, maxW: number, px: number, col: string) => { let z = px; g.font = `900 ${z}px Arial, sans-serif`; while (g.measureText(s).width > maxW && z > 10) { z -= 2; g.font = `900 ${z}px Arial, sans-serif`; } text(g, s, x, y, z, col); };
  const leaf6: THREE.Object3D[] = [], leaf7: THREE.Object3D[] = [];
  for (let i = 0; i < 12; i++) {
    const a = mkCard("leafA", 0.5, 0.68, (g, cw, ch) => { paper(g, cw, ch); fit(g, "ORDER TO", cw / 2, 54, cw - 50, 44, "#8a2a20"); fit(g, "SURRENDER", cw / 2, 108, cw - 44, 52, "#8a2a20"); for (let k = 0; k < 6; k++) { g.fillStyle = "rgba(60,40,30,0.5)"; g.fillRect(34, 160 + k * 34, cw - 68, 10); } });
    J.add(a); leaf6.push(a);
    const b = i % 2
      ? mkCard("letterE", 0.6, 0.4, (g, cw, ch) => { paper(g, cw, ch, "#f4ecd0"); g.strokeStyle = "rgba(60,40,30,0.6)"; g.lineWidth = 8; g.beginPath(); g.moveTo(14, 14); g.lineTo(cw / 2, ch * 0.58); g.lineTo(cw - 14, 14); g.stroke(); g.fillStyle = "#c4202a"; g.beginPath(); g.arc(cw / 2, ch * 0.58, 26, 0, 7); g.fill(); })
      : mkCard("photoF", 0.45, 0.56, (g, cw, ch) => { g.fillStyle = "#2a1a14"; g.fillRect(0, 0, cw, ch); g.fillStyle = "#e8e0d0"; g.fillRect(14, 14, cw - 34, ch - 34); g.fillStyle = "#f0c8a0"; g.beginPath(); g.ellipse(cw / 2, ch * 0.4, 44, 52, 0, 0, 7); g.fill(); g.fillStyle = "#3a2a24"; g.beginPath(); g.ellipse(cw / 2, ch * 0.32, 46, 34, 0, Math.PI, 0); g.fill(); g.fillStyle = "#5a7ad0"; g.fillRect(cw / 2 - 56, ch * 0.64, 112, ch * 0.28); });
    J.add(b); leaf7.push(b);
  }
  const fall = (arr: THREE.Object3D[], on: boolean, f: number, f0: number) => arr.forEach((o, i) => {
    o.visible = on;
    if (!on) return;
    const t = ((f - f0) * 0.012 + i / arr.length) % 1;
    o.position.set(-1.5 + 3.0 * hash(i, 3) + 0.25 * Math.sin(f * 0.07 + i), 7.6 - t * 7.4, 5.4 + hash(i, 4) * 2.6);
    o.rotation.z = 0.4 * Math.sin(f * 0.05 + i * 2);
  });
  A.push((id, f) => { fall(leaf6, id === 6, f, at("leaflets")); fall(leaf7, id === 7, f, at("letters")); });

  // =============================== 3. a room: the bookshop and the pardon ===============================
  const room = mk("room"), rb = new Batch();
  rb.add(ground(-9, 9, -6, 12, 8, 8), lam("rmFloor", () => ({ map: rep(planks(), 1, 1) })));
  rb.add(quad(V(9, 0, 10), V(-9, 0, 10), V(-9, 6, 10), V(9, 6, 10), 6, 1), lam("rmWall", () => ({ map: rep(wallpaper("#d8c8a0", "#c4b088"), 1, 1) })));
  rb.add(quad(V(-9, 0, 10), V(-9, 0, -6), V(-9, 6, -6), V(-9, 6, 10), 4, 1), lam("rmWallS", () => ({ map: rep(wallpaper("#d8c8a0", "#c4b088"), 1, 1) })));
  rb.add(quad(V(9, 0, -6), V(9, 0, 10), V(9, 6, 10), V(9, 6, -6), 4, 1), lam("rmWallS2", () => ({ map: rep(wallpaper("#d8c8a0", "#c4b088"), 1, 1) })));
  rb.build(room, false);
  const shop = new THREE.Group(), pardon = new THREE.Group(); room.add(shop, pardon);
  const sb2 = new Batch();
  for (let row = 0; row < 3; row++) for (let i = 0; i < 12; i++) bx(sb2, M("bk" + ((i + row) % 6), ["#c4402a", "#2a6ab0", "#e0a030", "#4a8a4a", "#8a4a8a", "#e0603a"][(i + row) % 6]), -2.9 + i * 0.5, 1.1 + row * 1.0, 9.5, -2.6 + i * 0.5, 1.9 + row * 1.0, 9.9);
  bx(sb2, M("shelfBd", "#7a4a2a"), -3.1, 0, 9.4, 3.1, 0.2, 10); bx(sb2, M("shelfBd", "#7a4a2a"), -3.1, 3.9, 9.4, 3.1, 4.1, 10);
  bx(sb2, M("counter", "#8a5a3a"), -1.7, 0, 5.0, 1.7, 1.0, 5.9);   // the counter
  for (let i = 0; i < 6; i++) bx(sb2, M("bk" + (i % 6), ["#c4402a", "#2a6ab0", "#e0a030", "#4a8a4a", "#8a4a8a", "#e0603a"][i % 6]), -1.4 + i * 0.5, 1.0, 5.2, -1.1 + i * 0.5, 1.28, 5.7);
  sb2.build(shop, false);
  pop(shop, [12], plate("plTaniguchi", 2.1, "YOSHIMI TANIGUCHI", "MAJOR, FORMER COMMANDER"), 0, 3.0, 6.6, at("major"));
  pop(shop, [12], board("bnBook", 2.2, 0.9, [["BOOKSELLER", 80, "#8a2a20"]]), 0, 4.1, 8.0, at("bookseller"));
  const pb = new Batch();
  bx(pb, M("pdesk", "#6a4a2a"), -0.2, 0, 5.2, 1.9, 0.95, 6.2);
  pb.build(pardon, false);
  pop(pardon, [14], board("bnAge", 1.2, 1.0, [["AGE", 50, "#2a2a36"], ["51", 120, "#8a2a20"]]), -0.9, 3.4, 6.2, at("fiftyone"));
  pop(pardon, [14], plate("plPres", 1.8, "PRESIDENT", "OF THE PHILIPPINES"), 0.7, 3.0, 6.8, at("president"));
  pop(pardon, [14], stamp("stPardon", 1.5, 0.7, "FULL PARDON"), 0.4, 0.85, 4.8, at("pardoned"), { slam: true });
  A.push((id) => { shop.visible = id === 12; pardon.visible = id === 14; });

  // =============================== animation: signs on their words ===============================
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
