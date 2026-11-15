import {Composition, registerRoot, useCurrentFrame} from 'remotion';
import {MapScene} from '../src/history/Map';
import {REGION_GROUPS, REGION_IDS, US_STATES} from '../src/history/MapLayers';
import {WORLD_VIEW} from '../src/history/theme';
import type {MapShot} from '../src/history/types';

// T10 proof: one still per frame. Every colour, number, line and name below is made up to test the layers.
// It is NOT election data, NOT a real border and NOT a real city. Terrain already on disk (no downloads):
//   node out/history_format/stills_full.mjs engine/previews/history_maps_t10.tsx MapsT10 out/terrain_public out/history_format/t10 0 ...
const world = {file: 'assets/maps/world.jpg', bounds: [-180, -60, 180, 85] as [number, number, number, number]};
const europe = {file: 'assets/maps/europe_med.jpg', bounds: [-25, 20, 65, 70] as [number, number, number, number]};
const A = '#3f78b5', B = '#c8503c', usa = {from: {center: [-96.5, 38.5] as [number, number], width: 64}};
const demo = (flip: boolean) => Object.fromEntries(US_STATES.map((s, i) => [s, (i % 3 === 0) !== flip ? A : B]));
const count = (flip: boolean) => US_STATES.filter((_, i) => (i % 3 === 0) !== flip).length;

