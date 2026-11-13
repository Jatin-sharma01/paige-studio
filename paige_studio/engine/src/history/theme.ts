// Colours and sizes for the history format. Numbers come from ZIRO_STYLE_BIBLE.md (measured on three reference videos).
export const C = {
  studio: '#c3c3c3',
  ink: '#28201c',
  white: '#ffffff',
  red: '#c8372b',
  green: '#2f7d4f',
  yellow: '#f2c230',
  blue: '#2f7bb9',
  purple: '#6b3fa0',
  tagBg: '#4c4c4c',
  parchment: '#f0deb0',
  parchmentBlot: '#e2c98f',
  wood: '#a8713a',
  chapterBg: '#3a2c24',
  medallion: '#cf8a5c',
  cardShadow: 'rgba(40,32,28,0.28)',
  // Paige
  skin: '#f6dabd',
  hair: '#6a3b1c',
  dress: '#7d2a8c',
  scarf: '#f0b429',
  cheek: '#f3a6a0',
  mouth: '#4a1313',
};

export const FONT = "'Patrick Hand', 'Comic Sans MS', sans-serif";
export const W = 1920;
export const H = 1080;

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const easeOut = (v: number) => 1 - (1 - clamp01(v)) ** 3;
export const easeInOut = (v: number) => {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
};
// Scale for a pop-in: 0 before `at`, overshoots to about 1.08, settles at 1.
export const pop = (t: number, at: number, dur = 0.24) => {
  if (t < at) return 0;
  const k = clamp01((t - at) / dur);
  const c = 1.9;
  return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2;
};

// The whole world in one frame (M08): 300 degrees across on the world terrain (west -180, south -60, east 180, north 85),
// drawn 16% taller so it fills 16:9 edge to edge. A beat sheet writes "view": "world".
export const WORLD_VIEW: {from: {center: [number, number]; width: number}; stretch: number} = {from: {center: [12, 12.5], width: 300}, stretch: 1.164};

// Cast recipe palette. The shade stays on the same side as the key light.
export const RIG = {
  skin: {porcelain: '#f5d9c8', fair: '#f1cfa8', peach: '#e6b58f', warm: '#d9a777', olive: '#bc9568', tan: '#b98356', copper: '#a66b49', brown: '#8a5a3c', deep: '#70462f', ebony: '#513324'},
  costume: {red: '#a94e49', plum: '#745577', blue: '#527b9a', moss: '#647c60', linen: '#f1e3c8', gold: '#d4a85e', steel: '#889aa6', brown: '#99745a', night: '#414c68'},
  cloth: '#55708c', trim: '#e2c36b', shade: '#28201c', glass: '#9fd4f5',
  hair: '#3a2c24', grey: '#a4a3a1', seat: '#8a5a3c', shadow: 'rgba(40,32,28,0.2)',
} as const;
