import {EXTERIOR_MARKS, isExterior} from './exteriorRecipes';
import {isRoom, roomMarks} from './roomRecipes';
import {EXT_GROUND, INT_GROUND} from './Sets';
import {easeInOut, H, W} from './theme';
import type {LonLat, MapShot, MapView} from './types';

// Automatic placement of on-screen text. Pure functions, used by the drawing code (Studio.tsx, Scene.tsx) and by
// the layout check (layout.ts), so the picture and the check always agree. The beat sheet never places text.

type Any = Record<string, any>;
export type Box = {name?: string; x0: number; y0: number; x1: number; y1: number; from: number; to: number};
export const MARGIN = 60; // letters stay at least this far inside the frame edge

// Width estimates err wide: caps carry letter spacing (0.08 em) and wide capitals.
export const textW = (text: string, size: number, caps: boolean) => text.length * size * (caps ? 0.72 : 0.5);
export const textBox = (name: string, text: string, x: number, y: number, size: number, caps: boolean, from: number, to: number): Box => {
  const w = textW(text, size, caps);
  return {name, x0: x - w / 2, y0: y - size * 0.85, x1: x + w / 2, y1: y + size * (caps ? 0.12 : 0.3), from, to};
};
export const boxesOverlap = (a: Box, b: Box, pad = 6) => a.from < b.to && b.from < a.to && a.x0 < b.x1 - pad && b.x0 < a.x1 - pad && a.y0 < b.y1 - pad && b.y0 < a.y1 - pad;

// ---------- studio ----------
// Host keeps her slot (left). One exhibit zone to her right; pills live in a fixed area under it.
export const STUDIO_CX = 1200; // where the exhibit art is drawn (Studio.tsx CX)
export const STUDIO_CY = 520;
export const ZONE = {x0: 690, x1: 1830, cx: 1260, dx: 60, w: 1140, top: 70, bottom: 930}; // dx = ZONE.cx - STUDIO_CX
export const HOST_RIGHT = 600;
export const PILL_H = 62;
export const pillW = (text: string) => 48 + text.length * 19.5;

export const wrapLabel = (text: string, maxW: number, size: number) => {
  for (let sz = size; sz >= 32; sz *= 0.92) {
    const maxChars = Math.max(4, Math.floor(maxW / (sz * 0.5)));
    const lines: string[] = [];
    let cur = '';
    for (const w of text.split(/\s+/)) {
      if (cur && (cur + ' ' + w).length > maxChars) {
        lines.push(cur);
        cur = w;
      } else cur = cur ? cur + ' ' + w : w;
    }
    if (cur) lines.push(cur);
    if (lines.length <= 2 && lines.every((l) => l.length <= maxChars)) return {lines, size: sz};
  }
  return {lines: [text], size: 32};
};
// Fit text inside a card: wrap to maxW at `size`, then shrink (down to `floor`) until it takes at most maxLines lines.
// Text that already fits on one line comes back unchanged.
export const fitWrap = (text: string, maxW: number, size: number, caps = false, floor = 34, maxLines = 3) => {
  const words = text.split(/\s+/).filter(Boolean);
  let sz = size;
  for (;;) {
    const lines: string[] = [];
    let cur = '';
    for (const w of words) {
      if (cur && textW(cur + ' ' + w, sz, caps) > maxW) {
        lines.push(cur);
        cur = w;
      } else cur = cur ? cur + ' ' + w : w;
    }
    if (cur) lines.push(cur);
    const ok = lines.every((l) => textW(l, sz, caps) <= maxW);
    if ((ok && lines.length <= maxLines) || sz <= floor) return {lines, size: sz};
    sz = Math.max(floor, sz * 0.92);
  }
};

