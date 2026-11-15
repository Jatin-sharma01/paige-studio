import {Composition, registerRoot} from 'remotion';
import {HistoryPlayer, totalSeconds} from '../src/history/Player';
import type {Shot} from '../src/history/types';

// Proof reel for E4: picture exhibits (newspaper, TV screen, phone, poll board, a document with real lines and a
// highlighted phrase). Sample data, not history. No photo files are used here, so newspaper/TV/phone show their
// placeholder panel; a real build supplies "file" on each.
//
//   npx remotion render engine/previews/history_exhibits.tsx HistoryExhibitsProof out/history_format/exhibits/reel.mp4 --public-dir=projects/history_wright_chapter --scale=0.5

export const exhibitsProof: Shot[] = [
  {template: 'studio', dur: 5.5, exhibits: [{kind: 'newspaper', headline: 'company seizes the throne', dateline: '12 June 1757', caption: 'a trading company just took a kingdom'}]},
  {template: 'studio', dur: 4.6, exhibits: [{kind: 'tv', caption: 'markets fall again', label: 'live', at: 0.3}], brows: [{at: 0.3, brows: 'worried'}]},
  {template: 'studio', dur: 4.2, exhibits: [{kind: 'phone', lines: ['we need to talk', 'call me now'], time: '2:14 AM', at: 0.3}]},
  {template: 'studio', dur: 5.4, exhibits: [{kind: 'poll', title: 'who do voters trust more', bars: [{label: 'party A', value: 48}, {label: 'party B', value: 41}, {label: 'undecided', value: 11, colour: '#b9c3cc'}], note: 'margin of error 3 points'}]},
  {template: 'studio', dur: 5.8, date: '12 June 1757', exhibits: [{kind: 'document', look: 'paper', heading: 'the charter', lines: ['grants the Company', 'the right to collect taxes', 'and raise an army', 'in Bengal'], highlight: 2, tone: 'red'}]},
];

registerRoot(() => (
  <Composition id="HistoryExhibitsProof" component={HistoryPlayer} defaultProps={{shots: exhibitsProof}} width={1920} height={1080} fps={30} durationInFrames={Math.round(totalSeconds(exhibitsProof) * 30)} />
));
