// The Man Who Survived Both Bombs: three.js inside Remotion. Composer order from the template: ink, lens blur, bloom, tone map, grade.
// Captions are one to three words at a time, white with a black outline, as in the reference.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { World, loadKit } from "./world";
import { Kit } from "./build";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { TOTAL, FLASHES, FPS, SHOTS, layersAt, dofAt, redOn } from "./story";
import { CAPTIONS } from "./words";

export const PETROV_FRAMES = TOTAL;
/** the story runs in 30 fps frames; when rendered at 60 fps (motion blur, see scripts/render.mjs MB=2) every frame is two sub-frames */
const useStoryFrame = () => { const { fps } = useVideoConfig(); return useCurrentFrame() / (fps / 30); };
const HAS_MIX = true;

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};
const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();

const useKit = () => {
  const [kit, setKit] = useState<Kit | null>(null);
  const [handle] = useState(() => delayRender("petrov kit"));
  useEffect(() => { loadKit().then((k) => { setKit(k); continueRender(handle); }).catch(cancelRender); }, [handle]);
  return kit;
};

const Inner: React.FC<{ id: number; kit: Kit }> = ({ id, kit }) => {
  const f = useStoryFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new World(kit), [kit]);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const post = useMemo(() => (
    <EffectComposer multisampling={4}>
      <primitive object={fx.ink} dispose={null} />
      <primitive object={fx.lens.pre} dispose={null} />
      <primitive object={fx.lens.main} dispose={null} />
      <primitive object={fx.bloom} dispose={null} />
      <primitive object={fx.tone} dispose={null} />
      <primitive object={fx.grade} dispose={null} />
    </EffectComposer>
  ), [fx]);
  const cam = camera as THREE.PerspectiveCamera;
  const target = world.update(id, f, cam, scene);
  noInkFallback(world.root);
  const d = dofAt(f);
  cam.getWorldDirection(fwd);
  if (d.focus) fpt.set(...d.focus()); else fpt.copy(target);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = d.cInf;
  gradeFor(fx.grade, SHOTS[id - 1].light);
  return (
    <>
      <primitive object={world.root} dispose={null} />
      {post}
    </>
  );
};

const ShotView: React.FC<{ id: number; kit: Kit; alpha: number }> = ({ id, kit, alpha }) => (
  <AbsoluteFill style={{ opacity: alpha, background: "#3a2850" }}>
    <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
      camera={{ fov: 40, near: 0.2, far: 1500 }}>
      <Inner id={id} kit={kit} />
    </ThreeCanvas>
  </AbsoluteFill>
);

const Caption: React.FC<{ t: number }> = ({ t }) => {
  const c = CAPTIONS.find(([, s, e], i) => t >= s && t < Math.max(e, CAPTIONS[i + 1]?.[1] ?? e));
  if (!c) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 1240, width: 1000, textAlign: "center", fontFamily: '"Segoe UI", Arial, sans-serif', fontWeight: 800, fontSize: 84, lineHeight: 1.1,
        color: "#ffffff", WebkitTextStroke: "14px #000000", paintOrder: "stroke fill" }}>{c[0]}</div>
    </AbsoluteFill>
  );
};

export const PetrovShort: React.FC = () => {
  const f = useStoryFrame();
  const kit = useKit();
  if (!kit) return null;
  const flash = Math.max(0, ...FLASHES.map((a) => (f >= a && f < a + 5 ? [1, 1, 0.75, 0.45, 0.2][Math.floor(f - a)] : 0)));
  return (
    <AbsoluteFill style={{ background: "#3a2850" }}>
      {layersAt(f).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} kit={kit} alpha={l.alpha} />)}
      {layersAt(f).some((l) => redOn(l.id, f)) && <AbsoluteFill style={{ background: "#ff1a10", opacity: 0.1 + 0.06 * Math.sin(f / 4), mixBlendMode: "multiply" }} />}
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
      <Caption t={f / FPS} />
      {HAS_MIX ? <Audio src={staticFile("petrov/mix.wav")} /> : null}
    </AbsoluteFill>
  );
};
