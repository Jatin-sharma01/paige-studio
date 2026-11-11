import {Composition, registerRoot} from 'remotion';
import {HistoryPlayer, totalSeconds} from '../src/history/Player';
import type {Shot} from '../src/history/types';

// Proof reel: sea and ships, storm, march row, held book, mascot countries. Silent demo with made-up situations.
export const moreProof: Shot[] = [
  {template: 'scene', dur: 5, set: {kind: 'sea', sky: 'day', ships: [{x: 520}, {x: 1250, sail: '#e9d8b0', flag: '#2f6d8f'}, {x: 900, far: true}, {x: 1600, far: true}]}, labels: [{at: 0.5, x: 960, y: 170, text: 'the fleet', caps: true}]},
  {template: 'scene', dur: 5, set: {kind: 'sea', storm: true, ships: [{x: 620}, {x: 1300, far: true}]}, labels: [{at: 0.5, x: 960, y: 170, text: 'storms', caps: true}]},
  {template: 'scene', dur: 6, set: {kind: 'exterior', sky: 'day', ground: 'sand', items: [{kind: 'wall', x: 1300, far: true}, {kind: 'palm', x: 1700}]}, crowd: {look: 'soldier', count: 6, x0: 120, x1: 820, march: {by: 760, at: 0.3}}, labels: [{at: 0.6, x: 960, y: 170, text: 'the army moves'}]},
  {template: 'card', kind: 'book', dur: 5, file: 'assets/documents/first-flight.jpg', heading: 'Chapter 5', lines: ['twelve seconds', 'in the air']},
  {template: 'studio', dur: 6, exhibits: [{kind: 'mascots', items: [{iso: 'FRA', colour: '#4f6fb3', name: 'France', mood: 'happy'}, {iso: 'ESP', colour: '#c8553d', name: 'Spain', mood: 'worried'}]}]},
];

registerRoot(() => <Composition id="HistoryMoreProof" component={HistoryPlayer} defaultProps={{shots: moreProof}} width={1920} height={1080} fps={30} durationInFrames={Math.round(totalSeconds(moreProof) * 30)} />);
