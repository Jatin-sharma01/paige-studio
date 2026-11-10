// The live preview: the real engine running in the browser (no render), with a
// layer on top where the owner selects anything they want changed: a freehand
// pen outline, a rectangle or an ellipse, like the selection tools in Paint.
import {Player, type PlayerRef} from '@remotion/player';
import {forwardRef, useEffect, useImperativeHandle, useRef, useState} from 'react';
import {Episode} from '../../engine/src/Episode';
import type {EpisodeProps} from '../../engine/src/schema';
import type {Comment, Mark, Shape} from '../shared/types';

export type Box = [number, number, number, number];
export type Tool = Shape;
export type PreviewHandle = {seek: (frame: number) => void; pause: () => void; toggle: () => void; frame: () => number};

export const W = 1920;
export const H = 1080;

export const durationOf = (p: EpisodeProps) => Math.max(1, Math.ceil(Math.max(1, ...p.scenes.map((s) => s.end)) * (p.fps ?? 30)));

type Pt = [number, number];

// The finished selection from the points dragged. A click without a drag marks
// the spot with a small shape; a pen outline that ends near its start is closed.
const toMark = (tool: Tool, pts: Pt[], square: boolean): Mark => {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, y0] = [Math.min(...xs), Math.min(...ys)];
  const [w, h] = [Math.max(...xs) - x0, Math.max(...ys) - y0];
  if (w < 12 && h < 12) return {shape: tool === 'rect' ? 'rect' : 'ellipse', box: [Math.round(pts[0][0] - 60), Math.round(pts[0][1] - 60), 120, 120]};
  if (tool === 'pen') {
    let points = pts.map(([px, py]) => [Math.round(px), Math.round(py)] as Pt);
    const step = Math.ceil(points.length / 200); // keep comments.json small
    if (step > 1) points = points.filter((_, i) => i % step === 0 || i === pts.length - 1);
    const [first, last] = [points[0], points[points.length - 1]];
    if (Math.hypot(last[0] - first[0], last[1] - first[1]) < 80) points.push(first);
    return {shape: 'pen', box: [Math.round(x0), Math.round(y0), Math.round(w), Math.round(h)], points};
  }
  return {shape: tool, box: dragBox(pts[0], pts[pts.length - 1], square).map(Math.round) as Box};
};

// corner to corner, as in Paint; with Shift a perfect square or circle
const dragBox = (a: Pt, b: Pt, square: boolean): Box => {
  let dx = b[0] - a[0];
  let dy = b[1] - a[1];
  if (square) {
    const s = Math.max(Math.abs(dx), Math.abs(dy));
    dx = Math.sign(dx || 1) * s;
    dy = Math.sign(dy || 1) * s;
  }
  return [Math.min(a[0], a[0] + dx), Math.min(a[1], a[1] + dy), Math.abs(dx), Math.abs(dy)];
};

// One selection drawn over the video, in frame pixels (the SVG is 1920x1080).
export const MarkShape: React.FC<{mark: Mark; kind: 'drag' | 'selection' | 'comment'; label?: string}> = ({mark, kind, label}) => {
  const [x, y, w, h] = mark.box;
  const draw = (cls: string) => {
    if (mark.shape === 'ellipse') return <ellipse className={cls} cx={x + w / 2} cy={y + h / 2} rx={w / 2} ry={h / 2} />;
    if (mark.shape === 'pen' && mark.points && mark.points.length > 1) return <polyline className={cls} points={mark.points.map((p) => p.join(',')).join(' ')} />;
    return <rect className={cls} x={x} y={y} width={w} height={h} />;
  };
  return (
    <g className={`mark ${kind}`}>
      {kind === 'comment' ? null : draw('halo')}
      {draw('line')}
      {label ? (
        <text x={x} y={Math.max(30, y - 12)}>
          {label}
        </text>
      ) : null}
    </g>
  );
};

type Props = {
  props: EpisodeProps;
  tool: Tool | null;
  selection: {frame: number; mark: Mark} | null;
  comments: Comment[];
  onFrame: (frame: number) => void;
  onMark: (frame: number, mark: Mark) => void;
};

