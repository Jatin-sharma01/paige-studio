// The shape of scenes.json. One file describes a whole video.
// All times are in seconds. Times inside a scene (`at`) count from the scene's start.
// Paths (images, clips, audio) are relative to the project folder, e.g. "assets/map.jpg".

export type Word = {word: string; start: number; end: number};

export type EpisodeProps = {
  format?: 'history';
  beatSheet?: string; // editable source for a history-format project in the normal Studio
  history?: import('./history/Player').HistoryProps; // resolved by the project loader
  historyWarnings?: string[];
  title?: string;
  channel?: string; // a profile in library/channels: host, theme, fps and look defaults shared by a channel's videos
  fps?: number; // default 30
  px?: number; // MS Paint pixel size: 1 = smooth, 2 = default, 3 = chunky
  theme?: string | ThemeOverride; // a theme from library/themes, or {base, ...overrides}
  audio?: string; // narration, e.g. "audio/voice.mp3"
  words?: Word[] | string; // Whisper word timestamps, or a path to them (e.g. "audio/voice.words.json")
  places?: Record<string, [number, number]>; // extra map places for this video: name -> [lon, lat]
  scenes: Scene[];
  music?: string; // the music bed, already ducked under the voice (agents/sound/sound.py music)
  hostArt?: 'classic' | 'original'; // opt-in clothed Paige host for board and corner layouts
  chapterTag?: boolean; // a small tag in the top corner with the chapter's number and name, after each chapter opener
  // Filled in by the tools, not by hand:
  assets?: Record<string, AssetInfo>; // from assets/index.json, used for credit lines
  review?: ReviewMark; // the review page draws the owner's selection on a still
  // Set only by the fast-lane exporter (cli/fastlane.ts), which draws a picture scene's layers one at a time:
  // plate = the background and its blurred fill, fg = the picture alone on transparent, overlay = caption, credit and
  // year alone on transparent. ffmpeg then moves the picture and lays the three together.
  lane?: 'plate' | 'fg' | 'overlay';
};

export type AssetInfo = {credit?: string; license?: string; kind?: string};
// box is the bounding box; shape and points say how it was drawn (rect by default)
export type ReviewMark = {frame: number; box: [number, number, number, number]; shape?: 'rect' | 'ellipse' | 'pen'; points?: [number, number][]};

export type ThemeOverride = {base?: string} & Partial<Theme>;

export type Theme = {
  backdrop: {color: string; glow?: string; texture?: 'paper' | 'grain' | 'none'; grain?: number; vignette?: number; image?: string; imageOpacity?: number};
  chalk: string | null; // edge colour around characters and drawings, null = off
  text: string; // captions drawn straight on the backdrop
  accent: string;
  accent2: string;
  card: {fill: string; line: string; text: string};
  screen: {border: string; line: string; shadow: string; tilt: number};
  map: {sea: string; land: string; border: string; highlight: string; highlight2: string; label: string; glow: string};
  media: {grade: 'none' | 'warm' | 'sepia' | 'bw'};
};

export type Scene = StageScene | HostScene | FullScene | KineticScene;
export type Layout = Scene['layout'];

type SceneBase = {
  id: string;
  start: number;
  end: number;
  template?: string; // the library template this scene was made from
  note?: string; // what the scene is for, shown on the review page
  chapterTitle?: string; // navigation and music boundary at the start of this shot
  year?: string; // year badge in the top-left corner
  caption?: Caption | string; // lower caption
  theme?: string | ThemeOverride; // this scene only
  sfx?: {file: string; at?: number; volume?: number}[];
  cutouts?: Cutout[]; // photo cutouts (transparent PNGs) placed over the scene
  // how this scene comes in over the one before: fade (default, 0.35 s), push from the right, a hard cut, whip (a fast
  // blurred slide), zoom (punches through the old scene into the new one), wipe (a white bar sweeps the new one in),
  // flash (a white camera flash). The channel's own moves: paint (a brush paints the new scene on in strokes), bucket
  // (a paint bucket floods it in from a point), tear (the old scene is ripped away), shutter (slats open), pixel (MS Paint
  // blocks flip over), slam (the new scene drops in from above and bounces), doors (two doors shut on the old scene and open
  // on the new one), scribble (a marker scribbles over the frame, then away), film (a film strip rolls up), glitch (a broken
  // screen for a beat; tech stories only)
  transition?: 'fade' | 'push' | 'cut' | 'whip' | 'zoom' | 'wipe' | 'flash' | 'paint' | 'bucket' | 'tear' | 'shutter' | 'pixel' | 'slam' | 'doors' | 'scribble' | 'film' | 'glitch';
  transitionColor?: string; // the colour leading a paint, bucket, shutter or pixel transition; the theme's accent by default
  motion?: Motion; // camera over the whole scene; host scenes get a slow push by default
  stamps?: Stamp[]; // rubber stamps, lawn signs and price tags slammed over the scene
  marks?: SceneMark[]; // hand-drawn circles, arrows and underlines over the scene, in 1920x1080 pixels
};

