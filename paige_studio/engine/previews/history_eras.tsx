import {Composition, registerRoot} from 'remotion';
import {HistoryPlayer, totalSeconds} from '../src/history/Player';
import type {Shot} from '../src/history/types';

// Proof reel: the redrawn sea set (three ship kinds, far coast, shore, dusk, night, storm) and the era wardrobe packs.
// Silent demo with made-up line-ups, not a script. Stills only:
//   node out/history_format/stills.mjs engine/previews/history_eras.tsx HistoryErasProof out/terrain_public out/history_format/eras 2 6 10 14 18 22 26 30 34
const row = (looks: string[], poses: Record<number, 'point' | 'cheer' | 'hips' | 'wave' | 'hold'> = {}) => looks.map((look, i) => ({look, x: 960 + (i - (looks.length - 1) / 2) * (1500 / Math.max(looks.length - 1, 1)), pose: poses[i]}));

export const erasProof: Shot[] = [
  {template: 'scene', dur: 4, set: {kind: 'sea', sky: 'day', coast: true, ships: [{x: 470}, {x: 1300, kind: 'galley', sail: '#e9d8b0'}, {x: 860, far: true, kind: 'steam'}, {x: 1640, far: true}]}},
  {template: 'scene', dur: 4, set: {kind: 'sea', sky: 'dusk', shore: true, ships: [{x: 560, kind: 'galley', flag: '#2f6d8f'}, {x: 1000, far: true, kind: 'galley'}]}, actors: [{look: 'sailor', x: 1250, pose: 'point', facing: -1}, {look: 'merchant', x: 1520, facing: -1}]},
  {template: 'scene', dur: 4, set: {kind: 'sea', sky: 'night', ships: [{x: 700, kind: 'steam'}, {x: 1400, far: true, kind: 'steam', sail: '#c8372b'}]}},
  {template: 'scene', dur: 4, set: {kind: 'sea', storm: true, coast: true, ships: [{x: 620}, {x: 1300, far: true}]}},
  {template: 'scene', dur: 4, set: {kind: 'exterior', sky: 'day', ground: 'sand', items: [{kind: 'columns', x: 960, far: true}, {kind: 'palm', x: 1780}]}, actors: row(['egyptian', 'pharaoh', 'egyptian_f', 'scribe'], {1: 'hips'}), labels: [{at: 0.2, x: 960, y: 150, text: 'ancient Egypt', caps: true}]},
  {template: 'scene', dur: 4, set: {kind: 'exterior', sky: 'day', ground: 'stone', items: [{kind: 'columns', x: 500, far: true}, {kind: 'hall', x: 1400, far: true}]}, actors: row(['legionary', 'senator', 'emperor', 'roman_f'], {2: 'point'}), labels: [{at: 0.2, x: 960, y: 150, text: 'ancient Rome', caps: true}]},
  {template: 'scene', dur: 4, set: {kind: 'exterior', sky: 'dusk', ground: 'grass', items: [{kind: 'tower', x: 400, far: true}, {kind: 'wall', x: 1300, far: true}]}, actors: row(['knight', 'noble', 'nun', 'monk', 'farmer']), labels: [{at: 0.2, x: 960, y: 150, text: 'the Middle Ages', caps: true}]},
  {template: 'scene', dur: 4, set: {kind: 'exterior', sky: 'day', ground: 'grass', items: [{kind: 'house', x: 420, far: true}, {kind: 'barn', x: 1500, far: true}]}, actors: row(['redcoat', 'officer', 'colonist', 'lady', 'sailor'], {1: 'hips'}), labels: [{at: 0.2, x: 960, y: 150, text: 'the 1700s', caps: true}]},
  {template: 'scene', dur: 4, set: {kind: 'exterior', sky: 'day', ground: 'stone', items: [{kind: 'skyline', x: 960, far: true}, {kind: 'lamp', x: 1800}]}, actors: row(['businessman', 'worker', 'builder', 'police', 'doctor', 'cook', 'trooper'], {0: 'wave'}), labels: [{at: 0.2, x: 960, y: 150, text: 'the 1900s to today', caps: true}]},
];

registerRoot(() => <Composition id="HistoryErasProof" component={HistoryPlayer} defaultProps={{shots: erasProof}} width={1920} height={1080} fps={30} durationInFrames={Math.round(totalSeconds(erasProof) * 30)} />);
