// One card per scene: a picture of it, its time, layout, template and note, and
// how many problems and comments it has. Click a card to jump there.
import {Thumbnail} from '@remotion/player';
import {memo, useEffect, useMemo, useRef, useState} from 'react';
import {Episode} from '../../engine/src/Episode';
import type {EpisodeProps, Scene} from '../../engine/src/schema';
import {fmt} from './api';
import {H, W} from './PreviewDecorations';

const MIN_H = 80;
const MAX_H = 520;
const DEFAULT_H = 106;
// everything on the page besides the video and the pictures in the strip is about 340 px; keep 140 px for the video
const roomFor = () => Math.max(MIN_H, Math.min(MAX_H, window.innerHeight - 340 - 140));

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
    const el=strip.current,card=el?.querySelector<HTMLElement>('.card.active');
    if(!el || !card)return;
    // Scroll only this strip. scrollIntoView also moved the enclosing editor,
    // unexpectedly shifting the preview/banner while playing or selecting shots.
    const r=el.getBoundingClientRect(),c=card.getBoundingClientRect();
    if(c.left<r.left)el.scrollBy({left:c.left-r.left,behavior:'smooth'});
    else if(c.right>r.right)el.scrollBy({left:c.right-r.right,behavior:'smooth'});
  }, [active]);
  // The shots can be made taller or shorter by dragging the bar above them: the picture of each shot grows with it
  // (a 16:9 picture gets wider as it gets taller, so the cards do too). The size is remembered on this computer.
  const [thumbH, setThumbH] = useState(() => {
    try {
      return Math.max(MIN_H, Math.min(roomFor(), Number(localStorage.getItem('paige.stripThumbH')) || DEFAULT_H));
    } catch {
      return DEFAULT_H;
    }
  });
  const drag = useRef<{y: number; h: number} | null>(null);
  useEffect(() => {
    try {
      localStorage.setItem('paige.stripThumbH', String(thumbH));
    } catch {
      /* private window: the size just is not remembered */
    }
    // the video above the strip reads this to shrink as the strip grows, so the page never needs a vertical scroll bar
    document.documentElement.style.setProperty('--thumb-h', `${thumbH}px`);
    return () => {
      document.documentElement.style.removeProperty('--thumb-h');
    };
  }, [thumbH]);
  return (
    <div className="strip-wrap" style={{'--thumb-h': `${thumbH}px`} as React.CSSProperties}>
      <div
        className="strip-grip"
        title="Drag up to make the shots taller, down to make them shorter. Double-click for the normal size."
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = {y: e.clientY, h: thumbH};
        }}
        onPointerMove={(e) => {
          if (drag.current) setThumbH(Math.max(MIN_H, Math.min(roomFor(), Math.round(drag.current.h + drag.current.y - e.clientY))));
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
        onDoubleClick={() => setThumbH(DEFAULT_H)}
      />
      <div className="strip" ref={strip}>
        {props.scenes.map((s) => (
          <Card key={s.id} scene={s} props={props} active={s.id === active} count={counts[s.id]} onPick={onPick} />
        ))}
      </div>
    </div>
  );
};

// the parts of the video, besides the scene itself, that change how a scene looks
const look = (p: EpisodeProps) => [p.theme, p.px, p.places, p.assets, p.hostArt, p.fps, p.chapterTag, p.history?.visualRevision];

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
    () => ({...props, audio: undefined, words: undefined, review: undefined,
      ...(props.history ? {history: {...props.history, shots: [props.history.shots[props.scenes.findIndex(s=>s.id===scene.id)]], audio: undefined, sfx: undefined, levels: undefined, visemes: undefined}} : {}),
      scenes: [{...scene, start: 0, end: dur, sfx: []} as Scene]}),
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
