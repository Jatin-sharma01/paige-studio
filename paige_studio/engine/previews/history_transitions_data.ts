// T15 proof data: scratch shots only (synthetic text, no historical content). Each fixture is two shots of 3 s; the cut is at frame 90.
import type {Shot} from '../src/history/types';

const A = (extra: Record<string, unknown> = {}) => ({template: 'studio', dur: 3, dress: 'desk', exhibits: [{kind: 'word', text: 'Fixture A', at: 0.2}], ...extra}) as unknown as Shot;
const B = (extra: Record<string, unknown> = {}) => ({template: 'scene', dur: 3, set: {kind: 'exterior'}, actors: [{look: 'worker', x: 700}, {look: 'banker', x: 1250}], ...extra}) as unknown as Shot;

export type TransFixture = {key: string; label: string; shots: Shot[]; frames: number[]; hero?: boolean}; // frames: start, early, middle, end
export type CameraFixture = {key: string; label: string; shots: Shot[]; frames: [number, number]; hero?: boolean};

const T = (out: string, extra: Record<string, unknown>, frames: number[], hero = false, label = out): TransFixture => ({key: `t_${label}`, label: `out: ${label}`, shots: [A({out, ...extra}), B()], frames, hero});

export const TRANSITION_FIXTURES: TransFixture[] = [
  T('whip', {}, [87, 88, 89, 91], false, 'whip'),
  T('whip', {outDir: 'up'}, [87, 88, 89, 91], false, 'whip_up'),
  T('spotlight', {outPoint: [0.7, 0.62]}, [75, 85, 89, 96], true),
  T('scroll', {}, [89, 91, 93, 97]),
  T('fade_black', {}, [80, 89, 90, 98]),
  T('match', {outPoint: [0.7, 0.62], outSize: 140}, [89, 91, 93, 97], true),
  T('dip_white', {}, [84, 89, 90, 93]),
  T('pop_in', {outPoint: [0.7, 0.55]}, [89, 90, 92, 95]),
];

const scene = (extra: Record<string, unknown>) => ({template: 'scene', dur: 6, set: {kind: 'exterior'}, actors: [{look: 'worker', x: 700}, {look: 'banker', x: 1250}], ...extra}) as unknown as Shot;
export const CAMERA_FIXTURES: CameraFixture[] = [
  {key: 'c_push', label: 'camera: push', shots: [scene({camera: {move: 'push', amount: 0.1}})], frames: [0, 179], hero: true},
  {key: 'c_pull', label: 'camera: pull', shots: [scene({camera: {move: 'pull', amount: 0.08}})], frames: [0, 179]},
  {key: 'c_push_to', label: 'camera: push, to', shots: [scene({camera: {move: 'push', amount: 0.14, to: [0.75, 0.6]}})], frames: [0, 179]},
  {key: 'c_hold', label: 'camera: hold', shots: [scene({camera: {move: 'hold'}})], frames: [0, 179]},
];

// every frame the proof draws: [key, shots, frame]
export const ALL_FRAMES: {name: string; shots: Shot[]; frame: number}[] = [
  ...TRANSITION_FIXTURES.flatMap((f) => f.frames.map((fr, i) => ({name: `${f.key}_${i}`, shots: f.shots, frame: fr}))),
  ...CAMERA_FIXTURES.flatMap((f) => f.frames.map((fr, i) => ({name: `${f.key}_${i}`, shots: f.shots, frame: fr}))),
];