export const t10: MapShot[] = [
  {template: 'map', dur: 8, terrain: world, view: usa, grey: {at: 0},
    election: {at: 0.4, values: demo(false), tally: {at: 2.4, need: 26, total: 51, sides: [{name: 'Demo A', votes: count(false), colour: A}, {name: 'Demo B', votes: 51 - count(false), colour: B}]}},
    markers: [{at: 3, place: [-77.04, 38.9], kind: 'capital', label: 'capital', pulse: true}, {at: 3.4, place: [-112, 33.4], kind: 'ballot', label: 'demo count', side: 'left'}]},
  {template: 'map', dur: 8, terrain: world, view: usa, grey: {at: 0}, title: 'demo colouring 1', election: {at: 0.4, values: demo(false)},
    split: {view: usa, grey: {at: 0}, title: 'demo colouring 2', election: {at: 0.4, base: '#b9b2a6', values: Object.fromEntries(US_STATES.filter((_, i) => i % 4 === 1).map((s) => [`US-${s}`, B]))}}},
  {template: 'map', dur: 8, terrain: europe, view: {from: {center: [12, 47], width: 52}},
    regions: [{iso: 'DEU', colour: '#3f78b5', at: 0.2}, {iso: 'ITA', colour: '#4f9a62', at: 0.2}],
    flows: [
      {at: 0.5, dur: 2, kind: 'trade', icon: 'ship', chip: 'goods', points: [[-9.1, 38.7], [-11, 44], [-6, 48.5], [1, 51], [4.3, 52]]},
      {at: 1, dur: 2, kind: 'money', chip: 'money', points: [[8.7, 50.1], [10, 47], [11, 44.5], [12.5, 41.9]]},
      {at: 1.5, dur: 2, kind: 'migration', chip: 'people', points: [[28.9, 41], [24, 43], [19, 45.5], [14, 48], [13.4, 52.5]]},
      {at: 2, dur: 2, kind: 'supply', icon: 'truck', points: [[30.5, 50.4], [26, 51.5], [21, 52.2]]},
      {at: 2.5, dur: 2, kind: 'trade', icon: 'plane', width: 6, points: [[-3.7, 40.4], [0, 44.5], [1.5, 47], [2.35, 48.85]]}],
    markers: [{at: 0.4, place: [13.4, 52.5], kind: 'capital', label: 'Berlin'}, {at: 0.6, place: [12.5, 41.9], kind: 'capital', label: 'Rome', side: 'left'}, {at: 1, place: [8.7, 50.1], kind: 'bank', side: 'left'}],
    lettering: [{at: 0.3, style: 'sea', text: 'Mediterranean Sea', place: [5, 38]}, {at: 0.3, style: 'sea', text: 'Atlantic', place: [-8, 55.5]}]},
  {template: 'map', dur: 8, terrain: europe, view: {from: {center: [40, 32], width: 36}},
    regions: [{points: [[36, 34], [40, 37], [44, 36], [45, 33], [41, 31], [37, 31]], colour: '#c9a04a', at: 0.2}],
    borders: [{at: 0.6, style: 'disputed', points: [[38, 36.2], [40, 34.5], [41, 33], [43.5, 32]]}, {at: 1, style: 'historic', points: [[33, 29], [37, 28.5], [42, 29], [47, 30]]}, {at: 1.2, style: 'solid', points: [[45.5, 37.5], [46.5, 35], [47.5, 32.5], [48, 30.5]]}],
    lettering: [{at: 0.4, style: 'region', text: 'demo land', place: [40.5, 34.2], size: 64}, {at: 0.8, style: 'city', text: 'demo city', place: [38.2, 32.4]}, {at: 0.8, style: 'sea', text: 'demo sea', along: [[30, 35.5], [31.5, 34.3], [33, 33.8], [34.5, 34.4]]},
      {at: 1.4, text: 'made-up lines, not real borders', place: [40, 26], size: 40}, {at: 1, style: 'sea', text: 'river name follows the river', along: [[39, 38.5], [41, 36.5], [43.5, 34.5], [45.5, 32.5], [47.5, 30.5]], size: 34}],
    chips: [{at: 1.6, place: [51.4, 35.7], look: 'pack:head_of_state_formal', name: 'leader'}, {at: 1.8, place: [31.2, 30], look: 'pack:general_modern', name: 'general'}],
    markers: [{at: 1.2, place: [51.4, 35.7], kind: 'capital'}]},
  {template: 'map', dur: 8, terrain: world, view: WORLD_VIEW, grey: {at: 0},
    regions: [{iso: 'AUS', colour: '#c8503c', at: 0.3}, {iso: 'CAN', colour: '#3f78b5', at: 0.3}, {iso: 'BRA', colour: '#3f78b5', at: 0.3}],
    flows: [{at: 0.8, dur: 1.6, kind: 'sanction', points: [[-100, 56], [-60, 30], [20, -5], [100, -22], [133, -25]]}, {at: 1.4, dur: 1.6, kind: 'sanction', points: [[-50, -10], [0, -30], [70, -35], [133, -25]]},
      {at: 2.2, dur: 1.6, kind: 'trade', icon: 'ship', points: [[-50, -10], [-40, 20], [-70, 45], [-100, 56]]}],
    markers: [{at: 1, place: [133, -25], kind: 'factory', label: 'demo target', side: 'left', pulse: true}, {at: 1.2, place: [-100, 56], kind: 'tower'}],
    lettering: [{at: 0.5, style: 'region', text: 'demo only', place: [10, 50], size: 70}]},
  {template: 'map', dur: 9, terrain: europe, view: {from: {center: [22, 50], width: 34}}, sequence: true,
    regions: [{iso: 'POL', colour: '#8f8a7c', at: 0.2}],
    flows: [{at: 0.6, dur: 2, kind: 'troops', chip: '1st', points: [[9, 53.6], [12, 54], [15.5, 53.6], [18.6, 52.8]]}, {at: 1.2, dur: 2, kind: 'troops', chip: '2nd', colour: '#3f78b5', points: [[35, 48], [31, 50], [27.5, 51.2], [24.6, 51.9]]},
      {at: 1.8, dur: 2, kind: 'supply', icon: 'train', points: [[12, 48], [15, 49.5], [18, 50], [19.9, 50.1]]}],
    markers: [{at: 3, place: [21.5, 52.2], kind: 'battle', pulse: true}, {at: 3.4, place: [24, 49.8], kind: 'explosion'},
      {at: 3.8, place: [15, 46.5], kind: 'number', n: 1, label: 'first'}, {at: 4.2, place: [20, 47], kind: 'number', n: 2}, {at: 4.6, place: [26, 46.6], kind: 'number', n: 3, label: 'last'}]},
  {template: 'map', dur: 8, view: {from: {center: [0, 0], width: 0.2}, to: {center: [0.004, 0.002], width: 0.185}},
    plan: {seed: 4, river: [[-0.14, 0.03], [-0.07, 0.012], [-0.02, -0.012], [0.04, -0.008], [0.14, -0.04]], wall: [[-0.05, 0.035], [0.035, 0.04], [0.06, 0.005], [0.03, -0.004], [-0.04, 0.006]], parks: [[0.05, -0.035], [-0.07, -0.03], [0.07, 0.03]]},
    markers: [{at: 0.4, place: [0, 0.02], kind: 'capital', label: 'old town'}, {at: 0.8, place: [-0.06, 0.035], kind: 'bank', side: 'left'}, {at: 1.2, place: [0.045, -0.02], kind: 'ballot', label: 'polling place'}, {at: 1.6, place: [-0.03, -0.035], kind: 'factory'}, {at: 2, place: [0.075, 0.012], kind: 'tower', pulse: true}],
    flows: [{at: 2.4, dur: 2, kind: 'migration', chip: 'march', points: [[-0.085, -0.045], [-0.05, -0.022], [-0.02, 0.0], [0, 0.018]]}],
    lettering: [{at: 0.5, style: 'sea', text: 'demo river', along: [[-0.11, 0.03], [-0.07, 0.02], [-0.03, -0.002], [0.0, -0.004]], size: 34}, {at: 3, text: 'generic plan, not a real city', place: [0, -0.043], size: 36}]},
  // regions of the five extra countries: Germany by state, France by region, the UK by nation (demo colours)
  {template: 'map', dur: 8, terrain: europe, view: {from: {center: [4, 50.5], width: 34}}, grey: {at: 0},
    election: {at: 0.3, stagger: 0.02, values: {...Object.fromEntries(REGION_IDS.filter((id) => id.startsWith('DE-')).map((id, i) => [id, [A, B, '#c9a04a'][i % 3]])),
      ...Object.fromEntries(REGION_GROUPS.filter((g) => g.startsWith('FR:')).map((g, i) => [g, [B, '#4f9a62', A, '#c9a04a'][i % 4]])),
      ...Object.fromEntries(REGION_GROUPS.filter((g) => g.startsWith('GB:')).map((g, i) => [g, ['#4f9a62', '#c9a04a', A, B][i % 4]]))}},
    lettering: [{at: 1, text: 'demo colours only', place: [-9, 43], size: 44}]},
  {template: 'map', dur: 8, terrain: world, view: {from: {center: [20, 5], width: 190}}, grey: {at: 0},
    election: {at: 0.3, stagger: 0.02, values: {...Object.fromEntries(REGION_IDS.filter((id) => id.startsWith('IN-')).map((id, i) => [id, [A, B, '#c9a04a'][i % 3]])), ...Object.fromEntries(REGION_IDS.filter((id) => id.startsWith('BR-')).map((id, i) => [id, [B, '#4f9a62', A][i % 3]]))}},
    lettering: [{at: 1, text: 'demo colours only', place: [20, 40], size: 44}]},
];
const all = t10;
const Still = () => { const f = useCurrentFrame(), shot = all[f]; return <MapScene shot={shot} t={shot.dur - 0.4} id={`s${f}`} />; };
registerRoot(() => <Composition id="MapsT10" component={Still} width={1920} height={1080} fps={30} durationInFrames={all.length} />);
