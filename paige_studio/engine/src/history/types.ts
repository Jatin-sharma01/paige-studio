// One row of the beat sheet becomes one Shot. Times inside a shot are seconds from the start of that shot.
export type PoseName = 'idle' | 'point' | 'present' | 'shrug' | 'up' | 'think' // the first six are the original names and draw as before
  | 'point_right' | 'point_up' | 'both_arms_up' | 'hand_to_chin' | 'hand_on_hip' | 'arms_crossed' | 'count_1' | 'count_2' | 'count_3' | 'count_4' | 'count_5' | 'facepalm' | 'lean_in' | 'step_back' | 'wave';
export type Brows = 'flat' | 'up' | 'worried' | 'angry' | 'sad' | 'smug' | 'surprised' | 'soft';
export type PaigeFace = 'plain' | 'puff' | 'laugh' | 'sigh';
export type Outfit = 'default' | 'suit_jacket' | 'judge_robe' | 'trench_coat' | 'lab_coat' | 'hard_hat' | 'crown' | 'winter_coat';
export type Tone = 'ink' | 'red' | 'green' | 'yellow' | 'blue' | 'purple' | 'white';

// until: the exhibit leaves at this time. slot: "small" puts it top-left of the exhibit area, half size. enter: how it arrives (pop is the default); "swap" also sends away whatever was in the slot.
export type Duotone = 'none' | 'sepia' | 'ink';
export type PictureLook = 'plain' | 'polaroid' | 'framed' | 'passport' | 'pinned' | 'film' | 'wanted' | 'badge' | 'museum' | 'stack' | 'contact' | 'compare' | 'wipe' | 'split';
// Marks are drawn on a picture. Every number is a fraction of the picture box (0 left/top, 1 right/bottom); `box` is [x, y, w, h]. `at` is seconds from the start of the shot.
export type PictureMark =
  | {kind: 'arrow'; from: [number, number]; to: [number, number]; at?: number}
  | {kind: 'circle'; box: [number, number, number, number]; at?: number}
  | {kind: 'highlight'; box: [number, number, number, number]; at?: number}
  | {kind: 'blur'; box: [number, number, number, number]; at?: number} // redaction: the region goes soft
  | {kind: 'magnifier'; box: [number, number, number, number]; zoom?: number; at?: number} // a round lens beside the region, zoomed
  | {kind: 'pin'; point: [number, number]; label: string; at?: number};

// until: the exhibit leaves at this time. slot: "small" puts it top-left of the exhibit area, half size. enter: how it arrives (pop is the default; wipe reveals it left to right); "swap" also sends away whatever was in the slot.
export type Exhibit = {at?: number; until?: number; slot?: 'main' | 'small'; enter?: 'pop' | 'slide' | 'flip' | 'swap' | 'wipe'} & (
  | {kind: 'image'; file: string; caption?: string; tone?: Tone}
  | {kind: 'images'; items: {file: string; caption?: string}[]; tone?: Tone}
  // a real picture dressed to the look. file for one picture, files for stack (3 to 6), contact (up to 6, `pick` is circled), compare and wipe (2: before, after), split (file)
  | {kind: 'picture'; look?: PictureLook; file?: string; files?: string[]; caption?: string; sub?: string; heading?: string; credit?: string; date?: string; duotone?: Duotone; fit?: 'cover' | 'contain'; shape?: 'rect' | 'ellipse'; focus?: [number, number, number, number]; marks?: PictureMark[]; labels?: string[]; pick?: number; tone?: Tone}
  // real public-domain footage in the same frames; muted unless volume is set. from/to are seconds in the file
  | {kind: 'clip'; file: string; from?: number; to?: number; volume?: number; look?: PictureLook; caption?: string; credit?: string; date?: string; duotone?: Duotone; tone?: Tone}
  | (Omit<import('./props').PropOptions, 'tone'> & {kind: 'prop'; prop: string; tone?: Tone | import('./props').PropOptions['tone']})
  | {kind: 'chart'; title?: string; unit?: string; bars: {label: string; value: number; colour?: string}[]}
  | {kind: 'count'; value: number; label: string; prefix?: string; suffix?: string; tone?: Tone; instant?: boolean}
  | {kind: 'document'; look?: 'scroll' | 'paper' | 'certificate'; heading: string; lines: string[]; highlight?: number; tone?: Tone} // lines is now required: the blank-line placeholder page is gone
  | {kind: 'icons'; items: {prop: string; label?: string; crossed?: boolean}[]}
  | {kind: 'word'; text: string; sub?: string; tone?: Tone}
  | {kind: 'compare'; panels: {title: string; lines: string[]; colour: string}[]}
  | {kind: 'board'; text: string; sub?: string}
  | {kind: 'newspaper'; headline: string; file?: string; dateline?: string; caption?: string; tone?: Tone} // front page: headline, a real photo, a date
  | {kind: 'tv'; file?: string; caption: string; label?: string; tone?: Tone} // a TV screen with a picture and a lower-third
  | {kind: 'phone'; file?: string; lines?: string[]; time?: string; tone?: Tone} // a phone screen: a picture, or a few message/text lines
  | {kind: 'diagram'; chart: import('./Charts').ChartSpec; title?: string} // any chart or diagram from Charts.tsx on a board beside Paige
  | {kind: 'poll'; title: string; bars: {label: string; value: number; colour?: string}[]; note?: string} // a poll board of percentages
  | {kind: 'mascots'; items: {iso: string; colour: string; name?: string; mood?: Mood; at?: number}[]} // countries as characters
  | (import('./castPack').CastUse & {kind: 'guest'; look: string; name?: string; face?: import('./Cast').Face; pose?: import('./Cast').ActorPose; tone?: Tone}) // a scene character standing in the studio
);

