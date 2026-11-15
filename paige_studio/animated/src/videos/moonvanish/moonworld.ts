// One three.js scene for "What If the Moon Vanished": a space set (Sun, Earth, Moon, stars) and a beach set (sand, sea, tide pole, a Moon in the sky).
// update(id, f, camera) poses everything for shot `id` at frame f (a pure function of id + f). No people, no props from a model kit.
// Colour test (owner, 4 Nov 2026): shadows are warm plum, not blue-black; Earth is orange and red land on azure water, as in the benchmark.
import * as THREE from "three";
import { LIGHTS, LOOK } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { ctex } from "./paint";
import { FPS, SHOTS, MOON0, VANISH, TIDE_FROM, TIDE_TO, at, camAt, tiltAt, smooth, clamp01 } from "./story";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const SUN_POS = V(-170, 30, -80);
const EARTH_R = 6, MOON_R = 1.6, SUN_R = 22;
const SLOPE = 0.05; // the sand falls 5 cm for each metre toward the sea (+z): y = -SLOPE * z
const sandY = (z: number) => -SLOPE * z;
const POLE = V(1.5, 0, -12);

// ---------------- painted textures (canvas) ----------------
const earthTex = () => ctex("moonEarth", 1024, 512, (g, r) => {
  const grd = g.createLinearGradient(0, 0, 0, 512);
  grd.addColorStop(0, "#35b4e6"); grd.addColorStop(0.5, "#22a0de"); grd.addColorStop(1, "#2caae2");
  g.fillStyle = grd; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 90; i++) { // darker and lighter water strokes
    g.strokeStyle = r() > 0.5 ? "rgba(10,100,170,0.35)" : "rgba(170,235,255,0.35)"; g.lineWidth = 2 + r() * 3;
    g.beginPath(); const x = r() * 1024, y = r() * 512; g.moveTo(x, y); g.lineTo(x + 30 + r() * 60, y + (r() - 0.5) * 8); g.stroke();
  }
  const land = (cx: number, cy: number, rx: number, ry: number) => {
    for (let k = 0; k < 9; k++) {
      const a = r() * 6.28, d = r() * 0.55;
      g.fillStyle = k < 3 ? "#a8432f" : k < 6 ? "#d9803a" : "#e8a24e";
      g.beginPath(); g.ellipse(cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, rx * (0.45 - k * 0.025), ry * (0.45 - k * 0.025), r() * 3, 0, 6.28); g.fill();
    }
  };
  land(250, 190, 150, 120); land(330, 340, 70, 110); land(640, 170, 130, 90); land(720, 300, 100, 100); land(880, 380, 80, 50); land(140, 400, 90, 40);
  for (let i = 0; i < 38; i++) { // cloud streaks
    g.fillStyle = "rgba(255,248,240,0.82)"; g.beginPath(); g.ellipse(r() * 1024, r() * 512, 40 + r() * 60, 6 + r() * 10, 0, 0, 6.28); g.fill();
  }
});
const moonTex = () => ctex("moonSurface", 1024, 512, (g, r) => {
  g.fillStyle = "#eadbc4"; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 11; i++) { g.fillStyle = "rgba(150,128,112,0.55)"; g.beginPath(); g.ellipse(r() * 1024, 60 + r() * 390, 40 + r() * 70, 25 + r() * 45, r() * 3, 0, 6.28); g.fill(); }
  for (let i = 0; i < 70; i++) {
    const x = r() * 1024, y = r() * 512, rad = 5 + r() * 22;
    g.fillStyle = "rgba(120,100,95,0.5)"; g.beginPath(); g.arc(x, y, rad, 0, 6.28); g.fill();
    g.fillStyle = "rgba(255,246,232,0.65)"; g.beginPath(); g.arc(x - rad * 0.2, y - rad * 0.2, rad * 0.75, 0, 6.28); g.fill();
  }
});
const cloudTex = () => ctex("moonClouds", 1024, 512, (g, r) => {
  g.clearRect(0, 0, 1024, 512);
  for (let i = 0; i < 22; i++) { g.fillStyle = "#fff6ec"; g.beginPath(); g.ellipse(r() * 1024, 50 + r() * 410, 26 + r() * 46, 6 + r() * 7, (r() - 0.5) * 0.3, 0, 6.28); g.fill(); }
});
const nebulaTex = () => ctex("moonNebula", 512, 512, (g, r) => {
  g.clearRect(0, 0, 512, 512);
  for (let i = 0; i < 26; i++) {
    const x = 90 + r() * 330, y = 90 + r() * 330, rad = 40 + r() * 90, grd = g.createRadialGradient(x, y, 0, x, y, rad);
    grd.addColorStop(0, "rgba(255,255,255,0.55)"); grd.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = grd; g.beginPath(); g.arc(x, y, rad, 0, 6.28); g.fill();
  }
});
const sandTex = () => ctex("moonSand", 512, 512, (g, r) => {
  g.fillStyle = "#e6c698"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 700; i++) { g.fillStyle = r() > 0.5 ? "rgba(190,140,100,0.35)" : "rgba(255,230,190,0.4)"; g.fillRect(r() * 512, r() * 512, 2 + r() * 5, 1 + r() * 2); }
});
const seaTex = () => ctex("moonSea", 512, 512, (g, r) => {
  g.fillStyle = "#1f8fc4"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 160; i++) { g.strokeStyle = r() > 0.45 ? "rgba(150,225,245,0.5)" : "rgba(15,70,130,0.45)"; g.lineWidth = 2 + r() * 3; const x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 24 + r() * 50, y + (r() - 0.5) * 6); g.stroke(); }
});
const glowTex = () => ctex("moonGlow", 128, 128, (g) => {
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64); grd.addColorStop(0, "rgba(255,255,255,1)"); grd.addColorStop(0.35, "rgba(255,255,255,0.4)"); grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
});

