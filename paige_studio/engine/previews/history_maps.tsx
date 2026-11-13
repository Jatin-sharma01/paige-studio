import {Composition, registerRoot} from 'remotion';
import {HistoryPlayer, totalSeconds} from '../src/history/Player';
import {WORLD_VIEW} from '../src/history/theme';
import type {Shot} from '../src/history/types';

// Proof reel for the map family of the history format (ZIRO_STYLE_BIBLE.md, section 4). Silent demo, not a script.
// Terrain: NASA Blue Marble at 80 px per degree, fetched with
//   python agents/maps/terrain.py europe_med -25 20 65 70 --ppd 80
//
//   npx remotion render engine/previews/history_maps.tsx HistoryMapProof out/history_format/map_proof.mp4 --public-dir=out/terrain_public --scale=0.5
const terrain = {file: 'assets/maps/europe_med.jpg', bounds: [-25, 20, 65, 70] as [number, number, number, number]};

export const mapProof: Shot[] = [
  // M02 + M06: region highlight with Paige in the corner
  {template: 'map', dur: 6, terrain, date: '218 BC', host: true, view: {from: {center: [6, 43], width: 58}, to: {center: [8, 42.5], width: 50}},
    regions: [{iso: 'ITA', colour: '#ab3b27', at: 1.0}], labels: [{at: 1.4, place: [12.5, 43.2], text: 'Italy', caps: true}, {at: 3.2, place: [-3.5, 40.2], text: 'Iberia'}]},
  // M03 + M04 + M09 + M10: pins in spoken order, a route with a marching token, a fight on the way
  {template: 'map', dur: 9, terrain, date: '218 BC', view: {from: {center: [3, 42], width: 34}, to: {center: [4.5, 42.6], width: 30}},
    pins: [{at: 0.6, place: [-0.99, 37.6], label: 'New Carthage', side: 'left'}, {at: 5.2, place: [4.8, 44.1], label: 'the Rhone', side: 'left'}, ],
    labels: [{at: 7.6, place: [11.2, 46.7], text: 'the Alps'}],
    routes: [{at: 1.4, dur: 6.4, token: 'soldiers', points: [[-0.99, 37.6], [-0.3, 39.5], [1.2, 41.2], [2.9, 42.5], [4.0, 43.6], [4.8, 44.1], [5.9, 44.7], [6.9, 45.1]]}],
    events: [{at: 5.6, until: 7.0, place: [4.8, 44.1], kind: 'fight'}, {at: 8.0, place: [6.6, 47.9], kind: 'say', text: 'in winter?!'}]},
  // M11 + M12: base goes grey, the region gets a worried face, flames and a stamp
  {template: 'map', dur: 7, terrain, spotlight: {at: 0.3, from: '218 BC', to: '216 BC'}, view: {from: {center: [11, 43], width: 30}, to: {center: [12, 42.6], width: 26}}, grey: {at: 2.0},
    regions: [{iso: 'ITA', colour: '#ab3b27', at: 2.0, face: {place: [12.3, 43.3], size: 80, moods: [{at: 2.6, mood: 'calm'}, {at: 4.2, mood: 'worried'}]}}],
    routes: [{at: 3.0, dur: 1.6, dashed: false, colour: '#f2c230', points: [[7.4, 45.2], [10.0, 44.6], [13.0, 42.8], [16.1, 41.3]]}],
    events: [{at: 4.6, place: [16.1, 41.3], kind: 'fire'}, {at: 5.4, place: [5.2, 40.4], kind: 'stamp', text: 'Cannae'}]},
  // M04 with a ship token over sea
  {template: 'map', dur: 5, terrain, date: '204 BC', host: true, view: {from: {center: [11, 38.5], width: 26}},
    routes: [{at: 0.8, dur: 3.2, token: 'ship', colour: '#bfe3fb', points: [[12.5, 37.8], [11.6, 37.6], [10.8, 37.4], [10.3, 36.9]]}],
    pins: [{at: 0.4, place: [12.5, 37.8], label: 'Sicily'}, {at: 4.0, place: [10.3, 36.85], label: 'Carthage', side: 'left'}]},
];

// M08 world overview. Terrain: python agents/maps/terrain.py world -180 -60 180 85 --ppd 16
const worldTerrain = {file: 'assets/maps/world.jpg', bounds: [-180, -60, 180, 85] as [number, number, number, number]};
export const worldProof: Shot[] = [
  {template: 'map', dur: 7, terrain: worldTerrain, date: '1914', view: WORLD_VIEW,
    pins: [{at: 0.5, place: [-0.13, 51.5], label: 'London', side: 'left'}, {at: 1.5, place: [77.2, 28.6], label: 'Delhi'}, {at: 2.5, place: [18.4, -33.9], label: 'Cape Town'}, {at: 3.5, place: [151.2, -33.9], label: 'Sydney', side: 'left'}, {at: 4.5, place: [-75.7, 45.4], label: 'Ottawa', side: 'left'}],
    labels: [{at: 5.5, place: [-40, 22], text: 'one empire', caps: true}]},
  {template: 'map', dur: 6, terrain: worldTerrain, host: true, view: WORLD_VIEW, grey: {at: 0.8},
    regions: [{iso: 'USA', colour: '#2f6fb3', at: 1.0}, {iso: 'CHN', colour: '#ab3b27', at: 2.2}, {iso: 'BRA', colour: '#3f8f4a', at: 3.4}],
    labels: [{at: 1.2, place: [-100, 40], text: 'USA'}, {at: 2.4, place: [103, 35], text: 'China'}, {at: 3.6, place: [-52, -10], text: 'Brazil'}],
    routes: [{at: 4.2, dur: 1.4, colour: '#f2c230', points: [[-0.1, 51.5], [-30, 50], [-74, 40.7]]}]},
];

registerRoot(() => (
  <>
  <Composition id="HistoryWorldProof" component={HistoryPlayer} defaultProps={{shots: worldProof}} width={1920} height={1080} fps={30} durationInFrames={Math.round(totalSeconds(worldProof) * 30)} />
  <Composition id="HistoryMapProof" component={HistoryPlayer} defaultProps={{shots: mapProof}} width={1920} height={1080} fps={30} durationInFrames={Math.round(totalSeconds(mapProof) * 30)} />
  </>
));
