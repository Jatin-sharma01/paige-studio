import {Composition, registerRoot} from 'remotion';
import {HistoryPlayer, totalSeconds} from '../src/history/Player';
import type {Shot} from '../src/history/types';
import type {SetSpec} from '../src/history/Sets';

// Proof reel for the scene family of the history format (ZIRO_STYLE_BIBLE.md, section 4). Silent demo with
// made-up, generic situations; it tests the cast, sets and staging, not any real event.
//
//   npx remotion render engine/previews/history_scenes.tsx HistorySceneProof out/history_format/scene_proof.mp4 --scale=0.5
const village: SetSpec = {kind: 'exterior', sky: 'day', ground: 'grass', items: [{kind: 'tower', x: 1500, far: true}, {kind: 'hut', x: 330}, {kind: 'tree', x: 1700}, {kind: 'well', x: 1160, far: true}], fg: [{kind: 'bush', side: 'left'}]};
const desert: SetSpec = {kind: 'exterior', sky: 'dusk', ground: 'sand', items: [{kind: 'wall', x: 980, far: true}, {kind: 'palm', x: 260}, {kind: 'tent', x: 1560}], fg: [{kind: 'pot', side: 'right'}]};
const camp: SetSpec = {kind: 'exterior', sky: 'night', ground: 'grass', items: [{kind: 'tent', x: 380}, {kind: 'campfire', x: 960, scale: 1.2}, {kind: 'tree', x: 1640, far: true}], fg: [{kind: 'crate', side: 'left'}]};
const court: SetSpec = {kind: 'interior', accent: 'throne', fg: [{kind: 'drape', side: 'left'}, {kind: 'pillar', side: 'right'}]};

export const sceneProof: Shot[] = [
  // C01 + C02: establishing set, a walk-in and a two-hander
  {template: 'scene', dur: 6, set: village, date: 'spring', push: 1.05,
    actors: [{look: 'farmer', x: 620, face: 'happy', talk: [[2.6, 4]]}, {look: 'merchant', x: 2100, facing: -1, keys: [{at: 0.4, x: 1180}, {at: 3.6, pose: 'point', face: 'smug'}], talk: [[4, 6]]}],
    labels: [{at: 0.5, x: 960, y: 150, text: 'a quiet village'}], says: [{at: 2.6, actor: 0, text: 'how much?', until: 4}, {at: 4.2, actor: 1, text: 'double.'}]},
  // C11: same set, next beat, with a reaction and a stamp
  {template: 'scene', dur: 4.5, set: village, date: 'spring',
    actors: [{look: 'farmer', x: 620, face: 'shocked', pose: 'panic'}, {look: 'merchant', x: 1180, facing: -1, face: 'smug', pose: 'hips'}], stamps: [{text: 'sold', at: 2.2, x: 960, y: 330}]},
  // C04 + C10: interior audience, guards behind, then a spotlight on one actor
  {template: 'scene', dur: 7, set: court,
    actors: [{look: 'guard', x: 520, back: true}, {look: 'guard', x: 1400, back: true, facing: -1}, {look: 'king', x: 960, back: true, face: 'angry', keys: [{at: 1.2, pose: 'point'}], talk: [[1.2, 3.2]]}, {look: 'scribe', x: 720, keys: [{at: 2.4, face: 'scared'}]}, {look: 'priest', x: 1230, facing: -1, face: 'worried'}],
    says: [{at: 1.3, actor: 2, text: 'who wrote this?', until: 3.6}], focus: {at: 4, actor: 3, label: 'the scribe'}},
  // C03 + C12: a leader and a crowd at dusk, then Paige steps in for an aside
  {template: 'scene', dur: 7.5, set: desert, spotlight: {at: 0.3, from: 'spring', to: 'ten years on'},
    actors: [{look: 'queen', x: 520, keys: [{at: 2.4, pose: 'wave', face: 'happy'}], talk: [[2.4, 4.4]]}],
    crowd: {look: 'townsman', count: 7, x0: 860, x1: 1640, keys: [{at: 3.0, pose: 'cheer', face: 'happy'}]}, labels: [{at: 2.2, x: 960, y: 170, text: 'the new ruler', caps: true}], aside: {at: 5}},
  // C08: night scene with fire and a worried group
  {template: 'scene', dur: 5, set: camp, date: 'that night',
    actors: [{look: 'soldier', x: 640, face: 'worried'}, {look: 'soldier', x: 1290, facing: -1, face: 'scared', pose: 'shrug'}, {look: 'monk', x: 1560, facing: -1, back: true, face: 'sad'}],
    labels: [{at: 0.6, x: 960, y: 170, text: 'no supplies', tone: 'yellow', caps: true}]},
];

registerRoot(() => (
  <Composition id="HistorySceneProof" component={HistoryPlayer} defaultProps={{shots: sceneProof}} width={1920} height={1080} fps={30} durationInFrames={Math.round(totalSeconds(sceneProof) * 30)} />
));