export class MoonWorld {
  root = new THREE.Group();
  private space = new THREE.Group();
  private beach = new THREE.Group();
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#2a1f4a", 1e5, 2e5);
  private stars: THREE.Points; private starMat: THREE.PointsMaterial;
  private earthTilt = new THREE.Group(); private earthStretch = new THREE.Group(); private shell!: THREE.Mesh; private pull: THREE.Group[] = []; private earthSpin = new THREE.Group(); private clouds: THREE.Mesh; private dust: THREE.Points; private dustBase: Float32Array; private starGroup = new THREE.Group(); private earth: THREE.Mesh; private ring: THREE.Line;
  private moon: THREE.Mesh; private sunBall: THREE.Mesh; private sunGlow: THREE.Sprite;
  private skyMoon: THREE.Mesh; private skyMoonGlow: THREE.Sprite; private burst: THREE.Mesh; private sparks: THREE.Sprite[] = [];
  private axisParts: THREE.Mesh[] = [];
  private neb: THREE.Sprite[] = [];
  private rocks!: THREE.InstancedMesh; private rockBase: number[][] = []; private rays!: THREE.Sprite;
  private boat = new THREE.Group(); private birds: THREE.Group[] = []; private sparkles: THREE.Sprite[] = []; private beam!: THREE.Mesh; private beamLamp!: THREE.Sprite; private palms: THREE.Group[] = [];
  private readonly dm = new THREE.Object3D(); private readonly dc = new THREE.Color();
  private water: THREE.Mesh; private seaMap: THREE.Texture; private foam: THREE.Mesh; private poleBands: THREE.Mesh[] = []; private markRing: THREE.Mesh;

