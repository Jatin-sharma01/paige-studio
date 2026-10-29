// The parts of a Short that both the renderer (cli/shorts.ts, Node) and the review
// page's live preview (browser) need: the plan's types, how captions break into
// lines, and where things sit on the 1080x1920 frame. No Node imports here.
export type ShortLook = 'frame' | 'zoom' | 'fill';
export type ShortStatus = 'idea' | 'approved' | 'rendered' | 'posted';
export type Short = {
  id: string; // s01, s02, ...
  start: number; // seconds in the long video, on a sentence start
  end: number; // seconds in the long video, on a sentence end
  hook: string; // the big line on top: what makes a scroller stop (not the first spoken words)
  title: string; // the YouTube title of the Short
  description?: string; // extra lines for the description (the full-video line is added by itself)
  look?: ShortLook; // frame: whole picture, title band above (default) · zoom: closer, sides cut · fill: full screen
  focus?: number; // zoom/fill: which part of the width to keep, 0 left .. 1 right (default 0.5)
  why?: string; // why this moment works, for the owner
  status?: ShortStatus;
  file?: string; // after a render: the MP4, relative to the episode's final/ folder
  renderedHash?: string; // the settings it was rendered with (a change means render again)
};
export type ShortsPlan = {
  video?: string; // the long video's YouTube link, once it is up
  tags?: string[]; // hashtags for every Short of this video
  fixes?: Record<string, string>; // caption spelling: spoken form -> on-screen form ("eighteen-oh-three": "1803")
  shorts: Short[];
};
export type Word = {word: string; start: number; end: number};

export const LOOKS: ShortLook[] = ['frame', 'zoom', 'fill'];
export const W = 1080;
export const H = 1920;
export const FPS = 30;
export const TAIL = 2.4; // seconds of end card after the last word
export const LEAD = 0.12; // seconds before the first word
export const GOLD = '&H4DB5E3&'; // #e3b54d in ASS colour order

// ---- what is said ----
export type Sentence = {i: number; start: number; end: number; text: string};
export const sentences = (words: Word[]): Sentence[] => {
  const out: Sentence[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (!cur.length) return;
    out.push({i: out.length, start: cur[0].start, end: cur[cur.length - 1].end, text: cur.map((w) => w.word).join(' ')});
    cur = [];
  };
  for (const w of words) {
    cur.push(w);
    if (/[.!?]["'”’)]*$/.test(w.word)) flush();
  }
  flush();
  return out;
};
export const wordsIn = (words: Word[], s: Pick<Short, 'start' | 'end'>) => words.filter((w) => w.start >= s.start - 0.05 && w.end <= s.end + 0.05);

/** The cut: from just before the first word to the end card's last frame. */
export const cutOf = (s: Short) => ({from: Math.max(0, s.start - LEAD), dur: s.end - s.start + LEAD + TAIL});

// Caption lines: up to three words or about 16 letters, broken after punctuation.
// A word whose fix is "" (a Whisper slip such as a stray "me.") is left out.
export const captionChunks = (all: Word[], fixes: Record<string, string> = {}): Word[][] => {
  const words = all.filter((w) => fixWord(w.word, fixes).trim() !== '');
  const chunks: Word[][] = [];
  let cur: Word[] = [];
  const shown = (w: Word) => fixWord(w.word, fixes);
  for (const w of words) {
    const len = cur.reduce((n, x) => n + shown(x).length + 1, 0) + shown(w).length;
    if (cur.length && (cur.length >= 3 || len > 16)) {
      chunks.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.,!?;:]["'”’)]*$/.test(w.word)) {
      chunks.push(cur);
      cur = [];
    }
  }
  if (cur.length) chunks.push(cur);
  return chunks;
};
export const fixWord = (word: string, fixes: Record<string, string>) => {
  const bare = word.replace(/[.,!?;:"“”'’)]+$/, '');
  const tail = word.slice(bare.length).replace(/[.,;:"“”'’)]/g, ''); // captions keep ! and ? only
  const key = Object.keys(fixes).find((k) => k.toLowerCase() === bare.toLowerCase());
  return (key ? fixes[key] : bare) + tail;
};

// ---- where things go on the 1080x1920 frame, per look ----
export const layoutOf = (look: ShortLook = 'frame') => {
  if (look === 'zoom') return {video: {y: 470, h: 1000}, hookY: 150, capY: 1640, hookStays: true};
  if (look === 'fill') return {video: {y: 0, h: H}, hookY: 240, capY: 1380, hookStays: false};
  return {video: {y: 600, h: 608}, hookY: 200, capY: 1420, hookStays: true};
};

