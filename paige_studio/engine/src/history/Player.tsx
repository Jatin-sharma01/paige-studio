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
import {cameraStyle, transitionPlan} from './transitions';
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
  const plan = transitionPlan(shots, index, local, frames);
  const sheet = plan.whip;
  const vertical = sheet && (sheet.dir === 'up' || sheet.dir === 'down');
  const sign = sheet && (sheet.dir === 'right' || sheet.dir === 'down') ? -1 : 1;
  const whipStyle: React.CSSProperties = sheet
    ? {transform: vertical ? `translateY(${sign * sheet.amount * 300}px) scaleY(1.8)` : `translateX(${sign * sheet.amount * 520}px) scaleX(1.8)`, filter: vertical ? 'url(#whipBlurV)' : 'url(#whipBlur)'}
    : {};
  const whip = sheet?.amount ?? 0;
  // one shot drawn at time `time`; the leaving shot of a transition is drawn again, frozen on its last frame
  const draw = (i: number, time: number, id: string, style: React.CSSProperties) => {
    const s = shots[i];
    const cam = cameraStyle(s.camera, s.dur, time);
    const content = (
      <>
        {s.template === 'studio' ? (
          <Studio shot={s} t={time} id={id} />
        ) : s.template === 'map' ? (
          <MapScene shot={s} t={time} id={id} />
        ) : s.template === 'scene' ? (
          <Scene shot={s} t={time} id={id} />
        ) : s.template === 'card' ? (
          <Card shot={s} t={time} id={id} />
        ) : s.template === 'explain' ? (
          <Explain shot={s} t={time} id={id} />
        ) : (
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            <ChapterScroll t={time} chapters={s.chapters} index={s.index} title={s.title} dur={s.dur} />
          </svg>
        )}
        <StandinTags shot={s} t={time}/>
        <TagLayer tags={s.tags} marks={s.marks} t={time} />
      </>
    );
    const el = <AbsoluteFill style={style}>{cam ? <AbsoluteFill style={cam}>{content}</AbsoluteFill> : content}</AbsoluteFill>;
    return level ? <VoiceContext.Provider value={{level, shape, shotStart: bounds[i] / fps}}>{el}</VoiceContext.Provider> : el;
  };
  const body = draw(index, t, String(index), {...whipStyle, ...plan.top});
  const under = plan.under ? draw(plan.under.index, Math.max(0, shots[plan.under.index].dur - 1 / fps), 'u' + plan.under.index, plan.under.style) : null;
  const overlay = plan.overlay ? <AbsoluteFill style={{background: plan.overlay.color, opacity: plan.overlay.opacity, pointerEvents: 'none'}} /> : null;
  const ring = plan.ring ? <div style={{position: 'absolute', left: plan.ring.x - plan.ring.r, top: plan.ring.y - plan.ring.r, width: plan.ring.r * 2, height: plan.ring.r * 2, borderRadius: '50%', border: '6px solid #28201c', opacity: plan.ring.opacity, boxSizing: 'border-box'}} /> : null;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      {audio ? <Audio key={audioRevision ?? audio} src={asset(audio)} /> : null}
      {sfx ? <Audio src={asset(sfx)} /> : null}
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id="whipBlur" x="-20%" width="140%">
          <feGaussianBlur stdDeviation={`${Math.abs(whip) * 90} 0`} />
        </filter>
        <filter id="whipBlurV" y="-20%" height="140%">
          <feGaussianBlur stdDeviation={`0 ${Math.abs(whip) * 60}`} />
        </filter>
      </svg>
      {under}
      {body}
      {overlay}
      {ring}
    </AbsoluteFill>
  );
};
