import {PAINT} from '../paint/palette';
import type {RigState} from './animate';
import type {Look} from './looks';

type V = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]];
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k];

// Bone lengths at scale 1, in 1080p pixels. The figure is about 350 px tall.
export const BONES = {thigh: 72, shin: 68, torso: 105, neck: 12, head: 40, upper: 58, fore: 54, line: 9};

const line = (ctx: CanvasRenderingContext2D, pts: V[], color: string, width: number) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]);
  ctx.stroke();
};

const shape = (ctx: CanvasRenderingContext2D, pts: V[], fill: string, stroke: string, width: number) => {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (width > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
};

const circle = (ctx: CanvasRenderingContext2D, c: V, r: number, fill: string | null, stroke: string | null, width = 0) => {
  ctx.beginPath();
  ctx.arc(c[0], c[1], r, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke && width > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
};

// Where every joint is. Exported so templates can attach things (speech
// bubbles, labels) to a character's head or hand.
export const skeleton = (s: RigState) => {
  const f = s.facing;
  const k = s.scale;
  const P = s.pose;
  const limb = (deg: number, len: number): V => [Math.sin(rad(deg)) * f * len * k, Math.cos(rad(deg)) * len * k];
  const up = (deg: number, len: number): V => [Math.sin(rad(deg)) * f * len * k, -Math.cos(rad(deg)) * len * k];

  // Legs from a hip at (0, 0), then drop the hip so the lowest foot is on the ground.
  const kneeF0 = limb(P.hF, BONES.thigh);
  const footF0 = add(kneeF0, limb(P.hF + P.kF, BONES.shin));
  const kneeB0 = limb(P.hB, BONES.thigh);
  const footB0 = add(kneeB0, limb(P.hB + P.kB, BONES.shin));
  const hip: V = [s.x + s.shiver, s.ground - Math.max(footF0[1], footB0[1]) - s.lift];

  const neck = add(hip, up(P.lean, BONES.torso));
  const shoulder = add(hip, up(P.lean, BONES.torso * 0.9));
  const elbowF = add(shoulder, limb(P.lean + P.sF, BONES.upper));
  const handF = add(elbowF, limb(P.lean + P.sF + P.eF, BONES.fore));
  const elbowB = add(shoulder, limb(P.lean + P.sB, BONES.upper));
  const handB = add(elbowB, limb(P.lean + P.sB + P.eB, BONES.fore));
  const headC = add(neck, up(P.lean + P.head, BONES.neck + BONES.head));

  return {
    hip, neck, shoulder, headC,
    kneeF: add(hip, kneeF0), footF: add(hip, footF0),
    kneeB: add(hip, kneeB0), footB: add(hip, footB0),
    elbowF, handF, elbowB, handB,
    foreF: P.lean + P.sF + P.eF, foreB: P.lean + P.sB + P.eB,
    headAngle: P.lean + P.head,
    r: BONES.head * k,
  };
};

export const drawStickman = (ctx: CanvasRenderingContext2D, look: Look, s: RigState) => {
  const j = skeleton(s);
  const f = s.facing;
  const k = s.scale;
  const lw = BONES.line * k;
  const ink = look.line;
  const torsoUp: V = [Math.sin(rad(s.pose.lean)) * f, -Math.cos(rad(s.pose.lean))];
  const side: V = [-torsoUp[1], torsoUp[0]];

  if (look.outfit === 'cape') {
    shape(ctx, [
      add(j.shoulder, mul(side, -16 * k)), add(j.shoulder, mul(side, 16 * k)),
      add(j.hip, [-f * 34 * k, 60 * k]), add(j.hip, [-f * 78 * k, 70 * k]),
    ], look.outfitColor ?? PAINT.red, ink, 4 * k);
  }
  if (look.hair === 'long') {
    const hc = j.headC;
    shape(ctx, [
      add(hc, [-f * 10 * k, -j.r]), add(hc, [-f * j.r * 1.15, -j.r * 0.2]),
      add(hc, [-f * j.r * 1.1, j.r * 1.7]), add(hc, [f * j.r * 0.1, j.r * 1.2]),
    ], look.hairColor ?? PAINT.brown, ink, 4 * k);
  }

  line(ctx, [j.shoulder, j.elbowB, j.handB], ink, lw);
  line(ctx, [j.hip, j.kneeB, j.footB], ink, lw);
  line(ctx, [j.hip, j.kneeF, j.footF], ink, lw);
  line(ctx, [j.hip, j.neck], ink, lw);

  const oc = look.outfitColor ?? PAINT.navy;
  if (look.outfit === 'coat') {
    shape(ctx, [
      add(j.shoulder, mul(side, -19 * k)), add(j.shoulder, mul(side, 19 * k)),
      add(add(j.hip, mul(torsoUp, -28 * k)), mul(side, 27 * k)),
      add(add(j.hip, mul(torsoUp, -28 * k)), mul(side, -27 * k)),
    ], oc, ink, 5 * k);
  }
  if (look.outfit === 'dress' || look.outfit === 'robe') {
    const drop = look.outfit === 'dress' ? 100 : 128;
    const width = look.outfit === 'dress' ? 62 : 46;
    shape(ctx, [
      add(j.shoulder, mul(side, -15 * k)), add(j.shoulder, mul(side, 15 * k)),
      add(j.hip, [width * k, drop * k]), add(j.hip, [-width * k, drop * k]),
    ], oc, ink, 5 * k);
  }
  if (look.scarf) {
    line(ctx, [add(j.neck, mul(side, -15 * k)), add(j.neck, mul(side, 15 * k))], look.scarf, 13 * k);
    line(ctx, [j.neck, add(j.neck, [-f * 26 * k, 36 * k])], look.scarf, 11 * k);
  }

  // Head, drawn in its own rotated frame: +x is forward, -y is up.
  ctx.save();
  ctx.translate(j.headC[0], j.headC[1]);
  ctx.rotate(rad(j.headAngle) * f);
  ctx.scale(f, 1);
  drawHead(ctx, look, s, j.r, k);
  ctx.restore();

  line(ctx, [j.shoulder, j.elbowF, j.handF], ink, lw);
  if (s.hold.back) drawProp(ctx, s.hold.back, j.handB, j.foreB, f, k);
  if (s.hold.front) drawProp(ctx, s.hold.front, j.handF, j.foreF, f, k);
};

const drawHead = (ctx: CanvasRenderingContext2D, look: Look, s: RigState, r: number, k: number) => {
  const ink = look.line;
  if (look.hair === 'bun') circle(ctx, [-r * 0.75, -r * 0.65], r * 0.42, look.hairColor ?? PAINT.brown, ink, 4 * k);
  if (look.hair === 'wig') {
    for (const [x, y] of [[-r * 0.9, -r * 0.2], [-r * 0.95, r * 0.35], [-r * 0.85, r * 0.85]] as V[]) {
      circle(ctx, [x, y], r * 0.36, look.hairColor ?? PAINT.white, ink, 4 * k);
    }
  }
  circle(ctx, [0, 0], r, look.skin, ink, 6 * k);

  // eyes
  const eyes: V[] = [[r * 0.12, -r * 0.15], [r * 0.55, -r * 0.15]];
  for (const e of eyes) {
    if (s.eyes === 'closed') line(ctx, [add(e, [-6 * k, 0]), add(e, [6 * k, 0])], ink, 4 * k);
    else if (s.eyes === 'wide') {
      circle(ctx, e, 9 * k, PAINT.white, ink, 3 * k);
      circle(ctx, e, 4 * k, ink, null);
    } else circle(ctx, e, 5 * k, ink, null);
    if (s.eyes === 'angry') line(ctx, [add(e, [-8 * k, -14 * k]), add(e, [8 * k, -8 * k])], ink, 4 * k);
    if (s.eyes === 'sad') line(ctx, [add(e, [-8 * k, -8 * k]), add(e, [8 * k, -14 * k])], ink, 4 * k);
  }

  if (look.face?.includes('beard')) {
    shape(ctx, [[-r * 0.5, r * 0.6], [r * 0.85, r * 0.55], [r * 0.4, r * 1.25], [-r * 0.1, r * 1.15]], look.hairColor ?? PAINT.brown, ink, 4 * k);
  }

  // mouth
  const m: V = [r * 0.38, r * 0.45];
  const mouth = s.mouthOpen ? (s.mouth === 'shout' ? 'shout' : 'talk') : s.mouth;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4 * k;
  ctx.beginPath();
  if (mouth === 'smile') ctx.arc(m[0], m[1] - 10 * k, 13 * k, rad(30), rad(150));
  else if (mouth === 'frown') ctx.arc(m[0], m[1] + 10 * k, 12 * k, rad(210), rad(330));
  else if (mouth === 'line') {
    ctx.moveTo(m[0] - 10 * k, m[1]);
    ctx.lineTo(m[0] + 10 * k, m[1]);
  }
  ctx.stroke();
  if (mouth === 'o') circle(ctx, m, 7 * k, ink, null);
  if (mouth === 'talk') {
    ctx.beginPath();
    ctx.ellipse(m[0], m[1], 9 * k, 6 * k, 0, 0, Math.PI * 2);
    ctx.fillStyle = ink;
    ctx.fill();
  }
  if (mouth === 'shout') {
    ctx.beginPath();
    ctx.ellipse(m[0], m[1] + 2 * k, 12 * k, 10 * k, 0, 0, Math.PI * 2);
    ctx.fillStyle = ink;
    ctx.fill();
  }
  if (mouth === 'grin') {
    ctx.beginPath();
    ctx.moveTo(m[0] - 15 * k, m[1] - 4 * k);
    ctx.lineTo(m[0] + 15 * k, m[1] - 4 * k);
    ctx.arc(m[0], m[1] - 4 * k, 15 * k, 0, Math.PI);
    ctx.closePath();
    ctx.fillStyle = PAINT.white;
    ctx.fill();
    ctx.stroke();
  }

  for (const extra of look.face ?? []) {
    if (extra === 'mustache') line(ctx, [[r * 0.15, r * 0.3], [r * 0.4, r * 0.22], [r * 0.68, r * 0.3]], ink, 6 * k);
    if (extra === 'monocle') {
      circle(ctx, [r * 0.55, -r * 0.15], 12 * k, null, ink, 3 * k);
      line(ctx, [[r * 0.55, -r * 0.15 + 12 * k], [r * 0.45, r * 0.7]], ink, 2 * k);
    }
  }

  const hc = look.hatColor ?? PAINT.black;
  const t = -r * 0.82; // where a hat sits
  if (look.hat === 'tophat') {
    shape(ctx, [[-r * 1.05, t], [r * 1.05, t], [r * 1.05, t + 9 * k], [-r * 1.05, t + 9 * k]], hc, ink, 3 * k);
    shape(ctx, [[-r * 0.62, t], [r * 0.62, t], [r * 0.58, t - r * 1.15], [-r * 0.58, t - r * 1.15]], hc, ink, 3 * k);
    shape(ctx, [[-r * 0.62, t - 12 * k], [r * 0.62, t - 12 * k], [r * 0.61, t - 22 * k], [-r * 0.61, t - 22 * k]], PAINT.red, ink, 0);
  }
  if (look.hat === 'crown') {
    shape(ctx, [
      [-r * 0.7, t + 6 * k], [r * 0.7, t + 6 * k], [r * 0.78, t - r * 0.75], [r * 0.38, t - r * 0.3],
      [0, t - r * 0.85], [-r * 0.38, t - r * 0.3], [-r * 0.78, t - r * 0.75],
    ], hc, ink, 4 * k);
    circle(ctx, [0, t - r * 0.1], 6 * k, PAINT.red, null);
  }
  if (look.hat === 'tricorn') {
    shape(ctx, [[-r * 1.2, t + 4 * k], [r * 1.2, t + 4 * k], [r * 0.7, t - r * 0.7], [0, t - r * 0.4], [-r * 0.7, t - r * 0.7]], hc, ink, 3 * k);
  }
  if (look.hat === 'straw') {
    shape(ctx, [[-r * 1.5, t + 10 * k], [r * 1.5, t + 10 * k], [0, t - r * 0.95]], hc, ink, 4 * k);
  }
  if (look.hat === 'cap') {
    shape(ctx, [[-r * 0.95, t + 8 * k], [r * 1.35, t + 8 * k], [r * 0.7, t - r * 0.35], [-r * 0.8, t - r * 0.3]], hc, ink, 4 * k);
  }
  if (look.hat === 'helmet') {
    ctx.beginPath();
    ctx.arc(0, t + 14 * k, r * 1.02, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = hc;
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4 * k;
    ctx.stroke();
  }
  if (look.hat === 'turban') {
    ctx.beginPath();
    ctx.ellipse(0, t - r * 0.05, r * 0.95, r * 0.55, 0, 0, Math.PI * 2);
    ctx.fillStyle = hc;
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4 * k;
    ctx.stroke();
  }
  if (look.hat === 'bonnet') {
    ctx.beginPath();
    ctx.arc(-r * 0.1, -r * 0.1, r * 1.15, rad(150), rad(400));
    ctx.fillStyle = hc;
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4 * k;
    ctx.stroke();
  }
};

// Props drawn at a hand, turned along the forearm.
export const PROPS = ['moneybag', 'coin', 'banknote', 'scroll', 'sword', 'musket', 'cane', 'flag', 'quill', 'torch'] as const;

const drawProp = (ctx: CanvasRenderingContext2D, name: string, hand: V, fore: number, f: number, k: number) => {
  const ink = PAINT.black;
  ctx.save();
  ctx.translate(hand[0], hand[1]);
  ctx.scale(k, k);
  switch (name) {
    case 'moneybag':
      circle(ctx, [0, 34], 30, PAINT.tan, ink, 5);
      shape(ctx, [[-10, 0], [10, 0], [14, 8], [-14, 8]], PAINT.tan, ink, 4);
      ctx.fillStyle = PAINT.green;
      ctx.font = 'bold 38px "Patrick Hand"';
      ctx.textAlign = 'center';
      ctx.fillText('$', 0, 48);
      break;
    case 'coin':
      circle(ctx, [f * 8, -6], 17, PAINT.gold, ink, 4);
      break;
    case 'banknote':
      shape(ctx, [[-10, -20], [74 * f, -20], [74 * f, 18], [-10, 18]], PAINT.green, ink, 4);
      circle(ctx, [32 * f, -1], 10, PAINT.lime, ink, 3);
      break;
    case 'scroll':
      shape(ctx, [[-4, -50], [34 * f, -50], [34 * f, 30], [-4, 30]], PAINT.paper, ink, 4);
      for (const y of [-34, -20, -6, 8]) line(ctx, [[4 * f, y], [26 * f, y]], ink, 3);
      break;
    case 'quill':
      line(ctx, [[0, 0], [f * 30, -50]], PAINT.white, 9);
      line(ctx, [[0, 0], [f * 30, -50]], ink, 2);
      break;
    case 'sword':
    case 'musket':
    case 'cane':
    case 'flag':
    case 'torch': {
      // long things point along the forearm and past the hand
      const a = rad(fore);
      const dir: V = [Math.sin(a) * f, Math.cos(a)];
      if (name === 'sword') {
        line(ctx, [mul(dir, -14), mul(dir, 110)], PAINT.silver, 9);
        line(ctx, [[-dir[1] * 18, dir[0] * 18], [dir[1] * 18, -dir[0] * 18]], PAINT.gold, 8);
      }
      if (name === 'musket') {
        line(ctx, [mul(dir, -60), mul(dir, 60)], PAINT.brown, 12);
        line(ctx, [mul(dir, 60), mul(dir, 140)], ink, 6);
      }
      if (name === 'cane') line(ctx, [[0, -10], [f * 6, 150]], PAINT.brown, 8);
      if (name === 'flag' || name === 'torch') {
        line(ctx, [[0, 40], [0, -130]], PAINT.brown, 7);
        if (name === 'flag') shape(ctx, [[0, -130], [f * 90, -112], [0, -86]], PAINT.red, ink, 4);
        else {
          circle(ctx, [0, -140], 18, PAINT.orange, null);
          circle(ctx, [0, -136], 10, PAINT.yellow, null);
        }
      }
      break;
    }
    default:
      throw new Error(`Unknown prop "${name}". Known: ${PROPS.join(', ')}`);
  }
  ctx.restore();
};
