import {PROP_NAMES, unknown} from '../library';
import {circle, line, mul, rad, shape, type V} from '../paint/brush';
import {PAINT} from '../paint/palette';

// Props drawn at a hand, turned along the forearm. Names and descriptions
// live in library/props.json; add the drawing here when you add one there.
export const drawProp = (ctx: CanvasRenderingContext2D, name: string, hand: V, fore: number, f: number, k: number) => {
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
    case 'goldBar':
      shape(ctx, [[-6 * f, 4], [58 * f, 4], [48 * f, -18], [4 * f, -18]], PAINT.gold, ink, 4);
      line(ctx, [[10 * f, -10], [40 * f, -10]], PAINT.yellow, 4);
      break;
    case 'scroll':
      shape(ctx, [[-4, -50], [34 * f, -50], [34 * f, 30], [-4, 30]], PAINT.paper, ink, 4);
      for (const y of [-34, -20, -6, 8]) line(ctx, [[4 * f, y], [26 * f, y]], ink, 3);
      break;
    case 'bond':
      shape(ctx, [[-4, -48], [44 * f, -48], [44 * f, 22], [-4, 22]], PAINT.cream, ink, 4);
      shape(ctx, [[2 * f, -42], [38 * f, -42], [38 * f, 16], [2 * f, 16]], PAINT.cream, PAINT.green, 3);
      for (const y of [-30, -20]) line(ctx, [[10 * f, y], [30 * f, y]], ink, 3);
      circle(ctx, [28 * f, 2], 8, PAINT.red, ink, 2);
      break;
    case 'ledger':
      shape(ctx, [[-30 * f, -30], [0, -24], [0, 18], [-30 * f, 12]], PAINT.paper, ink, 4);
      shape(ctx, [[0, -24], [30 * f, -30], [30 * f, 12], [0, 18]], PAINT.paper, ink, 4);
      for (const y of [-16, -6, 4]) {
        line(ctx, [[-24 * f, y - 2], [-6 * f, y]], PAINT.gray, 2);
        line(ctx, [[6 * f, y], [24 * f, y - 2]], PAINT.gray, 2);
      }
      break;
    case 'key':
      circle(ctx, [0, -14], 12, null, PAINT.gold, 6);
      line(ctx, [[0, -2], [0, 44]], PAINT.gold, 6);
      line(ctx, [[0, 32], [10 * f, 32]], PAINT.gold, 5);
      line(ctx, [[0, 42], [12 * f, 42]], PAINT.gold, 5);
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
      ctx.restore();
      throw unknown('prop', name, PROP_NAMES);
  }
  ctx.restore();
};
