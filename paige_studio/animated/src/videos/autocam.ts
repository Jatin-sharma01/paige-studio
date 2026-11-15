// Auto-framing for the people shots: the camera goes to whatever the narrator is talking about, and is there BEFORE the words are spoken.
// Owner, 6 Nov 2026: "keep the camera angles on the subject or what we are talking about at that moment ... the camera is slow to reach the subject".
// A shot lists beats; each beat has the frame its phrase starts on, who or what it is about (role ids, or a fixed point) and a size. The camera is
// computed from the beat: it looks at the subject and stands in front of them. It starts moving 46 frames before the phrase and has arrived 8 frames
// before it, then it holds with a very slow push in. Before the first beat the shot's hand-placed camera is used and blends into the first beat.
export type V3 = [number, number, number];
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Size = "close" | "med" | "wide";
/** w: frame the phrase starts on. who: role ids in the shot. at: a fixed point (when the subject is not a person). size: how big the subject is in the frame.
 *  d / fov override the stand-off distance and lens. side: -1..1 shifts the camera a little to one side. lift: raises the point looked at (for a card over a head). */
export type Beat = { w: number; who?: number[]; at?: V3; size?: Size; d?: number; fov?: number; side?: number; lift?: number; roll?: number; pose?: Cam };
const SIZES: Record<Size, { d: number; fov: number }> = { close: { d: 2.7, fov: 42 }, med: { d: 3.7, fov: 46 }, wide: { d: 5.6, fov: 50 } };
const smooth = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
const LEAD_START = 46, LEAD_END = 8;

const poseOf = (b: Beat, f: number, roleAt: (rid: number) => V3 | null): Cam => {
  if (b.pose) return b.pose;
  const pts = (b.who ?? []).map((r) => roleAt(r)).filter((p): p is V3 => !!p);
  let focus: V3;
  if (pts.length) focus = [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length, pts.reduce((a, p) => a + p[2], 0) / pts.length];
  else focus = b.at ?? [0, 1.4, 0];
  focus = [focus[0], focus[1] + (b.lift ?? 0), focus[2]];
  const sz = SIZES[b.size ?? "med"];
  // a spread of people needs more room
  const spread = pts.length > 1 ? Math.max(...pts.map((p) => Math.abs(p[0] - focus[0]))) : 0;
  const dist = (b.d ?? sz.d + spread * 2.2) * Math.max(0.85, 1 - 0.00018 * Math.max(0, f - b.w));  // a very slow push in while the phrase runs
  const fov = b.fov ?? sz.fov;
  return { pos: [focus[0] + (b.side ?? 0) * 0.5, focus[1] - 0.25 + 0.05, focus[2] - dist], look: [focus[0], focus[1] - 0.45, focus[2]], fov, roll: b.roll ?? 0 };
};
const mixCam = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3, fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
export const autoCam = (beats: Beat[], f: number, roleAt: (rid: number) => V3 | null, manual: Cam): Cam => {
  let cam = manual;
  for (let i = 0; i < beats.length; i++) {
    const b = beats[i], start = b.w - LEAD_START, k = smooth((f - start) / (LEAD_START - LEAD_END));
    if (f < start) break;
    cam = mixCam(cam, poseOf(b, f, roleAt), k);
  }
  return cam;
};
