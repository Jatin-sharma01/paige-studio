import {Composition, registerRoot} from 'remotion';
import {HistoryPlayer, totalSeconds} from '../src/history/Player';
import type {Shot} from '../src/history/types';

// Proof reel for the studio family of the history format (ZIRO_STYLE_BIBLE.md, section 4). Silent; the words are
// a demo, not a script. Pictures come from the Wright chapter project (Library of Congress, logged there).
//
//   npx remotion render engine/previews/history_studio.tsx HistoryStudioProof out/history_format/studio_proof.mp4 --public-dir=projects/history_wright_chapter --scale=0.5
const CHAPTERS = ['Kites', 'Gliders', 'Engine', 'Dunes', 'Flight', 'Proof', 'Rivals', 'Legacy'];

export const studioProof: Shot[] = [
  {template: 'studio', dur: 1.6, exhibits: [], brows: [{at: 0, brows: 'up'}]},
  {template: 'studio', dur: 4.2, exhibits: [{kind: 'word', text: 'the one thing', sub: 'nobody had managed', tone: 'red'}], out: 'whip'},
  {template: 'chapter', dur: 3.2, chapters: CHAPTERS, index: 4, title: 'Twelve Seconds'},
  {template: 'studio', dur: 4.6, spotlight: {at: 0.5, from: '1900', to: '17 Dec 1903'}, exhibits: [{kind: 'prop', prop: 'biplane', label: 'the Flyer', at: 2.5}], talk: [[2.4, 4.6]]},
  {template: 'studio', dur: 5, date: '17 Dec 1903', exhibits: [{kind: 'image', file: 'assets/documents/first-flight.jpg', caption: 'Kitty Hawk, first flight'}]},
  {template: 'studio', dur: 4.4, date: '17 Dec 1903', exhibits: [{kind: 'count', value: 12, suffix: ' seconds', label: 'in the air', tone: 'red'}], poses: [{at: 0.3, pose: 'up'}], brows: [{at: 0.3, brows: 'up'}]},
  {template: 'studio', dur: 5.6, date: '17 Dec 1903', exhibits: [{kind: 'chart', title: 'distance of each flight', unit: 'feet', bars: [{label: 'first', value: 120}, {label: 'fourth', value: 852}]}]},
  {template: 'studio', dur: 5, date: '17 Dec 1903', exhibits: [{kind: 'document', look: 'paper', heading: 'Telegram', lines: ['success', 'four flights', 'home Christmas']}], stamps: [{text: 'sent', at: 3.2, x: 1360, y: 780}], out: 'whip'},
  {template: 'studio', dur: 5, exhibits: [{kind: 'icons', items: [{prop: 'stopwatch', label: 'time'}, {prop: 'coin', label: 'money', crossed: true}, {prop: 'crown', label: 'backing', crossed: true}]}], poses: [{at: 0.3, pose: 'present'}, {at: 3.4, pose: 'shrug'}]},
  {template: 'studio', dur: 5, exhibits: [{kind: 'compare', panels: [{title: 'Wrights', lines: ['bicycle shop', 'own money'], colour: '#2f7bb9'}, {title: 'Langley', lines: ['government grant', 'crashed twice'], colour: '#c8372b'}]}], pills: [{text: 'both in 1903', at: 3.2, x: 1200, y: 850}]},
  {template: 'studio', dur: 4, exhibits: [{kind: 'board', text: 'remember this', sub: 'control came first'}], poses: [{at: 0.3, pose: 'think'}, {at: 2.2, pose: 'point'}]},
  {template: 'studio', dur: 3.6, exhibits: [{kind: 'prop', prop: 'question', label: 'so who noticed?', tone: 'purple'}], poses: [{at: 0.3, pose: 'shrug'}], brows: [{at: 0.3, brows: 'worried'}]},
];

registerRoot(() => (
  <Composition id="HistoryStudioProof" component={HistoryPlayer} defaultProps={{shots: studioProof}} width={1920} height={1080} fps={30} durationInFrames={Math.round(totalSeconds(studioProof) * 30)} />
));
