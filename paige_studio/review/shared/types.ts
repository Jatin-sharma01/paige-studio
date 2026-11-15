// What the review server and the review page send each other. The files these
// describe live in the project folder, so other agents (Gemini in Antigravity,
// Claude Code in a terminal) can read and answer them without the page.
import type {EpisodeProps} from '../../engine/src/schema';
import type {ProjectInfo} from '../../cli/project';
import type {Issue} from '../../rules/check/check';
import type {Short, ShortsPlan} from '../../cli/shortsCore';

export type {Issue, ProjectInfo, Short, ShortsPlan};

// What the owner selected on the video, in 1920x1080 frame pixels. `box` is
// always the bounding box, so anything that only knows boxes still works;
// `shape` says how it was drawn, and `points` carry a pen outline.
export type Shape = 'rect' | 'ellipse' | 'pen';
export type Mark = {box: [x: number, y: number, w: number, h: number]; shape?: Shape; points?: [number, number][]};

// projects/<name>/review/comments.json
export type Comment = {
  id: string; // c1, c2, ...
  scene?: string; // scene id the playhead was in
  frame: number;
  time: number; // seconds, same moment as frame
  box?: [x: number, y: number, w: number, h: number]; // in the 1920x1080 frame (the bounding box of the selection)
  shape?: Shape; // how the selection was drawn: rect (default), ellipse, pen
  points?: [number, number][]; // a pen selection's outline, frame pixels
  text: string;
  // open: the owner wants a change. fixed: an agent says it is done (see reply).
  // done: the owner checked the fix. Agents never set done.
  status: 'open' | 'fixed' | 'done';
  by: string;
  at: string;
  reply?: string;
  fixedBy?: string;
};

// projects/<name>/assets/requests.json: things an agent needs the owner to find.
export type AssetRequest = {
  id: string; // r1, r2, ...
  need: string; // what it should show, plainly
  scene?: string;
  use?: 'image' | 'cutout' | 'document' | 'video' | 'audio' | 'map';
  why?: string;
  search?: string[]; // search words that should find it
  sources?: string[]; // pages where it probably is
  status: 'open' | 'uploaded' | 'downloaded' | 'skipped';
  file?: string; // filled in when it arrives, relative to the project
  note?: string;
};

// projects/<name>/review/status.json: the three times the owner signs off.
export type Stage = 'plan' | 'preview' | 'final';
export type StageState = {
  state: 'waiting' | 'approved' | 'changes'; // waiting = an agent asks the owner to look
  at: string;
  note?: string;
  by?: string;
  scenesHash?: string; // scenes.json as it was when approved
};
export type Status = Partial<Record<Stage, StageState>>;

export type ChatTool = {name: string; summary: string; denied?: string};
export type ChatEntry = {
  role: 'owner' | 'claude' | 'system';
  text: string;
  at: string;
  tools?: ChatTool[];
  context?: string; // the short "scene s03 at 12.4 s, box" line shown above an owner message
  cost?: number; // older chats only: a running total, not this answer's own
  tokens?: Tokens; // what this answer used
};

// Tokens one answer used. Cache reads are the parts Claude Code had sent before
// (its instructions, the conversation so far), re-read at a much lower rate.
export type Tokens = {input: number; output: number; cacheRead: number; cacheWrite: number};

// The owner's Claude plan limits, as Claude Code's /usage shows them: the
// 5-hour session window and the 7-day weekly one, in percent used.
export type LimitWindow = {used: number; resets: string | null};
export type Limits = {
  checked: string; // when these numbers were read
  plan?: string | null; // 'pro', 'max', … when known
  session?: LimitWindow;
  week?: LimitWindow;
  status?: 'allowed' | 'allowed_warning' | 'rejected';
  none?: string; // why there are no numbers (an API key, or Claude Code didn't say)
};

export type ChatContext = {
  frame: number;
  scene?: string;
  box?: [number, number, number, number]; // the selection's bounding box
  shape?: Shape;
  points?: [number, number][];
  picture?: boolean; // attach a still of this frame
  comments?: string[]; // comment ids to work on
};

export type AssetFile = {file: string; size: number; logged: boolean; license?: string; credit?: string; kind?: string};

export type ReviewState = {
  name: string;
  props: EpisodeProps | null;
  error?: string; // scenes.json could not be read
  issues: Issue[];
  comments: Comment[];
  requests: AssetRequest[];
  status: Status;
  scenesHash: string;
  plan?: string; // plan.md
  files: AssetFile[];
  chat: ChatEntry[];
  claude: {available: boolean; busy: boolean; reason?: string; limits: Limits | null};
  render: RenderJob | null;
  shorts: ShortsState;
  thumbs: ThumbsState;
  options: Record<string, ShotOptions>; // three other pictures for each shot (review/alternatives.json, written by plan_scenes.py)
  choices: Record<string, {pic: string}>; // the owner's picks (review/choices.json), applied on the next rebuild
  rebuild: {state: 'idle' | 'running' | 'done' | 'error'; note?: string};
};

