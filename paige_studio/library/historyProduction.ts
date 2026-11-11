import type {FullScene, MapLayer, Stamp, TextItem} from '../engine/src/schema';
import {HISTORY_FPS, type HistoryBlock} from '../engine/previews/history_blocks';

type Locator = {kind: 'locator'; map: MapLayer; title?: TextItem};
type Evidence = {
  kind: 'evidence';
  file: string;
  size: [number, number];
  caption: string;
  credit: string;
  stamp?: Stamp;
};
type Room = {kind: 'grain-room'};
export type ProductionBlock = HistoryBlock & {
  note: string;
  sources: string[];
  visual: Locator | Evidence | Room;
};
export type HistoryProductionPlan = {script: string[]; blocks: ProductionBlock[]};
type TimedBlock = {from: number; duration: number; cues: Record<string, number>};

export function historyScene(block: ProductionBlock, timing: TimedBlock, clip?: string): FullScene {
  const {visual} = block;
  const {cues} = timing;
  const duration = timing.duration/HISTORY_FPS;
  const scene: FullScene = {
    id: block.id, layout: 'full', start: timing.from/HISTORY_FPS,
    end: (timing.from+timing.duration)/HISTORY_FPS, transition: 'cut',
    note: [block.note, ...block.sources].join('\n'), layers: [],
  };
  if (visual.kind === 'locator') {
    scene.template = 'full-history-locator';
    const {map, title} = visual;
    if (map.view?.to && cues.push !== undefined && cues.pin !== undefined && cues.pin <= cues.push) {
      throw new Error(`${block.id}: the map pin must follow the start of the camera move.`);
    }
    const view = map.view?.to && cues.push !== undefined
      ? {...map.view, at: cues.push, dur: cues.pin === undefined ? map.view.dur : cues.pin-cues.push}
      : map.view;
    scene.layers = [{
      ...map, view, pins: map.pins?.map((pin) => ({...pin, at: pin.at ?? cues.pin})),
    }];
    if (title) scene.texts = [{...title, at: cues.title ?? title.at, until: title.until ?? cues.pin}];
    return scene;
  }
  if (visual.kind === 'evidence') {
    scene.template = 'full-history-evidence';
    scene.background = {image: visual.file, size: visual.size, blur: 42, dim: .48, paper: false};
    scene.layers = [{layer: 'image', file: visual.file, fit: 'contain', move: 'none', credit: false}];
    scene.texts = [{text: visual.credit, x: 42, y: 58, size: 40, align: 'left', box: true}];
    scene.caption = {text: visual.caption, at: cues.caption ?? 0};
    if (visual.stamp) scene.stamps = [{...visual.stamp, at: cues.stamp ?? visual.stamp.at}];
    if (cues.host !== undefined) {
      scene.host = {look: 'paige', side: 'right', pose: 'explain', talk: false, x: 1795, scale: .95, at: cues.host};
    }
    return scene;
  }
  if (visual.kind !== 'grain-room' || !clip) throw new Error(`${block.id}: missing rendered visual.`);
  if (cues.screen === undefined || cues.reveal === undefined || cues.reveal <= cues.screen || duration-cues.reveal < .65) {
    throw new Error(`${block.id}: give the grain-room screen and reveal ordered cues and at least .65 seconds to settle.`);
  }
  scene.template = 'full-history-grain-room';
  scene.layers = [{layer: 'video', file: clip, volume: 0, fit: 'contain'}];
  return scene;
}
