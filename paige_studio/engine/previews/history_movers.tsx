import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from 'remotion';
import {actorAt, lookOf, Person} from '../src/history/Cast';
import {Mover, MOVERS, moveAt, type MoverProps} from '../src/history/Movers';
import {Scene} from '../src/history/Scene';
import {C, FONT} from '../src/history/theme';

// T09 proof. Frames 0..PAGES-1: every vehicle, animal and machine, 12 to a page. Then: riders and fleets,
// six motion strips (5 frames at 0.2 s each), and hero stills staged through the scene template.
const names = Object.keys(MOVERS), PER = 12, PAGES = Math.ceil(names.length / PER);
const label = (x: number, y: number, s: string, size = 26) => <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontSize={size} fill={C.ink} stroke="none">{s}</text>;
const rider = (look: string, pose: 'wave' | 'idle' | 'point' = 'idle') => (x: number, y: number, s: number) => <Person look={lookOf(look)} state={actorAt(1.3, {x, pose})} ground={y} scale={s} t={1.3} seed={3} />;
const Tile = ({name, x, y, w, h, t, ...rest}: {x: number; y: number; w: number; h: number} & MoverProps) => {
  const def = MOVERS[name], k = Math.min(w / def.w, h / def.h, 1.6);
  return <g transform={`translate(${x} ${y + (def.mid ? 0 : (def.h * k) / 2)}) scale(${k})`}><Mover name={name} t={t} {...rest} /></g>;
};
const strips: {title: string; cell: (i: number) => React.ReactNode}[] = [
  {title: 'car driving in (move)', cell: (i) => { const m = moveAt([-200, 150], {at: 0, x: 200, speed: 520}, i * 0.2); return <g transform={`translate(${m.x} ${m.y}) scale(.9)`}><Mover name="sedan" t={i * 0.2} d={m.d / 0.9} go={m.go} /></g>; }},
  {title: 'helicopter rotors', cell: (i) => <g transform="translate(20 90) scale(.6)"><Mover name="helicopter" t={i * 0.2 + 0.03} go={1} /></g>},
  {title: 'plane take-off (path)', cell: (i) => { const m = moveAt([-150, 150], {at: 0, path: [[-10, 150], [170, 40]], speed: 420, ease: 'in'}, i * 0.2); return <g transform={`translate(${m.x} ${m.y}) rotate(${-m.tilt * -1}) scale(.42)`}><Mover name="passenger_plane" t={i * 0.2} d={m.d / 0.42} go={m.go} state="gear" /></g>; }},
  {title: 'motorcade passing', cell: (i) => <g transform={`translate(${-330 + i * 150} 150) scale(.42)`}><Mover name="motorcade" t={i * 0.2} d={(i * 150) / 0.42} go={1} rider={rider('pack:head_of_state_modern', 'wave')} /></g>},
  {title: 'sheep flock (fleet)', cell: (i) => <g transform={`translate(${60 + i * 26} 120) scale(.62)`}><Mover name="sheep" t={i * 0.2} d={(i * 26) / 0.62} go={1} fleet={{count: 12, layout: 'flock'}} /></g>},
  {title: 'falling bills', cell: (i) => <g transform="translate(0 96) scale(.3)"><Mover name="falling_bills" t={i * 0.2 + 2} /></g>},
];
const road = {kind: 'motorcade_road', weather: 'clear', time: 'day'} as const;
const heroes = [
  {template: 'scene', dur: 6, set: road, actors: [{look: 'pack:field_reporter', x: 300, pose: 'point'}, {look: 'pack:secret_service', x: 1640}],
    props: [{prop: 'motorcade', x: 1120, y: 1010, scale: 1.25, rider: {look: 'pack:head_of_state_modern', pose: 'wave'}, move: {at: 0, x: 1320, speed: 90}}, {prop: 'helicopter', x: 1500, y: 250, scale: 0.5, move: {at: 0, path: [[1200, 220]], speed: 60}}]},
  {template: 'scene', dur: 6, set: {kind: 'farm_field', state: 'green'}, actors: [{look: 'pack:farmer', x: 1500}],
    props: [{prop: 'tractor', x: 420, y: 930, scale: 1.3, rider: {look: 'pack:farmer'}, move: {at: 0, x: 700, speed: 60}}, {prop: 'sheep', x: 1250, y: 990, scale: 0.9, fleet: {count: 12, layout: 'flock'}}, {prop: 'cow', x: 1050, y: 800, scale: 0.6, flip: true}, {prop: 'eagle', x: 1300, y: 240, scale: 0.4}]},
  {template: 'scene', dur: 6, set: {kind: 'castle'}, actors: [{look: 'knight', x: 1500}],
    props: [{prop: 'riding_horse', x: 500, y: 960, scale: 1.25, gait: 'gallop', rider: {look: 'knight', pose: 'point'}, move: {at: 0, x: 900, speed: 420}}, {prop: 'cart_ox', x: 1250, y: 1010, scale: 0.9, flip: true}, {prop: 'chicken', x: 180, y: 1000, fleet: {count: 4, layout: 'flock'}}]},
];
const Sheet = () => {
  const frame = useCurrentFrame(), t = 1.3;
  if (frame >= PAGES + 2) return <Scene shot={heroes[frame - PAGES - 2] as never} t={1.5} id="hero" />;
  return <AbsoluteFill style={{background: '#f5efdf'}}><svg width={1920} height={1080}>
    {frame < PAGES && names.slice(frame * PER, frame * PER + PER).map((name, i) => {
      const x = 240 + (i % 4) * 480, y = 150 + Math.floor(i / 4) * 360;
      return <g key={name}><Tile name={name} x={x} y={y} w={420} h={250} t={t} d={170} go={1} p={frame % 2 ? 0.7 : 0.7} />{label(x, y + 190, name)}</g>;
    })}
    {frame === PAGES && <g>
      {([['riding_horse', 'knight', 'point'], ['camel', 'merchant', 'idle'], ['elephant', 'king', 'wave'], ['bicycle', 'pack:student', 'idle'], ['limousine', 'pack:head_of_state_modern', 'wave'], ['sedan', 'pack:banker', 'idle'],
        ['helicopter', 'pack:soldier_modern', 'idle'], ['hot_air_balloon', 'pack:field_reporter', 'wave'], ['chariot', 'soldier', 'point'], ['stagecoach', 'farmer', 'idle'], ['rowing_boat', 'farmer', 'idle'], ['tractor', 'pack:farmer', 'idle']] as const).map(([name, look, pose], i) => {
        const x = 240 + (i % 4) * 480, y = 150 + Math.floor(i / 4) * 360;
        return <g key={name}><Tile name={name} x={x} y={y} w={420} h={270} t={t} d={170} go={1} rider={rider(look, pose)} gait={i === 0 ? 'gallop' : 'walk'} />{label(x, y + 190, `${name} + rider`)}</g>;
      })}
    </g>}
    {frame === PAGES + 1 && strips.map((s, r) => <g key={r} transform={`translate(0 ${r * 180})`}>
      {label(960, 22, s.title, 22)}
      {[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(${i * 384} 0)`}><clipPath id={`cell${r}${i}`}><rect x={2} y={26} width={380} height={152} /></clipPath><rect x={2} y={26} width={380} height={152} fill="#e6ddc6" stroke={C.ink} strokeWidth={2} /><g clipPath={`url(#cell${r}${i})`}><g transform="translate(192 0)">{s.cell(i)}</g></g></g>)}
    </g>)}
  </svg></AbsoluteFill>;
};
registerRoot(() => <Composition id="Movers" component={Sheet} width={1920} height={1080} fps={30} durationInFrames={PAGES + 2 + heroes.length} />);
