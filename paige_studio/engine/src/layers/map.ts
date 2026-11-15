import {tone} from '../library';
import {drawObject} from '../paint/objects';
import {PAINT} from '../paint/palette';
import {drawText, popIn} from '../paint/scenery';
import type {MapLayer, MapTerrain, MapView, Theme} from '../schema';
import {COUNTRIES, countryOf, placeOf, type LonLat} from './places';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - (-2 * v + 2) ** 3 / 2);

type Bounds = [minLon: number, maxLon: number, minLat: number, maxLat: number];
const bounds = new WeakMap<object, Bounds>();
const boundsOf = (shape: LonLat[][]): Bounds => {
  let b = bounds.get(shape);
  if (!b) {
    b = [Infinity, -Infinity, Infinity, -Infinity];
    for (const [lon, lat] of shape[0]) {
      b[0] = Math.min(b[0], lon);
      b[1] = Math.max(b[1], lon);
      b[2] = Math.min(b[2], lat);
      b[3] = Math.max(b[3], lat);
    }
    bounds.set(shape, b);
  }
  return b;
};

type Proj = {x: (lon: number) => number; y: (lat: number) => number; lon0: number; width: number; w: number; h: number};

const viewAt = (l: MapLayer, lt: number, ldur: number, places?: Record<string, LonLat>): {center: LonLat; width: number} => {
  const resolve = (v: MapView) => ({center: placeOf(v.center, places), width: v.width});
  const from = l.view ? resolve(l.view.from) : {center: [10, 30] as LonLat, width: 360};
  if (!l.view?.to) return from;
  const to = resolve(l.view.to);
  const at = l.view.at ?? 0;
  const p = smooth(clamp01((lt - at) / Math.max(0.01, l.view.dur ?? ldur - at)));
  return {
    center: [from.center[0] + (to.center[0] - from.center[0]) * p, from.center[1] + (to.center[1] - from.center[1]) * p],
    width: Math.exp(Math.log(from.width) + (Math.log(to.width) - Math.log(from.width)) * p),
  };
};

// Equirectangular with the standard parallel at the view's centre, so a
// zoomed-in view of Europe isn't stretched sideways.
const projection = (center: LonLat, width: number, w: number, h: number): Proj => {
  const lat1 = Math.max(-60, Math.min(60, center[1]));
  const kx = w / width;
  const ky = kx / Math.cos((lat1 * Math.PI) / 180);
  return {x: (lon) => w / 2 + (lon - center[0]) * kx, y: (lat) => h / 2 - (lat - center[1]) * ky, lon0: center[0], width, w, h};
};

// The world is drawn up to three times side by side, so a view across the
// Pacific still shows land on both sides.
const copies = (p: Proj) => [-360, 0, 360].filter((o) => Math.abs(p.lon0 - o) < 180 + p.width);