// push: how much the camera creeps in over the scene (0.03 = 3%; 0 = still); punch: seconds when it bumps in and
// shakes for a beat (a number lands, a stamp hits); focus: the point it pushes towards, 1920x1080 pixels
export type Motion = {push?: number; punch?: number[]; focus?: [number, number]};
// sign = a red lawn sign on a post that drops in; tag = a price tag that swings in; stamp (default) = a rubber stamp;
// burst = a comic explosion; speech = a speech bubble (tail towards `side`); sticky = a yellow sticky note
export type Stamp = {text: string; at?: number; until?: number; x?: number; y?: number; style?: 'stamp' | 'sign' | 'tag' | 'name' | 'burst' | 'speech' | 'sticky'; color?: string; rot?: number; size?: number; side?: 'left' | 'right'};
// spot darkens everything but an ellipse round the box, to point at one person or line in a picture
export type SceneMark = {type: 'circle' | 'arrow' | 'underline' | 'spot'; box: [number, number, number, number]; at?: number; until?: number; dur?: number; color?: string};

// A transparent PNG, usually made by agents/cutout from a photo, with its
// white sticker edge already baked in.
export type Cutout = {
  file: string;
  x: number; // centre, 1920x1080 pixels
  y: number; // bottom edge
  h?: number; // height in pixels, default 400
  at?: number;
  until?: number;
  enter?: 'pop' | 'slide-left' | 'slide-right' | 'slide-up' | 'drop' | 'fade' | 'none'; // default pop
  exit?: 'pop' | 'slide-left' | 'slide-right' | 'slide-down' | 'fade' | 'none'; // default fade
  motion?: 'float' | 'sway' | 'none'; // gentle idle motion, default float
  flip?: boolean;
  tilt?: number; // degrees
  depth?: 'front' | 'back'; // in front of or behind the characters, default back
  credit?: string | false;
};

export type Caption = {text: string; at?: number; until?: number};

// ---- stage: characters acting across the frame ----
export type OriginalStageSetting = 'civic' | 'rally' | 'west-wing' | 'meeting-room' | 'election-night' | 'dunes' | 'workshop';

export type StageScene = SceneBase & {
  layout: 'stage';
  // Opt-in original artwork. No inferred historical likeness or room reconstruction.
  originalStage?: {cast: number[]; setting: OriginalStageSetting};
  background?: Background;
  ground?: number; // y of the floor line, default 900
  characters: CharacterInScene[];
  objects?: SceneObject[];
  texts?: TextItem[];
  camera?: Camera;
  outline?: string | false; // edge around the MS Paint layer; theme.chalk by default
};

// ---- host: the host on one side, a screen box on the other ----
export type HostScene = SceneBase & {
  layout: 'host';
  side?: 'left' | 'right'; // where the host stands, default left
  background?: Background; // a real map, painting or photo behind the host and the box (image, view for zoom/pan, blur, dim)
  host?: Partial<CharacterInScene>; // default: Paige, explaining, talking the whole scene
  screen: Layer[]; // what the box shows; each layer starts at its `at` and replaces the one before
  texts?: TextItem[];
  close?: boolean; // tighter framing on the host, bigger screen box
  big?: boolean; // the board takes most of the frame with Paige small at its corner, and its text is drawn about 30% larger (for phones)
  boxIn?: 'drop' | 'rise' | 'slide' | 'swing'; // how the board arrives while Paige stays put; pair it with transition "cut"
};

// ---- full: one layer fills the frame, the host can pop into a corner ----
export type FullScene = SceneBase & {
  layout: 'full';
  layers: Layer[];
  background?: Background; // behind the layers, e.g. a blurred copy of a portrait shown whole with fit: "contain"
  host?: Partial<CharacterInScene> & {side?: 'left' | 'right'; at?: number; until?: number};
  texts?: TextItem[];
};

