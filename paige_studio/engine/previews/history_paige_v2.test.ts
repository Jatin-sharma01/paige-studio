import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {OUTFITS, Paige} from '../src/history/Paige';
import {Studio} from '../src/history/Studio';
import type {PoseName, StudioShot} from '../src/history/types';
import {BROWS, FACES, heroes, POSE_NAMES} from './history_paige_v2';

const paige = (props: Partial<Parameters<typeof Paige>[0]>) => renderToStaticMarkup(createElement('svg', null, createElement(Paige, {x: 0, ground: 0, t: 3.37, ...props})));
const studio = (shot: StudioShot, t: number) => renderToStaticMarkup(createElement(Studio, {shot, t, id: 'x'}));

test('all poses, brows, faces and outfits draw, at rest and mid-move', () => {
  const all: PoseName[] = [...POSE_NAMES, 'point', 'up', 'think', 'count_1', 'count_2', 'count_4', 'count_5'];
  assert.equal(new Set(POSE_NAMES).size, 14);
  assert.equal(BROWS.length, 8);
  assert.equal(OUTFITS.length, 8);
  for (const pose of all) for (const t of [0.1, 3.37]) assert.doesNotMatch(paige({t, poses: [{at: 0, pose}]}), /NaN|undefined/, pose);
  for (const brows of BROWS) for (const face of FACES) for (const outfit of OUTFITS) assert.doesNotMatch(paige({brows, face, outfit, mouth: {open: 0.8, shape: 3}}), /NaN|undefined/, `${brows} ${face} ${outfit}`);
});

test('the old names still draw exactly what their new aliases draw, and new options default to off', () => {
  for (const [old, now] of [['point', 'point_right'], ['up', 'both_arms_up'], ['think', 'hand_to_chin']] as const) assert.equal(paige({poses: [{at: 0, pose: old}]}), paige({poses: [{at: 0, pose: now}]}), old);
  assert.equal(paige({}), paige({outfit: 'default', face: 'plain', glance: 0, nod: 0}));
  assert.notEqual(paige({}), paige({outfit: 'judge_robe'}));
  assert.notEqual(paige({}), paige({glance: 1}));
  assert.equal(paige({poses: [{at: 0, pose: 'count_3'}]}).split('stroke-width="6"').length - paige({poses: [{at: 0, pose: 'count_1'}]}).split('stroke-width="6"').length, 2);
});

test('a studio shot without the new fields has no dressing, light or dust; with `dress` it does', () => {
  const plain: StudioShot = {template: 'studio', dur: 6, exhibits: [{kind: 'word', text: 'hello'}]};
  assert.doesNotMatch(studio(plain, 3), /stLight/);
  assert.match(studio({...plain, dress: 'clean'}, 3), /stLight/);
  for (const dress of ['clean', 'desk', 'board', 'chalk', 'screen'] as const) assert.doesNotMatch(studio({...plain, dress, outfit: 'crown', holds: {prop: 'gavel_hand'}, faces: [{at: 0, face: 'laugh'}], glance: true}, 3), /NaN|undefined/, dress);
  for (const hero of heroes) for (const t of [0, 1, 8]) assert.doesNotMatch(studio(hero, t), /NaN|undefined/);
});

test('swap sends the earlier exhibit away; until removes one; the small slot is not swapped by the main one', () => {
  const shot: StudioShot = {template: 'studio', dur: 9, exhibits: [{kind: 'word', text: 'FIRSTWORD', at: 0.4}, {kind: 'word', text: 'SMALLWORD', at: 0.4, slot: 'small'}, {kind: 'word', text: 'SECONDWORD', at: 3, enter: 'swap'}, {kind: 'word', text: 'BRIEFWORD', at: 0.4, until: 1}]};
  const early = studio(shot, 2.5), late = studio(shot, 6);
  assert.ok(early.includes('FIRSTWORD') && !early.includes('SECONDWORD') && !early.includes('BRIEFWORD'));
  assert.ok(!late.includes('FIRSTWORD') && late.includes('SECONDWORD') && late.includes('SMALLWORD'));
});
