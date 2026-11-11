import type {CameraKey, DocumentLayer, FlowLayer, FullScene, MapLayer, ObjectMove, Scene, SceneObject, StageScene, Stamp, TextItem} from '../engine/src/schema';
import {HISTORY_FPS, type HistoryBlock} from '../engine/previews/history_blocks';
import type {BookProps, BookSpread, ScribeProps} from '../engine/previews/history_visuals';

type Locator = {kind: 'locator'; map: MapLayer; title?: TextItem; overlayCues?: {routes?: (string|null)[]; regions?: (string|null)[]; pins?: (string|null)[]}};
type Evidence = {
  kind: 'evidence';
  file: string;
  size: [number, number];
  caption: string;
  credit: string;
  stamp?: Stamp;
};
type Room = {kind: 'grain-room'};
type Book = {kind: 'book'; spreads: BookSpread[]; turns: string[]};
type Scribe = {kind: 'scribe'};
type Action = {
  kind: 'action';
  stage: Pick<StageScene, 'background' | 'ground' | 'characters' | 'texts' | 'originalStage'>;
  props: (Omit<SceneObject, 'moves'> & {moves?: (Omit<ObjectMove, 'at'> & {cue: string})[]})[];
  shots: (Omit<CameraKey, 'at'> & {cue?: string})[];
  performances?: {actor:number;cue:string;pose:string}[];
  parallax?: number;
};
type Comparison = {kind: 'comparison'; title: string; items: [{value: string; label: string}, {value: string; label: string}]};
type Document = {kind:'document'; document:DocumentLayer; credit:string; caption?:string};
type Explain = {kind:'explain'; diagram:Omit<FlowLayer,'layer'|'times'>; reveals?:string[]};
export type ProductionBlock = HistoryBlock & {
  note: string;
  sources: string[];
  visual: Locator | Evidence | Room | Book | Scribe | Comparison | Action | Document | Explain;
  effects?: {file:string;cue:string;volume:number}[];
};
export type HistoryProductionPlan = {
  script: string[];
  blocks: ProductionBlock[];
  chapters?: {startBlock: string; title: string}[];
};

export function historyChapters(plan: {blocks: readonly {id:string}[]; chapters?: HistoryProductionPlan['chapters']}): Map<string,string> {
  const ids=new Map(plan.blocks.map((block,index)=>[block.id,index]));
  const chapters=new Map<string,string>();
  if(plan.chapters===undefined) return chapters;
  if(!Array.isArray(plan.chapters)) throw new Error('History chapters must be an array.');
  let previous=-1;
  for(const entry of plan.chapters){
    const index=ids.get(entry?.startBlock);
    if(index===undefined || index<=previous) throw new Error('Use an existing start block for each chapter, in story order.');
    const title=typeof entry.title==='string'?entry.title.trim():'';
    if(!title || title.length>100 || /[\r\n]/.test(title)) throw new Error(`Chapter ${entry.startBlock} needs a one-line title of up to 100 characters.`);
    chapters.set(entry.startBlock,title);
    previous=index;
  }
  return chapters;
}
type TimedBlock = {from: number; duration: number; cues: Record<string, number>};

export type HistoryRender =
  | {id:'HistoryGrainRoomBlock'; title:string; inputs:string[]; props:{duration:number; screenAt:number; revealAt:number}}
  | {id:'HistoryBookBlock'; title:string; inputs:string[]; props:BookProps}
  | {id:'HistoryScribeBlock'; title:string; inputs:string[]; props:ScribeProps};

