import {CAST} from './Cast';
import {CAST_PACK} from './castPack';
import type {ChartSpec} from './Charts';

// Plain-word warnings for chart shots (T11). Pure, so `npm run beats` and the tests can both call it.
const known = (look: string) => (look.startsWith('pack:') ? Object.hasOwn(CAST_PACK, look.slice(5)) : Object.hasOwn(CAST, look));
export function chartWarnings(c: ChartSpec, where: string): string[] {
  const out: string[] = [], say = (s: string) => out.push(`${where}: chart "${c.type}" ${s}`);
  const nums = (list: number[], field: string) => { if (list.some((v) => typeof v !== 'number' || !Number.isFinite(v))) say(`${field} has a value that is not a number`); };
  const look = (l: string | undefined, field: string) => { if (l && !known(l)) say(`${field} look "${l}" is not in the cast`); };
  switch (c.type) {
    case 'bar': case 'hbar': case 'grouped': case 'stacked': case 'line': case 'area': case 'step': case 'multiples':
      if (!c.labels.length || !c.series.length) say('needs labels and at least one series');
      c.series.forEach((s, i) => { nums(s.values, `series[${i}]`); if (s.values.length !== c.labels.length) say(`series[${i}] has ${s.values.length} values for ${c.labels.length} labels`); });
      if (!c.unit && !c.yLabel && !c.xLabel) say('has unlabelled axes: give a unit, yLabel or xLabel');
      if (c.type === 'line' && c.series.length > 4) say(`has ${c.series.length} lines; four is the most that reads`);
      if (c.type === 'multiples' && c.series.length > 6) say(`has ${c.series.length} panels; only six are drawn`);
      if (c.series.length > 1 && c.type !== 'multiples' && c.series.some((s) => !s.name)) say('has more than one series, so each needs a name');
      break;
    case 'scatter': nums(c.points.flatMap((p) => [p.x, p.y]), 'points'); if (!c.xLabel || !c.yLabel) say('has unlabelled axes: give xLabel and yLabel'); break;
    case 'pie': case 'donut': case 'budget': case 'bill_split': case 'coin_split': case 'funnel': case 'pyramid': case 'coalition': case 'seats':
      nums(c.parts.map((p) => p.value), 'parts');
      if (c.parts.some((p) => p.value < 0)) say('has a negative part');
      if ((c.type === 'pie' || c.type === 'donut') && c.parts.length > 6) say(`has ${c.parts.length} slices; six is the most that reads`);
      if (c.type === 'seats') { const total = c.parts.reduce((a, p) => a + p.value, 0); if (c.parts.some((p) => !Number.isInteger(p.value))) say('seats must be whole numbers'); if (c.majority !== undefined && c.majority > total) say(`majority ${c.majority} is more than the ${total} seats`); if (total > 800) say(`has ${total} seats; more than 800 will not read`); }
      if (c.type === 'coalition' && c.majority === undefined) say('needs a majority');
      break;
    case 'waterfall': nums(c.steps.map((s) => s.value), 'steps'); if (!c.unit && !c.yLabel) say('has unlabelled axes: give a unit or yLabel'); break;
    case 'bullet': nums(c.items.flatMap((i) => [i.value, i.target]), 'items'); break;
    case 'margin': case 'ev_bar': nums(c.sides.map((s) => s.value), 'sides'); if (c.total !== undefined && c.sides[0].value + c.sides[1].value > c.total) say('sides add to more than the total'); if (c.need !== undefined && c.need > (c.total ?? c.sides[0].value + c.sides[1].value)) say('"need" is more than the total'); break;
    case 'slope': case 'swing': nums(c.items.flatMap((i) => [i.from, i.to]), 'items'); break;
    case 'table': c.rows.forEach((r, i) => { if (r.length !== c.columns.length) say(`row ${i + 1} has ${r.length} cells for ${c.columns.length} columns`); }); if (c.highlight && (c.highlight[0] >= c.rows.length || c.highlight[1] >= c.columns.length)) say('highlight is outside the table'); break;
    case 'turnout': if (!(c.value >= 0 && c.value <= 100)) say('value must be between 0 and 100'); break;
    case 'gauge': if (c.value < (c.min ?? 0) || c.value > (c.max ?? 100)) say('value is outside min and max'); break;
    case 'debt_clock': nums([c.from, c.to], 'from/to'); break;
    case 'cash_pile': case 'gold_stack': case 'block_scale': nums(c.items.map((i) => i.value), 'items'); if (c.items.some((i) => i.value <= 0)) say('items must be above 0'); if (c.type !== 'block_scale' && c.per !== undefined && Math.max(...c.items.map((i) => i.value)) / c.per > 400) say('would draw more than 400 bundles; raise "per"'); break;
    case 'pay_gap': if (!(c.ratio >= 1)) say('ratio must be 1 or more'); if (c.ratio > 400) say('ratio is above 400; only 400 figures are drawn'); break;
    case 'basket': nums(c.items.flatMap((i) => [i.from, i.to]), 'items'); if (c.items.some((i) => i.from === 0)) say('an item has a "from" price of 0'); break;
    case 'shrinking_dollar': if (!(c.value > 0 && c.value <= 1)) say('value is what one dollar is worth now, between 0 and 1'); break;
    case 'web': case 'org': case 'flowchart': case 'cycle': case 'steps': case 'network': {
      const ids = new Set(c.nodes.map((n) => n.id));
      if (ids.size !== c.nodes.length) say('has two nodes with the same id');
      (c.links ?? []).forEach((l, i) => { if (!ids.has(l.from) || !ids.has(l.to)) say(`links[${i}] points at a node that does not exist`); });
      c.nodes.forEach((n, i) => { look(n.look, `nodes[${i}]`); if ((n.x === undefined) !== (n.y === undefined)) say(`nodes[${i}] needs both x and y, or neither`); });
      if (c.nodes.length > 12) say(`has ${c.nodes.length} nodes; twelve is the most that reads`);
      break; }
    case 'tug_of_war': look(c.left.look, 'left'); look(c.right.look, 'right'); nums([c.left.pull, c.right.pull], 'pull'); break;
    case 'dominoes': if (c.labels.length < 2 || c.labels.length > 9) say('needs 2 to 9 labels'); break;
    case 'bridge': nums([...c.load.map((p) => p.value), c.limit], 'load/limit'); break;
    case 'timeline': if (c.events.length > 12) say(`has ${c.events.length} events; twelve is the most`); break;
    case 'before_after': break;
    case 'said': c.columns.forEach((s, i) => look(s.look, `columns[${i}]`)); if (c.columns.length > 4) say('has more than four speakers'); break;
    case 'cast_board': c.people.forEach((s, i) => look(s.look, `people[${i}]`)); if (c.people.length > 12) say('has more than twelve people'); break;
  }
  return out;
}
