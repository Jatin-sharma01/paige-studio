// One row of the beat sheet becomes one Shot. Times inside a shot are seconds from the start of that shot.
export type PoseName = 'idle' | 'point' | 'present' | 'shrug' | 'up' | 'think';
export type Brows = 'flat' | 'up' | 'worried' | 'angry';
export type Tone = 'ink' | 'red' | 'green' | 'yellow' | 'blue' | 'purple' | 'white';

export type Exhibit = {at?: number} & (
  | {kind: 'image'; file: string; caption?: string; tone?: Tone}
  | {kind: 'images'; items: {file: string; caption?: string}[]; tone?: Tone}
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
  | {kind: 'poll'; title: string; bars: {label: string; value: number; colour?: string}[]; note?: string} // a poll board of percentages
  | {kind: 'mascots'; items: {iso: string; colour: string; name?: string; mood?: Mood; at?: number}[]} // countries as characters
  | (import('./castPack').CastUse & {kind: 'guest'; look: string; name?: string; face?: import('./Cast').Face; pose?: import('./Cast').ActorPose; tone?: Tone}) // a scene character standing in the studio
);

export type Stamp = {text: string; at: number; x?: number; y?: number; tilt?: number};
export type Pill = {text: string; at: number; x: number; y: number};

type Base = {
  dur: number;
  out?: 'cut' | 'whip';
  date?: string; // date tag held for the whole shot
  spotlight?: {at: number; to: string; from?: string}; // era change: dim around the tag while it changes
};

export type StudioShot = Base & {
  template: 'studio';
  poses?: {at: number; pose: PoseName}[];
  brows?: {at: number; brows: Brows}[];
  talk?: [number, number][]; // when Paige speaks; default the whole shot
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
  terrain: {file: string; bounds: [number, number, number, number]}; // west, south, east, north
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
  host?: {talk?: [number, number][]} | true; // Paige's head and shoulders, bottom right
};

export type SceneShot = Base & import('./Scene').SceneShotBody;

export type CardShot = Base & import('./Card').CardShotBody;

export type ExplainShot = Base & import('./Explain').ExplainShotBody;

export type Shot = StudioShot | ChapterShot | MapShot | SceneShot | CardShot | ExplainShot;
