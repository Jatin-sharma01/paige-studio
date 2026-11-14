import {CAST} from './Cast';
import {CAST_PACK} from './castPack';
import {shapeOf} from './MapLayers';
import type {LonLat, MapPaneBody, MapShot} from './types';

// Plain-word warnings for the T10 map layers. Pure, so `npm run beats` and the tests can both call it.
// `where` names the shot ("shot 12"); each warning names the field.
export function mapWarnings(shot: MapShot, where: string): string[] {
  const out: string[] = [];
  const pane = (p: MapPaneBody, side: string) => {
    const at = `${where}${side}`;
    if (!p.terrain && !p.plan) out.push(`${at}: map has no terrain and no plan`);
    const b = p.terrain?.bounds;
    const inside = (q: LonLat) => !b || (q[0] >= b[0] && q[0] <= b[2] && q[1] >= b[1] && q[1] <= b[3]);
    const place = (q: LonLat | undefined, field: string) => { if (q && !inside(q)) out.push(`${at}: ${field} at ${q[0]}, ${q[1]} is outside the terrain`); };
    for (const id of Object.keys(p.election?.values ?? {})) if (!shapeOf(id)) out.push(`${at}: election id "${id}" has no outline (US postal code, "US-NY", a unit such as "DE-BY", a group such as "FR:Occitanie", or a three-letter country code)`);
    const tally = p.election?.tally;
    if (tally) {
      if (tally.sides.length < 1 || tally.sides.length > 2) out.push(`${at}: election tally needs one or two sides, has ${tally.sides.length}`);
      const sum = tally.sides.reduce((a, s) => a + s.votes, 0);
      if (tally.total !== undefined && sum > tally.total) out.push(`${at}: election tally votes add to ${sum}, more than total ${tally.total}`);
      if (tally.need !== undefined && tally.need > (tally.total ?? sum)) out.push(`${at}: election tally "need" ${tally.need} is more than the total`);
    }
    (p.flows ?? []).forEach((f, i) => { if (f.points.length < 2) out.push(`${at}: flows[${i}] needs at least two points`); if (f.dur <= 0) out.push(`${at}: flows[${i}] needs a dur above 0`); f.points.forEach((q) => place(q, `flows[${i}] point`)); });
    (p.borders ?? []).forEach((f, i) => { if (f.points.length < 2) out.push(`${at}: borders[${i}] needs at least two points`); });
    const numbers = (p.markers ?? []).filter((m) => m.kind === 'number');
    (p.markers ?? []).forEach((m, i) => { place(m.place, `markers[${i}]`); if (m.kind === 'number' && m.n === undefined) out.push(`${at}: markers[${i}] is a number marker without "n"`); });
    if (p.sequence && numbers.length < 2) out.push(`${at}: sequence needs at least two number markers`);
    (p.lettering ?? []).forEach((l, i) => { if (!l.place && !l.along) out.push(`${at}: lettering[${i}] needs a place or an along path`); if (l.along && l.along.length < 2) out.push(`${at}: lettering[${i}] along needs at least two points`); place(l.place, `lettering[${i}]`); });
    (p.chips ?? []).forEach((c, i) => { place(c.place, `chips[${i}]`); const name = c.look.replace(/^pack:/, ''); if (!(c.look.startsWith('pack:') ? Object.hasOwn(CAST_PACK, name) : Object.hasOwn(CAST, name))) out.push(`${at}: chips[${i}] look "${c.look}" is not in the cast`); });
    if (p.plan?.wall && p.plan.wall.length < 3) out.push(`${at}: plan wall needs at least three corners`);
  };
  pane(shot, '');
  if (shot.split) pane({terrain: shot.terrain, ...shot.split}, ' (right half)');
  return out;
}
