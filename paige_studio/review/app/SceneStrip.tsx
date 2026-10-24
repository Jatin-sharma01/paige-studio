// One card per scene: a picture of it, its time, layout, template and note, and
// how many problems and comments it has. Click a card to jump there.
import {Thumbnail} from '@remotion/player';
import {memo, useEffect, useMemo, useRef, useState} from 'react';
import {Episode} from '../../engine/src/Episode';
import type {EpisodeProps, Scene} from '../../engine/src/schema';
import {fmt} from './api';
import {H, W} from './Preview';

type Props = {
  props: EpisodeProps;
  active?: string;
  counts: Record<string, {errors: number; warns: number; comments: number}>;
  onPick: (s: Scene) => void;
};

export const SceneStrip: React.FC<Props> = ({props, active, counts, onPick}) => {
  const strip = useRef<HTMLDivElement>(null);
  // the mouse wheel scrolls the strip sideways, like its scroll bar
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    };
    el.addEventListener('wheel', wheel, {passive: false});
    return () => el.removeEventListener('wheel', wheel);
  }, []);
  // keep the playing scene in view
  useEffect(() => {
    strip.current?.querySelector('.card.active')?.scrollIntoView({block: 'nearest', inline: 'nearest', behavior: 'smooth'});
  }, [active]);
  return (
    <div className="strip" ref={strip}>
      {props.scenes.map((s) => (
        <Card key={s.id} scene={s} props={props} active={s.id === active} count={counts[s.id]} onPick={onPick} />
      ))}
    </div>
  );
};

// the parts of the video, besides the scene itself, that change how a scene looks
const look = (p: EpisodeProps) => [p.theme, p.px, p.places, p.assets];

const Card = memo<{scene: Scene; props: EpisodeProps; active: boolean; count?: Props['counts'][string]; onPick: Props['onPick']}>(
  ({scene, props, active, count, onPick}) => (
    <button className={`card${active ? ' active' : ''}`} onClick={() => onPick(scene)} title={scene.note}>
      <Thumb scene={scene} props={props} />
      <div className="card-head">
        <b>{scene.id}</b>
        <span>
          {fmt(scene.start)}–{fmt(scene.end)}
        </span>
      </div>
      <div className="card-kind">
        {scene.layout}
        {scene.template ? ` · ${scene.template}` : ''}
      </div>
      {scene.note ? <div className="card-note">{scene.note}</div> : null}
      <div className="badges">
        {count?.errors ? <span className="badge error">{count.errors} error</span> : null}
        {count?.warns ? <span className="badge warn">{count.warns} warn</span> : null}
        {count?.comments ? <span className="badge comment">{count.comments} open</span> : null}
      </div>
    </button>
  ),
  // the server sends fresh objects on every change, so compare what they say
  (a, b) => a.active === b.active && JSON.stringify([a.scene, a.count, look(a.props)]) === JSON.stringify([b.scene, b.count, look(b.props)]),
);

// A still of the scene 60% of the way in, drawn by the engine. Only cards on
// screen draw one, so a 20-minute video with 150 scenes stays quick.
const Thumb: React.FC<{scene: Scene; props: EpisodeProps}> = ({scene, props}) => {
  const box = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), {rootMargin: '200px'});
    if (box.current) io.observe(box.current);
    return () => io.disconnect();
  }, []);
  const fps = props.fps ?? 30;
  const dur = scene.end - scene.start;
  // just this scene, moved to start at 0, without sound
  const key = JSON.stringify([scene, look(props)]);
  const one = useMemo<EpisodeProps>(
    () => ({...props, audio: undefined, words: undefined, review: undefined, scenes: [{...scene, start: 0, end: dur, sfx: []} as Scene]}),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );
  return (
    <div className="thumb" ref={box}>
      {seen ? (
        <Thumbnail
          component={Episode}
          inputProps={one}
          compositionWidth={W}
          compositionHeight={H}
          durationInFrames={Math.max(1, Math.ceil(dur * fps))}
          frameToDisplay={Math.min(Math.ceil(dur * fps) - 1, Math.round(dur * 0.6 * fps))}
          fps={fps}
          style={{width: '100%', aspectRatio: '16 / 9'}}
        />
      ) : null}
    </div>
  );
};
