import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {createElement, type ReactElement} from 'react';
import {Internals} from 'remotion';
import {renderToStaticMarkup} from 'react-dom/server';
import {schemaIssues} from '../src/history/authoring';
import schema from '../schema/beatsheet.schema.json';
import {Card} from '../src/history/Card';
import {Studio} from '../src/history/Studio';
import {collectCredits, imageSize, sizeWarnings, treatmentWarnings} from '../src/history/treatmentChecks';
import type {Shot, StudioShot} from '../src/history/types';
import {FIXTURES} from './history_treatments_data';

(globalThis as {localStorage?: unknown}).localStorage ??= {getItem: () => null, setItem() {}, removeItem() {}}; // Remotion reads it while resolving the video config
// Remotion's Img needs the composition contexts (timeline, hooks flag, a resolved video config); this builds the smallest set that renders markup.
const meta = {width: 1920, height: 1080, fps: 30, durationInFrames: 300, props: {}, defaultCodec: null, defaultOutName: null, defaultVideoImageFormat: null, defaultPixelFormat: null, defaultProResProfile: null, defaultSampleRate: null};
const inComposition = (el: ReactElement) => {
  const manager = {compositions: [{id: 'test', defaultProps: {}, component: () => null}], canvasContent: {type: 'composition', compositionId: 'test'}, currentCompositionMetadata: meta, currentAssetMetadata: null} as never;
  const timeline = {frame: {}, playing: false, rootId: 'test', playbackRate: 1, imperativePlaying: {current: false}, setPlaybackRate() {}, audioAndVideoTags: {current: []}} as never;
  return renderToStaticMarkup(createElement(Internals.CanUseRemotionHooksProvider, null, createElement(Internals.TimelineContext.Provider, {value: timeline}, createElement(Internals.CompositionManager.Provider, {value: manager}, createElement(Internals.VideoProvider, null, el)))));
};
const studio = (shot: StudioShot, t: number) => inComposition(createElement(Studio, {shot, t, id: 'x'}));
const pic = (extra: Record<string, unknown>) => ({template: 'studio', dur: 6, exhibits: [{kind: 'picture', file: 'a.jpg', ...extra}]}) as unknown as Shot;

test('every picture treatment fixture (except clips, which need a video context) draws without NaN or undefined', () => {
  let n = 0;
  for (const f of FIXTURES) {
    if (JSON.stringify(f.shot).includes('"clip"')) continue;
    const html = f.shot.template === 'card' ? inComposition(createElement(Card, {shot: f.shot as never, t: f.t, id: f.key})) : studio(f.shot as StudioShot, f.t);
    assert.doesNotMatch(html, /NaN|undefined/, f.key);
    n++;
  }
  assert.ok(n >= 24);
});

test('beat sheet fields pass the schema: picture, clip, mark kinds, enter wipe and the R01 card fields', () => {
  const sheet = {words: 'w.json', shots: [
    {from: 'a', template: 'studio', exhibits: [{kind: 'picture', look: 'wipe', files: ['a.jpg', 'b.jpg'], labels: ['before', 'after'], at: 0.5, enter: 'wipe', slot: 'small', marks: [{kind: 'circle', box: [0.1, 0.1, 0.2, 0.2]}, {kind: 'pin', point: [0.5, 0.5], label: 'x'}]}, {kind: 'clip', file: 'c.mp4', from: 1, to: 4, volume: 0}, {kind: 'image', file: 'd.jpg', slot: 'small', enter: 'flip'}]},
    {from: 'b', template: 'card', kind: 'photo', file: 'e.jpg', push: 0.02, pan: 'left', vignette: true, grain: false, duotone: 'sepia', credit: 'x'},
  ]};
  assert.deepEqual(schemaIssues(sheet, schema).filter((i) => !i.unknown), []);
  const bad = schemaIssues({words: 'w.json', shots: [{from: 'a', template: 'studio', exhibits: [{kind: 'picture', look: 'hologram', file: 'a.jpg'}]}]}, schema);
  assert.ok(bad.length > 0);
});