  constructor() {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el)); c = mix(c, c2, smoothstep(e.x, e.y, el)); c = mix(c, c3, smoothstep(e.y, e.z, el)); c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK); R.add(this.sky);
    const sp = new Float32Array(900 * 3);
    for (let i = 0; i < 900; i++) { const u = Math.random() * 2 - 1, a = Math.random() * 6.283, rr = Math.sqrt(1 - u * u); sp.set([rr * Math.cos(a) * 1000, Math.abs(u) * 1000 * (Math.random() > 0.15 ? 1 : -0.2), rr * Math.sin(a) * 1000], i * 3); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
    this.starMat = new THREE.PointsMaterial({ color: "#fff4e0", size: 3.2, sizeAttenuation: false, transparent: true, depthWrite: false, fog: false });
    this.stars = new THREE.Points(sg, this.starMat); this.stars.layers.set(NOINK); this.stars.frustumCulled = false; this.starGroup.add(this.stars); R.add(this.starGroup);
    const NEB = ["#ff8f4a", "#4ab8ff", "#ff6a8a", "#ffb878", "#5ac8ff", "#e0508a"];
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * 6.283, el = (-0.1 + 0.9 * ((i * 7) % 5) / 5) * 0.9, d = 800;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: nebulaTex(), color: NEB[i % NEB.length], transparent: true, opacity: 0.32, depthWrite: false, fog: false }));
      sp.position.set(Math.cos(a) * Math.cos(el) * d, Math.sin(el) * d, Math.sin(a) * Math.cos(el) * d); sp.scale.setScalar(380 + (i % 4) * 90); sp.layers.set(NOINK);
      this.neb.push(sp); this.starGroup.add(sp);
    }
    this.hemi = new THREE.HemisphereLight("#dcecff", "#6c4a7c", 0.8);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.4);
    R.add(this.hemi, this.sun, this.sun.target);

    // ---- space ----
    const mat = (m: THREE.Texture | null, col = "#ffffff") => twoTone(new THREE.MeshLambertMaterial({ map: m, color: col }));
    this.earth = new THREE.Mesh(new THREE.SphereGeometry(EARTH_R, 64, 48), mat(earthTex()));
    this.earthSpin.add(this.earth);
    this.clouds = new THREE.Mesh(new THREE.SphereGeometry(EARTH_R * 1.025, 48, 32), twoTone(new THREE.MeshLambertMaterial({ map: cloudTex(), alphaTest: 0.5 })));
    this.earthSpin.add(this.clouds); this.earthStretch.add(this.earthSpin); this.earthTilt.add(this.earthStretch);
    this.shell = new THREE.Mesh(new THREE.SphereGeometry(EARTH_R * 1.04, 48, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.10, 0.42, 0.62), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    this.shell.visible = false;
    for (const near of [true, false]) {
      const g = new THREE.Group(), len = near ? 5.2 : 2.8;
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, len, 10), twoTone(new THREE.MeshLambertMaterial({ color: near ? "#ffb23a" : "#ff8a5a" })));
      shaft.rotation.z = -Math.PI / 2; shaft.position.x = len / 2;
      const head = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.5, 14), twoTone(new THREE.MeshLambertMaterial({ color: near ? "#ffb23a" : "#ff8a5a" })));
      head.rotation.z = -Math.PI / 2; head.position.x = len + 0.6;
      g.add(shaft, head); g.position.x = near ? EARTH_R + 0.9 : -(EARTH_R + 0.9); if (!near) g.rotation.y = Math.PI;
      this.pull.push(g); this.space.add(g);
    }
    const rg = new THREE.BufferGeometry().setFromPoints(Array.from({ length: 129 }, (_, i) => V(Math.cos((i / 128) * 6.283) * (EARTH_R + 0.02), Math.sin((i / 128) * 6.283) * (EARTH_R + 0.02), 0)));
    this.ring = new THREE.Line(rg, new THREE.LineBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.8, fog: false })); this.ring.layers.set(NOINK);
    const axis = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, EARTH_R * 2 + 7, 10), mat(null, "#ff5a3c")); this.earthTilt.add(axis); this.axisParts.push(axis);
    for (const sgn of [1, -1]) { const cap = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.0, 12), mat(null, "#ffd25a")); cap.position.y = sgn * (EARTH_R + 3.9); cap.rotation.z = sgn < 0 ? Math.PI : 0; this.earthTilt.add(cap); this.axisParts.push(cap); }
    this.space.add(this.earthTilt, this.ring);
    this.moon = new THREE.Mesh(new THREE.SphereGeometry(MOON_R, 48, 32), mat(moonTex())); this.space.add(this.moon);
    this.sunBall = new THREE.Mesh(new THREE.SphereGeometry(SUN_R, 32, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(6.0, 4.2, 2.2), fog: false })); this.sunBall.layers.set(NOINK);
    this.sunBall.position.copy(SUN_POS);
    this.sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(1.9, 1.1, 0.55), blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true }));
    this.sunGlow.position.copy(SUN_POS); this.sunGlow.scale.setScalar(SUN_R * 5); this.sunGlow.layers.set(NOINK);
    this.space.add(this.sunBall, this.sunGlow);
    const dn = 700; this.dustBase = new Float32Array(dn * 3);
    for (let i = 0; i < dn; i++) this.dustBase.set([(Math.random() - 0.5) * 110, (Math.random() - 0.5) * 50, (Math.random() - 0.5) * 100], i * 3);
    const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(dn * 3), 3));
    this.dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: "#ffe2c8", size: 0.5, map: glowTex(), sizeAttenuation: true, transparent: true, opacity: 0.8, depthWrite: false, fog: false })); this.dust.layers.set(NOINK); this.dust.frustumCulled = false;
    this.space.add(this.dust);
    R.add(this.space);

    // ---- beach ----
    const sandG = new THREE.PlaneGeometry(200, 140, 40, 28).rotateX(-Math.PI / 2);
    const pa = sandG.attributes.position;
    for (let i = 0; i < pa.count; i++) { const z = pa.getZ(i) + 10; pa.setY(i, sandY(z) + 0.1 * Math.sin(pa.getX(i) * 0.3 + z * 0.2)); pa.setZ(i, z); }
    const sandT = sandTex().clone(); sandT.repeat.set(24, 16); sandT.needsUpdate = true;
    const sand = new THREE.Mesh(sandG, mat(sandT)); sand.receiveShadow = false; this.beach.add(sand);
    this.seaMap = seaTex().clone(); this.seaMap.repeat.set(36, 90); this.seaMap.needsUpdate = true;
    this.water = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2), mat(this.seaMap, "#ffffff")); this.water.position.z = 600; this.beach.add(this.water);
    this.foam = new THREE.Mesh(new THREE.PlaneGeometry(200, 0.5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#ffffff" })); this.beach.add(this.foam);
    // the tide pole: bands every 25 cm, a red mark at the old high tide (1.0 m)
    const poleH = 2.4;
    for (let i = 0; i < 10; i++) {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.25, 12), mat(null, i % 2 ? "#f4efe6" : "#2a6bd0")); b.position.set(POLE.x, sandY(POLE.z) + 0.125 + i * 0.25, POLE.z); this.poleBands.push(b); this.beach.add(b);
    }
    this.markRing = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.07, 16), mat(null, "#e8412e")); this.markRing.position.set(POLE.x, 1.0, POLE.z); this.beach.add(this.markRing);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), mat(null, "#e8412e")); cap.position.set(POLE.x, sandY(POLE.z) + poleH + 0.1, POLE.z); this.beach.add(cap);
    for (let i = 0; i < 9; i++) { // rocks along the shore
      const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5 + (i % 4) * 0.35, 0), mat(null, ["#8a5a5a", "#a06c5c", "#6a4a5e"][i % 3]));
      const z = -9 + (i % 3) * 2 - i, x = -9 + i * 2.6; rk.position.set(x, sandY(z) + 0.2, z); rk.scale.set(1.3, 0.8, 1); rk.rotation.y = i; this.beach.add(rk);
    }
    for (let i = 0; i < 5; i++) { // far hills, deep plum
      const h = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, 6.283, 0, 1.571), mat(null, "#5a3d6e")); h.scale.set(190 + i * 30, 70 + (i % 3) * 30, 90); h.position.set(-420 + i * 210, -5, 850 + (i % 2) * 40); h.layers.set(NOINK); this.beach.add(h);
    }
    this.skyMoon = new THREE.Mesh(new THREE.SphereGeometry(30, 40, 28), new THREE.MeshBasicMaterial({ map: moonTex(), color: new THREE.Color(1.5, 1.4, 1.25), fog: false }));
    this.skyMoon.position.set(30, 190, 355); this.beach.add(this.skyMoon);
    this.skyMoonGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(1.2, 1.1, 1.5), blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true }));
    this.skyMoonGlow.position.copy(this.skyMoon.position); this.skyMoonGlow.scale.setScalar(210); this.skyMoonGlow.layers.set(NOINK); this.beach.add(this.skyMoonGlow);
    this.burst = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 64), new THREE.MeshBasicMaterial({ color: "#fff4e0", transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false }));
    this.burst.position.copy(this.skyMoon.position); this.burst.layers.set(NOINK); this.beach.add(this.burst);
    for (let i = 0; i < 14; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(2.4, 2.0, 1.4), blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true }));
      s.layers.set(NOINK); this.sparks.push(s); this.beach.add(s);
    }
    this.buildDetail(mat);
    R.add(this.beach);
  }

  /** objects that give the picture something to look at and something moving: a drifting rock field, Sun rays, a pier, a boat, gulls, palms, a lighthouse beam, sea sparkle */
  private buildDetail(mat: (m: THREE.Texture | null, col?: string) => THREE.MeshLambertMaterial) {
    // ---- space: a field of rocks drifting past, tumbling, in rust, plum and pink ----
    const RN = 150;
    this.rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), mat(null, "#ffffff"), RN);
    const pal = ["#c8704a", "#a8505e", "#d89a78", "#8a5a82", "#e0a060"];
    for (let i = 0; i < RN; i++) {
      const r = (k: number) => Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1;
      this.rockBase.push([-75 + r(1) * 150, -24 + r(2) * 48, -80 + r(3) * 110, 0.25 + r(4) * r(4) * 1.3, 0.8 + r(5) * 2.2, r(6) * 6.28, 0.4 + r(7) * 1.2]);
      this.rocks.setColorAt(i, this.dc.set(pal[i % pal.length]));
    }
    this.rocks.frustumCulled = false; this.space.add(this.rocks);
    const rayT = ctex("moonRays", 512, 512, (g) => {
      g.translate(256, 256);
      for (let i = 0; i < 28; i++) {
        g.rotate(6.283 / 28);
        const grd = g.createLinearGradient(0, 0, 250, 0); grd.addColorStop(0, "rgba(255,255,255,0.55)"); grd.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = grd; g.beginPath(); g.moveTo(20, -3 - (i % 3) * 2); g.lineTo(250, 0); g.lineTo(20, 3 + (i % 3) * 2); g.fill();
      }
    });
    this.rays = new THREE.Sprite(new THREE.SpriteMaterial({ map: rayT, color: new THREE.Color(1.8, 1.0, 0.45), blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true, opacity: 0.5 }));
    this.rays.position.copy(SUN_POS); this.rays.scale.setScalar(SUN_R * 7); this.rays.layers.set(NOINK); this.space.add(this.rays);

    // ---- beach ----
    const B = this.beach, mk = (g: THREE.BufferGeometry, col: string) => new THREE.Mesh(g, mat(null, col));
    // a pier: deck on posts, running out into the sea on the left
    for (let i = 0; i < 9; i++) {
      const z = -14 + i * 5, post = mk(new THREE.CylinderGeometry(0.22, 0.26, 3.6, 8), "#7a4a4a"); post.position.set(-6.8, sandY(z) + 1.2, z); B.add(post);
      const post2 = post.clone(); post2.position.x = -3.6; B.add(post2);
    }
    const deck = mk(new THREE.BoxGeometry(4.6, 0.25, 46), "#c89870"); deck.position.set(-5.2, 1.9, 8); B.add(deck);
    for (let i = 0; i < 12; i++) { const pl = mk(new THREE.BoxGeometry(4.8, 0.08, 0.12), "#8a5a52"); pl.position.set(-5.2, 2.05, -14 + i * 4.2); B.add(pl); }
    // a boat that rides the water
    const hull = mk(new THREE.SphereGeometry(2.2, 20, 12, 0, 6.283, 0, 1.571).scale(1.6, 0.9, 0.7), "#e8e0d0"); hull.rotation.x = Math.PI; hull.position.y = 0.9;
    const mast = mk(new THREE.CylinderGeometry(0.08, 0.1, 6, 8), "#7a4a4a"); mast.position.y = 3.6;
    const sailG = new THREE.BufferGeometry().setFromPoints([V(0, 0.8, 0), V(0, 6.4, 0), V(3.0, 0.8, 0)]); sailG.computeVertexNormals();
    const sail = new THREE.Mesh(sailG, new THREE.MeshLambertMaterial({ color: "#ff8a5a", side: THREE.DoubleSide })); sail.position.set(0.15, 0.4, 0);
    this.boat.add(hull, mast, sail); this.boat.position.set(14, 0, 62); this.boat.scale.setScalar(1.4); B.add(this.boat);
    // gulls: two wings each, flapping
    for (let i = 0; i < 10; i++) {
      const gr = new THREE.Group();
      for (const sgn of [-1, 1]) {
        const wg = new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(sgn * 1.3, 0.2, -0.3), V(sgn * 0.7, 0, 0.5)]); wg.computeVertexNormals();
        const w = new THREE.Mesh(wg, new THREE.MeshBasicMaterial({ color: "#fff4e8", side: THREE.DoubleSide })); w.name = sgn < 0 ? "wl" : "wr"; gr.add(w);
      }
      gr.scale.setScalar(2.2); this.birds.push(gr); B.add(gr);
    }
    // palms at the edges of the beach
    for (let i = 0; i < 4; i++) {
      const pg = new THREE.Group(), x = i % 2 ? 9 + i * 2.5 : -13 - i * 2.5, z = -22 + i * 3;
      const trunk = mk(new THREE.CylinderGeometry(0.28, 0.45, 6.5, 8), "#8a5a52"); trunk.position.y = 3.2; trunk.rotation.z = i % 2 ? 0.14 : -0.14; pg.add(trunk);
      for (let k = 0; k < 7; k++) {
        const lf = mk(new THREE.ConeGeometry(0.5, 4.2, 4).rotateZ(Math.PI / 2).translate(2.1, 0, 0).scale(1, 0.25, 1), k % 2 ? "#3f9a6a" : "#58b070");
        lf.rotation.y = (k / 7) * 6.283; lf.rotation.z = -0.35; lf.position.y = 6.6; pg.add(lf);
      }
      pg.position.set(x, sandY(z), z); this.palms.push(pg); B.add(pg);
    }
    // a lighthouse on the far hill, with a beam that sweeps (night only)
    const lh = new THREE.Group(), tower = mk(new THREE.CylinderGeometry(3, 4.4, 30, 12), "#efe6da"); tower.position.y = 15;
    const band = mk(new THREE.CylinderGeometry(3.4, 3.7, 4, 12), "#d8503c"); band.position.y = 12; lh.add(tower, band);
    this.beamLamp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(2.4, 2.0, 1.2), blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true }));
    this.beamLamp.position.y = 32; this.beamLamp.scale.setScalar(26); this.beamLamp.layers.set(NOINK); lh.add(this.beamLamp);
    this.beam = new THREE.Mesh(new THREE.ConeGeometry(8, 260, 16, 1, true).rotateZ(-Math.PI / 2).translate(130, 0, 0),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.2, 0.7), transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    this.beam.position.y = 32; this.beam.layers.set(NOINK); lh.add(this.beam);
    lh.position.set(-90, 38, 520); B.add(lh);
    // sea sparkle
    for (let i = 0; i < 46; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(2.2, 2.0, 1.6), blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true }));
      sp.layers.set(NOINK); this.sparkles.push(sp); B.add(sp);
    }
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light], K = LOOK[s.light];
    const space = s.set === "space";
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    { const sw = 0.0015 * cam.position.distanceTo(V(...c.look)); cam.position.x += sw * Math.sin(t * 0.7); cam.position.y += sw * 0.6 * Math.sin(t * 0.53 + 1); cam.lookAt(...c.look); cam.rotateZ(c.roll); }
    cam.fov = c.fov; cam.near = 0.2; cam.far = 3000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const focus = V(...c.look);
    this.space.visible = space; this.beach.visible = !space;

    // ---- the Moon's state: vanishes at "vanished" (beach), is hidden in the tilt shot, slides away in the last shot ----
    const vf = VANISH();
    const gone = clamp01((f - vf) / 14); // the sky Moon shrinks away over 14 frames
    const dark = smooth((f - (vf + 6)) / 110); // the night deepens after it goes
    const sh = SHOTS;
    const leave = id === 7 ? smooth((f - sh[6].a) / (sh[6].b - sh[6].a)) : 0;
    const moonPos = id === 1 ? V(22, 0.5, 0) : V(MOON0[0] + 12 * leave, MOON0[1], MOON0[2]);

    // ---- light, per set ----
    const unit = (v: THREE.Vector3) => v.clone().normalize();
    if (space) {
      this.sun.position.copy(SUN_POS); this.sun.target.position.set(0, 0, 0);
      this.hemi.color.set("#e8d0ff"); this.hemi.groundColor.set("#6a3a78"); this.hemi.intensity = 0.85;
      this.sun.color.set("#fff0d6"); this.sun.intensity = 2.6;
      // warm plum shadows (benchmark: Rick's black point is plum 38,15,28; ours was blue-black)
      TONE.uLitCol.value.set(1.5, 1.28, 0.98); TONE.uShadeCol.value.set(0.36, 0.2, 0.42); TONE.uShadeLift.value.set(0.05, 0.02, 0.07);
    } else {
      // moonlight from behind-left of the camera so the beach reads; it fades when the Moon goes
      const m = id === 3 ? 1 - 0.62 * dark : id === 4 ? 0.38 : 1;
      this.sun.position.set(-160, 150, -140); this.sun.target.position.set(0, 0, 0);
      this.hemi.color.set(id === 4 ? "#ffd8c0" : "#b8b0ff"); this.hemi.groundColor.set("#6a3a6e"); this.hemi.intensity = 0.6 * m;
      this.sun.color.set(id === 4 ? "#ffb878" : "#cbbcff"); this.sun.intensity = (id === 4 ? 3.2 : 2.6) * m;
      const lit = id === 4 ? [1.3, 0.9, 0.62] : [0.78, 0.7, 1.32], sd = id === 4 ? [0.42, 0.26, 0.5] : [0.22, 0.16, 0.42];
      TONE.uLitCol.value.set(lit[0] * (0.45 + 0.55 * m), lit[1] * (0.45 + 0.55 * m), lit[2] * (0.5 + 0.5 * m));
      TONE.uShadeCol.value.set(sd[0] * (0.6 + 0.4 * m), sd[1] * (0.6 + 0.4 * m), sd[2] * (0.6 + 0.4 * m)); TONE.uShadeLift.value.set(0.06, 0.03, 0.1);
    }
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = 1.08;
    CHAR.uCharTint.value.set(...L.charTint);

    // ---- sky and stars ----
    const su = this.skyMat.uniforms;
    const palette = space ? ["#8e4c82", "#7a437c", "#653a74", "#503066", "#3c2554"] : id === 4 ? ["#ffb27a", "#f08a86", "#c46a98", "#8a5aa0", "#5a4a94"] : ["#9a6ec0", "#7c5ec0", "#5e50b0", "#473f98", "#342d7c"];
    const dim = id === 3 ? 1 - 0.4 * dark : 1;
    palette.forEach((h, i) => { const col = new THREE.Color(h).multiplyScalar(dim); untone(col, su["c" + i].value); });
    const e = (space ? [0, 8, 20, 40, 70] : K.sky.e).map((d) => THREE.MathUtils.degToRad(d));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position); this.stars.position.copy(cam.position);
    this.starMat.opacity = (space ? 0.95 : id === 3 ? 0.15 + 0.85 * dark : id === 4 ? 0.35 : 0.2) * (0.82 + 0.18 * Math.sin(t * 3.1));
    this.starGroup.rotation.set(0.05 * Math.sin(t * 0.2), t * 0.035, 0);
    this.neb.forEach((n, i) => { (n.material as THREE.SpriteMaterial).opacity = (space ? 0.34 : id === 3 ? 0.16 + 0.1 * dark : 0.2) * (0.85 + 0.15 * Math.sin(t * 0.5 + i)); (n.material as THREE.SpriteMaterial).rotation = t * 0.02 * (i % 2 ? 1 : -1); });
    scene.fog = this.fog; scene.background = null;

    // ---- space set ----
    if (space) {
      const spin = t * 0.22;
      const tiltDeg = id === 5 ? tiltAt(f) : 23.4;
      this.earthTilt.rotation.set(0, 0, THREE.MathUtils.degToRad(tiltDeg));
      // the water stretches toward the Moon, and (the slow brake) the bulge sits a little ahead of the line to the Moon
      const bulge = id === 2 ? 0.1 + 0.07 * smooth((f - sh[1].a) / 60) : id === 6 ? 0.14 : 0;
      const lag = id === 6 ? 0.22 : 0;
      this.earthStretch.scale.set(1, 1, 1);
      this.pull.forEach((g, i) => { g.visible = bulge > 0; g.scale.setScalar((0.9 + 0.12 * Math.sin(t * 2.2 + i)) * smooth((f - (id === 2 ? sh[1].a : sh[5].a)) / 20)); g.position.y = 0; });
      this.earthTilt.rotation.y = lag; // the stretch axis (x) turned a little ahead
      this.earthSpin.rotation.y = spin * 1.6; // the planet turns under the stretch the whole time
      this.clouds.rotation.y = 0.35 * t;
      this.ring.visible = id === 2 || id === 6;
      this.ring.quaternion.copy(cam.quaternion);
      (this.ring.material as THREE.LineBasicMaterial).opacity = 0.7;
      this.moon.visible = id !== 5;
      this.earthTilt.visible = id !== 1;
      for (const a of this.axisParts) a.visible = id === 5;
      this.moon.position.copy(moonPos); this.moon.rotation.y = t * 0.05;
      this.sunBall.visible = this.sunGlow.visible = true;
      this.sunGlow.scale.setScalar(SUN_R * (id === 1 ? 3.4 : 4.0) * (1 + 0.05 * Math.sin(t * 1.7)));
      for (let i = 0; i < this.rockBase.length; i++) {
        const b = this.rockBase[i];
        this.dm.position.set(((b[0] + 75 + b[4] * t) % 150) - 75, b[1] + 1.2 * Math.sin(t * 0.5 + b[5]), b[2]);
        this.dm.rotation.set(t * b[6] + b[5], t * b[6] * 0.7, b[5]); this.dm.scale.setScalar(b[3]); this.dm.updateMatrix(); this.rocks.setMatrixAt(i, this.dm.matrix);
      }
      this.rocks.instanceMatrix.needsUpdate = true;
      (this.rays.material as THREE.SpriteMaterial).rotation = t * 0.06; this.rays.visible = id === 1;
      const dp = this.dust.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < dp.count; i++) { const b = this.dustBase; dp.setXYZ(i, b[i * 3] + 2 * Math.sin(t * 0.3 + i), b[i * 3 + 1] + 1.5 * Math.cos(t * 0.25 + i * 0.7) + t * 0.5 % 50 - 0, ((b[i * 3 + 2] + 50 + t * 1.5) % 100) - 50 + 8); }
      dp.needsUpdate = true;
    }

    // ---- beach set ----
    if (!space) {
      const tideP = smooth((f - TIDE_FROM()) / Math.max(1, TIDE_TO() - TIDE_FROM()));
      const level = id === 3 ? 1.0 : 1.0 - 0.65 * tideP; // the sea falls to 35 % of the high mark: "less than half"
      const slosh = 0.06 * Math.sin(t * 1.3) + 0.03 * Math.sin(t * 2.9);
      this.water.position.y = level + slosh;
      (this.water.material as THREE.MeshLambertMaterial).color.setScalar(id === 3 ? 0.82 - 0.2 * dark : 1.05);
      this.seaMap.offset.set((t * 0.01) % 1, (t * 0.05) % 1);
      this.foam.position.set(0, level + slosh + 0.04, -(level + slosh) / SLOPE - 10 + 10 * 0 + 0.0);
      this.foam.position.z = (-(level + slosh)) / SLOPE; // y = -SLOPE * z  ->  z = -y / SLOPE
      this.foam.scale.set(1, 1, 1 + 0.4 * Math.sin(t * 2.0));
      // the old high-water mark stays red on the pole; the pole stands on the sand
      this.markRing.position.y = 1.0; this.markRing.visible = id === 4;
      // the Moon in the sky: out with a ring and sparks on "vanished"
      const sm = this.skyMoon;
      sm.visible = id === 3 && gone < 1;
      this.skyMoonGlow.visible = sm.visible;
      sm.scale.setScalar(1 - smooth(gone) * 0.97);
      this.skyMoonGlow.scale.setScalar(210 * (1 - gone));
      const bf = f - vf;
      this.burst.visible = id === 3 && bf >= 0 && bf < 26;
      const bu = clamp01(bf / 26);
      this.burst.scale.setScalar(14 + 70 * bu); this.burst.lookAt(cam.position);
      (this.burst.material as THREE.MeshBasicMaterial).opacity = (1 - bu) * 0.9;
      this.sparks.forEach((sp, i) => {
        const a = (i / this.sparks.length) * 6.283, d = 25 + 200 * clamp01(bf / 30) * (0.6 + 0.4 * ((i * 7) % 5) / 5);
        sp.visible = id === 3 && bf >= 0 && bf < 34;
        sp.position.set(this.skyMoon.position.x + Math.cos(a) * d, this.skyMoon.position.y + Math.sin(a) * d * 0.9, this.skyMoon.position.z);
        sp.scale.setScalar(26 * (1 - clamp01(bf / 34)));
      });
    }
    this.rocks.visible = space;
    if (!space) {
      const level = this.water.position.y;
      this.boat.position.y = level + 0.25 * Math.sin(t * 1.1); this.boat.rotation.set(0.06 * Math.sin(t * 0.9), 0.4 + 0.05 * Math.sin(t * 0.4), 0.05 * Math.sin(t * 1.3 + 1));
      this.birds.forEach((b, i) => {
        const a = t * (0.16 + 0.015 * i) + i * 0.9, flap = Math.sin(t * 7 + i * 1.7);
        b.position.set(40 * Math.cos(a) + (i - 5) * 6, 16 + (i % 4) * 5 + 2 * Math.sin(t + i), 90 + 60 * Math.sin(a * 0.8) + (i % 3) * 20);
        b.rotation.y = -a + Math.PI / 2;
        (b.getObjectByName("wl") as THREE.Object3D).rotation.z = 0.55 * flap; (b.getObjectByName("wr") as THREE.Object3D).rotation.z = -0.55 * flap;
      });
      this.palms.forEach((pg, i) => { pg.children.forEach((c, k) => { if (k > 0) c.rotation.z = -0.35 + 0.08 * Math.sin(t * 1.4 + i + k); }); });
      const nightish = id === 3 ? 0.25 + 0.75 * dark : id === 4 ? 0.2 : 0;
      this.beam.visible = this.beamLamp.visible = nightish > 0.1;
      this.beam.rotation.y = t * 0.55; (this.beam.material as THREE.MeshBasicMaterial).opacity = 0.14 * nightish; (this.beamLamp.material as THREE.SpriteMaterial).opacity = Math.min(1, nightish * 1.4);
      this.sparkles.forEach((sp, i) => {
        const r = (k: number) => Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1;
        sp.position.set(-70 + r(1) * 140, level + 0.08, 14 + r(2) * 160); sp.scale.setScalar(1.4 + 1.6 * r(3));
        (sp.material as THREE.SpriteMaterial).opacity = Math.max(0, Math.sin(t * (1.6 + r(4) * 2) + r(5) * 9)) * (id === 3 ? 0.35 + 0.4 * dark : 0.7);
      });
    }
    void unit; void at;
    return focus;
  }
}
