import {CAMERA} from './transitions';
import type {Shot} from './types';

// T15 rhythm report: transitions, push-ins, long shots, studio and scene blocks against the measured UK column
// (ZIRO_STYLE_BIBLE.md section 2). Diagnostic only: it never changes a shot.

export type RhythmCue = {t: number; kind: string; shot: number};

const median = (xs: number[]) => {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
};
const f1 = (n: number) => (Math.round(n * 10) / 10).toString();

const isPush = (s: Shot) => s.camera?.move === 'push';

// blocks of consecutive shots: studio (template studio) and everything else between studio visits
export const blocks = (shots: readonly Shot[]) => {
  const studio: number[] = [], other: number[] = [];
  let kind = '', len = 0;
  const flush = () => { if (len) (kind === 'studio' ? studio : other).push(len); };
  for (const s of shots) {
    const k = s.template === 'studio' ? 'studio' : 'other';
    if (k !== kind) { flush(); kind = k; len = 0; }
    len += s.dur;
  }
  flush();
  return {studio, other};
};

// the gaps inside each shot between visible changes (the cut itself, then every cue), as [shot index, from, to] in seconds
const innerGaps = (shots: readonly Shot[], cues: readonly RhythmCue[], starts: readonly number[]) => {
  const out: {shot: number; from: number; to: number}[] = [];
  shots.forEach((s, i) => {
    const t0 = starts[i], t1 = t0 + s.dur;
    const marks = [t0, ...cues.filter((c) => c.shot === i + 1 && c.t > t0 && c.t < t1).map((c) => c.t), t1].sort((a, b) => a - b);
    for (let j = 1; j < marks.length; j++) if (marks[j] - marks[j - 1] > 3 + 1e-9) out.push({shot: i, from: marks[j - 1], to: marks[j]});
  });
  return out;
};

export const rhythmReport = (shots: readonly Shot[], cues: readonly RhythmCue[], starts: readonly number[]) => {
  const warnings: string[] = [];
  const total = shots.reduce((a, s) => a + s.dur, 0);
  const minutes = total / 60;
  const boundaries = Math.max(0, shots.length - 1);
  const counts = new Map<string, number>();
  shots.slice(0, boundaries).forEach((s) => counts.set(s.out ?? 'cut', (counts.get(s.out ?? 'cut') ?? 0) + 1));
  const cuts = counts.get('cut') ?? 0;
  const cutPct = boundaries ? (100 * cuts) / boundaries : 100;
  const whips = counts.get('whip') ?? 0;
  if (boundaries >= 30 && (cutPct < 93 || cutPct > 95)) warnings.push(`hard cuts are ${f1(cutPct)}% of shot changes; the target is 93 to 95% (${[...counts].filter(([k]) => k !== 'cut').map(([k, v]) => `${v} ${k}`).join(', ') || 'no transitions'})`);
  if (total >= 2400 && (whips < 15 || whips > 30)) warnings.push(`${whips} whips in ${f1(minutes)} minutes; the target is 15 to 30 per video of 40 minutes or more`);
  if (total < 2400 && whips > 30) warnings.push(`${whips} whips; no video needs more than 30`);

  const longEnough = shots.filter((s) => s.dur > CAMERA.minShot);
  const pushes = longEnough.filter(isPush);
  const pushShare = longEnough.length ? (100 * pushes.length) / longEnough.length : 0;
  if (longEnough.length >= 20 && (pushShare < 15 || pushShare > 25)) warnings.push(`push-ins are ${f1(pushShare)}% of shots over 2.5 s; the target is 15 to 25%`);
  shots.forEach((s, i) => {
    if (isPush(s) && s.dur < CAMERA.minShot) warnings.push(`shot ${i + 1}: push-in on a ${s.dur.toFixed(1)} s shot; none under 2.5 s`);
  });

  const over12 = shots.map((s, i) => ({s, i})).filter((x) => x.s.dur > 12);
  if (over12.length >= 15) warnings.push(`${over12.length} shots over 12 s; keep it under 15 per video`);
  const gaps = innerGaps(shots, cues, starts);
  for (const g of gaps) if (shots[g.shot].dur > 12) warnings.push(`shot ${g.shot + 1}: ${(g.to - g.from).toFixed(1)} s with no change inside (${g.from.toFixed(1)} s to ${g.to.toFixed(1)} s); a shot over 12 s needs a change at least every 3 s`);

  const b = blocks(shots);
  if (b.studio.length >= 5 && (median(b.studio) < 5 || median(b.studio) > 9)) warnings.push(`studio blocks have a median of ${f1(median(b.studio))} s; the target is 5 to 9`);
  if (b.other.length >= 5 && (median(b.other) < 10 || median(b.other) > 20)) warnings.push(`scene and map blocks between studio visits have a median of ${f1(median(b.other))} s; the target is 10 to 20`);
  const longest = Math.max(0, ...b.other);
  if (longest > 60) warnings.push(`a scene or map block runs ${f1(longest)} s without a studio visit; never over 60 s`);

  const durs = shots.map((s) => s.dur);
  const studioShare = (100 * shots.filter((s) => s.template === 'studio').reduce((a, s) => a + s.dur, 0)) / (total || 1);
  const table = [
    'measure | this video | UK | target',
    `shots per minute | ${f1(shots.length / (minutes || 1))} | 12.4 | 10 to 12`,
    `shot length, median (s) | ${f1(median(durs))} | 4.3 | 4.5 to 5.5`,
    `shots over 12 s | ${over12.length} | 12 | under 15`,
    `hard cuts, share of changes | ${f1(cutPct)}% | 93% | 93 to 95%`,
    `whip transitions | ${whips} | 28 | 15 to 30`,
    `other transitions | ${boundaries - cuts - whips} | n/a | rare`,
    `time on the grey studio | ${f1(studioShare)}% | 30% | 30%`,
    `studio blocks: median (s) | ${f1(median(b.studio))} | 5.1 | 5 to 9`,
    `scene/map blocks: median, longest (s) | ${f1(median(b.other))}, ${f1(longest)} | 10, 27 | 10 to 20, never over 60`,
    `push-ins on shots over 2.5 s | ${f1(pushShare)}% | 25% | 15 to 25%`,
    `seconds between visible changes | ${f1(total / Math.max(1, cues.length))} | 2.7 | 3 or less`,
  ];
  return {warnings, table, gaps};
};

// --rhythm: where a stretch over 3 s passes with nothing new, and one thing to try. Suggestions only.
export const rhythmHints = (shots: readonly Shot[], cues: readonly RhythmCue[], starts: readonly number[]) => {
  const out: string[] = [];
  innerGaps(shots, cues, starts).forEach((g, n) => {
    const s = shots[g.shot];
    const len = g.to - g.from;
    const mid = g.from + len / 2;
    const idea = len > 9 ? `split the shot near ${mid.toFixed(1)} s`
      : s.template === 'scene' ? 'add a prop pop'
      : s.template === 'studio' ? (n % 2 ? 'add a pill' : 'add a stamp')
      : s.template === 'map' ? 'add a pill (a label on the place)'
      : 'add a stamp';
    out.push(`shot ${g.shot + 1} (${s.template}): ${len.toFixed(1)} s from ${g.from.toFixed(1)} s to ${g.to.toFixed(1)} s with nothing new; ${idea}`);
  });
  return out;
};