test('legacy image exhibits keep the old HTML card; slot, enter or until move a photo into the drawing layer', () => {
  const base = {template: 'studio', dur: 6} as const;
  const old = studio({...base, exhibits: [{kind: 'image', file: 'a.jpg', caption: 'x'}]} as StudioShot, 3);
  assert.match(old, /border-radius:16px/);
  assert.doesNotMatch(old, /foreignObject/);
  for (const extra of [{slot: 'small'}, {enter: 'slide'}, {until: 5}]) {
    const html = studio({...base, exhibits: [{kind: 'image', file: 'a.jpg', caption: 'x', at: 0.3, ...extra}]} as StudioShot, 3);
    assert.match(html, /foreignObject/, JSON.stringify(extra));
    assert.match(html, /border-radius:16px/);
  }
  const small = studio({...base, exhibits: [{kind: 'image', file: 'a.jpg', at: 0.3, slot: 'small'}]} as StudioShot, 3);
  assert.match(small, /scale\(0\.42\)/);
  // until: gone after it leaves
  assert.match(studio({...base, exhibits: [{kind: 'image', file: 'a.jpg', at: 0.3, until: 2}]} as StudioShot, 1), /foreignObject/);
  assert.doesNotMatch(studio({...base, exhibits: [{kind: 'image', file: 'a.jpg', at: 0.3, until: 2}]} as StudioShot, 3), /foreignObject/);
});

test('enter wipe clips the exhibit from the left; no other enter adds a wipe clip', () => {
  const s = (enter?: string) => studio({template: 'studio', dur: 6, exhibits: [{kind: 'prop', prop: 'coin', at: 0.3, ...(enter ? {enter} : {})}]} as StudioShot, 0.6);
  assert.match(s('wipe'), /wipe-x-0/);
  assert.doesNotMatch(s(), /wipe-x-0/);
  assert.equal(s('pop'), s());
});

test('R01: a plain card photo is unchanged; push, pan, vignette, grain, duotone or credit switch the treatment on, with push held to 1 to 2.5% a second', () => {
  const card = (extra: Record<string, unknown>, t = 4) => inComposition(createElement(Card, {shot: {template: 'card', kind: 'photo', file: 'a.jpg', dur: 9, ...extra} as never, t, id: 'c'}));
  assert.doesNotMatch(card({}), /radial-gradient|feTurbulence/);
  const treated = card({credit: 'Library of Congress'});
  assert.match(treated, /radial-gradient/);
  assert.match(treated, /feTurbulence/);
  assert.match(treated, /Library of Congress/);
  assert.match(card({duotone: 'sepia'}), /sepia/);
  // 10 s of push: asked 5% a second is held to 2.5%, asked 0.1% to 1%
  const all = (push: number) => [...card({push, vignette: false, grain: false}, 10).matchAll(/scale\(([\d.]+)\)/g)].map((m) => Number(m[1]));
  assert.ok(all(0.05).some((v) => Math.abs(v - 1.25) < 1e-6));
  assert.ok(all(0.001).some((v) => Math.abs(v - 1.1) < 1e-6));
  // grain moves with the frame: two different times give different noise seeds
  assert.notEqual(/seed="(\d+)"/.exec(card({grain: true, credit: 'x'}, 1))?.[1], /seed="(\d+)"/.exec(card({grain: true, credit: 'x'}, 2))?.[1]);
});

