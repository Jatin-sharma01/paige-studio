import {createContext, useContext} from 'react';
import {talkMouth} from './Paige';
import {clamp01} from './theme';

// The narration's loudness drives Paige's mouth when a voice is loaded; without one she uses a steady flap.
export type VoiceInfo = {level: (seconds: number) => number; shotStart: number};
export const VoiceContext = createContext<VoiceInfo | null>(null);

export const levelsReader = (levels: {rate: number; levels: number[]}) => (seconds: number) => {
  const i = Math.round(seconds * levels.rate);
  const a = levels.levels;
  if (i < 0 || i >= a.length) return 0;
  // a three-sample average so the mouth does not flicker on single loud frames
  return ((a[i - 1] ?? a[i]) + a[i] + (a[i + 1] ?? a[i])) / 3;
};

// Mouth opening 0..1 for the host at time t of the current shot, inside her talk ranges.
export const useMouth = (t: number, talk: [number, number][]) => {
  const voice = useContext(VoiceContext);
  if (!voice) return talkMouth(t, talk);
  if (!talk.some(([a, b]) => t >= a && t < b)) return 0;
  const v = voice.level(voice.shotStart + t);
  return v < 0.08 ? 0 : clamp01(0.2 + v * 0.9);
};
