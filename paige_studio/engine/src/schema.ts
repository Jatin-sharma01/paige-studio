// The shape of scenes.json. One file describes a whole video.
// All times are in seconds. Times inside a scene (`at`) count from the scene's start.
// Paths (images, clips, audio) are relative to the project folder, e.g. "assets/map.jpg".

export type Word = {word: string; start: number; end: number};

export type EpisodeProps = {
  title?: string;
  channel?: string; // a profile in library/channels: host, theme, fps and look defaults shared by a channel's videos
  fps?: number; // default 30
  px?: number; // MS Paint pixel size: 1 = smooth, 2 = default, 3 = chunky
  theme?: string | ThemeOverride; // a theme from library/themes, or {base, ...overrides}
  audio?: string; // narration, e.g. "audio/voice.mp3"
  words?: Word[] | string; // Whisper word timestamps, or a path to them (e.g. "audio/voice.words.json")
  places?: Record<string, [number, number]>; // extra map places for this video: name -> [lon, lat]
  scenes: Scene[];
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
  year?: string; // year badge in the top-left corner
  caption?: Caption | string; // lower caption
  theme?: string | ThemeOverride; // this scene only
  sfx?: {file: string; at?: number; volume?: number}[];
  cutouts?: Cutout[]; // photo cutouts (transparent PNGs) placed over the scene
  transition?: 'fade' | 'push' | 'cut'; // how this scene comes in over the one before: fade (default, 0.35 s), push from the right, or a hard cut
};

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
export type StageScene = SceneBase & {
  layout: 'stage';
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
};

// ---- layers: what goes in the screen box or the full frame ----
export type Layer = ImageLayer | DocumentLayer | VideoLayer | MapLayer | ChartLayer | CardLayer | QuoteLayer | StatsLayer | ListLayer | TimelineLayer | VersusLayer | HeadlineLayer;

type LayerBase = {
  at?: number; // seconds into the scene; each layer replaces the one before
  credit?: string | false;
  enter?: 'fade' | 'slide' | 'cut'; // how it replaces the layer before: dissolves over it (default), pushes it out sideways, or a hard cut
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
  highlight?: {countries: string[]; at?: number; color?: string}[];
  pins?: MapPin[];
  routes?: MapRoute[];
  labels?: {place: string | [number, number]; text?: string; at?: number}[];
  image?: string; // optional real map image (equirectangular world map) under the drawing
  regions?: MapRegion[]; // shapes of the period (e.g. the states in 1790), drawn over the modern base map
};
// A historical shape: rings of [lon, lat]. "base" regions are drawn at once as thin lines; others draw their
// outline around the shape over `dur` from `at`, then fill with `color`.
export type MapRegion = {name?: string; rings: [number, number][][]; at?: number; dur?: number; color?: string; label?: string; base?: boolean};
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

// ---- shared pieces ----
export type Background = {
  preset?: 'white' | 'outdoor' | 'room' | 'night' | 'desert' | 'sea' | 'stage' | 'none';
  color?: string;
  image?: string; // real photo, painting or map behind the MS Paint layer
  size?: [number, number]; // the image's pixel size; needed for `view`, `pins` and `arrows`
  view?: {from: View; to?: View; ease?: boolean};
  map?: 'equirectangular';
  pins?: Pin[];
  arrows?: Arrow[];
  borders?: Border[]; // outlines drawn over a real map, e.g. a state as it was in 1790 (traced, not today's border)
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

export type SceneObject = {kind: string; x: number; y?: number; scale?: number; at?: number; flip?: boolean; open?: boolean; count?: number; label?: string};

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
