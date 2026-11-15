import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from 'remotion';
import {MapScene} from '../src/history/Map';
import {OUTFITS, Paige} from '../src/history/Paige';
import {Studio} from '../src/history/Studio';
import {C, FONT, WORLD_VIEW} from '../src/history/theme';
import type {Brows, MapShot, PaigeFace, PoseName, StudioShot} from '../src/history/types';

// T14 proof. Frame 0 poses, 1 brows and faces and mouths, 2 outfits, 3 before / after, 4 map head crops, 5.. studio heroes.
export const POSE_NAMES: PoseName[] = ['idle', 'point_right', 'point_up', 'present', 'shrug', 'both_arms_up', 'hand_to_chin', 'hand_on_hip', 'arms_crossed', 'count_3', 'facepalm', 'lean_in', 'step_back', 'wave'];
export const BROWS: Brows[] = ['flat', 'up', 'worried', 'angry', 'sad', 'smug', 'surprised', 'soft'];
export const FACES: PaigeFace[] = ['plain', 'puff', 'laugh', 'sigh'];
const label = (x: number, y: number, s: string, size = 30) => <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontSize={size} fill={C.ink}>{s}</text>;
const world = {file: 'assets/maps/world.jpg', bounds: [-180, -60, 180, 85] as [number, number, number, number]};
export const heroes: StudioShot[] = [
  {template: 'studio', dur: 9, dress: 'clean', glance: true, poses: [{at: 0.3, pose: 'point_right'}], exhibits: [{kind: 'diagram', title: 'sample seats', chart: {type: 'seats', majority: 218, parts: [{label: 'Party A', value: 212}, {label: 'Party B', value: 187}, {label: 'Others', value: 36}]}}]},
  {template: 'studio', dur: 9, dress: 'desk', outfit: 'judge_robe', holds: {prop: 'gavel_hand'}, poses: [{at: 0.3, pose: 'count_1'}], brows: [{at: 0, brows: 'angry'}], exhibits: [{kind: 'prop', prop: 'scales_of_justice', label: 'sample ruling'}]},
  {template: 'studio', dur: 9, dress: 'screen', outfit: 'suit_jacket', poses: [{at: 0.3, pose: 'present'}], exhibits: [{kind: 'guest', look: 'pack:central_banker', name: 'sample guest', pose: 'shrug'}, {kind: 'prop', prop: 'coin_stack', slot: 'small', at: 0.6}]},
  {template: 'studio', dur: 9, dress: 'chalk', outfit: 'lab_coat', poses: [{at: 0.3, pose: 'hand_to_chin'}], faces: [{at: 0, face: 'sigh'}], exhibits: [{kind: 'word', text: 'old exhibit', at: 0.4}, {kind: 'prop', prop: 'graph_arrow_down', enter: 'swap', at: 2, label: 'swapped in'}]},
  {template: 'studio', dur: 9, dress: 'board', outfit: 'trench_coat', holds: {prop: 'binoculars'}, poses: [{at: 0.3, pose: 'lean_in'}], brows: [{at: 0, brows: 'smug'}], exhibits: [{kind: 'prop', prop: 'red_folder', enter: 'slide', label: 'slid in'}]},
];
export const mapHost: MapShot = {template: 'map', dur: 8, terrain: world, view: WORLD_VIEW, host: {outfit: 'winter_coat', poses: [{at: 1, pose: 'point'}]}, pins: [{at: 0.5, place: [-0.13, 51.5], label: 'sample pin', side: 'left'}]};
const Frame = () => {
  const f = useCurrentFrame(), t = 3.37;
  const grid = (n: number, cols: number, draw: (i: number, x: number, y: number) => React.ReactNode, h = 520) => <AbsoluteFill style={{background: C.studio}}><svg width={1920} height={1080}>{[...Array(n)].map((_, i) => draw(i, (1920 / cols) * ((i % cols) + 0.5), 60 + h * (Math.floor(i / cols) + 1) - 60))}</svg></AbsoluteFill>;
  if (f === 0) return grid(14, 7, (i, x, y) => <g key={i}><Paige x={x - 20} ground={y - 40} scale={0.78} t={t} poses={[{at: 0, pose: POSE_NAMES[i]}]} mouth={i % 3 ? 0 : 0.7} />{label(x, y + 6, POSE_NAMES[i])}</g>);
  if (f === 1) return grid(16, 8, (i, x, y) => { const b = i < 8 ? BROWS[i] : 'flat', fc = i >= 8 && i < 12 ? FACES[i - 8] : 'plain', shape = i >= 12 ? i - 11 : 0;
    return <g key={i}><clipPath id={`hc${i}`}><rect x={x - 115} y={y - 470} width={230} height={330} /></clipPath><g clipPath={`url(#hc${i})`}><Paige x={x - 30} ground={y + 330} scale={1.5} t={t} brows={b} face={fc} mouth={shape ? {open: 0.9, shape} : 0} glance={i === 9 ? 1 : 0} /></g>{label(x, y - 100, i < 8 ? `brows: ${b}` : i < 12 ? `face: ${fc}` : `mouth shape ${shape}`, 28)}</g>; });
  if (f === 2) return grid(8, 8, (i, x) => <g key={i}><Paige x={x - 10} ground={700} scale={0.8} t={t} outfit={OUTFITS[i]} poses={[{at: 0, pose: i % 2 ? 'hand_on_hip' : 'idle'}]} />{label(x, 760, OUTFITS[i])}<g fill={C.ink}><Paige x={x - 4} ground={1010} scale={0.3} t={t} outfit={OUTFITS[i]} /></g>{label(x, 1050, '320 px size', 22)}</g>, 1000);
  if (f === 3) return <AbsoluteFill style={{background: C.studio}}><svg width={1920} height={1080}><Paige x={520} ground={950} scale={1.3} t={t} poses={[{at: 0, pose: 'point'}]} brows="up" mouth={0.6} />{label(520, 1020, 'before: same fields as today (point, brows up)', 40)}
    <Paige x={1380} ground={950} scale={1.3} t={t} poses={[{at: 0, pose: 'count_2'}]} brows="smug" outfit="suit_jacket" glance={1} mouth={0.6} />{label(1380, 1020, 'after: count_2, smug, suit_jacket, glance', 40)}<path d="M960 80V1000" stroke={C.ink} strokeWidth={4} strokeDasharray="14 14" /></svg></AbsoluteFill>;
  if (f === 4) return <MapScene shot={mapHost} t={2.2} id="mh" />;
  return <Studio shot={heroes[f - 5]} t={7.37} id={`h${f}`} />;
};
registerRoot(() => <Composition id="PaigeV2" component={Frame} width={1920} height={1080} fps={30} durationInFrames={5 + heroes.length} />);
