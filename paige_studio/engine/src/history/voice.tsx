import {createContext, useContext} from 'react';
import {talkMouth} from './Paige';
import {clamp01} from './theme';

// The narration's loudness drives Paige's mouth when a voice is loaded; without one she uses a steady flap.
export type VoiceInfo = {level: (seconds: number) => number; shotStart: number; shape?: (seconds: number) => number};
// What Paige's mouth is doing: how far open, and the shape (0 closed, 1 neutral, 2 open, 3 wide, 4 round).
export type Mouth = {open: number; shape: number};

// The mouth shape at a moment, from the list made by visemes() in beats.ts.
export const shapeReader = (vis: {t: number[]; v: number[]}) => (seconds: number) => {
  let lo = 0;
  let hi = vis.t.length - 1;
  if (hi < 0 || seconds < vis.t[0]) return 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (vis.t[mid] <= seconds) lo = mid;
    else hi = mid - 1;
  }
  return vis.v[lo];
};
export const VoiceContext = createContext<VoiceInfo | null>(null);

export const levelsReader = (levels: {rate: number; levels: number[]}) => (seconds: number) => {
  const i = Math.round(seconds * levels.rate);
  const a = levels.levels;
  if (i < 0 || i >= a.length) return 0;
  // a three-sample average so the mouth does not flicker on single loud frames
  return ((a[i - 1] ?? a[i]) + a[i] + (a[i + 1] ?? a[i])) / 3;
};

// Mouth opening 0..1 for the host at time t of the current shot, inside her talk ranges.
export const useMouth = (t: number, talk: [number, number][]): number | Mouth => {
  const voice = useContext(VoiceContext);
  if (!voice) return talkMouth(t, talk);
  if (!talk.some(([a, b]) => t >= a && t < b)) return 0;
  const v = voice.level(voice.shotStart + t);
  const open = v < 0.08 ? 0 : clamp01(0.2 + v * 0.9);
  if (!voice.shape) return open;
  const shape = voice.shape(voice.shotStart + t + 0.03); // the lips lead the sound a little
  return {open: shape === 0 ? 0 : open, shape};
};
