import world from '../../../library/maps/world.json';

// Country outlines from library/maps/world.json (Natural Earth, modern borders).
export type LL = [number, number];
type Country = {iso: string; name: string; shapes: LL[][][]};
export const COUNTRIES = (world as unknown as {countries: Country[]}).countries;

// The country's main landmass as an SVG path that fits a box `size` wide or tall, centred on (0, 0).
export const mascotPath = (iso: string, size: number) => {
  const country = COUNTRIES.find((c) => c.iso === iso);
  if (!country) throw new Error(`No country with ISO code "${iso}" in library/maps/world.json`);
  const area = (r: LL[]) => Math.abs(r.reduce((a, p, i) => a + p[0] * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * p[1], 0));
  const ring = country.shapes.map((poly) => poly[0]).sort((a, b) => area(b) - area(a))[0];
  const lat0 = ring.reduce((a, p) => a + p[1], 0) / ring.length;
  const k = Math.cos((lat0 * Math.PI) / 180);
  const pts = ring.map((p) => [p[0] * k, -p[1]] as LL);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const s = size / Math.max(x1 - x0, y1 - y0);
  const step = Math.max(1, Math.floor(pts.length / 220));
  const d =
    pts
      .filter((_, i) => i % step === 0)
      .map((p, i) => `${i ? 'L' : 'M'}${((p[0] - (x0 + x1) / 2) * s).toFixed(1)} ${((p[1] - (y0 + y1) / 2) * s).toFixed(1)}`)
      .join(' ') + ' Z';
  return {d, w: (x1 - x0) * s, h: (y1 - y0) * s};
};
