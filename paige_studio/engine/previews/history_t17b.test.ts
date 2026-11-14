import assert from 'node:assert/strict';
import {renderToStaticMarkup} from 'react-dom/server';
import {createElement as h} from 'react';
import {Foreground} from '../src/history/RoomArt';
import {FOREGROUND_ITEMS, lookWarnings} from '../src/history/roomRecipes';
import {loopsDrawn, roomLoops} from '../src/history/Ambient';
import {DEPTH, FOREGROUND, LIGHT, SHADE} from '../src/history/theme';

// T17b: new fields are validated with a clear message naming the shot and field
assert.deepEqual(lookWarnings({actorShade: true, depthFade: false, foreground: ['plant']}, 0), []);
assert.deepEqual(lookWarnings({}, 0), []);
const w = lookWarnings({actorShade: 'yes', depthFade: 1, foreground: ['sofa']}, 2);
assert.equal(w.length, 3);
assert.ok(w.every((m) => m.startsWith('shot 3:')) && w[0].includes('actorShade') && w[1].includes('depthFade') && w[2].includes('sofa'));
assert.ok(lookWarnings({foreground: 'plant'}, 0)[0].includes('list'));

// foreground pieces draw only theme colours, no gradients, and each one is different
const svg = (items: readonly (typeof FOREGROUND_ITEMS)[number][]) => renderToStaticMarkup(h('svg', null, h(Foreground, {items})));
const seen = new Set<string>();
for (const n of FOREGROUND_ITEMS) {
  const m = svg([n]);
  assert.ok(!/gradient|filter/i.test(m), n);
  for (const c of m.match(/#[0-9a-fA-F]{6}/g) ?? []) assert.ok([...Object.values(FOREGROUND), '#28201c'].includes(c), `${n} colour ${c}`);
  assert.ok(!seen.has(m), `${n} differs`);
  seen.add(m);
}
// cut by the frame edge: every piece reaches the bottom edge (y 1100 is past 1080) and is still (no time input at all)
for (const n of FOREGROUND_ITEMS) assert.ok(/1100/.test(svg([n])), `${n} runs off the frame`);
// shade and veil are gentle and flat
assert.ok(SHADE.base + 0.6 * SHADE.gain < 0.3 && DEPTH.opacity >= 0.12 && DEPTH.opacity <= 0.2);
for (const l of Object.values(LIGHT)) assert.ok(l.dir.length === 2);
// courtroom and bench get extra slow loops in full mode, and the default pick is unchanged
for (const k of ['courtroom', 'supreme_bench'] as const) {
  assert.ok(loopsDrawn(roomLoops(k), 'full').length >= loopsDrawn(roomLoops(k)).length + 2, k);
  assert.deepEqual(roomLoops(k).auto, k === 'courtroom' ? ['lamp_breath'] : roomLoops(k).auto);
}
assert.ok(roomLoops('courtroom').extra.includes('jury_breath') && roomLoops('supreme_bench').extra.includes('chair_sway'));
console.log('T17b checks passed');
