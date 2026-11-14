import type {CSSProperties} from 'react';
import {H, W} from './theme';
import type {Camera, Shot, Transition} from './types';

// T15: transitions and camera. Pure maths and warnings, no drawing, so the Player stays small and tests need no browser.
// Owner rules: plain cuts by default (93 to 95% of changes), no parallax, no shake, camera locked unless a beat asks for a slow push.

export const TRANSITIONS: readonly Transition[] = ['cut', 'whip', 'spotlight', 'scroll', 'fade_black', 'match', 'dip_white', 'pop_in'];
// frames on each side of the cut (whip keeps the measured 2: under 0.15 s)
export const WINDOW: Record<Transition, number> = {cut: 0, whip: 2, spotlight: 10, scroll: 8, fade_black: 8, match: 8, dip_white: 5, pop_in: 6};
// these draw on the leaving shot as well as the arriving one; the rest draw only on the first frames of the next shot
const BOTH = new Set<Transition>(['whip', 'spotlight', 'fade_black', 'dip_white']);

// cue kind written to history_cues.json for the cut that follows a shot with this `out` (names only: the sound table in agents/sound/history_sfx.py stays silent for kinds it does not list)
export const TRANSITION_CUE: Record<Transition, string> = {cut: 'cut', whip: 'whip', spotlight: 'iris', scroll: 'scroll_wipe', fade_black: 'fade', match: 'match_cut', dip_white: 'flash', pop_in: 'card_pop'};
export const TRANSITION_CUE_KINDS = new Set(Object.values(TRANSITION_CUE));

export const CAMERA = {rateMin: 0.01, rateMax: 0.025, totalMin: 0.04, totalMax: 0.14, minShot: 2.5, maxPulls: 2, maxFades: 3, maxDips: 2};

const ease = (p: number) => p * p * (3 - 2 * p);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const backOut = (p: number) => 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2);
const BIG = Math.hypot(W, H);

export type TransitionPlan = {
  under?: {index: number; style: CSSProperties}; // the leaving shot, frozen on its last frame, drawn beneath
  top: CSSProperties; // style for the shot being played
  overlay?: {color: string; opacity: number};
  ring?: {x: number; y: number; r: number; opacity: number};
  whip?: {amount: number; dir: 'left' | 'right' | 'up' | 'down'};
};

// Which transition touches frame `local` of shot `index`, and how far through it is. `frames` is the shot's length.
export const transitionPlan = (shots: readonly Shot[], index: number, local: number, frames: number): TransitionPlan => {
  const shot = shots[index];
  const own = shot.out ?? 'cut';
  const prev = index > 0 ? shots[index - 1] : undefined;
  const incoming = prev?.out ?? 'cut';
  const plan: TransitionPlan = {top: {}};
  const fit = (kind: Transition, shotFrames: number) => Math.max(1, Math.min(WINDOW[kind], Math.floor(shotFrames / 2)));
  const point = (s: Shot): [number, number] => [(s.outPoint?.[0] ?? 0.5) * W, (s.outPoint?.[1] ?? 0.5) * H];

  // leaving side: the last frames of this shot
  if (own !== 'cut' && index < shots.length - 1 && BOTH.has(own)) {
    const n = fit(own, frames);
    if (local >= frames - n) {
      const p = (local - (frames - n) + 1) / n;
      if (own === 'whip') plan.whip = {amount: -p, dir: shot.outDir ?? 'left'};
      else if (own === 'spotlight') {
        const [x, y] = point(shot);
        plan.top = {clipPath: `circle(${lerp(BIG, 90, ease(p)).toFixed(1)}px at ${x}px ${y}px)`};
      } else plan.overlay = {color: own === 'fade_black' ? '#000' : '#fff', opacity: p};
      return plan;
    }
  }
  // arriving side: the first frames of this shot
  if (index > 0 && incoming !== 'cut') {
    const n = fit(incoming, frames);
    if (local < n) {
      const p = (local + 1) / (n + 1);
      const [x, y] = point(prev!);
      if (incoming === 'whip') plan.whip = {amount: (n - local) / (n + 1), dir: prev!.outDir ?? 'left'};
      else if (incoming === 'spotlight') plan.top = {clipPath: `circle(${lerp(90, BIG, ease(p)).toFixed(1)}px at ${x}px ${y}px)`};
      else if (incoming === 'fade_black' || incoming === 'dip_white') plan.overlay = {color: incoming === 'fade_black' ? '#000' : '#fff', opacity: 1 - p};
      else if (incoming === 'scroll') {
        const e = ease((local + 1) / n);
        plan.under = {index: index - 1, style: {transform: `translateY(${(-H * e).toFixed(1)}px)`}};
        plan.top = {transform: `translateY(${(H * (1 - e)).toFixed(1)}px)`};
      } else if (incoming === 'match') {
        const q = (local + 1) / n;
        const r = lerp(prev!.outSize ?? 150, BIG, ease(q));
        plan.under = {index: index - 1, style: {}};
        plan.top = {clipPath: `circle(${r.toFixed(1)}px at ${x}px ${y}px)`};
        plan.ring = {x, y, r, opacity: 1 - q};
      } else if (incoming === 'pop_in') {
        const q = (local + 1) / n;
        const s = 0.5 + 0.5 * backOut(q);
        plan.under = {index: index - 1, style: {filter: `brightness(${(0.8 + 0.2 * q).toFixed(3)})`}};
        plan.top = {transform: `scale(${s.toFixed(4)})`, transformOrigin: `${x}px ${y}px`, borderRadius: 28 * (1 - q), overflow: 'hidden', boxShadow: `0 24px 60px rgba(0,0,0,${(0.45 * (1 - q)).toFixed(2)})`};
      }
    }
  }
  return plan;
};

