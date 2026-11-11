import {Composition, registerRoot} from 'remotion';
import {Episode} from '../src/Episode';
import type {MapLayer, Scene, ThemeOverride} from '../src/schema';

const atlasTheme: ThemeOverride = {
  base: 'parchment',
  map: {
    sea: '#204d60', land: '#d7bf8c', border: '#a58e65', glow: '#29576a',
    highlight: '#ba8052', highlight2: '#708f7d', label: '#302a24',
  },
};

type Point = [number, number];
type RouteStudy = {
  overview: Point; region: Point; width: number; from: Point; to: Point;
  origin: string; destination: string;
};

// Illustrative endpoints for checking projection and readability, without a
// claim about any historical journey or period boundaries.
const routes: Record<'mediterranean' | 'baltic', RouteStudy> = {
  mediterranean: {
    overview: [15, 38], region: [16, 39], width: 28, from: [12.5, 37.9], to: [23.6, 38],
    origin: 'Western harbor', destination: 'Eastern harbor',
  },
  baltic: {
    overview: [18, 56], region: [20, 57], width: 29, from: [12.6, 55.7], to: [24.1, 57],
    origin: 'Western harbor', destination: 'Eastern harbor',
  },
};

function mapStudy(study: RouteStudy): MapLayer {
  return {
    layer: 'map',
    view: {
      from: {center: study.overview, width: 75},
      to: {center: study.region, width: study.width},
      at: .35, dur: 2.4,
    },
    baseDesaturation: {at: 2.8, dur: .25, amount: .85},
    pins: [
      {place: study.from, label: study.origin, at: 2.65, color: '#f0bd68'},
      {place: study.to, label: study.destination, at: 4.5, color: '#f0bd68'},
    ],
    routes: [{from: study.from, to: study.to, at: 3.25, dur: 1.5, color: '#fff2c8', dashed: true}],
  };
}

const historyScenes = (study: RouteStudy): Scene[] => [
  {
    id: 'locate', layout: 'full', start: 0, end: 6, theme: atlasTheme,
    layers: [mapStudy(study)],
    caption: {text: 'Illustrative route', at: .25},
  },
  {
    id: 'workroom', layout: 'stage', start: 6, end: 13, transition: 'cut',
    ground: 1010, originalStage: {cast: [0, 1], setting: 'meeting-room'},
    characters: [
      {look: 'woman', x: 580, scale: 1.45, pose: 'present'},
      {look: 'plain', x: 1340, scale: 1.45, pose: 'explain', facing: -1},
    ],
    texts: [{text: 'The cargo arrives', x: 960, y: 250, box: true},
      {text: 'Now account for it', x: 960, y: 365, box: true, at: 3.5}],
  },
  {
    id: 'mechanism', layout: 'host', start: 13, end: 20, transition: 'cut',
    side: 'right', big: true, host: {look: 'paige', pose: 'explain'},
    screen: [{
      layer: 'flow', title: 'How a cargo tally works', source: 'Illustrative example',
      nodes: [{label: 'Unload'}, {label: 'Count'}, {label: 'Record'}],
      links: [{from: 0, to: 1, label: 'Goods'}, {from: 1, to: 2, label: 'Tally'}],
      times: [1.5, 3.9],
    }],
  },
];

const HistoryWorkflow = ({route}: {route: keyof typeof routes}) => (
  <Episode title="History workflow proof" theme="parchment" hostArt="classic" px={1} scenes={historyScenes(routes[route])}/>
);

registerRoot(() => <>
  <Composition id="HistoryWorkflow" component={HistoryWorkflow} defaultProps={{route: 'mediterranean'}}
    width={1920} height={1080} fps={30} durationInFrames={600}/>
  <Composition id="HistoryWorkflowBaltic" component={HistoryWorkflow} defaultProps={{route: 'baltic'}}
    width={1920} height={1080} fps={30} durationInFrames={600}/>
</>);
