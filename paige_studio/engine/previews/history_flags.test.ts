import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {FLAGS, Flag, isFlag, type FlagName} from '../src/history/flags';

const names = Object.keys(FLAGS) as FlagName[];
assert.equal(names.length, 40);
assert.equal(names.filter(n => FLAGS[n].status === 'ok').length, 20);
assert.equal(names.filter(n => FLAGS[n].status === 'verify').length, 20);
const seen = new Set<string>();
for (const n of names) {
  const f = FLAGS[n];
  assert.ok(f.source.startsWith('http'), n + ' source');
  const [w, h] = f.ratio.split(':').map(Number);
  assert.ok(Math.abs(f.width / 100 - w / h) < 0.005, n + ' width matches ratio ' + f.ratio);
  const svg = renderToStaticMarkup(createElement(Flag, {name: n, mount: 'badge'}));
  assert.ok(svg.length > 40, n + ' draws');
  seen.add(svg);
  assert.ok(isFlag(n));
}
assert.equal(seen.size, 40, 'every flag draws differently');
assert.ok(!isFlag('XX'));
console.log('flags checks passed');
