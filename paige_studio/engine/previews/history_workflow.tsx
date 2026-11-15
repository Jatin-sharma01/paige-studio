import {Composition, registerRoot, type CalculateMetadataFunction} from 'remotion';
import {Episode} from '../src/Episode';
import type {FullScene, MapLayer, MapTerrain, Scene, ThemeOverride} from '../src/schema';
import {WORKROOM_SEQUENCE_SECONDS, WorkroomSequence} from '../src/original/scenes/environments/WorkroomSequence';
import {DocksidePilot} from '../src/original/scenes/environments/DocksidePilot';
import {GrainRoomStudy} from '../src/original/scenes/environments/GrainRoomStudy';
import {GRAIN_SEQUENCE_FRAMES, GrainSequence, type GrainSequenceProps} from './grain_sequence';
import {historyFrames} from './history_blocks';
import {HistoryBook, HistoryScribe, type BookProps, type ScribeProps} from './history_visuals';

const grainMetadata: CalculateMetadataFunction<GrainSequenceProps> = ({props}) => ({
  durationInFrames: props.narration ? historyFrames(props.narration) : GRAIN_SEQUENCE_FRAMES,
});

type RoomBlockProps = {duration: number; screenAt?: number; revealAt?: number};
const GrainRoomBlock = ({screenAt, revealAt}: RoomBlockProps) => <GrainRoomStudy screenAt={screenAt} revealAt={revealAt}/>;
const roomMetadata: CalculateMetadataFunction<RoomBlockProps> = ({props}) => ({
  durationInFrames: props.duration,
});
const bookMetadata: CalculateMetadataFunction<BookProps> = ({props}) => ({durationInFrames: props.duration});
const scribeMetadata: CalculateMetadataFunction<ScribeProps> = ({props}) => ({durationInFrames: props.duration});
const samplePage = {file:'assets/documents/berlin_3038_a.jpg', label:'Manuscript', credit:'Source credited in the plan'};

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

const europeanTerrain: MapTerrain = {file: 'assets/maps/europe.jpg', bounds: [-25, 20, 65, 70]};
const TerrainStudy = ({route}: {route: keyof typeof routes}) => {
  const study = routes[route];
  const [lon, lat] = study.region;
  const west: Point[] = [[lon-9, lat-3], [lon-6, lat-4], [lon-4, lat-2], [lon-6, lat-1], [lon-9, lat-3]];
  const expanded: Point[] = [[lon-9, lat-3], [lon-6, lat-4], [lon+2, lat-3], [lon+3, lat-1.5], [lon-6, lat-1], [lon-9, lat-3]];
  const scene: FullScene = {
    id: 'terrain-study', layout: 'full', start: 0, end: 8, theme: atlasTheme,
    layers: [{
      ...mapStudy(study), terrain: europeanTerrain, credit: 'NASA GIBS · Blue Marble',
      regions: [
        {rings: [west], at: 2.9, until: 5.1, dur: .55, color: '#eac277'},
        {rings: [expanded], at: 5.1, dur: .7, color: '#f39469'},
      ],
    }],
    texts: [
      {text: 'Illustrative territory study', x: 60, y: 95, size: 54, align: 'left', box: true},
      {text: 'Year 1', x: 60, y: 190, size: 46, align: 'left', box: true, at: 2.9, until: 5.1},
      {text: 'Year 2', x: 60, y: 190, size: 46, align: 'left', box: true, at: 5.1},
    ],
  };
  return <Episode title="History terrain study" theme="parchment" hostArt="classic" px={1} scenes={[scene]}/>;
};

registerRoot(() => <>
  <Composition id="HistoryWorkflow" component={HistoryWorkflow} defaultProps={{route: 'mediterranean'}}
    width={1920} height={1080} fps={30} durationInFrames={600}/>
  <Composition id="HistoryWorkflowBaltic" component={HistoryWorkflow} defaultProps={{route: 'baltic'}}
    width={1920} height={1080} fps={30} durationInFrames={600}/>
  <Composition id="HistoryTerrain" component={TerrainStudy} defaultProps={{route: 'mediterranean'}}
    width={1920} height={1080} fps={30} durationInFrames={240}/>
  <Composition id="HistoryTerrainBaltic" component={TerrainStudy} defaultProps={{route: 'baltic'}}
    width={1920} height={1080} fps={30} durationInFrames={240}/>
  <Composition id="HistoryWorkroomDay" component={WorkroomSequence} defaultProps={{light: 'day'}}
    width={1920} height={1080} fps={30} durationInFrames={WORKROOM_SEQUENCE_SECONDS * 30}/>
  <Composition id="HistoryWorkroomDusk" component={WorkroomSequence} defaultProps={{light: 'dusk'}}
    width={1920} height={1080} fps={30} durationInFrames={WORKROOM_SEQUENCE_SECONDS * 30}/>
  <Composition id="HistoryDocksidePilot" component={DocksidePilot}
    width={1920} height={1080} fps={30} durationInFrames={300}/>
  <Composition id="HistoryGrainRoomStudy" component={GrainRoomStudy}
    width={1920} height={1080} fps={30} durationInFrames={210}/>
  <Composition id="HistoryGrainRoomBlock" component={GrainRoomBlock}
    width={1920} height={1080} fps={30} defaultProps={{duration: 210}} calculateMetadata={roomMetadata}/>
  <Composition id="HistoryBookBlock" component={HistoryBook}
    width={1920} height={1080} fps={30} defaultProps={{duration:210,spreads:[[samplePage,samplePage]],turns:[]}} calculateMetadata={bookMetadata}/>
  <Composition id="HistoryScribeBlock" component={HistoryScribe}
    width={1920} height={1080} fps={30} defaultProps={{duration:210,writeAt:2,detailAt:3}} calculateMetadata={scribeMetadata}/>
  <Composition id="HistoryGrainSequence" component={GrainSequence}
    width={1920} height={1080} fps={30} durationInFrames={GRAIN_SEQUENCE_FRAMES}
    defaultProps={{}} calculateMetadata={grainMetadata}/>
</>);