// ---- kinetic: words type onto the screen ----
export type KineticScene = SceneBase & {
  layout: 'kinetic';
  text: string; // the words to type on, normally the narration for this scene
  emphasis?: string[]; // words drawn in the accent colour
  size?: number; // font size in 1080p pixels, default 110
  color?: string;
  // paper (default) plain type on the backdrop; marker a highlighter sweeps over the emphasis words as they are said;
  // hit the emphasis words land huge over a darkened picture; strips each line on a torn paper strip over a dark picture;
  // chalk a chalkboard; over outlined white type on a real picture; notebook pen on lined paper
  style?: 'paper' | 'marker' | 'hit' | 'strips' | 'chalk' | 'over' | 'notebook';
  background?: Background; // the picture behind strips and over
  host?: Partial<CharacterInScene> & {side?: 'left' | 'right'; at?: number; until?: number}; // Paige pops up beside the words to react
};

// ---- layers: what goes in the screen box or the full frame ----
export type Layer = ImageLayer | DocumentLayer | VideoLayer | MapLayer | ChartLayer | CardLayer | QuoteLayer | StatsLayer | ListLayer | TimelineLayer | VersusLayer | HeadlineLayer
  | ReceiptLayer | CashLayer | PeopleLayer | PaycheckLayer | UnitsLayer | ScaleLayer | SpreadLayer | TitleLayer | RoadLayer
  | FlowLayer | TrendLayer | FlapLayer | MythLayer | BuildLayer | CalendarLayer
  | BubbleLayer | TickerLayer | DominoLayer | GaugeLayer | IcebergLayer | RaceLayer | StairsLayer | ChapterLayer | PileLayer | BoardLayer
  | JengaLayer | NestLayer | DonutLayer | FunnelLayer | LoopLayer | BurnLayer | FlipLayer | AlertsLayer | PressLayer | TugLayer | EndCardLayer | ScorecardLayer
  | FlipMapLayer | SeatsLayer | CalledLayer | PostLayer;

type LayerBase = {
  at?: number; // seconds into the scene; each layer replaces the one before
  credit?: string | false;
  enter?: 'fade' | 'slide' | 'cut' | 'wipe'; // how it replaces the layer before: dissolves over it (default), pushes it out sideways, a hard cut, or wipe (a white bar sweeps across, then/now)
};

// Ken Burns move: [centre x, centre y, zoom] as fractions of the image; zoom 1 = fits the box.
export type Move = [number, number, number];

export type ImageLayer = LayerBase & {
  layer: 'image';
  file: string;
  move?: {from?: Move; to?: Move} | 'in' | 'out' | 'left' | 'right' | 'up' | 'down' | 'none';
  fit?: 'cover' | 'contain';
  grade?: Theme['media']['grade'];
};

// A scanned document: starts whole, then zooms to `focus` and marks lines.
export type DocumentLayer = LayerBase & {
  layer: 'document';
  file: string;
  focus?: {at?: number; box: Box; dur?: number}; // zoom to this box (fractions of the page)
  marks?: DocMark[];
  grade?: Theme['media']['grade'];
};
export type Box = [x: number, y: number, w: number, h: number]; // fractions of the image
export type DocMark = {at?: number; dur?: number; type: 'circle' | 'underline' | 'highlight' | 'box' | 'cross'; box: Box; color?: string};

export type VideoLayer = LayerBase & {
  layer: 'video';
  file: string;
  from?: number; // seconds into the clip to start
  volume?: number; // default 0 (muted under the narration)
  rate?: number;
  fit?: 'cover' | 'contain';
  grade?: Theme['media']['grade'];
};

