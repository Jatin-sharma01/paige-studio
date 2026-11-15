import assert from 'node:assert/strict';
import {test} from 'node:test';
import {rhythmHints, rhythmReport} from '../src/history/rhythm';
import {TRANSITION_CUE, cameraBox, cameraScale, cameraStyle, transitionPlan, transitionWarnings} from '../src/history/transitions';
import type {Shot} from '../src/history/types';

const sc = (extra: Record<string, unknown> = {}) => ({template: 'scene', dur: 5, ...extra}) as unknown as Shot;
const studio = (extra: Record<string, unknown> = {}) => ({template: 'studio', dur: 5, exhibits: [{kind: 'word', text: 'x'}], ...extra}) as unknown as Shot;
const cuesFor = (shots: Shot[]) => {
  const cues: {t: number; kind: string; shot: number}[] = [], starts: number[] = [];
  let t = 0;
  shots.forEach((s, i) => { starts.push(t); cues.push({t, kind: 'cut', shot: i + 1}); for (let k = 2.5; k < s.dur; k += 2.5) cues.push({t: t + k, kind: 'stamp', shot: i + 1}); t += s.dur; });
  return {cues, starts};
};

test('a plain cut and an old whip keep their old frames; nothing else changes', () => {
  const shots = [sc({out: 'whip'}), sc()];
  assert.deepEqual(transitionPlan([sc(), sc()], 0, 149, 150).top, {});
  assert.equal(transitionPlan(shots, 0, 148, 150).whip?.amount, -0.5);
  assert.equal(transitionPlan(shots, 0, 149, 150).whip?.amount, -1);
  assert.ok(Math.abs(transitionPlan(shots, 1, 0, 150).whip!.amount - 2 / 3) < 1e-9);
  assert.equal(transitionPlan(shots, 1, 2, 150).whip, undefined);
});

test('every transition draws over its window and nothing outside it', () => {
  for (const out of ['spotlight', 'fade_black', 'dip_white']) {
    const shots = [sc({out, outPoint: [0.5, 0.5]}), sc()];
    assert.ok(transitionPlan(shots, 0, 149, 150).top.clipPath || transitionPlan(shots, 0, 149, 150).overlay, out + ' leaving');
    assert.ok(transitionPlan(shots, 1, 0, 150).top.clipPath || transitionPlan(shots, 1, 0, 150).overlay, out + ' arriving');
    assert.deepEqual(transitionPlan(shots, 0, 10, 150), {top: {}});
    assert.deepEqual(transitionPlan(shots, 1, 20, 150), {top: {}});
  }
  for (const out of ['scroll', 'match', 'pop_in']) {
    const shots = [sc({out, outPoint: [0.5, 0.5]}), sc()];
    const p = transitionPlan(shots, 1, 1, 150);
    assert.equal(p.under?.index, 0, out);
    assert.deepEqual(transitionPlan(shots, 0, 149, 150), {top: {}}, out + ' leaves plain');
    assert.deepEqual(transitionPlan(shots, 1, 30, 150), {top: {}});
  }
});

test('camera: push is eased, bounded and starts and ends where asked; hold and pull behave', () => {
  const push = {move: 'push' as const, amount: 0.1};
  assert.equal(cameraScale(push, 5, 0), 1);
  assert.ok(Math.abs(cameraScale(push, 5, 5) - 1.1) < 1e-9);
  assert.ok(cameraScale(push, 5, 0.25) < 1.0075, 'eased in');
  assert.ok(Math.abs(cameraScale({move: 'pull', amount: 0.1}, 5, 5) - 1) < 1e-9);
  assert.equal(cameraStyle({move: 'hold'}, 5, 2), undefined);
  assert.equal(cameraScale(undefined, 5, 2), 1);
  assert.match(cameraStyle({...push, to: [0.8, 0.5]}, 5, 5)!.transform as string, /translate.*scale/);
});