test('B02: a planted duplicate in files warns, across shots and inside one exhibit', () => {
  const w = treatmentWarnings([pic({look: 'stack', files: ['a.jpg', 'b.jpg', 'c.jpg']}), pic({look: 'contact', files: ['c.jpg', 'd.jpg']}), pic({look: 'compare', files: ['e.jpg', 'e.jpg']})]);
  assert.ok(w.some((x) => /shot 2 field exhibits\[0\]\.files: B02 duplicate picture c\.jpg; first used in shot 1/.test(x)), w.join('\n'));
  assert.ok(w.some((x) => /shot 3 .*same picture twice/.test(x)));
  assert.deepEqual(treatmentWarnings([pic({look: 'stack', files: ['a.jpg', 'b.jpg', 'c.jpg']}), pic({look: 'compare', files: ['d.jpg', 'e.jpg']})]), []);
});

test('low resolution, wrong picture counts, bad marks and focus all warn and name the shot and field', () => {
  const card = {template: 'card', kind: 'photo', file: 'small.jpg', dur: 5, pan: 'up'} as unknown as Shot;
  const w = sizeWarnings([card], () => ({w: 900, h: 600}));
  assert.ok(w.some((x) => /shot 1 field file: small\.jpg is 900 px wide/.test(x)));
  assert.ok(w.some((x) => /shot 1 field pan: "up" runs across the short edge/.test(x)));
  assert.deepEqual(sizeWarnings([card], () => ({w: 1920, h: 1080})).filter((x) => /px wide/.test(x)), []);
  assert.ok(sizeWarnings([pic({focus: [0, 0, 0.2, 0.2]})], () => ({w: 1920, h: 1080})).some((x) => /focus: the cropped region/.test(x)));
  const bad = treatmentWarnings([
    pic({look: 'stack', files: ['a.jpg', 'b.jpg']}), pic({look: 'wipe', files: ['c.jpg']}), pic({look: 'plain', focus: [0.8, 0, 0.5, 0.5], marks: [{kind: 'circle', box: [0, 0, 2, 1]}, {kind: 'arrow', from: [0, 0], to: [3, 1]}]}),
    {template: 'card', kind: 'photo', file: 'a.jpg', dur: 5, push: 0.2} as unknown as Shot,
    {template: 'studio', dur: 5, exhibits: [{kind: 'clip', file: 'x.png', from: 5, to: 2, volume: 3}]} as unknown as Shot,
  ]);
  for (const re of [/shot 1 field exhibits\[0\]\.files: look "stack" needs 3 to 6/, /shot 2 .*files: look "wipe" needs 2/, /shot 3 .*focus/, /shot 3 .*marks\[0\]\.box/, /shot 3 .*marks\[1\]/, /shot 4 field push/, /shot 5 .*file: x\.png is not a video/, /shot 5 .*to: 2 is not after from 5/, /shot 5 .*volume/]) assert.ok(bad.some((x) => re.test(x)), String(re) + '\n' + bad.join('\n'));
});

test('image sizes are read from real PNG and JPEG headers; credits.json lists every picture with source and licence', () => {
  const dir = '../../projects/obama_bailout/assets/images/';
  const png = imageSize(readFileSync(new URL(dir + 'placeholder_r001.png', import.meta.url)));
  const jpg = imageSize(readFileSync(new URL(dir + 'us_capitol_dome_2009.jpg', import.meta.url)));
  assert.ok(png && png.w > 0 && png.h > 0);
  assert.ok(jpg && jpg.w > 100 && jpg.h > 100);
  const shots = [pic({files: ['a.jpg', 'b.jpg']}), {template: 'card', kind: 'photo', file: 'c.jpg', dur: 4} as unknown as Shot];
  const r = collectCredits(shots, (f) => (f === 'a.jpg' ? {source: 'LOC', license: 'public domain'} : f === 'b.jpg' ? {source: 'NARA'} : undefined));
  assert.deepEqual(r.credits.map((c) => c.file), ['a.jpg', 'b.jpg', 'c.jpg']);
  assert.deepEqual(r.credits[0], {file: 'a.jpg', source: 'LOC', licence: 'public domain', credit: undefined});
  assert.deepEqual(r.missing, ['b.jpg', 'c.jpg']);
});