export type MapLayer = LayerBase & {
  layer: 'map';
  view?: {from: MapView; to?: MapView; dur?: number; at?: number}; // camera over the map
  baseDesaturation?: {at: number; dur: number; amount?: number}; // fade the base toward grayscale while retaining overlay colors
  terrain?: MapTerrain;
  highlight?: {countries: string[]; at?: number; color?: string}[];
  pins?: MapPin[];
  routes?: MapRoute[];
  labels?: {place: string | [number, number]; text?: string; at?: number}[];
  image?: string; // optional real map image (equirectangular world map) under the drawing
  regions?: MapRegion[]; // shapes of the period (e.g. the states in 1790), drawn over the modern base map
};
// A historical shape: rings of [lon, lat]. "base" regions are drawn at once as thin lines; others draw their
// outline around the shape over `dur` from `at`, then fill with `color`.
export type MapRegion = {name?: string; rings: [number, number][][]; at?: number; until?: number; dur?: number; color?: string; label?: string; base?: boolean};
// North-up equirectangular raster, in [west, south, east, north] pixel-edge degrees.
export type MapTerrain = {file: string; bounds: [number, number, number, number]; modernBorders?: boolean};
// centre and width in degrees of longitude
export type MapView = {center: string | [number, number]; width: number};
export type MapPin = {place: string | [number, number]; label?: string; at?: number; color?: string; icon?: 'pin' | 'battle' | 'flag' | 'crown' | 'star'};
export type MapRoute = {from: string | [number, number]; to: string | [number, number]; via?: (string | [number, number])[]; at?: number; dur?: number; color?: string; bend?: number; ship?: boolean; dashed?: boolean};

export type ChartLayer = LayerBase & {
  layer: 'chart';
  chart: 'counter' | 'bars' | 'line';
  title?: string;
  // counter
  from?: number;
  to?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  // bars / line
  data?: {label: string; value: number; color?: string}[];
  dur?: number; // how long the numbers take to grow, default 1.5 s
  roll?: boolean; // counter: the digits spin like a slot machine and stop one by one, then the number bumps
  source?: string; // where the numbers come from, shown small
};

export type CardLayer = LayerBase & {layer: 'card'; text: string; size?: number; sub?: string};

// Text panels (engine/src/layers/panels.ts). Each builds up over time and pops its parts in one after another.
export type QuoteLayer = LayerBase & {layer: 'quote'; text: string; by?: string; year?: string; size?: number; dur?: number; times?: number[]}; // a documented quote; times: when each word appears (seconds), from the voice, words appear as spoken
export type StatsLayer = LayerBase & {layer: 'stats'; items: {value: string; label: string}[]; title?: string; source?: string; step?: number; accentLast?: boolean; times?: number[]}; // 2 to 4 big numbers
export type ListLayer = LayerBase & {layer: 'list'; items: string[]; title?: string; source?: string; step?: number; mark?: 'tick' | 'cross' | 'number' | 'dot'; times?: number[]}; // reveals line by line
export type TimelineLayer = LayerBase & {layer: 'timeline'; events: {year: string | number; label: string}[]; title?: string; source?: string; dur?: number; highlight?: number; times?: number[]}; // a life or period on one line
export type VersusLayer = LayerBase & {layer: 'versus'; left: string; right: string; rows: {left: string; right: string}[]; title?: string; source?: string; step?: number}; // tale of the tape
export type HeadlineLayer = LayerBase & {layer: 'headline'; paper: string; text: string; sub?: string; date?: string; size?: number; dur?: number}; // newspaper front