// ---- camera ----
export const cameraResolve = (c: Camera, dur: number) => {
  const at = c.at ?? 0;
  const until = Math.min(dur, c.until ?? dur);
  const span = Math.max(0.01, until - at);
  const move = c.move ?? 'push';
  const amount = move === 'hold' ? 0 : c.amount ?? clamp(0.015 * span, CAMERA.totalMin, CAMERA.totalMax);
  return {move, at, until, span, amount, to: c.to};
};

export const cameraScale = (c: Camera | undefined, dur: number, t: number) => {
  if (!c) return 1;
  const r = cameraResolve(c, dur);
  const e = ease(clamp((t - r.at) / r.span, 0, 1));
  return r.move === 'push' ? 1 + r.amount * e : r.move === 'pull' ? 1 + r.amount * (1 - e) : 1;
};

// Where the picture sits at time t: scale s, then shift (tx, ty) from the frame's top-left corner. The shift is clamped so the
// scaled picture always covers the whole frame: tx in [W(1-s), 0], ty in [H(1-s), 0]. With `to`, that point is pulled toward the centre.
export const cameraBox = (c: Camera | undefined, dur: number, t: number) => {
  if (!c) return undefined;
  const r = cameraResolve(c, dur);
  if (r.move === 'hold') return undefined;
  const s = cameraScale(c, dur, t);
  const px = (r.to?.[0] ?? 0.5) * W, py = (r.to?.[1] ?? 0.5) * H;
  return {s, tx: clamp(W / 2 - s * px, W * (1 - s), 0), ty: clamp(H / 2 - s * py, H * (1 - s), 0)};
};

export const cameraStyle = (c: Camera | undefined, dur: number, t: number): CSSProperties | undefined => {
  const b = cameraBox(c, dur, t);
  if (!b) return undefined;
  return {transform: `translate(${b.tx.toFixed(2)}px, ${b.ty.toFixed(2)}px) scale(${b.s.toFixed(5)})`, transformOrigin: '0 0'};
};

// ---- checks that need no timing: they name the shot and the field ----
export const transitionWarnings = (shots: readonly Shot[]): string[] => {
  const w: string[] = [];
  shots.forEach((s, i) => {
    const n = i + 1;
    const out = s.out as string | undefined;
    if (out !== undefined && !TRANSITIONS.includes(out as Transition)) w.push(`shot ${n} (out): "${out}" is not a transition; use ${TRANSITIONS.join(', ')}`);
    if (out && out !== 'cut' && i === shots.length - 1) w.push(`shot ${n} (out): "${out}" on the last shot has nothing to lead into`);
    if (s.outDir && out !== 'whip') w.push(`shot ${n} (outDir): only a whip has a direction`);
    const usesPoint = out === 'spotlight' || out === 'match' || out === 'pop_in';
    if (s.outPoint && !usesPoint) w.push(`shot ${n} (outPoint): only spotlight, match and pop_in use a point`);
    if (s.outPoint && s.outPoint.some((v) => !(v >= 0 && v <= 1))) w.push(`shot ${n} (outPoint): both numbers are fractions of the frame, 0 to 1`);
    if (usesPoint && !s.outPoint) w.push(`shot ${n} (out: ${out}): no outPoint, so it aims at the frame centre; give the actor's or prop's place as [x, y] fractions`);
    if (s.outSize !== undefined && out !== 'match') w.push(`shot ${n} (outSize): only match uses a size`);
    const c = s.camera;
    if (c) {
      const r = cameraResolve(c, s.dur);
      if (!['push', 'pull', 'hold'].includes(c.move)) w.push(`shot ${n} (camera.move): "${c.move}" is not push, pull or hold`);
      else if (r.move !== 'hold') {
        if (s.dur < CAMERA.minShot) w.push(`shot ${n} (camera): ${s.dur.toFixed(1)} s is under ${CAMERA.minShot} s; no ${r.move} on a short shot`);
        const rate = r.amount / r.span;
        if (rate < CAMERA.rateMin - 1e-9 || rate > CAMERA.rateMax + 1e-9) w.push(`shot ${n} (camera): ${(rate * 100).toFixed(1)}% a second; keep it 1 to 2.5% (change amount or until)`);
        if (r.amount < CAMERA.totalMin - 1e-9 || r.amount > CAMERA.totalMax + 1e-9) w.push(`shot ${n} (camera.amount): ${(r.amount * 100).toFixed(1)}% in total; keep it 4 to 14%`);
      }
      if (c.to && c.to.some((v) => !(v >= 0 && v <= 1))) w.push(`shot ${n} (camera.to): both numbers are fractions of the frame, 0 to 1`);
      if (s.template === 'studio' && !s.exhibits?.length) w.push(`shot ${n} (camera): the camera stays locked on the studio unless the shot is the exhibit alone`);
      if (s.template === 'chapter') w.push(`shot ${n} (camera): a chapter scroll does not take a camera move`);
      if (s.template === 'card' && (s as {push?: number}).push) w.push(`shot ${n} (camera): this photo card already has its own push; use one or the other`);
    }
  });
  const count = (k: Transition) => shots.filter((s) => s.out === k).length;
  if (count('fade_black') > CAMERA.maxFades) w.push(`${count('fade_black')} fade_black transitions; the limit is ${CAMERA.maxFades} per video (chapter ends only)`);
  if (count('dip_white') > CAMERA.maxDips) w.push(`${count('dip_white')} dip_white transitions; it is for flashbacks and rare`);
  const pulls = shots.filter((s) => s.camera?.move === 'pull').length;
  if (pulls > CAMERA.maxPulls) w.push(`${pulls} camera pulls; keep it to ${CAMERA.maxPulls} per video`);
  return w;
};