export const ICON_SCALE = (n: number) => (n <= 2 ? 1 : n === 3 ? 0.85 : 0.7);
export const iconColumn = (n: number) => Math.min(520, ZONE.w / Math.max(1, n));
// Where each exhibit's art ends (absolute y), so the pill stack can sit directly under it.
export const exhibitBottom = (e: Any): number => {
  const C = STUDIO_CY;
  switch (e.kind) {
    case 'tv': return C - 40 + 250 + 122 + 6;
    case 'prop': return e.label ? C + 322 : C + 290;
    case 'chart': return e.unit ? C + 415 : C + 360;
    case 'count': return C + 130;
    case 'document': return C + 375;
    case 'newspaper': return e.caption ? C + 360 : C + 314;
    case 'phone': return C + 330;
    case 'diagram': return C + 262;
    case 'poll': return C + 245;
    case 'board': return C + 245;
    case 'icons': return C + 30 + 210 + 56 + 14;
    case 'compare': return C + (e.panels?.some((x: Any) => x.lines?.length) ? 270 : 110) * exhibitFit(e) + 14;
    case 'mascots': return C + 290;
    case 'word': return wordBox(e, 0, 1).y1 + 6;
    case 'guest': return C + 180;
    default: return C + 320;
  }
};

// Pill positions from the whole list, never from time, so a pill stays where it first appeared. The stack sits
// directly under the lowest exhibit (22 px gap), centred on the exhibit zone.
export const pillPositions = (pills: {text: string}[], exhibits: Any[] = []): {x: number; y: number; s: number}[] => {
  const rowsPer = 2;
  const cols: number[][] = [];
  pills.forEach((_, i) => {
    const c = Math.floor(i / rowsPer);
    (cols[c] ??= []).push(i);
  });
  const widths = cols.map((c) => Math.max(...c.map((i) => pillW(pills[i].text))));
  const gap = 30;
  const total = widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, cols.length - 1);
  const s = Math.min(1, ZONE.w / Math.max(1, total));
  const bottom = exhibits.length ? Math.max(...exhibits.map(exhibitBottom)) : 780;
  const nRows = Math.min(rowsPer, pills.length);
  const step = PILL_H + 10;
  const y0 = Math.min(bottom + 22 + PILL_H / 2, 1056 - PILL_H / 2 - Math.max(0, nRows - 1) * step);
  const out: {x: number; y: number; s: number}[] = [];
  let x = ZONE.cx - (total * s) / 2;
  cols.forEach((c, ci) => {
    c.forEach((i, r) => out[i] = {x: x + (widths[ci] * s) / 2, y: y0 + r * step, s});
    x += (widths[ci] + gap) * s;
  });
  return out;
};
export const pillBox = (text: string, p: {x: number; y: number; s: number}, from: number, to: number): Box => ({name: `pill "${text}"`, x0: p.x - (pillW(text) * p.s) / 2, x1: p.x + (pillW(text) * p.s) / 2, y0: p.y - (PILL_H / 2) * p.s, y1: p.y + (PILL_H / 2) * p.s, from, to});