// Picture-the-number panels (engine/src/layers/visuals.ts): a figure shown as something you can see. `times` (from the
// voice, one per part) says when each part lands; every figure still needs a `source`.
export type VisualIcon = 'person' | 'house' | 'calendar' | 'bag' | 'coin';
// a sum written out on a till receipt; op '+', '-', 'x' before a line, '=' draws the rule above it; hi = the answer
export type ReceiptLayer = LayerBase & {layer: 'receipt'; lines: {label: string; value: string; op?: '+' | '-' | 'x' | '='; hi?: boolean}[]; title?: string; stamp?: string; stampAt?: number; source?: string; times?: number[]};
// amounts as stacks of cash; diff marks the gap between the last two stacks
export type CashLayer = LayerBase & {layer: 'cash'; items: {label: string; value: number; text?: string}[]; title?: string; unit?: number; diff?: {text: string; at?: number}; source?: string; times?: number[]};
// a percentage as a crowd of 100 (or `of`) people or houses, one to three groups side by side
export type PeopleLayer = LayerBase & {layer: 'people'; groups: {label: string; value: number; text?: string; color?: string}[]; title?: string; icon?: VisualIcon; of?: number; source?: string; times?: number[]};
// a share of income bitten out of a paycheck, one row each
export type PaycheckLayer = LayerBase & {layer: 'paycheck'; rows: {label: string; share: number; text?: string; color?: string}[]; title?: string; part?: string; source?: string; times?: number[]; bites?: number[]}; // bites: when each red part grows (default just after its row)
// how many units fit: 2.85 years of income as two calendars and most of a third
export type UnitsLayer = LayerBase & {layer: 'units'; rows: {label: string; value: number; text?: string; color?: string}[]; title?: string; icon?: VisualIcon; unitLabel?: string; max?: number; accentLast?: boolean; source?: string; times?: number[]};
// two counts on a balance; the heavier sinks
export type ScaleLayer = LayerBase & {layer: 'scale'; left: {label: string; value: number; text?: string; icon?: VisualIcon}; right: {label: string; value: number; text?: string; icon?: VisualIcon}; title?: string; verdict?: string; source?: string; times?: number[]};
// the video's question built letter by letter, icons landing under it; accent = first word of the last line in gold
export type TitleLayer = LayerBase & {layer: 'title'; text: string; sub?: string; size?: number; step?: number; accent?: number; icons?: number; icon?: VisualIcon; question?: boolean};
// a road trip with a signpost per stop; the camera drives from stop `from` to `focus` at `panAt`
export type RoadLayer = LayerBase & {layer: 'road'; stops: {label: string; year?: string}[]; focus: number; from?: number; panAt?: number; panDur?: number; caption?: string};
// explainer panels (engine/src/layers/explain.ts)
export type FlowLayer = LayerBase & {layer: 'flow'; nodes: {label: string; icon?: VisualIcon}[]; links: {from: number; to: number; label?: string; icon?: VisualIcon; color?: string}[]; title?: string; accentLast?: boolean; source?: string; times?: number[]}; // coins travel along arrows between boxes; times = one per link
export type TrendLayer = LayerBase & {layer: 'trend'; points: {label: string; value: number; text?: string}[]; notes?: {i: number; text: string}[]; title?: string; unit?: string; min?: number; max?: number; dur?: number; source?: string; times?: number[]}; // a line drawing itself through recorded points; times = when it reaches each point
export type FlapLayer = LayerBase & {layer: 'flap'; rows: {label: string; value: string}[]; title?: string; source?: string; times?: number[]}; // airport split-flap board
export type MythLayer = LayerBase & {layer: 'myth'; claim: string; fact: string; by?: string; verdict?: string; label?: string; factAt?: number; source?: string}; // the claim struck through, then the record
export type BuildLayer = LayerBase & {layer: 'build'; houses?: number; title?: string; label?: string; labelAt?: number; each?: number; step?: number; source?: string; times?: number[]}; // houses building themselves
export type CalendarLayer = LayerBase & {layer: 'calendar'; from: number; to: number; title?: string; sub?: string; unit?: 'year' | 'month'; dur?: number; source?: string}; // tear-off calendar flipping between two years
// estimates as pins on one number line, then a bracket over the range
export type SpreadLayer = LayerBase & {layer: 'spread'; points: {label: string; value: number; text?: string}[]; title?: string; min?: number; max?: number; tick?: number; unit?: string; bracket?: {text: string; at?: number}; source?: string; times?: number[]};

