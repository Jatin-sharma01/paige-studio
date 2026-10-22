// The live preview: the real engine running in the browser (no render), with a
// layer on top where the owner drags a box around anything they want changed.
import {Player, type PlayerRef} from '@remotion/player';
import {forwardRef, useEffect, useImperativeHandle, useRef, useState} from 'react';
import {Episode} from '../../engine/src/Episode';
import type {EpisodeProps} from '../../engine/src/schema';
import type {Comment} from '../shared/types';

export type Box = [number, number, number, number];
export type PreviewHandle = {seek: (frame: number) => void; pause: () => void; frame: () => number};

export const W = 1920;
export const H = 1080;

export const durationOf = (p: EpisodeProps) => Math.max(1, Math.ceil(Math.max(1, ...p.scenes.map((s) => s.end)) * (p.fps ?? 30)));

type Props = {
  props: EpisodeProps;
  drawing: boolean;
  pending: {frame: number; box: Box} | null;
  comments: Comment[];
  onFrame: (frame: number) => void;
  onBox: (frame: number, box: Box) => void;
};

export const Preview = forwardRef<PreviewHandle, Props>(({props, drawing, pending, comments, onFrame, onBox}, ref) => {
  const player = useRef<PlayerRef>(null);
  const layer = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState(0);
  const [drag, setDrag] = useState<{x0: number; y0: number; x1: number; y1: number} | null>(null);
  const fps = props.fps ?? 30;

  useImperativeHandle(ref, () => ({
    seek: (f) => player.current?.seekTo(f),
    pause: () => player.current?.pause(),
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

  // screen pixels -> 1920x1080 frame pixels
  const toFrame = (e: React.PointerEvent) => {
    const r = layer.current!.getBoundingClientRect();
    return {x: Math.max(0, Math.min(W, ((e.clientX - r.left) / r.width) * W)), y: Math.max(0, Math.min(H, ((e.clientY - r.top) / r.height) * H))};
  };

  const near = comments.filter((c) => c.box && c.status !== 'done' && Math.abs(c.frame - frame) <= fps / 2);
  const shown: {box: Box; kind: 'drag' | 'pending' | 'comment'; label?: string}[] = [
    ...near.map((c) => ({box: c.box!, kind: 'comment' as const, label: c.id})),
    ...(pending && Math.abs(pending.frame - frame) <= 1 ? [{box: pending.box, kind: 'pending' as const}] : []),
    ...(drag ? [{box: [Math.min(drag.x0, drag.x1), Math.min(drag.y0, drag.y1), Math.abs(drag.x1 - drag.x0), Math.abs(drag.y1 - drag.y0)] as Box, kind: 'drag' as const}] : []),
  ];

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
        clickToPlay={!drawing}
        doubleClickToFullscreen
        spaceKeyToPlayOrPause
        showVolumeControls
        acknowledgeRemotionLicense
        style={{width: '100%', aspectRatio: '16 / 9'}}
      />
      <div
        ref={layer}
        className={`box-layer${drawing ? ' drawing' : ''}`}
        onPointerDown={(e) => {
          if (!drawing) return;
          player.current?.pause();
          (e.target as HTMLElement).setPointerCapture(e.pointerId);
          const p = toFrame(e);
          setDrag({x0: p.x, y0: p.y, x1: p.x, y1: p.y});
        }}
        onPointerMove={(e) => {
          if (!drag) return;
          const p = toFrame(e);
          setDrag({...drag, x1: p.x, y1: p.y});
        }}
        onPointerUp={() => {
          if (!drag) return;
          const box: Box = [Math.min(drag.x0, drag.x1), Math.min(drag.y0, drag.y1), Math.abs(drag.x1 - drag.x0), Math.abs(drag.y1 - drag.y0)];
          setDrag(null);
          // a click without a drag marks the spot with a small box
          if (box[2] < 12 && box[3] < 12) onBox(frame, [box[0] - 60, box[1] - 60, 120, 120]);
          else onBox(frame, box.map(Math.round) as Box);
        }}
      >
        {shown.map((s, i) => (
          <div
            key={i}
            className={`box ${s.kind}`}
            style={{left: `${(s.box[0] / W) * 100}%`, top: `${(s.box[1] / H) * 100}%`, width: `${(s.box[2] / W) * 100}%`, height: `${(s.box[3] / H) * 100}%`}}
          >
            {s.label ? <span>{s.label}</span> : null}
          </div>
        ))}
      </div>
    </div>
  );
});