export type Transition = 'cut' | 'whip' | 'spotlight' | 'scroll' | 'fade_black' | 'match' | 'dip_white' | 'pop_in';
export type Camera = {move: 'push' | 'pull' | 'hold'; at?: number; until?: number; amount?: number; to?: [number, number]}; // amount = total growth (0.04 to 0.14); to = region the push settles on

export type Stamp = {text: string; at: number; x?: number; y?: number; tilt?: number};
export type Pill = {text: string; at: number; x?: number; y?: number}; // x/y are ignored in studio shots (autoLayout.ts places pills); scene pills may still carry them

type Base = {
  dur: number;
  out?: Transition; // how this shot hands over to the next. Leave out for a plain cut (93 to 95% of changes)
  outDir?: 'left' | 'right' | 'up' | 'down'; // whip only: which way the smear runs (default left)
  outPoint?: [number, number]; // spotlight, match, pop_in: where it aims, fractions of the frame
  outSize?: number; // match only: radius in pixels of the carried object (default 150)
  camera?: Camera; // slow eased push, rare pull, or hold. Leave out for a locked camera
  date?: string; // date tag held for the whole shot
  spotlight?: {at: number; to: string; from?: string}; // era change: dim around the tag while it changes
  tags?: import('./Lettering').Tag[]; // lower-third, speech, thought, shout, sticky, location, number chip, source: over any shot
  marks?: import('./Lettering').Mark[]; // underline, circle, arrow, strike drawn over any shot
};

export type StudioShot = Base & {
  template: 'studio';
  poses?: {at: number; pose: PoseName}[];
  brows?: {at: number; brows: Brows}[];
  talk?: [number, number][]; // when Paige speaks; default the whole shot
  outfit?: Outfit; // what Paige wears over her dress
  faces?: {at: number; face: PaigeFace}[]; // cheek puff, laugh, sigh
  holds?: {prop: string; at?: number; until?: number}; // a prop in her front hand
  dress?: 'clean' | 'desk' | 'board' | 'chalk' | 'screen'; // small set dressing with the soft light and dust; the studio stays grey. Leave out for the old plain studio
  glance?: boolean; // her eyes go to the exhibit when it arrives
  exhibits?: Exhibit[];
  stamps?: Stamp[];
  pills?: Pill[];
};

export type ChapterShot = Base & {
  template: 'chapter';
  chapters: string[]; // short names, up to eight
  index: number; // 0-based current chapter
  title: string;
};