// story panels (engine/src/layers/drama.ts)
export type BubbleLayer = LayerBase & {layer: 'bubble'; steps: {label: string; value?: string; size: number}[]; title?: string; popAt?: number; popText?: string; after?: string; source?: string; times?: number[]}; // a balloon inflating with each figure, then bursting at popAt
export type TickerLayer = LayerBase & {layer: 'ticker'; points: {label: string; value: number; text?: string}[]; symbol?: string; title?: string; unit?: string; change?: string; changeAt?: number; min?: number; max?: number; dur?: number; source?: string; times?: number[]}; // a dark market screen; the line draws itself green up, red down, with a change banner
export type DominoLayer = LayerBase & {layer: 'domino'; steps: string[]; title?: string; source?: string; times?: number[]}; // a chain of cause and effect: each domino falls on its word
export type GaugeLayer = LayerBase & {layer: 'gauge'; steps: {value: number; label?: string}[]; zones: {to: number; label?: string; color?: string}[]; title?: string; source?: string; times?: number[]}; // a dial; the needle swings to each value (0 to 100 along the dial)
export type IcebergLayer = LayerBase & {layer: 'iceberg'; above: string[]; below: string[]; title?: string; diveAt?: number; source?: string; times?: number[]}; // what everyone sees, then the camera dives to what they do not
export type RaceLayer = LayerBase & {layer: 'race'; frames: {label: string; values: Record<string, number>}[]; title?: string; prefix?: string; suffix?: string; top?: number; dur?: number; source?: string; times?: number[]}; // a bar chart race through recorded periods
export type StairsLayer = LayerBase & {layer: 'stairs'; steps: {label: string; value?: string}[]; title?: string; down?: boolean; source?: string; times?: number[]}; // a little figure climbing or falling one step per figure
export type ChapterLayer = LayerBase & {layer: 'chapter'; n: number; title: string; total?: number}; // chapter opener: a brush stroke, the number stamped on, the title dropped in, progress dots
// more story panels (engine/src/layers/story.ts)
export type JengaLayer = LayerBase & {layer: 'jenga'; blocks: string[]; title?: string; pull?: number; pullAt?: number; trembleAt?: number; fallAt?: number; after?: string; source?: string; times?: number[]}; // a tower of labelled blocks, bottom one first; it trembles from trembleAt, block `pull` slides out at pullAt, and it comes down at fallAt
export type NestLayer = LayerBase & {layer: 'nest'; small: {label: string; value: number; text?: string}; big: {label: string; value: number; text?: string}; title?: string; verdict?: string; source?: string; times?: number[]}; // a small amount inside a huge one, true to scale by area; times = the small one lands, the camera pulls back
export type DonutLayer = LayerBase & {layer: 'donut'; items: {label: string; value: number; text?: string; color?: string}[]; title?: string; source?: string; times?: number[]}; // a share as a ring sweeping round, one to three rings
export type FunnelLayer = LayerBase & {layer: 'funnel'; stages: string[]; title?: string; source?: string; times?: number[]}; // a crowd pouring in at the top, almost nobody out of the bottom
export type LoopLayer = LayerBase & {layer: 'loop'; steps: string[]; center?: string; title?: string; source?: string; times?: number[]}; // a flywheel: each step feeds the next, coins run round it faster and faster
export type BurnLayer = LayerBase & {layer: 'burn'; items: {label: string; value: number; text?: string}[]; title?: string; source?: string; times?: number[]}; // stacks of cash burning; value sets the height of the stack
export type FlipLayer = LayerBase & {layer: 'flip'; front: {text: string; kicker?: string}; back: {text: string; kicker?: string}; title?: string; flipAt?: number; source?: string}; // a card that turns over at flipAt
export type AlertsLayer = LayerBase & {layer: 'alerts'; items: {from: string; text: string}[]; title?: string; source?: string; times?: number[]}; // a phone with notifications stacking up; only documented wording
export type PressLayer = LayerBase & {layer: 'press'; pages: {paper: string; text: string; date?: string}[]; source?: string; times?: number[]}; // a newspaper spinning up to the camera; a real headline, word for word
export type FlipMapLayer = LayerBase & {layer: 'flipmap'; base: string; states: {name: string; mask: string; seed: [number, number]; color?: string; label?: string}[]; clock?: string[]; title?: string; source?: string; times?: number[]}; // US map, states pour into colour on their word
export type SeatsLayer = LayerBase & {layer: 'seats'; total: number; start: {blue: number; red: number}; flips?: {count: number; to: 'blue' | 'red'}[]; line?: {at: number; label: string}; leftLabel?: string; rightLabel?: string; title?: string; source?: string; times?: number[]}; // hemicycle; seats flip on the words
export type CalledLayer = LayerBase & {layer: 'called'; calls: {race: string; winner: string; color?: string}[]; clock?: string[]; title?: string; source?: string; times?: number[]}; // PROJECTED banners, no network logos
export type PostLayer = LayerBase & {layer: 'post'; name: string; handle?: string; text: string; kind?: 'post' | 'call'; note?: string; source?: string; times?: number[]}; // a social post or a phone call, typed on
export type TugLayer = LayerBase & {layer: 'tug'; left: string; right: string; steps: {pos: number; label?: string}[]; title?: string; source?: string; times?: number[]}; // a tug of war; pos -1 (the left team is winning) to 1
export type ScorecardLayer = LayerBase & {layer: 'scorecard'; columns: [string, string]; rows: {label: string; left?: string; right?: string}[]; from?: number; title?: string; source?: string; times?: number[]}; // a table that fills in as the video goes: rows before `from` are already filled; times = left then right cell of each new row
export type EndCardLayer = LayerBase & {layer: 'endcard'; title?: string; next?: string}; // the last 5 to 20 s: frames where YouTube's end-screen video and subscribe button sit
// photo panels (engine/src/layers/Photos.tsx): pictures are always shown whole, never cropped
export type PileLayer = LayerBase & {layer: 'pile'; photos: {file: string; label?: string}[]; title?: string; desk?: 'wood' | 'dark'; times?: number[]}; // photos tossed onto a desk, one per beat
export type BoardLayer = LayerBase & {layer: 'board'; items: {file?: string; text?: string; sub?: string}[]; links: {from: number; to: number; label?: string}[]; title?: string; times?: number[]; linkTimes?: number[]}; // a cork evidence board: pinned photos and notes joined by red string

