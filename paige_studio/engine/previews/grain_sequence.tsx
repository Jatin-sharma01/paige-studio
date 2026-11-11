import {AbsoluteFill, Sequence} from 'remotion';
import {Episode} from '../src/Episode';
import {GrainRoomStudy} from '../src/original/scenes/environments/GrainRoomStudy';
import type {FullScene} from '../src/schema';

const FPS = 30;
const MAP_FRAMES = 206;
const ROOM_FRAMES = 210;
const EVIDENCE_FRAMES = 156;
export const GRAIN_SEQUENCE_FRAMES = MAP_FRAMES + ROOM_FRAMES + EVIDENCE_FRAMES;

const map: FullScene = {
  id: 'egypt-locator',
  layout: 'full',
  start: 0,
  end: MAP_FRAMES/FPS,
  layers: [{
    layer: 'map',
    terrain: {file: 'assets/maps/egypt_region.jpg', bounds: [-30, 0, 85, 65]},
    credit: 'NASA GIBS · Blue Marble',
    view: {
      from: {center: [19, 32], width: 92},
      to: {center: [32, 28], width: 34},
      at: 1.2,
      dur: 3.5,
    },
    pins: [{place: [31.1, 30.7], label: 'Nile Delta', at: 4.5, color: '#ebbc65'}],
  }],
  texts: [
    {text: 'ANCIENT EGYPT', x: 960, y: 425, size: 126, box: true, at: .95, until: 3.75},
  ],
};

const scan = 'assets/documents/berlin_3038_a.jpg';
const evidence: FullScene = {
  id: 'berlin-papyrus',
  layout: 'full',
  start: 0,
  end: EVIDENCE_FRAMES/FPS,
  background: {image: scan, size: [1200, 465], blur: 42, dim: .48, paper: false},
  layers: [{
    layer: 'image', file: scan, fit: 'contain', move: 'none',
    credit: false,
  }],
  texts: [{
    text: 'Staatliche Museen zu Berlin / Sandra Steiß · CC BY-SA 4.0',
    x: 35, y: 51, size: 24, align: 'left', box: true,
  }],
  stamps: [{text: 'P 3038/A', at: 1.05, x: 1490, y: 260, size: 66, color: '#a8322e', rot: -8}],
  caption: {text: 'Berlin Papyrus · Egyptian medical manuscript', at: 2.35},
  host: {look: 'paige', side: 'right', pose: 'explain', talk: false, x: 1795, scale: .95, at: 3.3},
};

export const GrainSequence = () => (
  <AbsoluteFill style={{background: '#2c251c'}}>
    <Sequence durationInFrames={MAP_FRAMES} name="Terrain locator">
      <Episode title="Egypt locator" theme="parchment" px={1} scenes={[map]}/>
    </Sequence>
    <Sequence from={MAP_FRAMES} durationInFrames={ROOM_FRAMES} name="Illustrated grain room">
      <GrainRoomStudy/>
    </Sequence>
    <Sequence from={MAP_FRAMES + ROOM_FRAMES} durationInFrames={EVIDENCE_FRAMES} name="Papyrus and Paige">
      <Episode title="Berlin Papyrus" theme="parchment" hostArt="classic" px={1} scenes={[evidence]}/>
    </Sequence>
  </AbsoluteFill>
);
