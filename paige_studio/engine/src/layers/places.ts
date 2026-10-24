import world from '../../../library/maps/world.json';
import placesJson from '../../../library/maps/places.json';

export type LonLat = [number, number];
type Country = {name: string; long: string; iso: string; continent: string; label: LonLat; shapes: LonLat[][][]};

export const COUNTRIES = (world as unknown as {countries: Country[]}).countries;
const PLACES = (placesJson as unknown as {places: [string, number, number, string, number, number][]}).places;

const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

const countryIndex = new Map<string, Country>();
for (const c of COUNTRIES) for (const k of [c.name, c.long, c.iso]) countryIndex.set(fold(k), c);

const placeIndex = new Map<string, LonLat>();
for (const [name, lon, lat, iso] of PLACES) {
  // the list is sorted most important first, so the first "Lima" is Peru's
  if (!placeIndex.has(fold(name))) placeIndex.set(fold(name), [lon, lat]);
  if (!placeIndex.has(fold(`${name}, ${iso}`))) placeIndex.set(fold(`${name}, ${iso}`), [lon, lat]);
}

export const countryOf = (name: string): Country => {
  const c = countryIndex.get(fold(name));
  if (!c) throw new Error(`Unknown country "${name}". Use the modern name or ISO code from library/maps/world.json, e.g. "Spain" or "ESP".`);
  return c;
};

// A place by name: the video's own places first, then countries, then cities.
// "Lima, PER" picks a city in one country when the name is shared.
export const placeOf = (p: string | LonLat, extra?: Record<string, LonLat>): LonLat => {
  if (Array.isArray(p)) return p;
  if (extra?.[p]) return extra[p];
  const k = fold(p);
  const c = countryIndex.get(k);
  if (c) return c.label;
  const hit = placeIndex.get(k);
  if (hit) return hit;
  const near = [...placeIndex.keys()].filter((n) => n.startsWith(k.slice(0, 3))).slice(0, 8);
  throw new Error(
    `Unknown place "${p}". Add it to "places" in scenes.json as "${p}": [lon, lat], or use a city or country from library/maps.` +
      (near.length ? ` Similar names: ${near.join(', ')}` : ''),
  );
};