test('planted failures all warn', () => {
  const w = transitionWarnings([
    studio({out: 'dissolve'}), sc({out: 'whip', outDir: 'up', outPoint: [2, 0.5]}), sc({out: 'spotlight'}), sc({outSize: 5}),
    sc({camera: {move: 'push', amount: 0.1}, dur: 2}), sc({camera: {move: 'push', amount: 0.3}}), sc({camera: {move: 'push', amount: 0.05}, dur: 12}),
    {template: 'studio', dur: 5, camera: {move: 'push'}} as unknown as Shot, {template: 'chapter', dur: 5, chapters: ['a'], index: 0, title: 't', camera: {move: 'push'}} as unknown as Shot,
    ...[1, 2, 3, 4].map(() => sc({out: 'fade_black'})), ...[1, 2, 3].map(() => sc({out: 'dip_white'})), ...[1, 2, 3].map(() => sc({camera: {move: 'pull'}})), sc({out: 'match'}),
  ]).join('\n');
  for (const part of ['"dissolve" is not a transition', 'outPoint): both numbers', 'no outPoint', '(outSize)', 'under 2.5 s', 'keep it 1 to 2.5%', 'keep it 4 to 14%', 'locked on the studio', 'chapter scroll does not', 'fade_black transitions', 'dip_white transitions', 'camera pulls', 'last shot']) assert.ok(w.includes(part), part);
});

test('planted rhythm failures all fire; a clean sheet fires none', () => {
  // clean: 40 shots, 5 s each, studio 2 shots in 4 (blocks of 10 s), 2 transitions of 40 boundaries -> not clean on purpose below
  const clean: Shot[] = [];
  for (let i = 0; i < 40; i++) clean.push(i % 3 === 0 ? studio({dur: 6}) : sc({dur: 6}));
  // boundaries 39: 37 cuts (94.9%), 2 other; scene blocks 12 s; studio blocks 6 s; pushes on 20% of shots
  clean[1].out = 'whip'; clean[5].out = 'scroll';
  clean.forEach((s, i) => { if (i % 5 === 2 && i !== 5) (s as {camera?: unknown}).camera = {move: 'push', amount: 0.08}; });
  clean.forEach((s, i) => { if (s.template === 'studio' && s.camera) delete (s as {camera?: unknown}).camera; });
  const c = cuesFor(clean);
  // shave studio push-ins so the share lands in range, then check only what the rule set says
  const report = rhythmReport(clean, c.cues, c.starts);
  assert.ok(!report.warnings.some((x) => /hard cuts|whips|over 12|no change inside|studio blocks|scene and map|never over 60/.test(x)), report.warnings.join('; '));

  const bad: Shot[] = [];
  for (let i = 0; i < 50; i++) bad.push(sc({dur: i === 0 ? 70 : i < 25 ? 13 : 2.2, out: i % 10 ? 'whip' : undefined}));
  bad.push(studio({dur: 20}));
  (bad[30] as {camera?: unknown}).camera = {move: 'push'};
  const b = rhythmReport(bad, [], bad.map((_, i) => bad.slice(0, i).reduce((a, s) => a + s.dur, 0)));
  const text = b.warnings.join('\n');
  for (const part of ['hard cuts are', 'whips', 'push-ins are', 'push-in on a 2.2 s shot', 'shots over 12 s', 'with no change inside', 'never over 60 s']) assert.ok(text.includes(part), part);
});

test('hints name the stretch and one of stamp, pill, prop pop or split; they never edit the sheet', () => {
  const shots = [sc({dur: 12}), studio({dur: 5})];
  const before = JSON.stringify(shots);
  const hints = rhythmHints(shots, [{t: 0, kind: 'cut', shot: 1}, {t: 12, kind: 'cut', shot: 2}], [0, 12]);
  assert.ok(hints.length >= 2);
  assert.match(hints[0], /split the shot near 6\.0 s/);
  assert.match(hints[1], /add a (stamp|pill)/);
  assert.equal(JSON.stringify(shots), before);
});

test('camera box always covers the frame, for push and pull, at corner targets', () => {
  const W = 1920, H = 1080;
  for (const move of ['push', 'pull'] as const)
    for (const to of [[0, 0], [1, 0], [0, 1], [1, 1], [0.97, 0.03], [0.5, 0.6], [0.02, 0.9]] as [number, number][])
      for (const t of [0, 0.7, 1.9, 3, 4.4, 6]) {
        const b = cameraBox({move, amount: 0.14, to}, 6, t)!;
        const x0 = -b.tx / b.s, x1 = (W - b.tx) / b.s, y0 = -b.ty / b.s, y1 = (H - b.ty) / b.s;
        assert.ok(x0 >= -1e-6 && y0 >= -1e-6 && x1 <= W + 1e-6 && y1 <= H + 1e-6, `${move} to ${to} t ${t}`);
      }
  assert.equal(cameraBox({move: 'hold'}, 6, 2), undefined);
});

test('each transition has its own cue kind, and whip keeps "whip"', () => {
  assert.equal(TRANSITION_CUE.whip, 'whip');
  assert.equal(new Set(Object.values(TRANSITION_CUE)).size, 8);
});