export type ShotOption = {id: string; pic: string; label: string; file: string};
export type ShotOptions = {key: string; t: number; sentence: string; kind: string; chosen: boolean; current: {label: string; file: string | null}; options: ShotOption[]};

// The thumbnails of this video (projects/<name>/thumbnails.json, agents/thumbs) and what they need from the owner.
export type ThumbItem = {
  id: string;
  slug: string;
  title: string;
  url: string | null; // the drawn picture, when it exists
  words: {layer: number; kind: string; text: string}[]; // the words on it, editable on the page
  missing: string[]; // people it shows with no portrait yet
  leader: boolean; // shows a leader's portrait (the current look, in any layout)
  notes: string[]; // what the tool warned about the last time it drew this
  drawing: boolean;
  map: ThumbMap | null; // its map layer, when it has one
  slots: ThumbSlot[]; // its pictures (portraits and painted scenes), each one swappable on the page
};
// One picture on a thumbnail: slot is its index among all layers (diptych halves included).
export type ThumbSlot = {slot: number; kind: 'portrait' | 'scene'; name: string; side?: string};
// A thumbnail from another video, offered as a starting point (owner, 6 Nov 2026: build from templates without Claude).
export type ThumbTemplate = {key: string; project: string; id: string; title: string; url: string; pictures: string[]; map: boolean};
// A thumbnail's map: a drawn look (agents/thumbs/map_styles.json) or a painted picture from library/map_pictures.
export type ThumbMap = {style: string; red: string[]; picture: string | null; prompt: string};
export type ThumbMapStyle = {id: string; name: string; sea: string; land: string; hot: string};
export type ThumbMapPicture = {id: string; country: string; url: string};
export type ThumbMapChange = {style?: string; red?: string[]; picture?: string; zoom?: number; nudge?: [number, number]; reset?: boolean};
export type ThumbNeed = {person: string; name: string; facing: string; have: boolean; prompt: string; scene?: boolean}; // scene: a whole painted picture (person is its id), not a cut-out
export type ThumbPortrait = {id: string; person: string; name: string; facing: string; url: string};
export type ThumbsState = {
  planned: boolean; // thumbnails.json exists
  episode: boolean; // there is a final/ folder to draw into
  items: ThumbItem[];
  needs: ThumbNeed[];
  portraits: ThumbPortrait[]; // library/portraits
  mapStyles: ThumbMapStyle[];
  mapPictures: ThumbMapPicture[]; // library/map_pictures
  countries: string[]; // the names a drawn map knows
  picked: string[];
  feed: string | null; // the feed test sheet
  templates: ThumbTemplate[];
};

// The Shorts cut from the finished video (projects/<name>/shorts.json, cli/shorts.ts).
export type ShortJob = {state: 'queued' | 'running' | 'done' | 'failed'; progress: number; error?: string};
export type ShortsState = {
  plan: ShortsPlan;
  source: string | null; // URL of the long MP4 they are cut from, when it exists
  stale: string[]; // rendered Shorts whose settings changed since
  jobs: Record<string, ShortJob>;
  videoTitle: string;
};

export type RenderJob = {state: 'running' | 'done' | 'failed'; progress: number; log: string[]; file?: string; started: string};

// server -> page over the websocket
export type ServerEvent =
  | {type: 'home'; projects: ProjectInfo[]; open: string | null; folder: string} // the projects list, which one is open, and where they are on disk
  | {type: 'opened'; name: string} // another project was opened: pages reload onto it
  | {type: 'state'; state: ReviewState}
  | {type: 'chat-delta'; text: string}
  | {type: 'chat-tool'; tool: ChatTool}
  | {type: 'chat-entry'; entry: ChatEntry}
  | {type: 'chat-busy'; busy: boolean; phase?: string}
  | {type: 'limits'; limits: Limits}
  | {type: 'render'; job: RenderJob}
  | {type: 'shorts-jobs'; jobs: Record<string, ShortJob>}
  | {type: 'toast'; text: string; level?: 'info' | 'error'};

// page -> server over the websocket
export type ClientEvent =
  | {type: 'chat'; text: string; context?: ChatContext}
  | {type: 'chat-stop'}
  | {type: 'chat-new'}
  | {type: 'limits'}; // read the plan limits again
