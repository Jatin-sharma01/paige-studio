import {OBJECT_NAMES, unknown} from '../library';
import type {SceneObject} from '../schema';
import {circle, line, shape} from './brush';
import {PAINT} from './palette';
import {FONT} from './scenery';

const ink = PAINT.black;
const rect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string, lw = 6) =>
  shape(ctx, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, ink, lw);
const word = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, fill = ink) => {
  ctx.font = `${size}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  ctx.textAlign = 'left';
};

// Each object is drawn with its bottom centre at (0, 0), growing upwards.
const DRAW: Record<string, (ctx: CanvasRenderingContext2D, o: SceneObject) => void> = {
  bank: (ctx, o) => {
    rect(ctx, -260, -40, 520, 40, PAINT.silver); // steps
    rect(ctx, -230, -80, 460, 40, PAINT.silver);
    for (let i = 0; i < 5; i++) rect(ctx, -200 + i * 92, -300, 36, 220, PAINT.white, 5);
    rect(ctx, -230, -340, 460, 40, PAINT.white);
    shape(ctx, [[-250, -340], [250, -340], [0, -420]], PAINT.white, ink, 6);
    word(ctx, o.label ?? 'BANK', 0, -306, 34);
  },
  palace: (ctx) => {
    rect(ctx, -240, -260, 480, 260, PAINT.cream);
    for (const x of [-320, 240]) {
      rect(ctx, x, -360, 80, 360, PAINT.cream);
      shape(ctx, [[x - 10, -360], [x + 90, -360], [x + 40, -440]], PAINT.red, ink, 6);
    }
    shape(ctx, [[-240, -260], [240, -260], [0, -330]], PAINT.red, ink, 6);
    rect(ctx, -50, -130, 100, 130, PAINT.brown);
    for (const x of [-180, -110, 80, 150]) rect(ctx, x, -200, 40, 56, PAINT.ice, 4);
    line(ctx, [[0, -330], [0, -420]], ink, 5);
    shape(ctx, [[0, -420], [60, -404], [0, -388]], PAINT.gold, ink, 4);
  },
  house: (ctx) => {
    rect(ctx, -110, -160, 220, 160, PAINT.cream);
    shape(ctx, [[-130, -160], [130, -160], [0, -260]], PAINT.maroon, ink, 6);
    rect(ctx, -30, -90, 60, 90, PAINT.brown, 5);
    rect(ctx, 40, -130, 44, 40, PAINT.ice, 4);
  },
  factory: (ctx) => {
    rect(ctx, -280, -200, 560, 200, PAINT.maroon);
    for (const x of [-230, -120, -10]) shape(ctx, [[x, -200], [x + 110, -200], [x + 110, -280]], PAINT.maroon, ink, 6);
    rect(ctx, 150, -380, 50, 180, PAINT.gray);
    rect(ctx, 220, -340, 44, 140, PAINT.gray);
    for (const [x, y, r] of [[180, -410, 26], [210, -450, 32], [250, -495, 38]]) circle(ctx, [x, y], r, PAINT.silver, ink, 4);
    for (const x of [-220, -120, -20, 80]) rect(ctx, x, -120, 54, 50, PAINT.yellow, 4);
  },
  ship: (ctx) => {
    shape(ctx, [[-260, -110], [260, -110], [200, 0], [-200, 0]], PAINT.brown, ink, 6);
    line(ctx, [[-240, -80], [240, -80]], PAINT.gold, 6);
    for (const [x, h] of [[-90, 330], [70, 380]]) {
      line(ctx, [[x, -110], [x, -110 - h]], ink, 8);
      shape(ctx, [[x - 90, -150 - h * 0.15], [x + 90, -150 - h * 0.15], [x + 75, -120 - h * 0.55], [x - 75, -120 - h * 0.55]], PAINT.white, ink, 5);
      shape(ctx, [[x - 70, -130 - h * 0.6], [x + 70, -130 - h * 0.6], [x + 58, -110 - h * 0.9], [x - 58, -110 - h * 0.9]], PAINT.white, ink, 5);
    }
    shape(ctx, [[70, -490], [130, -478], [70, -466]], PAINT.red, ink, 4);
  },
  chest: (ctx, o) => {
    if (o.open !== false) {
      for (const [x, y] of [[-60, -130], [-10, -145], [40, -132], [-35, -150], [15, -160]]) circle(ctx, [x, y], 26, PAINT.gold, ink, 4);
      shape(ctx, [[-120, -120], [120, -120], [110, -210], [-110, -210]], PAINT.brown, ink, 6);
    }
    rect(ctx, -120, -120, 240, 120, PAINT.brown);
    rect(ctx, -120, -90, 240, 18, PAINT.gold, 4);
    rect(ctx, -16, -100, 32, 36, PAINT.gold, 4);
    if (o.open === false) shape(ctx, [[-120, -120], [120, -120], [100, -170], [-100, -170]], PAINT.brown, ink, 6);
  },
  goldPile: (ctx) => {
    const bar = (x: number, y: number) => {
      shape(ctx, [[x - 50, y], [x + 50, y], [x + 38, y - 34], [x - 38, y - 34]], PAINT.gold, ink, 4);
      line(ctx, [[x - 22, y - 20], [x + 22, y - 20]], PAINT.yellow, 4);
    };
    for (const x of [-100, 0, 100]) bar(x, 0);
    for (const x of [-50, 50]) bar(x, -34);
    bar(0, -68);
  },
  coinStack: (ctx, o) => {
    const n = Math.max(1, Math.min(6, o.count ?? 3));
    for (let s = 0; s < n; s++) {
      const h = 3 + s * 2;
      for (let i = 0; i < h; i++) {
        ctx.beginPath();
        ctx.ellipse(-((n - 1) * 35) + s * 70, -12 - i * 16, 30, 11, 0, 0, Math.PI * 2);
        ctx.fillStyle = PAINT.gold;
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4;
        ctx.stroke();
      }
    }
  },
  table: (ctx) => {
    rect(ctx, -210, -150, 420, 28, PAINT.brown);
    for (const x of [-190, 166]) rect(ctx, x, -122, 24, 122, PAINT.brown, 5);
  },
  vault: (ctx) => {
    rect(ctx, -180, -360, 360, 360, PAINT.gray);
    circle(ctx, [0, -180], 150, PAINT.silver, ink, 7);
    circle(ctx, [0, -180], 34, PAINT.gray, ink, 5);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      line(ctx, [[Math.cos(a) * 34, -180 + Math.sin(a) * 34], [Math.cos(a) * 100, -180 + Math.sin(a) * 100]], ink, 8);
    }
  },
  cannon: (ctx) => {
    shape(ctx, [[-130, -110], [150, -150], [160, -110], [-120, -70]], PAINT.gray, ink, 6);
    circle(ctx, [-40, -50], 50, PAINT.brown, ink, 6);
    circle(ctx, [-40, -50], 10, ink, null);
  },
  tree: (ctx) => {
    rect(ctx, -22, -150, 44, 150, PAINT.brown, 5);
    for (const [x, y, r] of [[-60, -210, 70], [60, -210, 70], [0, -270, 85]]) circle(ctx, [x, y], r, PAINT.green, ink, 6);
  },
  launchRail: (ctx) => {
    for (const x of [-260, -160, -60, 40, 140, 240]) {
      shape(ctx, [[x-38, 0], [x-6, -22], [x+46, -22], [x+16, 0]], '#957052', ink, 3);
    }
    shape(ctx, [[-300, -13], [294, -13], [310, -28], [-284, -28]], '#bc946c', ink, 4);
  },
  launchDolly: (ctx) => {
    circle(ctx, [-39, -9], 8, '#575452', ink, 3);
    circle(ctx, [39, -9], 8, '#575452', ink, 3);
    rect(ctx, -56, -24, 112, 12, '#8c6b4d', 3);
  },
  plateCamera: (ctx) => {
    for(const x of [-80,4,75]) line(ctx,[[0,-142],[x,0]],'#765b43',10);
    rect(ctx,-65,-214,116,74,'#54483f',5);
    shape(ctx,[[-56,-202],[-28,-188],[-28,-157],[-56,-150]],'#88745d',ink,3);
    for(const y of [-190,-177,-164]) line(ctx,[[-54,y],[-30,y+3]],'#c0a580',2);
    rect(ctx,-87,-189,35,35,'#8f7658',4);
    circle(ctx,[-89,-171],15,'#71828b',ink,4);
    line(ctx,[[35,-144],[88,-117],[76,-96]],'#493e37',4);
    circle(ctx,[73,-94],7,'#65554a',ink,2);
  },
  pocketWatch: (ctx) => {
    circle(ctx,[0,-58],51,'#977447',ink,4);
    circle(ctx,[0,-58],43,'#eae0c3','#ac8a53',3);
    rect(ctx,-8,-120,16,12,'#b79259',3);
    for(let mark=0;mark<12;mark++){
      const angle=mark*Math.PI/6;
      line(ctx,[[Math.sin(angle)*33,-58-Math.cos(angle)*33],[Math.sin(angle)*37,-58-Math.cos(angle)*37]],'#665746',2);
    }
    line(ctx,[[0,-90],[0,-58],[21,-49]],'#563d34',3);
  },
  earlyFlyer: (ctx) => {
    line(ctx, [[-145, -8], [155, -8]], '#68452f', 9);
    line(ctx, [[-142, -9], [-99, -52], [108, -54], [150, -9]], '#68452f', 6);
    line(ctx, [[-101, -65], [-206, -78], [-225, -104]], '#68452f', 6);
    line(ctx, [[122, -67], [220, -78], [225, -145]], '#68452f', 6);
    shape(ctx, [[207, -149], [238, -157], [234, -82], [211, -81]], '#cfb786', ink, 4);
    shape(ctx, [[-248, -97], [-195, -103], [-171, -120], [-233, -117]], '#e7d5ad', ink, 4);
    shape(ctx, [[-166, -50], [124, -51], [171, -76], [-129, -79]], '#c7ad7c', ink, 4);
    shape(ctx, [[-58, -83], [-24, -82], [9, -71], [69, -69], [72, -59], [-35, -62]], '#465256', ink, 3);
    circle(ctx, [-64, -81], 11, '#b28e70', ink, 3);
    line(ctx, [[-76, -86], [-53, -90]], '#403e38', 6);
    for (const x of [-128, -66, 20, 93, 131]) {
      line(ctx, [[x, -56], [x+12, -152]], '#695443', 5);
    }
    line(ctx, [[-128, -56], [-54, -152], [20, -56], [105, -152]], '#8a7861', 2);
    shape(ctx, [[-177, -141], [126, -145], [181, -166], [-132, -174]], '#f5e5bc', ink, 5);
    line(ctx, [[-164, -144], [121, -148]], '#a68965', 3);
  },
};

export const objectPosition = (o: SceneObject, ground: number, t: number): [number, number] => {
  let {x, y = ground} = o;
  for (const move of o.moves ?? []) {
    if (t < move.at) break;
    const progress = move.dur > 0 ? Math.min(1, (t-move.at)/move.dur) : 1;
    const eased = progress*progress*(3-2*progress);
    x += (move.x-x)*eased;
    y += (move.y-y)*eased;
  }
  return [x, y];
};

export const drawObject = (ctx: CanvasRenderingContext2D, o: SceneObject, ground: number, t: number) => {
  if (t < (o.at ?? 0)) return;
  const draw = DRAW[o.kind];
  if (!draw) throw unknown('object', o.kind, OBJECT_NAMES);
  // pops in with a quick grow over 0.2 s
  const pop = Math.min(1, (t - (o.at ?? 0)) / 0.2);
  const s = (o.scale ?? 1) * (o.at ? 0.6 + 0.4 * pop : 1);
  ctx.save();
  ctx.translate(...objectPosition(o, ground, t));
  ctx.scale(o.flip ? -s : s, s);
  draw(ctx, o);
  ctx.restore();
};