export const Preview = forwardRef<PreviewHandle, Props>(({props, tool, selection, comments, onFrame, onMark}, ref) => {
  const player = useRef<PlayerRef>(null);
  const layer = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState(0);
  const [drag, setDrag] = useState<{tool: Tool; pts: Pt[]; square: boolean} | null>(null);
  const fps = props.fps ?? 30;

  useImperativeHandle(ref, () => ({
    seek: (f) => player.current?.seekTo(f),
    pause: () => player.current?.pause(),
    toggle: () => player.current?.toggle(),
    frame: () => player.current?.getCurrentFrame() ?? 0,
  }));

  useEffect(() => {
    const p = player.current;
    if (!p) return;
    let raf = 0;
    const update = (e: {detail: {frame: number}}) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        setFrame(e.detail.frame);
        onFrame(e.detail.frame);
      });
    };
    p.addEventListener('frameupdate', update);
    p.addEventListener('seeked', update);
    return () => {
      p.removeEventListener('frameupdate', update);
      p.removeEventListener('seeked', update);
    };
  }, [onFrame]);

  // a tool switched off mid-drag (Esc) drops the drag
  useEffect(() => {
    if (!tool) setDrag(null);
  }, [tool]);

  // screen pixels -> 1920x1080 frame pixels
  const toFrame = (e: React.PointerEvent): Pt => {
    const r = layer.current!.getBoundingClientRect();
    return [Math.max(0, Math.min(W, ((e.clientX - r.left) / r.width) * W)), Math.max(0, Math.min(H, ((e.clientY - r.top) / r.height) * H))];
  };

  const near = comments.filter((c) => c.box && c.status !== 'done' && Math.abs(c.frame - frame) <= fps / 2);
  const dragMark: Mark | null = drag
    ? drag.tool === 'pen'
      ? {shape: 'pen', box: [0, 0, 0, 0], points: drag.pts}
      : {shape: drag.tool, box: dragBox(drag.pts[0], drag.pts[drag.pts.length - 1], drag.square)}
    : null;

  return (
    <div className="preview">
      <Player
        ref={player}
        component={Episode}
        inputProps={props}
        durationInFrames={durationOf(props)}
        fps={fps}
        compositionWidth={W}
        compositionHeight={H}
        controls
        clickToPlay={!tool}
        doubleClickToFullscreen
        spaceKeyToPlayOrPause
        showVolumeControls
        numberOfSharedAudioTags={16}
        acknowledgeRemotionLicense
        style={{width: '100%', aspectRatio: '16 / 9'}}
      />
      <div
        ref={layer}
        className={`box-layer${tool ? ` drawing ${tool}` : ''}`}
        onPointerDown={(e) => {
          if (!tool) return;
          player.current?.pause();
          (e.target as HTMLElement).setPointerCapture(e.pointerId);
          const p = toFrame(e);
          setDrag({tool, pts: [p, p], square: e.shiftKey});
        }}
        onPointerMove={(e) => {
          if (!drag) return;
          const p = toFrame(e);
          if (drag.tool !== 'pen') return setDrag({...drag, pts: [drag.pts[0], p], square: e.shiftKey});
          const last = drag.pts[drag.pts.length - 1];
          if (Math.hypot(p[0] - last[0], p[1] - last[1]) >= 5) setDrag({...drag, pts: [...drag.pts, p]});
        }}
        onPointerUp={() => {
          if (!drag) return;
          setDrag(null);
          onMark(frame, toMark(drag.tool, drag.pts, drag.square));
        }}
      >
        <svg className="marks" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
          {near.map((c) => (
            <MarkShape key={c.id} mark={{box: c.box!, shape: c.shape, points: c.points}} kind="comment" label={c.id} />
          ))}
          {selection && Math.abs(selection.frame - frame) <= 1 && !drag ? <MarkShape mark={selection.mark} kind="selection" /> : null}
          {dragMark ? <MarkShape mark={dragMark} kind="drag" /> : null}
        </svg>
      </div>
    </div>
  );
});

// Small pictures of the three tools, for the toolbar and the chat chip.
export const ShapeIcon: React.FC<{shape: Shape}> = ({shape}) => (
  <svg className="shape-icon" viewBox="0 0 20 20" width="16" height="16" aria-hidden>
    {shape === 'rect' ? <rect x="3" y="4" width="14" height="12" /> : null}
    {shape === 'ellipse' ? <ellipse cx="10" cy="10" rx="7.5" ry="6" /> : null}
    {shape === 'pen' ? <path d="M3 15c2-6 5 2 7-4s4-3 7-7" /> : null}
  </svg>
);