// A `word` exhibit wraps onto up to 3 lines and shrinks until it fits the zone (drawn centred on STUDIO_CX, then shifted by ZONE.dx).
export const WORD_W = 1100;
export const wrapWord = (text: string, sub?: string) => {
  const words = text.trim().split(/\s+/);
  let size = 112;
  let lines: string[] = [text];
  for (; size >= 52; size -= 6) {
    const maxChars = Math.floor(WORD_W / (size * 0.72));
    lines = [];
    let cur = '';
    for (const w of words) {
      if (cur && (cur + ' ' + w).length > maxChars) {
        lines.push(cur);
        cur = w;
      } else cur = cur ? cur + ' ' + w : w;
    }
    if (cur) lines.push(cur);
    if (lines.length <= 3 && lines.every((l) => l.length <= maxChars)) break;
  }
  size = Math.max(52, size);
  const subSize = 40;
  const lh = size * 1.08;
  const height = lines.length * lh + (sub ? subSize * 1.5 : 0);
  const top = STUDIO_CY - height / 2;
  const maxLine = Math.max(...lines.map((l) => l.length));
  const width = Math.max(maxLine * size * 0.72, sub ? textW(sub, subSize, false) : 0);
  return {lines, size, subSize, lh, top, height, width};
};
export const wordBox = (e: Any, from: number, to: number): Box => {
  const g = wrapWord(e.text, e.sub);
  return {name: `word "${e.text}"`, x0: STUDIO_CX + ZONE.dx - g.width / 2, x1: STUDIO_CX + ZONE.dx + g.width / 2, y0: g.top, y1: g.top + g.height, from, to};
};
// Wide exhibits shrink about the zone centre.
export const exhibitWidth = (e: Any): number => {
  const n = (e.panels ?? e.items ?? []).length;
  if (e.kind === 'compare') return n * 530 - 70;
  if (e.kind === 'icons') return iconColumn(n) * n;
  if (e.kind === 'mascots') return Math.min(520, 1000 / Math.max(1, n)) * Math.max(0, n - 1) + 420;
  return 0;
};
export const exhibitFit = (e: Any) => {
  const w = exhibitWidth(e);
  return w > ZONE.w - 40 ? (ZONE.w - 40) / w : 1;
};

// ---------- scene ----------
export const sceneGeom = (s: Any) => {
  const set = s.set ?? {};
  const room = isRoom(set);
  const interior = room || set.kind === 'interior';
  return {interior, ground: interior ? INT_GROUND : EXT_GROUND, base: 0.95 * (set.kind === 'interior' ? 1.18 : 1), marks: room ? roomMarks(set.kind) : isExterior(set) ? EXTERIOR_MARKS : ({} as Any)};
};
export const sceneHeadAt = (s: Any, a: Any, t: number) => {
  const g = sceneGeom(s);
  const mark = typeof a.at === 'string' && a.at.startsWith('mark:') ? g.marks[a.at.slice(5)] : undefined;
  const sit = a.sit ?? mark?.sit;
  const x0 = mark?.x ?? a.x ?? 960;
  const x = [...(a.keys ?? [])].filter((k: Any) => k.x !== undefined && k.at <= t).sort((p: Any, q: Any) => p.at - q.at).reduce((_x: number, k: Any) => k.x, x0);
  const sc = (a.scale ?? 1) * g.base * (a.back ? 0.74 : 1);
  const ground = (a.back ? g.ground - 110 : g.ground) - (sit ? 96 + 50 * sc : 0);
  return {x, top: ground - 440 * sc, y: ground - 326 * sc, r: 62 * sc};
};
export const sayBox = (s: Any, q: Any): Box | null => {
  const a = (s.actors ?? [])[q.actor];
  if (!a) return null;
  const h = sceneHeadAt(s, a, q.at);
  return textBox(`spoken line "${q.text}"`, q.text, Math.max(260, Math.min(W - 260, h.x)), h.top - 26, 54, false, q.at, q.until ?? s.dur);
};

export type PlacedLabel = {x: number; y: number; size: number; caps: boolean; from: number; to: number; ok: boolean; box: Box};
// One stack: line 2 and 3 directly under line 1 (gap 1.25 x the font size). Stack top about y 130 in rooms (below the
// ceiling trim) and y 90 outdoors. Busy walls behind it are fine: the outline keeps the letters readable.
const CAPTION = 50, SUBLINE = 42, HEADLINE = 100;
const ROWS = (interior: boolean, headline: boolean) => {
  const top = interior ? 130 : 90;
  const s0 = headline ? HEADLINE : CAPTION;
  const y0 = top + 0.85 * s0;
  const y1 = y0 + 1.25 * SUBLINE + (headline ? 6 : 0);
  return [y0, y1, y1 + 1.25 * SUBLINE];
};
const STACK_X = [960, 700, 1220, 480, 1440, 300, 1620];