export function historyRender(block: ProductionBlock, {duration, cues}: TimedBlock): HistoryRender | undefined {
  const {visual} = block;
  const seconds = duration/HISTORY_FPS;
  if (visual.kind === 'grain-room') {
    if (cues.screen === undefined || cues.reveal === undefined || cues.reveal <= cues.screen || seconds-cues.reveal < .65) {
      throw new Error(`${block.id}: give the grain-room screen and reveal ordered cues and at least .65 seconds to settle.`);
    }
    return {id:'HistoryGrainRoomBlock',title:'Illustrated grain room',inputs:[],props:{duration,screenAt:cues.screen,revealAt:cues.reveal}};
  }
  if (visual.kind === 'scribe') {
    if (cues.write === undefined || cues.detail === undefined || cues.detail < cues.write || seconds-Math.max(cues.write+1.3,cues.detail+.65) < .2) {
      throw new Error(`${block.id}: give the writing and detail cues time to settle.`);
    }
    return {id:'HistoryScribeBlock',title:'Illustrated scribe',inputs:[],props:{duration,writeAt:cues.write,detailAt:cues.detail}};
  }
  if (visual.kind === 'book') {
    const turns = visual.turns.map((cue) => cues[cue]);
    const pages = visual.spreads.flat();
    if (visual.spreads.length !== turns.length+1 || visual.spreads.some((spread) => spread.length !== 2)
      || pages.some((page) => !page.file?.trim() || !page.label?.trim() || !page.credit?.trim())
      || turns.some((at,i) => !Number.isFinite(at) || at+.65 > seconds || (i>0 && at-turns[i-1]<.65))) {
      throw new Error(`${block.id}: book needs two credited pages per spread and ordered turn cues with readable holds.`);
    }
    return {id:'HistoryBookBlock',title:'Archival book spread',inputs:[...new Set(pages.map((page)=>page.file))],
      props:{duration,spreads:visual.spreads,turns}};
  }
}