const tracePolygon = (ctx: CanvasRenderingContext2D, p: Proj, shape: LonLat[][], off: number) => {
  for (const ring of shape) {
    ring.forEach(([lon, lat], i) => {
      const x = p.x(lon + off);
      const y = p.y(lat);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
  }
};

const visible = (p: Proj, b: Bounds, off: number) => {
  const x0 = p.x(b[0] + off);
  const x1 = p.x(b[1] + off);
  const y0 = p.y(b[3]);
  const y1 = p.y(b[2]);
  return x1 >= -20 && x0 <= p.w + 20 && y1 >= -20 && y0 <= p.h + 20;
};

const paintTerrain = (ctx: CanvasRenderingContext2D, p: Proj, terrain: MapTerrain, image: HTMLImageElement) => {
  const [west, south, east, north] = terrain.bounds;
  for (const off of copies(p)) {
    if (!visible(p, [west, east, south, north], off)) continue;
    const x = p.x(west + off);
    const y = p.y(north);
    ctx.drawImage(image, x, y, p.x(east + off) - x, p.y(south) - y);
  }
};

const fillCountries = (ctx: CanvasRenderingContext2D, p: Proj, list: typeof COUNTRIES, fill: string, line: string, lw: number) => {
  ctx.beginPath();
  for (const off of copies(p)) {
    for (const c of list) for (const s of c.shapes) if (visible(p, boundsOf(s), off)) tracePolygon(ctx, p, s, off);
  }
  ctx.fillStyle = fill;
  ctx.fill('evenodd');
  if (lw > 0) {
    ctx.strokeStyle = line;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
};

export const paintMap = (ctx: CanvasRenderingContext2D, l: MapLayer, w: number, h: number, lt: number, ldur: number, theme: Theme, places?: Record<string, LonLat>, terrainImage?: HTMLImageElement) => {
  const m = theme.map;
  const v = viewAt(l, lt, ldur, places);
  const p = projection(v.center, v.width, w, h);
  const card = {fill: theme.card.fill, line: theme.card.line, text: theme.card.text};
  // thinner borders when zoomed out to the whole world
  const lw = Math.max(2, Math.min(5, 3 * Math.sqrt(90 / v.width)));

  ctx.save();
  if (l.baseDesaturation && lt >= l.baseDesaturation.at) {
    const {at, dur, amount = 1} = l.baseDesaturation;
    const strength = clamp01(amount) * smooth(dur > 0 ? clamp01((lt - at) / dur) : 1);
    if (strength > 0) ctx.filter = `grayscale(${strength})`;
  }
  ctx.fillStyle = m.sea;
  ctx.fillRect(0, 0, w, h);
  // a faint grid of meridians and parallels every 15 degrees
  ctx.strokeStyle = m.glow;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let lon = -360; lon <= 360; lon += 15) {
    const x = p.x(lon);
    if (x > -5 && x < w + 5) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    const y = p.y(lat);
    if (y > -5 && y < h + 5) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
  }
  ctx.stroke();

  fillCountries(ctx, p, COUNTRIES, m.land, m.border, lw);
  if (l.terrain && terrainImage) {
    paintTerrain(ctx, p, l.terrain, terrainImage);
    if (l.terrain.modernBorders) fillCountries(ctx, p, COUNTRIES, 'transparent', m.border, lw);
  }
  ctx.restore();

  // Highlighted countries fill in like a paint bucket spreading from the middle.
  for (const hl of l.highlight ?? []) {
    const at = hl.at ?? 0;
    if (lt < at) continue;
    const list = hl.countries.map(countryOf);
    const grow = smooth(clamp01((lt - at) / 0.7));
    ctx.save();
    ctx.beginPath();
    for (const c of list) {
      let r = 0;
      for (const s of c.shapes) {
        const b = boundsOf(s);
        r = Math.max(r, Math.hypot(p.x(b[1]) - p.x(b[0]), p.y(b[2]) - p.y(b[3])));
      }
      for (const off of copies(p)) {
        ctx.moveTo(p.x(c.label[0] + off) + r * grow, p.y(c.label[1]));
        ctx.arc(p.x(c.label[0] + off), p.y(c.label[1]), Math.max(1, r * grow), 0, Math.PI * 2);
      }
    }
    ctx.clip();
    fillCountries(ctx, p, list, tone(hl.color, theme, m.highlight), m.border, lw);
    ctx.restore();
  }

  // shapes of the period: thin base lines first, then the named ones drawing themselves in
  for (const rg of l.regions ?? []) {
    if (rg.until !== undefined && lt >= rg.until) continue;
    const ring = (rr: [number, number][]) => rr.map(([lon, lat]) => [p.x(lon), p.y(lat)] as [number, number]);
    if (rg.base) {
      ctx.beginPath();
      for (const rr of rg.rings) ring(rr).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.strokeStyle = m.border;
      ctx.lineWidth = Math.max(1.5, lw * 0.6);
      ctx.stroke();
      continue;
    }
    const at = rg.at ?? 0;
    if (lt < at) continue;
    const dur = rg.dur ?? 1.2;
    const prog = smooth(clamp01((lt - at) / dur));
    const color = tone(rg.color, theme, m.highlight);
    if (prog >= 1) {
      ctx.save();
      ctx.globalAlpha = 0.38 * smooth(clamp01((lt - at - dur) / 0.5));
      ctx.beginPath();
      for (const rr of rg.rings) ring(rr).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.fillStyle = color;
      ctx.fill('evenodd');
      ctx.restore();
    }
    for (const [stroke, width] of [[PAINT.black, lw * 3.2], [color, lw * 1.6]] as [string, number][]) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (const rr of rg.rings) {
        const pts = ring(rr);
        const n = Math.max(2, Math.round(pts.length * prog));
        pts.slice(0, n).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      }
      ctx.stroke();
    }
    if (rg.label && prog >= 1) {
      let sx = 0, sy = 0, k = 0;
      for (const [x, y] of ring(rg.rings[0])) { sx += x; sy += y; k++; }
      popIn(ctx, sx / k, sy / k, lt - at - dur, () => drawText(ctx, {text: rg.label!, x: sx / k, y: sy / k, size: 50, box: true}, card));
    }
  }

  for (const r of l.routes ?? []) {
    const at = r.at ?? 0;
    if (lt < at) continue;
    const pts = [r.from, ...(r.via ?? []), r.to].map((q) => {
      const [lon, lat] = placeOf(q, places);
      // pick the copy of the point nearest the view centre
      const off = [-360, 0, 360].reduce((best, o) => (Math.abs(lon + o - p.lon0) < Math.abs(lon + best - p.lon0) ? o : best), 0);
      return [p.x(lon + off), p.y(lat)] as [number, number];
    });
    drawRoute(ctx, pts, smooth(clamp01((lt - at) / (r.dur ?? 1.5))), tone(r.color, theme, m.highlight2), r.bend ?? 0.2, r.ship, r.dashed);
  }

  for (const pin of l.pins ?? []) {
    const at = pin.at ?? 0;
    if (lt < at) continue;
    const [lon, lat] = placeOf(pin.place, places);
    const off = [-360, 0, 360].reduce((best, o) => (Math.abs(lon + o - p.lon0) < Math.abs(lon + best - p.lon0) ? o : best), 0);
    const x = p.x(lon + off);
    const y = p.y(lat);
    const drop = 1 - smooth(clamp01((lt - at) / 0.25));
    const py = y - drop * 90;
    drawPinIcon(ctx, pin.icon ?? 'pin', x, py, tone(pin.color, theme, m.highlight));
    // the label pops up once the pin has landed
    if (pin.label && lt >= at + 0.25) popIn(ctx, x, py - 112, lt - at - 0.25, () => drawText(ctx, {text: pin.label!, x, y: py - 98, size: 44, box: true}, card));
  }

  for (const lab of l.labels ?? []) {
    if (lt < (lab.at ?? 0)) continue;
    const [lon, lat] = placeOf(lab.place, places);
    const text = lab.text ?? (typeof lab.place === 'string' ? lab.place : '');
    popIn(ctx, p.x(lon), p.y(lat), lt - (lab.at ?? 0), () => drawText(ctx, {text, x: p.x(lon), y: p.y(lat) + 16, size: 46, color: m.label}));
  }
};

// The head of a pin: a plain dot on a stick, or an icon for the kind of event (battle, flag, crown, star).
const drawPinIcon = (ctx: CanvasRenderingContext2D, icon: string, x: number, py: number, color: string) => {
  x = Math.round(x);
  py = Math.round(py);
  ctx.lineCap = 'round';
  ctx.strokeStyle = PAINT.black;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x, py);
  ctx.lineTo(x, py - 48);
  ctx.stroke();
  const cy = py - 58;
  if (icon === 'battle') {
    // two crossed swords
    for (const s of [-1, 1]) {
      ctx.strokeStyle = PAINT.black;
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.moveTo(x - 26 * s, cy - 28);
      ctx.lineTo(x + 26 * s, cy + 28);
      ctx.stroke();
      ctx.strokeStyle = color;
      ctx.lineWidth = 6;
      ctx.stroke();
    }
  } else if (icon === 'flag') {
    ctx.beginPath();
    ctx.moveTo(x, cy + 24);
    ctx.lineTo(x, cy - 30);
    ctx.lineTo(x + 46, cy - 14);
    ctx.lineTo(x, cy + 4);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.stroke();
  } else if (icon === 'crown') {
    ctx.beginPath();
    ctx.moveTo(x - 28, cy + 18);
    ctx.lineTo(x - 28, cy - 18);
    ctx.lineTo(x - 14, cy - 2);
    ctx.lineTo(x, cy - 26);
    ctx.lineTo(x + 14, cy - 2);
    ctx.lineTo(x + 28, cy - 18);
    ctx.lineTo(x + 28, cy + 18);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.stroke();
  } else if (icon === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 11 : 27;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      ctx.lineTo(x + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(x, cy, 19, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.stroke();
  }
};

const drawRoute = (ctx: CanvasRenderingContext2D, pts: [number, number][], prog: number, color: string, bend: number, ship?: boolean, dashed?: boolean) => {
  // each leg bows a little, like a hand-drawn route
  const legs = pts.slice(1).map((b, i) => {
    const a = pts[i];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const nx = -(b[1] - a[1]) / (len || 1);
    const ny = (b[0] - a[0]) / (len || 1);
    const c: [number, number] = [(a[0] + b[0]) / 2 + nx * len * bend * -1, (a[1] + b[1]) / 2 + ny * len * bend * -1];
    return {a, b, c, len};
  });
  const total = legs.reduce((s, l) => s + l.len, 0) || 1;
  const path: [number, number][] = [];
  let walked = 0;
  for (const leg of legs) {
    const share = leg.len / total;
    const local = clamp01((prog - walked) / share);
    walked += share;
    if (local <= 0) break;
    const n = 30;
    for (let i = 0; i <= n * local; i++) {
      const k = i / n;
      path.push([
        (1 - k) ** 2 * leg.a[0] + 2 * (1 - k) * k * leg.c[0] + k ** 2 * leg.b[0],
        (1 - k) ** 2 * leg.a[1] + 2 * (1 - k) * k * leg.c[1] + k ** 2 * leg.b[1],
      ]);
    }
    if (local < 1) break;
  }
  if (path.length < 2) return;
  for (const [stroke, width] of [[PAINT.black, 16], [color, 8]] as [string, number][]) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.setLineDash(dashed ? [width * 2.2, width * 1.6] : []);
    ctx.beginPath();
    path.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  }
  ctx.setLineDash([]);
  const [hx, hy] = path[path.length - 1];
  const [bx, by] = path[Math.max(0, path.length - 3)];
  if (ship && prog < 1) {
    drawObject(ctx, {kind: 'ship', x: hx, y: hy + 10, scale: 0.16, flip: hx < bx}, 0, 1);
    return;
  }
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(Math.atan2(hy - by, hx - bx));
  ctx.beginPath();
  ctx.moveTo(16, 0);
  ctx.lineTo(-20, -18);
  ctx.lineTo(-20, 18);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = PAINT.black;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();
};