// One centred caption stack in the top band: first label on line 1, the next under it (smaller), a third under that.
// The stack shifts left or right as a block when the centre is covered. A label tied to an actor (`actor`) sits above
// that actor's head. At most 3 labels live at once; a 4th replaces the oldest. Label x/y are never used.
export const placeLabels = (s: Any): PlacedLabel[] => {
  const labels: Any[] = s.labels ?? [];
  if (!labels.length) return [];
  const dur: number = s.dur;
  const g = sceneGeom(s);
  const actors: Any[] = s.actors ?? [];
  const order = labels.map((_, i) => i).sort((a, b) => (labels[a].at ?? 0) - (labels[b].at ?? 0) || a - b);
  const date: string | undefined = s.date ?? s.spotlight?.to;
  const fixed: Box[] = [];
  if (date) fixed.push({name: 'date tag', x0: 30, y0: 26, x1: 64 + date.length * 17, y1: 74, from: 0, to: dur});
  for (const q of s.says ?? []) {
    const b = sayBox(s, q);
    if (b) fixed.push(b);
  }
  const headline = labels.some((l) => l.caps);
  const rows = ROWS(g.interior, headline);
  const headsIn = (from: number): Box[] =>
    actors.flatMap((a, n) => [from, (from + dur) / 2, dur].map((t) => {
      const h = sceneHeadAt(s, a, t);
      return {name: `head of actor ${n}`, x0: h.x - h.r - 8, y0: h.y - h.r - 8, x1: h.x + h.r + 8, y1: h.y + h.r + 8, from: 0, to: 1};
    }));
  const run = (cx: number) => {
    const placed: PlacedLabel[] = [];
    const slots: (number | undefined)[] = [undefined, undefined, undefined];
    const at = (j: number) => placed[slots[j]!];
    let fails = 0;
    let capsUsed = false;
    for (const i of order) {
      const l = labels[i];
      const from: number = l.at ?? 0;
      const tied = l.actor !== undefined && actors[l.actor];
      let k = -1;
      if (!tied) {
        for (let j = 0; j < 3; j++) if (slots[j] !== undefined && placed[slots[j]!].to <= from) slots[j] = undefined;
        if (slots.every((x) => x !== undefined)) {
          let old = 0;
          for (let j = 1; j < 3; j++) if (placed[slots[j]!].from < placed[slots[old]!].from) old = j;
          placed[slots[old]!].to = from;
          (slots as unknown[])[old] = undefined;
        }
        k = slots.findIndex((x) => x === undefined);
      }
      const wantCaps = !!(l.caps && !capsUsed && (tied || k === 0));
      if (wantCaps) capsUsed = true;
      // letter sizes are fixed by the engine (caption 50, lines under it 42, headline 100); only a too-wide line shrinks
      let size = wantCaps ? HEADLINE : tied || k === 0 ? CAPTION : SUBLINE;
      const maxW = W - 2 * MARGIN;
      const f = wantCaps ? 0.72 : 0.5;
      if (l.text.length * size * f > maxW) size = Math.max(32, maxW / (l.text.length * f));
      const w = textW(l.text, size, wantCaps);
      const clampX = (x: number) => Math.max(MARGIN + w / 2, Math.min(W - MARGIN - w / 2, x));
      let x = clampX(cx);
      let y = rows[Math.max(0, k)];
      if (tied) {
        const h = sceneHeadAt(s, actors[l.actor], from);
        x = clampX(h.x);
        y = Math.max(size, h.top - 22);
      }
      const box = textBox(`label "${l.text}"`, l.text, x, y, size, wantCaps, from, dur);
      const live = placed.filter((p) => p && p.to > from).map((p) => ({...p.box, to: p.to}));
      const bad = [...live, ...fixed, ...headsIn(from)].some((o) => boxesOverlap(box, o, 4));
      const out = box.x0 < MARGIN - 1 || box.x1 > W - MARGIN + 1 || box.y0 < 8 || box.y1 > H - MARGIN + 20;
      const ok = !bad && !out;
      if (!ok) fails++;
      placed[i] = {x, y, size, caps: wantCaps, from, to: dur, ok, box};
      if (k >= 0) slots[k] = i;
    }
    return {placed, fails};
  };
  let best: ReturnType<typeof run> | null = null;
  for (const cx of STACK_X) {
    const r = run(cx);
    if (!best || r.fails < best.fails) best = r;
    if (!r.fails) break;
  }
  return best!.placed;
};

