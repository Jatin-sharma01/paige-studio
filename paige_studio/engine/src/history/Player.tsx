import {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, Audio, cancelRender, continueRender, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import fontUrl from '../../assets/fonts/PatrickHand-Regular.ttf';
import {asset} from '../paint/media';
import {Card} from './Card';
import {Explain} from './Explain';
import {ChapterScroll} from './devices';
import {MapScene} from './Map';
import {Scene} from './Scene';
import {Studio} from './Studio';
import {StandinTags} from './StandinTags';
import {TagLayer} from './Lettering';
import {H, W} from './theme';
import type {Shot} from './types';
import {levelsReader, shapeReader, VoiceContext} from './voice';

const useFont = () => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender('Loading Patrick Hand'));
  useEffect(() => {
    new FontFace('Patrick Hand', `url(${fontUrl})`)
      .load()
      .then((f) => {
        (document.fonts as unknown as Set<FontFace>).add(f);
        setReady(true);
        continueRender(handle);
      })
      .catch((e) => cancelRender(e));
  }, [handle]);
  return ready;
};

export const totalSeconds = (shots: Shot[]) => shots.reduce((s, x) => s + x.dur, 0);

const WHIP_FRAMES = 2; // each side of the cut: under 0.15 s in total, as measured

export type HistoryProps = {shots: Shot[]; visualRevision?: string; audio?: string; audioRevision?: string; sfx?: string; levels?: {rate: number; levels: number[]}; visemes?: {t: number[]; v: number[]}};

// Plays a list of shots back to back. Hard cuts by default; `out: 'whip'` smears the last and next frames sideways.
// Shot boundaries are placed from the running total in seconds, so a long video stays locked to its narration.
export const HistoryPlayer: React.FC<HistoryProps> = ({shots, audio, audioRevision, sfx, levels, visemes}) => {
  const ready = useFont();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const bounds = useMemo(() => {
    const b = [0];
    let sec = 0;
    for (const s of shots) {
      sec += s.dur;
      b.push(Math.round(sec * fps));
    }
    return b;
  }, [shots, fps]);
  const level = useMemo(() => (levels ? levelsReader(levels) : null), [levels]);
  const shape = useMemo(() => (visemes ? shapeReader(visemes) : undefined), [visemes]);
  if (!ready || !shots.length) return null;
  let index = shots.length - 1;
  for (let i = 0; i < shots.length; i++) {
    if (frame < bounds[i + 1]) {
      index = i;
      break;
    }
  }
  const shot = shots[index];
  const start = bounds[index];
  const local = frame - start;
  const frames = bounds[index + 1] - start;
  const t = local / fps;
  // whip: leaving frames slide left and blur; arriving frames come from the right
  let whip = 0;
  if (shot.out === 'whip' && local >= frames - WHIP_FRAMES) whip = -(local - (frames - WHIP_FRAMES) + 1) / WHIP_FRAMES;
  else if (index > 0 && shots[index - 1].out === 'whip' && local < WHIP_FRAMES) whip = (WHIP_FRAMES - local) / (WHIP_FRAMES + 1);
  const style: React.CSSProperties = whip ? {transform: `translateX(${whip * 520}px) scaleX(1.8)`, filter: 'url(#whipBlur)'} : {};
  const body = (
    <AbsoluteFill style={style}>
      {shot.template === 'studio' ? (
        <Studio shot={shot} t={t} id={String(index)} />
      ) : shot.template === 'map' ? (
        <MapScene shot={shot} t={t} id={String(index)} />
      ) : shot.template === 'scene' ? (
        <Scene shot={shot} t={t} id={String(index)} />
      ) : shot.template === 'card' ? (
        <Card shot={shot} t={t} id={String(index)} />
      ) : shot.template === 'explain' ? (
        <Explain shot={shot} t={t} id={String(index)} />
      ) : (
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
          <ChapterScroll t={t} chapters={shot.chapters} index={shot.index} title={shot.title} dur={shot.dur} />
        </svg>
      )}
      <StandinTags shot={shot} t={t}/>
      <TagLayer tags={shot.tags} marks={shot.marks} t={t} />
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {audio ? <Audio key={audioRevision ?? audio} src={asset(audio)} /> : null}
      {sfx ? <Audio src={asset(sfx)} /> : null}
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id="whipBlur" x="-20%" width="140%">
          <feGaussianBlur stdDeviation={`${Math.abs(whip) * 90} 0`} />
        </filter>
      </svg>
      {level ? <VoiceContext.Provider value={{level, shape, shotStart: start / fps}}>{body}</VoiceContext.Provider> : body}
    </AbsoluteFill>
  );
};
