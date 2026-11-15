import {useEffect, useRef, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import type {Move, Theme} from '../schema';

// Paths in scenes.json are relative to the project folder, which is the
// public folder while a project renders or previews. URLs pass through.
export const asset = (path: string) => (/^(https?:|data:|blob:)/.test(path) ? path : staticFile(path.replace(/^\.?\//, '')));

export const gradeFilter = (g: Theme['media']['grade'] | undefined): string | undefined => {
  if (g === 'warm') return 'sepia(0.25) saturate(0.9) contrast(1.05)';
  if (g === 'sepia') return 'sepia(0.75) contrast(1.05) brightness(0.97)';
  if (g === 'bw') return 'grayscale(1) contrast(1.12)';
  return undefined;
};

// Natural sizes of images, so a frame can be laid out exactly. Holds the
// render until every image has loaded.
const sizes = new Map<string, [number, number]>();
const pixels = new Map<string, HTMLImageElement>();
const load = (src: string, retain: boolean) =>
  new Promise<[number, number]>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      if (retain) pixels.set(src, img);
      resolve([img.naturalWidth, img.naturalHeight]);
    };
    img.onerror = () => reject(new Error(`Could not load image ${src}. Is the file in the project's assets folder?`));
    img.src = src;
  });

export const useImageSizes = (srcs: string[], canvasImages: string[] = []): Record<string, [number, number]> | null => {
  const key = JSON.stringify([srcs, canvasImages]);
  const has = (src: string) => sizes.has(src) && (!canvasImages.includes(src) || pixels.has(src));
  const known = () => (srcs.every(has) ? Object.fromEntries(srcs.map((s) => [s, sizes.get(s)!])) : null);
  const [ready, setReady] = useState(known);
  // Hold the frame from the very first render, not from an effect: an effect
  // runs after the frame may already have been captured, and that frame would
  // show an empty box (one blank frame at the start of the scene).
  const [handle0] = useState(() => (known() ? null : delayRender(`Measuring ${srcs.length} images`)));
  const first = useRef(handle0);
  useEffect(() => {
    const now = known();
    if (now) {
      setReady(now);
      if (first.current !== null) continueRender(first.current);
      first.current = null;
      return;
    }
    const handle = first.current ?? delayRender(`Measuring ${srcs.length} images`);
    first.current = null; // the first handle is used once; later changes (live preview) take their own
    Promise.all(srcs.map((s) => (has(s) ? Promise.resolve(sizes.get(s)!) : load(s, canvasImages.includes(s)).then((v) => (sizes.set(s, v), v)))))
      .then(() => {
        setReady(known());
        continueRender(handle);
      })
      .catch((e) => cancelRender(e));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return ready;
};

// The size of an image useImageSizes has already measured (for painting frames around pictures on the canvas).
export const knownSize = (src: string) => sizes.get(src);
export const knownImage = (src: string) => pixels.get(src);

export type Rect = {x: number; y: number; w: number; h: number};

// Where an image of size `img` sits inside a box when the camera is at `cam`
// ([centre u, centre v, zoom], zoom 1 = fit). Cover never shows empty edges.
export const placeImage = (img: [number, number], box: {w: number; h: number}, cam: Move, fit: 'cover' | 'contain'): Rect => {
  const [iw, ih] = img;
  const s0 = fit === 'cover' ? Math.max(box.w / iw, box.h / ih) : Math.min(box.w / iw, box.h / ih);
  const s = s0 * cam[2];
  const w = iw * s;
  const h = ih * s;
  let x = box.w / 2 - cam[0] * w;
  let y = box.h / 2 - cam[1] * h;
  if (fit === 'cover' || cam[2] > 1) {
    if (w >= box.w) x = Math.min(0, Math.max(box.w - w, x));
    else x = (box.w - w) / 2;
    if (h >= box.h) y = Math.min(0, Math.max(box.h - h, y));
    else y = (box.h - h) / 2;
  }
  return {x, y, w, h};
};

export const lerpMove = (a: Move, b: Move, p: number): Move => [
  a[0] + (b[0] - a[0]) * p,
  a[1] + (b[1] - a[1]) * p,
  Math.exp(Math.log(a[2]) + (Math.log(b[2]) - Math.log(a[2])) * p), // zoom feels even in log space
];