// ---------- map ----------
// Map lettering (pin names, marker names, free labels, spoken words) is drawn at its longitude and latitude, then nudged
// by the engine so no text lands on text, on a pin or marker, on the date tag or on Paige, and nothing leaves the
// frame. The map moves slowly under the lettering, so every candidate is judged at the start, middle and end of the shot.
export const viewAt = (v: MapShot['view'], k: number): MapView => {
  if (!v.to) return v.from;
  const e = easeInOut(k) * 0.35 + k * 0.65; // nearly linear: a steady creep, soft at both ends
  return {
    center: [v.from.center[0] + (v.to.center[0] - v.from.center[0]) * e, v.from.center[1] + (v.to.center[1] - v.from.center[1]) * e],
    width: v.from.width * (v.to.width / v.from.width) ** e,
  };
};
export const projector = (v: MapView, stretch = 1, pw = W) => {
  const s = pw / v.width; // pixels per degree (plate carree, like the terrain image); stretch makes a degree of latitude taller
  return (p: LonLat): [number, number] => [pw / 2 + (p[0] - v.center[0]) * s, H / 2 - (p[1] - v.center[1]) * s * stretch];
};

const MAP_SAMPLES = [0, 0.5, 1];
type MapItem = {key: string; text: string; size: number; caps: boolean; anchor: 'start' | 'end' | 'middle'; place: LonLat; ox: number; oy: number; at: number; to: number; near: boolean};
export type MapPlaced = {key: string; text: string; dx: number; dy: number; size: number; ok: boolean; boxes: Box[]};

