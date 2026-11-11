import {Composition, registerRoot} from 'remotion';
import {HistoryPlayer, totalSeconds} from '../src/history/Player';
import type {Shot} from '../src/history/types';

// Proof reel for the card family, the studio guest and the map inset (ZIRO_STYLE_BIBLE.md, section 4). Silent demo.
//   stills only unless the owner asks: --public-dir=projects/history_wright_chapter
export const cardProof: Shot[] = [
  {template: 'card', kind: 'title', dur: 5, kicker: 'the entire story of', title: 'the first flight', sub: 'four flights, one morning', set: {kind: 'exterior', sky: 'dusk', ground: 'sand', items: [{kind: 'hut', x: 420, far: true}, {kind: 'tent', x: 1500}]}},
  {template: 'card', kind: 'photo', dur: 5, date: '17 Dec 1903', file: 'assets/documents/first-flight.jpg', caption: 'the first flight, photographed'},
  {template: 'card', kind: 'dated', dur: 5, file: 'assets/documents/fourth-flight.jpg', when: '17 December 1903', text: 'the fourth flight: 852 feet'},
  {template: 'card', kind: 'fact', dur: 5, text: '12 seconds', sub: 'the length of the first flight'},
  {template: 'studio', dur: 5, exhibits: [{kind: 'guest', look: 'gentleman', name: 'Orville Wright', face: 'happy', pose: 'wave'}]},
  {template: 'map', dur: 5, terrain: {file: 'assets/maps/atlantic.jpg', bounds: [-96, 24, -62, 44]}, view: {from: {center: [-78, 35.5], width: 26}},
    pins: [{at: 0.4, place: [-75.67, 36.02], label: 'Kill Devil Hills', side: 'left'}], insets: [{at: 1.2, place: [-70.5, 37.4], file: 'assets/documents/first-flight.jpg', caption: 'here'}]},
];

registerRoot(() => <Composition id="HistoryCardProof" component={HistoryPlayer} defaultProps={{shots: cardProof}} width={1920} height={1080} fps={30} durationInFrames={Math.round(totalSeconds(cardProof) * 30)} />);
