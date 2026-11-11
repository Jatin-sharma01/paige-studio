import type {Word} from '../src/schema';

export const HISTORY_FPS = 30;

export type NarratedHistory = {audio: string; seconds: number; words: Word[]};
export type HistoryBlock = {
  id: string;
  start?: string;
  cues: Record<string, string | undefined>;
};

const digits = ['zero','one','two','three','four','five','six','seven','eight','nine'];
const normalize = (text: string) => {
  const token = text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
  const digit = digits.indexOf(token);
  return digit < 0 ? token : String(digit);
};

export const historyFrames = (narration: NarratedHistory) => {
  if (!Number.isFinite(narration.seconds) || narration.seconds <= 0) {
    throw new Error('History narration needs a positive audio duration.');
  }
  return Math.ceil(narration.seconds * HISTORY_FPS);
};

/** Compile absolute Whisper word times to contiguous cuts and block-local cue times. */
export function compileHistoryBlocks(blocks: readonly HistoryBlock[], narration: NarratedHistory) {
  const {words} = narration;
  const last = historyFrames(narration);
  let previousStart = -1;
  const tokens = words.map(({word, start, end}) => {
    if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start < previousStart
      || end < start || end > narration.seconds + 1/HISTORY_FPS) {
      throw new Error(`Invalid aligned timestamp for "${word}".`);
    }
    previousStart = start;
    return {text: normalize(word), start};
  }).filter(({text}) => text);

  const frameFor = (phrase: string, range?: {from: number; end: number; block: string}) => {
    const wanted = phrase.split(/\s+/).map(normalize).filter(Boolean);
    const matches = tokens.flatMap((token, i) => {
      if (!wanted.length || !wanted.every((text, offset) => tokens[i+offset]?.text === text)) return [];
      const first = Math.round(token.start*HISTORY_FPS);
      const final = Math.round(tokens[i+wanted.length-1].start*HISTORY_FPS);
      return !range || (first >= range.from && final < range.end) ? [first] : [];
    });
    const scope = range ? ` inside "${range.block}"` : '';
    if (matches.length !== 1) throw new Error(`Expected one aligned match for "${phrase}"${scope}, found ${matches.length}.`);
    return matches[0];
  };

  const starts = blocks.map((block, i) => {
    if (i === 0 && block.start === undefined) return 0;
    if (!block.start) throw new Error(`Block "${block.id}" needs an opening phrase.`);
    return frameFor(block.start);
  });

  return blocks.map((block, i) => {
    const from = starts[i];
    const end = starts[i+1] ?? last;
    if (end <= from || end > last) throw new Error(`Block "${block.id}" has invalid cut order.`);
    const cues = Object.fromEntries(Object.entries(block.cues).map(([id, phrase]) => {
      if (!phrase) throw new Error(`Cue "${id}" needs an aligned phrase.`);
      const frame = frameFor(phrase, {from, end, block: block.id});
      return [id, (frame-from)/HISTORY_FPS];
    }));
    return {id: block.id, from, duration: end-from, cues};
  });
}