export const mapTextPlan = (pane: Any, pw: number, dur: number, full = true, raw = false): {placed: MapPlaced[]; fixed: Box[][]} => {
  const view: MapShot['view'] = pane.view;
  const prs = MAP_SAMPLES.map((k) => projector(viewAt(view, k), view.stretch, pw));
  const items: MapItem[] = [];
  const add = (key: string, text: string, size: number, caps: boolean, anchor: MapItem['anchor'], place: LonLat, ox: number, oy: number, at: number, to: number, near: boolean) => items.push({key, text, size, caps, anchor, place, ox, oy, at, to, near});
  (pane.pins ?? []).forEach((p: Any, i: number) => { if (p.label) add(`pin${i}`, p.label, 58, false, p.side === 'left' ? 'end' : 'start', p.place, p.side === 'left' ? -38 : 38, -34, p.at + 0.12, dur, true); });
  (pane.markers ?? []).forEach((m: Any, i: number) => { if (m.label) add(`mk${i}`, m.label, 52, false, m.side === 'left' ? 'end' : 'start', m.place, m.side === 'left' ? -56 : 56, 18, m.at + 0.12, dur, true); });
  (pane.labels ?? []).forEach((l: Any, i: number) => add(`lb${i}`, l.text, l.size ?? (l.caps ? 88 : 62), !!l.caps, 'middle', l.place, 0, 0, l.at, dur, false));
  (pane.events ?? []).forEach((e: Any, i: number) => { if (e.kind === 'say') add(`ev${i}`, e.text ?? '', 60, false, 'middle', e.place, 0, 0, e.at, e.until ?? dur, false); });
  // things the lettering must stay off: every pin and marker, the date tag, Paige's head and shoulders (bottom right)
  const date: string | undefined = full ? (pane.spotlight?.to ?? pane.date) : undefined;
  const fixed: Box[][] = prs.map((pr) => {
    const out: Box[] = [];
    (pane.pins ?? []).forEach((p: Any, i: number) => { const [x, y] = pr(p.place); out.push({name: `pin ${i}`, x0: x - 34, x1: x + 34, y0: y - 92, y1: y + 6, from: p.at, to: dur}); });
    (pane.markers ?? []).forEach((m: Any, i: number) => { const [x, y] = pr(m.place); out.push({name: `marker ${i}`, x0: x - 46, x1: x + 46, y0: y - 52, y1: y + 46, from: m.at, to: dur}); });
    if (date) out.push({name: 'date tag', x0: 30, y0: 26, x1: 64 + date.length * 17, y1: 74, from: 0, to: dur});
    if (full && pane.host) out.push({name: 'host', x0: 1480, y0: 600, x1: W, y1: H, from: 0, to: dur});
    return out;
  });
  const placed: MapPlaced[] = [];
  const order = items.map((_, i) => i).sort((a, b) => items[a].at - items[b].at || a - b);
  for (const n of order) {
    const it = items[n];
    let size = it.size;
    if (textW(it.text, size, it.caps) > pw - 2 * MARGIN) size = Math.max(32, (pw - 2 * MARGIN) / (it.text.length * (it.caps ? 0.72 : 0.5)));
    const w = textW(it.text, size, it.caps);
    const half = it.anchor === 'start' ? w / 2 : it.anchor === 'end' ? -w / 2 : 0;
    const boxAt = (s: number, dx: number, dy: number) => {
      const [px, py] = prs[s](it.place);
      return textBox(`${it.key} "${it.text}"`, it.text, px + it.ox + half + dx, py + it.oy + dy, size, it.caps, it.at, it.to);
    };
    const fails = (dx: number, dy: number) => {
      let f = 0;
      MAP_SAMPLES.forEach((_, s) => {
        const b = boxAt(s, dx, dy);
        if (b.x0 < MARGIN - 1 || b.x1 > pw - MARGIN + 1 || b.y0 < 40 || b.y1 > H - 40) f++;
        else if ([...fixed[s], ...placed.filter(Boolean).map((p) => p.boxes[s])].some((o) => boxesOverlap(b, o, 4))) f++;
      });
      return f;
    };
    const h = size * 1.05;
    const dxs = [0];
    if (it.anchor !== 'middle') dxs.push(-Math.sign(it.ox) * (2 * Math.abs(it.ox) + w)); // flip to the other side of the pin
    MAP_SAMPLES.forEach((_, s) => { const b = boxAt(s, 0, 0); if (b.x0 < MARGIN) dxs.push(MARGIN - b.x0); if (b.x1 > pw - MARGIN) dxs.push(pw - MARGIN - b.x1); });
    for (const d of [150, 300, 450]) dxs.push(d, -d);
    const dys = [0, -1, 1, -2, 2, -3, 3].map((k) => k * h).filter((d) => !it.near || Math.abs(d) <= 2.2 * h);
    const cands = dys.flatMap((dy) => dxs.map((dx) => ({dx, dy}))).sort((a, b) => Math.abs(a.dx) * 0.6 + Math.abs(a.dy) - (Math.abs(b.dx) * 0.6 + Math.abs(b.dy)));
    let best = {dx: 0, dy: 0, f: Infinity};
    if (!raw) for (const c of cands) { const f = fails(c.dx, c.dy); if (f < best.f) best = {...c, f}; if (!f) break; }
    else best = {dx: 0, dy: 0, f: fails(0, 0)};
    placed[n] = {key: it.key, text: it.text, dx: best.dx, dy: best.dy, size, ok: best.f === 0, boxes: MAP_SAMPLES.map((_, s) => boxAt(s, best.dx, best.dy))};
  }
  return {placed: placed.filter(Boolean), fixed};
};
export const placeMapText = (pane: Any, pw: number, dur: number, full = true): Record<string, MapPlaced> => Object.fromEntries(mapTextPlan(pane, pw, dur, full).placed.map((p) => [p.key, p]));