export function historyScene(block: ProductionBlock, timing: TimedBlock, clip?: string): Scene {
  const {visual} = block;
  const {cues} = timing;
  const duration = timing.duration/HISTORY_FPS;
  const sfx=block.effects?.map(({file,cue,volume})=>{
    const at=cues[cue];
    if(!/^assets\/sfx\/[a-z0-9_-]+\.wav$/.test(file) || at===undefined || !Number.isFinite(volume) || volume<0 || volume>1)
      throw new Error(`${block.id}: use a project effect, a valid cue and a volume between 0 and 1.`);
    return {file,at,volume};
  });
  const scene: FullScene = {
    id: block.id, layout: 'full', start: timing.from/HISTORY_FPS,
    end: (timing.from+timing.duration)/HISTORY_FPS, transition: 'cut',
    note: [block.note, ...block.sources].join('\n'), layers: [],
    ...(sfx ? {sfx} : {}),
  };
  if (visual.kind === 'action') {
    const at = (cue: string) => {
      if (cues[cue] === undefined) throw new Error(`${block.id}: action cue "${cue}" is missing.`);
      return cues[cue];
    };
    const track = <T extends {at: number; dur?: number}>(keys: T[], defaultDuration: number) => {
      let end = 0;
      for (const key of keys) {
        const moveDuration = key.dur ?? defaultDuration;
        if (!Number.isFinite(moveDuration) || moveDuration < 0 || key.at < end-1e-8
          || key.at+moveDuration > duration+1e-8) {
          throw new Error(`${block.id}: action tracks need ordered, non-overlapping moves inside the shot.`);
        }
        end = key.at+moveDuration;
      }
      return keys;
    };
    const objects = visual.props.map(({moves, ...object}) => ({
      ...object,
      moves: moves && track(moves.map(({cue, ...move}) => ({...move, at: at(cue)})), 0),
    }));
    const keys = track(visual.shots.map(({cue, ...key}) => ({...key, at: cue === undefined ? 0 : at(cue)})), .45);
    const characters=visual.stage.characters.map(actor=>({...actor}));
    for(const performance of visual.performances ?? []){
      const actor=characters[performance.actor];
      if(!actor) throw new Error(`${block.id}: no actor at index ${performance.actor}.`);
      actor.keys=[...(actor.keys ?? []),{at:at(performance.cue),pose:performance.pose}];
    }
    return {
      ...visual.stage, id: scene.id, layout: 'stage', start: scene.start, end: scene.end,
      transition: 'cut', note: scene.note, template: 'stage-history-action', objects,characters,
      camera: {keys, parallax: visual.parallax},
      ...(sfx ? {sfx} : {}),
    };
  }
  if (visual.kind === 'locator') {
    scene.template = 'full-history-locator';
    const {map, title, overlayCues} = visual;
    const reveal = <T extends {at?: number; dur?: number; base?: boolean}>(
      overlays: T[] | undefined, ids: (string|null)[] | undefined, kind: string, defaultDuration?: number,
    ) => {
      if (!ids) return overlays;
      if (!overlays || overlays.length!==ids.length) throw new Error(`${block.id}: supply one cue per map ${kind}.`);
      return overlays.map((overlay,i)=>{
        const id=ids[i];
        if (id===null) return overlay;
        const at=cues[id], drawDuration=overlay.dur ?? defaultDuration;
        if (at===undefined || overlay.base || (drawDuration!==undefined && (!Number.isFinite(drawDuration) || drawDuration<=0 || at+drawDuration>duration+1e-8)))
          throw new Error(`${block.id}: map ${kind} cue "${id}" or its duration is invalid.`);
        return {...overlay,at};
      });
    };
    if (map.view?.to && cues.push !== undefined && cues.pin !== undefined && cues.pin <= cues.push) {
      throw new Error(`${block.id}: the map pin must follow the start of the camera move.`);
    }
    const view = map.view?.to && cues.push !== undefined
      ? {...map.view, at: cues.push, dur: cues.pin === undefined ? map.view.dur : cues.pin-cues.push}
      : map.view;
    scene.layers = [{
      ...map, view, pins: reveal(map.pins?.map((pin) => ({...pin, at: pin.at ?? cues.pin})),overlayCues?.pins,'pin'),
      routes: reveal(map.routes,overlayCues?.routes,'route',1.5),
      regions: reveal(map.regions,overlayCues?.regions,'region',1.2),
    }];
    if (title) scene.texts = [{...title, at: cues.title ?? title.at, until: title.until ?? cues.pin}];
    return scene;
  }
  if (visual.kind === 'evidence') {
    scene.template = 'full-history-evidence';
    scene.background = {image: visual.file, size: visual.size, blur: 42, dim: .48, paper: false};
    scene.layers = [{layer: 'image', file: visual.file, fit: 'contain', move: 'none', credit: visual.credit}];
    scene.caption = {text: visual.caption, at: cues.caption ?? 0};
    if (visual.stamp) scene.stamps = [{...visual.stamp, at: cues.stamp ?? visual.stamp.at}];
    if (cues.host !== undefined) {
      scene.host = {look: 'paige', side: 'right', pose: 'explain', talk: false, x: 1795, scale: .95, at: cues.host};
    }
    return scene;
  }
  if (visual.kind === 'document') {
    scene.template='full-document';
    scene.layers=[{...visual.document,credit:visual.credit}];
    if(visual.caption) scene.caption={text:visual.caption,at:cues.caption ?? 0};
    return scene;
  }
  if (visual.kind === 'explain') {
    const times=visual.reveals?.map(id=>cues[id]);
    if(times && (times.length!==visual.diagram.links.length || times.some((at,i)=>at===undefined || (i>0 && at<=times[i-1]))))
      throw new Error(`${block.id}: give each diagram link an ordered reveal cue.`);
    scene.template='full-flow';
    scene.layers=[{...visual.diagram,layer:'flow',times}];
    if(cues.host!==undefined) scene.host={look:'paige',side:'right',pose:'explain',talk:false,scale:.85,at:cues.host};
    return scene;
  }
  if (visual.kind === 'comparison') {
    if (cues.first === undefined || cues.second === undefined || cues.second <= cues.first || visual.items.length !== 2) {
      throw new Error(`${block.id}: comparison needs two items and two ordered cues.`);
    }
    scene.template = 'full-history-comparison';
    scene.layers = [{layer:'stats',title:visual.title,items:visual.items,times:[cues.first,cues.second]}];
    scene.texts = visual.items.map(({label},i)=>({
      text: label, x: i ? 1440 : 480, y: 540, size: 58, box: true,
      until: i ? cues.second : cues.first,
    }));
    return scene;
  }
  if (!clip) throw new Error(`${block.id}: missing rendered visual.`);
  scene.template = `full-history-${visual.kind}`;
  scene.layers = [{layer: 'video', file: clip, volume: 0, fit: 'contain'}];
  return scene;
}
