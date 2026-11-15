import {PAINT} from '../paint/palette';
import type {RigState} from './animate';
import type {Look} from '../library';
import {drawProp} from './props';

import {add, circle, line, mul, rad, shape, type V} from '../paint/brush';

// Bone lengths at scale 1, in 1080p pixels. The figure is about 350 px tall.
export const BONES = {thigh: 72, shin: 68, torso: 105, neck: 12, head: 40, upper: 58, fore: 54, line: 9};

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
  if (look.hair === 'ponytail') {
    const hc = j.headC;
    const hcol = look.hairColor ?? PAINT.brown;
    // the tail, tied high at the back of the head and swinging down behind it
    shape(ctx, [
      add(hc, [-f * j.r * 0.8, -j.r * 0.55]),
      add(hc, [-f * j.r * 1.2, -j.r * 0.4]),
      add(hc, [-f * j.r * 1.45, j.r * 0.15]),
      add(hc, [-f * j.r * 1.38, j.r * 0.85]),
      add(hc, [-f * j.r * 1.15, j.r * 0.3]),
      add(hc, [-f * j.r * 0.9, -j.r * 0.05]),
    ], hcol, ink, 4 * k);
    // hair tie
    circle(ctx, add(hc, [-f * j.r * 1.06, -j.r * 0.4]), j.r * 0.15, PAINT.red, ink, 3 * k);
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
  if (look.hair === 'ponytail') {
    const hcol = look.hairColor ?? PAINT.brown;
    // hair pulled back over the top, with a side-swept fringe ending above the front eye
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.04, rad(165), rad(330));
    ctx.quadraticCurveTo(r * 0.72, -r * 0.42, r * 0.32, -r * 0.56);
    ctx.quadraticCurveTo(-r * 0.05, -r * 0.66, -r * 0.4, -r * 0.5);
    ctx.quadraticCurveTo(-r * 0.72, -r * 0.3, -r * 0.82, r * 0.25);
    ctx.closePath();
    ctx.fillStyle = hcol;
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4 * k;
    ctx.stroke();
  }

  // eyes
  const eyes: V[] = [[r * 0.12, -r * 0.15], [r * 0.55, -r * 0.15]];
  for (const e of eyes) {
    if (s.eyes === 'closed') line(ctx, [add(e, [-6 * k, 0]), add(e, [6 * k, 0])], ink, 4 * k);
    else if (s.eyes === 'wide') {
      circle(ctx, e, 9 * k, PAINT.white, ink, 3 * k);
      circle(ctx, e, 4 * k, ink, null);
    } else circle(ctx, e, 5 * k, ink, null);
    if (s.eyes === 'angry' && s.brows === 'none') line(ctx, [add(e, [-8 * k, -14 * k]), add(e, [8 * k, -8 * k])], ink, 4 * k);
    if (s.eyes === 'sad' && s.brows === 'none') line(ctx, [add(e, [-8 * k, -8 * k]), add(e, [8 * k, -14 * k])], ink, 4 * k);
  }

  // brows: [x, y] of the inner and outer end per eye, relative to the eye
  const browY = (look.face?.includes('glasses') ? -16 : -12) * k; // above the rims when the look wears glasses
  const shapes: Record<string, [number, number, number, number][]> = {
    flat: [[-8, 0, 8, 0], [-8, 0, 8, 0]],
    raised: [[-8, -6, 8, -9], [-8, -9, 8, -6]],
    angry: [[-8, -5, 8, 3], [-8, 3, 8, -5]],
    sad: [[-8, 3, 8, -5], [-8, -5, 8, 3]],
    worried: [[-8, 2, 8, -6], [-8, -6, 8, 2]],
    skeptical: [[-8, 1, 8, 1], [-8, -10, 8, -7]],
  };
  const brow = shapes[s.brows];
  if (brow) {
    eyes.forEach((e, i) => {
      const [x0, y0, x1, y1] = brow[i];
      line(ctx, [add(e, [x0 * k, browY + y0 * k]), add(e, [x1 * k, browY + y1 * k])], ink, 4 * k);
    });
  }

  if (look.face?.includes('beard')) {
    shape(ctx, [[-r * 0.5, r * 0.6], [r * 0.85, r * 0.55], [r * 0.4, r * 1.25], [-r * 0.1, r * 1.15]], look.hairColor ?? PAINT.brown, ink, 4 * k);
  }

  // mouth: the expression when closed; an opening that follows the voice when talking
  const m: V = [r * 0.38, r * 0.45];
  const open = s.mouthOpen;
  if (open > 0.08) {
    const wide = s.mouth === 'grin' || s.mouth === 'smile' || s.mouth === 'shout';
    ctx.beginPath();
    ctx.ellipse(m[0], m[1] + 1 * k, (wide ? 12 : 9) * k + 3 * k * open, 2.5 * k + (s.mouth === 'shout' ? 13 : 9) * k * open, 0, 0, Math.PI * 2);
    ctx.fillStyle = ink;
    ctx.fill();
  } else {
    const mouth = s.mouth;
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
  }

  for (const extra of look.face ?? []) {
    if (extra === 'mustache') line(ctx, [[r * 0.15, r * 0.3], [r * 0.4, r * 0.22], [r * 0.68, r * 0.3]], ink, 6 * k);
    if (extra === 'monocle') {
      circle(ctx, [r * 0.55, -r * 0.15], 12 * k, null, ink, 3 * k);
      line(ctx, [[r * 0.55, -r * 0.15 + 12 * k], [r * 0.45, r * 0.7]], ink, 2 * k);
    }
    if (extra === 'glasses') {
      const gr = 8 * k;
      circle(ctx, [eyes[0][0], eyes[0][1]], gr, null, ink, 3 * k);
      circle(ctx, [eyes[1][0], eyes[1][1]], gr, null, ink, 3 * k);
      line(ctx, [[eyes[0][0] + gr, eyes[0][1]], [eyes[1][0] - gr, eyes[1][1]]], ink, 2.5 * k);
      line(ctx, [[eyes[0][0] - gr, eyes[0][1]], [-r * 0.55, -r * 0.1]], ink, 2 * k);
    }
    if (extra === 'blush') {
      // Two soft pink circles on the cheeks
      circle(ctx, [r * 0.0, r * 0.25], 8 * k, '#ffb0b0', null);
      circle(ctx, [r * 0.65, r * 0.2], 8 * k, '#ffb0b0', null);
    }
  }

  const hc = look.hatColor ?? PAINT.black;
  const t = -r * 0.9; // where a hat sits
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

