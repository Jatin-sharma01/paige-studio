import {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Img} from 'remotion';
import type {Theme} from '../schema';
import {asset} from './media';

const BW = 960;
const BH = 540;
const cache = new Map<string, ImageData>();

const hash = (x: number, y: number, seed: number) => {
  const r = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return r - Math.floor(r);
};
// smooth value noise, for paper fibres and blotches
const noise = (x: number, y: number, seed: number) => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, seed);
  const b = hash(xi + 1, yi, seed);
  const c = hash(xi, yi + 1, seed);
  const d = hash(xi + 1, yi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};

const hex = (s: string) => {
  const n = parseInt(s.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

// The theme's backdrop: base colour, a soft glow in the middle, paper or film
// grain and a vignette. Smooth on purpose (not MS Paint pixels), so the
// drawings on top stand out. Computed once per theme and reused every frame.
const paint = (b: Theme['backdrop']): ImageData => {
  const key = JSON.stringify(b);
  const hit = cache.get(key);
  if (hit) return hit;
  const img = new ImageData(BW, BH);
  const base = hex(b.color);
  const glow = hex(b.glow ?? b.color);
  const grain = b.grain ?? 0;
  const vig = b.vignette ?? 0;
  const tex = b.texture ?? 'none';
  for (let y = 0; y < BH; y++) {
    for (let x = 0; x < BW; x++) {
      const dx = (x - BW / 2) / (BW / 2);
      const dy = (y - BH / 2) / (BH / 2);
      const d = Math.sqrt(dx * dx * 0.8 + dy * dy);
      const g = Math.max(0, 1 - d * 0.9) ** 1.6;
      let shade = 1 - vig * Math.min(1, Math.max(0, d - 0.35)) ** 1.5;
      if (tex === 'paper') {
        const blot = noise(x / 90, y / 90, 1) * 0.6 + noise(x / 24, y / 24, 2) * 0.4;
        const fibre = noise(x / 3, y / 14, 3);
        shade *= 1 + grain * (blot - 0.5) * 1.2 + grain * (fibre - 0.5) * 0.5 + grain * (hash(x, y, 4) - 0.5) * 0.35;
      } else if (tex === 'grain') {
        shade *= 1 + grain * (hash(x, y, 5) - 0.5) * 0.9 + grain * (noise(x / 60, y / 60, 6) - 0.5) * 0.8;
      }
      const i = (y * BW + x) * 4;
      for (let k = 0; k < 3; k++) img.data[i + k] = (base[k] + (glow[k] - base[k]) * g) * shade;
      img.data[i + 3] = 255;
    }
  }
  cache.set(key, img);
  return img;
};

export const Backdrop: React.FC<{theme: Theme}> = ({theme}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const b = theme.backdrop;
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (ctx) ctx.putImageData(paint(b), 0, 0);
  }, [b]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={BW} height={BH} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
      {b.image ? <Img src={asset(b.image)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: b.imageOpacity ?? 0.85, mixBlendMode: 'multiply'}} /> : null}
    </AbsoluteFill>
  );
};

// Paper grain laid over a real background picture (multiply), so photos, paintings and maps behind the cast
// share one paper surface. Drawn once and reused; the characters are painted above it and stay clean.
const PAPER = {color: '#ffffff', texture: 'paper' as const, grain: 0.55, vignette: 0.18};
export const PaperGrain: React.FC<{opacity?: number; image?: string}> = ({opacity, image}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (ctx) ctx.putImageData(paint(PAPER), 0, 0);
  }, [image]);
  if (image) return <Img src={asset(image)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', mixBlendMode: 'multiply', opacity: opacity ?? 0.05}} />;
  return <canvas ref={ref} width={BW} height={BH} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', mixBlendMode: 'multiply', opacity: opacity ?? 0.9}} />;
};