export type LonLat = [number, number];
export type MapView = {center: LonLat; width: number}; // width = degrees of longitude across the frame
export type Mood = 'calm' | 'worried' | 'happy';

export type MapShot = Base & {
  template: 'map';
  terrain?: {file: string; bounds: [number, number, number, number]}; // west, south, east, north. Leave out only with `plan`
  view: {from: MapView; to?: MapView; stretch?: number}; // one slow push over the whole shot; stretch draws latitude taller (world view only)
  grey?: {at: number; amount?: number}; // base drops to black and white so colour stands out
  regions?: {
    iso?: string; // a modern country from library/maps/world.json
    points?: LonLat[]; // or a sourced outline for a historical territory
    colour: string;
    at?: number;
    until?: number;
    face?: {place: LonLat; size?: number; moods: {at: number; mood: Mood}[]}; // a place that reacts
  }[];
  pins?: {at: number; place: LonLat; label?: string; side?: 'left' | 'right'}[];
  routes?: {at: number; dur: number; points: LonLat[]; colour?: string; dashed?: boolean; arrow?: boolean; token?: 'soldiers' | 'ship'}[];
  labels?: {at: number; place: LonLat; text: string; caps?: boolean; tone?: Tone; size?: number}[];
  events?: {at: number; place: LonLat; kind: 'fight' | 'fire' | 'stamp' | 'say'; text?: string; until?: number}[];
  insets?: {at: number; place: LonLat; file: string; caption?: string; width?: number}[]; // a picture card pinned on the map
  host?: {talk?: [number, number][]; outfit?: Outfit; poses?: {at: number; pose: 'nod' | 'frown' | 'point' | 'shrug'}[]} | true; // Paige's head and shoulders, bottom right
  // T10 layers (MapLayers.tsx)
  plan?: {seed?: number; river?: LonLat[]; wall?: LonLat[]; parks?: LonLat[]}; // a drawn generic city plan in place of terrain
  election?: {
    at: number;
    values: Record<string, string>; // id -> colour. "NY" / "US-NY" (US state), "DE-BY" (unit of GBR, FRA, DEU, IND, BRA), "FR:Occitanie" / "GB:Scotland" (group), or a three-letter country code
    base?: string; // colour for every US state not named
    stagger?: number;
    tally?: {at?: number; need?: number; total?: number; sides: {name: string; votes: number; colour: string}[]};
  };
  borders?: {at?: number; points: LonLat[]; style?: 'solid' | 'disputed' | 'historic'; colour?: string; width?: number}[];
  flows?: {at: number; dur: number; points: LonLat[]; kind?: 'trade' | 'money' | 'people' | 'migration' | 'troops' | 'sanction' | 'supply'; width?: number; colour?: string; chip?: string; icon?: 'ship' | 'plane' | 'train' | 'truck'}[];
  markers?: {at: number; place: LonLat; kind: 'capital' | 'battle' | 'explosion' | 'factory' | 'bank' | 'ballot' | 'tower' | 'number'; label?: string; side?: 'left' | 'right'; pulse?: boolean; n?: number}[];
  sequence?: boolean; // join the numbered markers in order
  lettering?: {at: number; text: string; place?: LonLat; along?: LonLat[]; style?: 'sea' | 'region' | 'city'; size?: number}[]; // along: the text follows a river or coast
  chips?: {at: number; place: LonLat; look: string; name?: string}[]; // a portrait badge pinned to a place
  title?: string; // heading of this half in a split view
  split?: MapPaneBody; // a second map on the right half, for compare
};

export type MapPaneBody = Pick<MapShot, 'terrain' | 'view' | 'grey' | 'regions' | 'pins' | 'routes' | 'labels' | 'events' | 'plan' | 'election' | 'borders' | 'flows' | 'markers' | 'sequence' | 'lettering' | 'chips' | 'title'>;

export type SceneShot = Base & import('./Scene').SceneShotBody;

export type CardShot = Base & import('./Card').CardShotBody;

export type ExplainShot = Base & import('./Explain').ExplainShotBody;

export type Shot = StudioShot | ChapterShot | MapShot | SceneShot | CardShot | ExplainShot;