// ---- shared pieces ----
export type Background = {
  preset?: 'white' | 'outdoor' | 'room' | 'night' | 'desert' | 'sea' | 'dunes' | 'stage' | 'none';
  color?: string;
  image?: string; // real photo, painting or map behind the MS Paint layer
  size?: [number, number]; // the image's pixel size; needed for `view`, `pins` and `arrows`
  view?: {from: View; to?: View; ease?: boolean};
  map?: 'equirectangular';
  pins?: Pin[];
  arrows?: Arrow[];
  borders?: Border[]; // outlines drawn over a real map, e.g. a state as it was in 1790 (traced, not today's border)
  drift?: number; // a very slow push (positive) or pull (negative) of the whole picture over the scene, 0.02 = 2%; only on a blurred picture
  blur?: number; // soften a real image, in pixels; host scenes default to 8 so the host and the box stay in focus
  dim?: number; // 0 to 1, darken a real image under the drawing (host scenes default to 0.25)
  paper?: boolean | string; // paper texture over a real background (default on): true = drawn grain, or a texture image path
  paperOpacity?: number; // how strong the paper texture is, 0 to 1 (default 0.9 for drawn grain, 0.05 for an image)
};

export type View = [cx: number, cy: number, w: number];
export type Spot = {uv?: [number, number]; lonlat?: [number, number]};
export type Pin = Spot & {label?: string; at?: number; color?: string};
export type Arrow = {from: Spot; to: Spot; at?: number; dur?: number; color?: string};
// A closed outline that draws itself around the shape over `dur`, then fills with a light tint.
export type Border = {points: Spot[]; at?: number; dur?: number; color?: string; label?: string};

export type Camera = {
  keys?: CameraKey[];
  parallax?: number; // how much the background follows the zoom, 0 to 1 (default 0.5)
};
// At `at` seconds, move the camera over `dur` (default 0.45 s; 0 is a hard cut).
// `follow` frames a character's head and shoulders (index into characters).
export type CameraKey = {at: number; zoom: number; follow?: number; focus?: [number, number]; dur?: number};

export type TextItem = {
  text: string;
  x: number;
  y: number;
  size?: number; // default 64
  color?: string;
  box?: boolean; // card with an outline
  at?: number;
  until?: number;
  align?: 'left' | 'center' | 'right';
};

export type ObjectMove = {at: number; dur: number; x: number; y: number};
export type SceneObject = {kind: string; x: number; y?: number; scale?: number; at?: number; flip?: boolean; open?: boolean; count?: number; label?: string; moves?: ObjectMove[]};

export type Hand = 'front' | 'back';

export type CharacterInScene = {
  look: string; // library/looks.json
  x: number; // feet position, 1920x1080 pixels
  y?: number; // ground y, default the scene's ground
  scale?: number; // 1 = about 350 px tall
  facing?: 1 | -1;
  pose?: string; // library/poses.json
  hold?: Partial<Record<Hand, string>>;
  talk?: boolean | [number, number][]; // true = talks the whole scene; or time ranges
  idle?: boolean; // breathing and small head movement, default true
  keys?: Key[];
};

export type Key = {
  at: number;
  dur?: number;
  pose?: string;
  x?: number;
  facing?: 1 | -1;
  gesture?: Gesture | 'none';
  mouth?: Mouth;
  eyes?: Eyes;
  brows?: Brows;
  hold?: Partial<Record<Hand, string | null>>;
  jump?: number;
};

export type Gesture = 'wave' | 'nod' | 'shake' | 'tilt' | 'beat' | 'bounce' | 'tremble';
export type Mouth = 'line' | 'smile' | 'frown' | 'o' | 'grin' | 'shout';
export type Eyes = 'dot' | 'wide' | 'closed' | 'angry' | 'sad';
export type Brows = 'none' | 'flat' | 'raised' | 'angry' | 'sad' | 'worried' | 'skeptical';
