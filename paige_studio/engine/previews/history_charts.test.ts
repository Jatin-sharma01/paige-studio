import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {chartWarnings} from '../src/history/chartChecks';
import {ChartArt, CHART_TYPES, fmt, niceMax, type ChartSpec} from '../src/history/Charts';
import {samples} from './history_charts';

test('there is one sample per chart type and each draws at the start, middle and end', () => {
  assert.deepEqual(samples.map((s) => s.type), [...CHART_TYPES]);
  assert.equal(CHART_TYPES.length, 47);
  for (const chart of samples) for (const t of [0, 1.1, 9]) {
    const out = renderToStaticMarkup(createElement('svg', null, createElement(ChartArt, {chart, t, id: 'x'})));
    assert.doesNotMatch(out, /NaN|undefined|Infinity/, `${chart.type} at ${t}`);
    if (t === 9) assert.match(out, /<(?:path|rect|circle)\b/, chart.type);
  }
});

test('the samples are clean', () => {
  for (const chart of samples) assert.deepEqual(chartWarnings(chart, 'shot 1'), [], chart.type);
});

test('mistakes are named with the shot, the chart type and the field', () => {
  const cases: [ChartSpec, string][] = [
    [{type: 'pie', parts: [1, 2, 3, 4, 5, 6, 7].map((v) => ({label: `p${v}`, value: v}))}, '7 slices'],
    [{type: 'bar', labels: ['a', 'b'], series: [{values: [1, 2]}]}, 'unlabelled axes'],
    [{type: 'bar', unit: '%', labels: ['a', 'b'], series: [{values: [1]}]}, '1 values for 2 labels'],
    [{type: 'line', unit: '%', labels: ['a'], series: [{name: 'x', values: [Number.NaN]}]}, 'not a number'],
    [{type: 'grouped', unit: '%', labels: ['a'], series: [{values: [1]}, {values: [2]}]}, 'each needs a name'],
    [{type: 'scatter', points: [{x: 1, y: 1}]}, 'unlabelled axes'],
    [{type: 'seats', majority: 500, parts: [{label: 'a', value: 100}]}, 'majority 500 is more than the 100 seats'],
    [{type: 'ev_bar', sides: [{label: 'a', value: 300}, {label: 'b', value: 300}], total: 538}, 'more than the total'],
    [{type: 'table', columns: ['a', 'b'], rows: [['1']]}, 'row 1 has 1 cells'],
    [{type: 'turnout', value: 140}, 'between 0 and 100'],
    [{type: 'shrinking_dollar', fromLabel: 'a', toLabel: 'b', value: 55}, 'between 0 and 1'],
    [{type: 'web', nodes: [{id: 'a', label: 'a', look: 'pack:nobody'}], links: [{from: 'a', to: 'z'}]}, 'does not exist'],
    [{type: 'web', nodes: [{id: 'a', label: 'a', look: 'pack:nobody'}]}, 'look "pack:nobody"'],
    [{type: 'cash_pile', per: 1, items: [{label: 'a', value: 900}]}, '400 bundles'],
    [{type: 'timeline', events: [...Array(13)].map((_, i) => ({date: `${i}`, label: 'x'}))}, '13 events'],
  ];
  for (const [chart, needle] of cases) { const w = chartWarnings(chart, 'shot 9'); assert.ok(w.some((x) => x.startsWith(`shot 9: chart "${chart.type}"`) && x.includes(needle)), `${chart.type}: ${needle} in ${JSON.stringify(w)}`); }
});

test('numbers are written the way a person would', () => {
  assert.equal(fmt(45, '$bn'), '$45bn');
  assert.equal(fmt(-245, '$bn'), '-$245bn');
  assert.equal(fmt(16_100_000_000_000, '$'), '$16,100,000,000,000');
  assert.equal(fmt(8.14, '%'), '8.1%');
  assert.equal(fmt(270), '270');
  assert.deepEqual([0.9, 45, 250, 700, 16.1].map(niceMax), [1, 60, 400, 800, 20]);
});
