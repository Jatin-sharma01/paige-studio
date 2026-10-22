import {useLayoutEffect, useRef} from 'react';
import {quantize} from './palette';

export const W = 1920;
export const H = 1080;

// Records every colour assigned to fillStyle / strokeStyle during a frame.
const instrumented = new WeakMap<CanvasRenderingContext2D, Set<string>>();
const record = (ctx: CanvasRenderingContext2D) => {
  let used = instrumented.get(ctx);
  if (used) return used;
  used = new Set();
  const set = used;
  for (const prop of ['fillStyle', 'strokeStyle'] as const) {
    const desc = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, prop)!;
    Object.defineProperty(ctx, prop, {
      configurable: true,
      get: () => desc.get!.call(ctx),
      set: (v) => {
        desc.set!.call(ctx, v);
        const n = desc.get!.call(ctx);
        if (typeof n === 'string') set.add(n);
      },
    });
  }
  instrumented.set(ctx, used);
  return used;
};

// A canvas that looks drawn in MS Paint. Everything is drawn in 1920x1080
// coordinates onto a canvas that is `px` times smaller, then every pixel is
// snapped to the colours used, with no anti-aliasing, and the canvas is shown
// scaled up with nearest-neighbour. That gives the jagged pixel edges.
//
// `draw` must be pure for a given frame: no Math.random, no clocks.
export const PaintCanvas: React.FC<{
  px: number;
  frame: number;
  draw: (ctx: CanvasRenderingContext2D) => void;
}> = ({px, frame, draw}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const w = Math.round(W / px);
  const h = Math.round(H / px);

  useLayoutEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', {willReadFrequently: true});
    if (!ctx) return;
    const used = record(ctx);
    used.clear();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.setTransform(1 / px, 0, 0, 1 / px, 0, 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    draw(ctx);
    if (px > 1) {
      const img = ctx.getImageData(0, 0, w, h);
      quantize(img.data, [...used]);
      ctx.putImageData(img, 0, 0);
    }
  }, [frame, px, w, h, draw]);

  return (
    <canvas
      ref={ref}
      width={w}
      height={h}
      style={{position: 'absolute', inset: 0, width: W, height: H, imageRendering: 'pixelated'}}
    />
  );
};
