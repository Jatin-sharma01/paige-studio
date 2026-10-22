// The shape of scenes.json. One file describes a whole video.
// All times are in seconds. Times inside a scene (`at`) count from the scene's start.

export type Word = {word: string; start: number; end: number};

export type EpisodeProps = {
  fps?: number; // default 30
  px?: number; // MS Paint pixel size: 1 = smooth, 2 = default, 3 = chunky
  audio?: string; // file in public/, e.g. "projects/demo/voice.mp3"
  words?: Word[]; // Whisper word timestamps for the whole video
  scenes: Scene[];
};

export type Scene = StickmanScene | KineticScene;

type SceneBase = {
  id: string;
  start: number;
  end: number;
  year?: string; // year badge in the top-left corner
  camera?: Camera;
};

export type Camera = {
  zoom?: [number, number]; // slow drift: scale at scene start and end, e.g. [1, 1.1]
  focus?: [number, number]; // point to zoom towards, in 1920x1080 pixels
  keys?: CameraKey[]; // stickman scenes: punch in and out during the scene
  parallax?: number; // stickman scenes: how much the background follows the zoom, 0 to 1 (default 0.5)
};

// At `at` seconds, move the camera over `dur` (default 0.45 s; 0 is a hard cut).
// `follow` frames a character's head and shoulders (index into characters) and
// keeps tracking them. `focus` centres a point. Neither means back to the full frame.
export type CameraKey = {at: number; zoom: number; follow?: number; focus?: [number, number]; dur?: number};

export type StickmanScene = SceneBase & {
  template: 'stickman';
  background?: Background;
  ground?: number; // y of the floor line, default 900
  characters: CharacterInScene[];
  texts?: TextItem[];
  outline?: string | false; // white sticker outline around the MS Paint layer; on by default over images
};

export type KineticScene = SceneBase & {
  template: 'kinetic';
  text: string; // the words to type on, normally the narration for this scene
  emphasis?: string[]; // words drawn in red
  background?: string; // colour, default white
  color?: string; // text colour, default black
  size?: number; // font size in 1080p pixels, default 110
};

export type Background = {
  preset?: 'white' | 'outdoor' | 'room' | 'night' | 'desert' | 'sea';
  color?: string; // overrides the preset's main colour
  image?: string; // real photo, painting or map in public/, drawn under the MS Paint layer
  size?: [number, number]; // the image's pixel size; needed for `view`, `pins` and `arrows`
  view?: {from: View; to?: View; ease?: boolean}; // pan and zoom across the image over the scene
  map?: 'equirectangular'; // the image is a world map, so pins and arrows can use [lon, lat]
  pins?: Pin[];
  arrows?: Arrow[];
};

// Which part of the image fills the frame: centre (cx, cy) and width w, all as
// fractions of the image (0 to 1). Height follows from the 16:9 frame.
export type View = [cx: number, cy: number, w: number];

// A point on the image: [u, v] fractions of the image, or [lon, lat] on a world map.
export type Spot = {uv?: [number, number]; lonlat?: [number, number]};

export type Pin = Spot & {label?: string; at?: number; color?: string};
export type Arrow = {from: Spot; to: Spot; at?: number; dur?: number; color?: string};

export type TextItem = {
  text: string;
  x: number;
  y: number;
  size?: number; // default 64
  color?: string;
  box?: boolean; // white card with a black outline, like Ziro's host cards
  at?: number; // when it appears, default 0
  until?: number; // when it disappears, default scene end
  align?: 'left' | 'center' | 'right';
};

export type Hand = 'front' | 'back';

export type CharacterInScene = {
  look: string; // a key from LOOKS in src/rig/looks.ts, e.g. "mascot", "king"
  x: number; // feet position, 1920x1080 pixels
  y?: number; // ground y, default the scene's ground
  scale?: number; // 1 = about 350 px tall
  facing?: 1 | -1; // 1 = faces right
  pose?: string; // starting pose, default "stand"
  hold?: Partial<Record<Hand, string>>; // props in hands, e.g. {"front": "moneybag"}
  talk?: [number, number][]; // time ranges where the mouth moves
  idle?: boolean; // slow sway and breathing when standing, default true
  keys?: Key[];
};

// A change at time `at`. Pose and face changes blend over `dur` seconds.
// A key with `x` makes the character walk to x over `dur` seconds.
export type Key = {
  at: number;
  dur?: number;
  pose?: string;
  x?: number;
  facing?: 1 | -1;
  gesture?: Gesture | 'none';
  mouth?: Mouth;
  eyes?: Eyes;
  hold?: Partial<Record<Hand, string | null>>;
  jump?: number; // jump height in pixels, the jump lasts `dur`
};

export type Gesture = 'wave' | 'nod' | 'shake' | 'shiver' | 'bounce';
export type Mouth = 'line' | 'smile' | 'frown' | 'o' | 'grin' | 'shout';
export type Eyes = 'dot' | 'wide' | 'closed' | 'angry' | 'sad';
