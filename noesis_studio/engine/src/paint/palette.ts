// The classic 28-colour MS Paint palette, plus a few skin and costume tones.
// Use these names in looks and scenes so colours stay consistent.
export const PAINT = {
  black: '#000000', gray: '#808080', maroon: '#800000', olive: '#808000',
  green: '#008000', teal: '#008080', navy: '#000080', purple: '#800080',
  khaki: '#808040', darkTeal: '#004040', sky: '#0080ff', steel: '#004080',
  violet: '#8000ff', brown: '#804000', white: '#ffffff', silver: '#c0c0c0',
  red: '#ff0000', yellow: '#ffff00', lime: '#00ff00', cyan: '#00ffff',
  blue: '#0000ff', magenta: '#ff00ff', cream: '#ffff80', mint: '#00ff80',
  ice: '#80ffff', lavender: '#8080ff', pink: '#ff0080', orange: '#ff8040',
  // extras
  skin: '#ffd8a8', tan: '#e0b080', gold: '#ffc000', paper: '#fff8e0',
  grass: '#40c040', dusk: '#203060',
} as const;

const hex = (s: string): [number, number, number] => {
  const n = parseInt(s.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const cache = new Map<string, {list: [number, number, number][]; memo: Map<number, number>}>();

const paletteFor = (colors: string[]) => {
  const key = [...colors].sort().join(',');
  let p = cache.get(key);
  if (!p) {
    p = {list: colors.filter((c) => /^#[0-9a-f]{6}$/i.test(c)).map(hex), memo: new Map()};
    cache.set(key, p);
  }
  return p;
};

// Alpha becomes 0 or 255 and every pixel snaps to one of `colors`, the
// colours the frame was actually drawn with. Anti-aliased fringes (grey
// between a black outline and a white fill) disappear, as in MS Paint.
export const quantize = (d: Uint8ClampedArray, colors: string[]) => {
  const {list, memo} = paletteFor(colors);
  if (list.length === 0) return;
  for (let i = 0; i < d.length; i += 4) {
    const a = d[i + 3];
    if (a < 128) {
      d[i + 3] = 0;
      continue;
    }
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const packed = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let best = memo.get(packed);
    if (best === undefined) {
      let bd = Infinity;
      best = 0;
      for (let j = 0; j < list.length; j++) {
        const c = list[j];
        const dist = (c[0] - r) ** 2 + (c[1] - g) ** 2 + (c[2] - b) ** 2;
        if (dist < bd) {
          bd = dist;
          best = j;
        }
      }
      memo.set(packed, best);
    }
    const c = list[best];
    d[i] = c[0];
    d[i + 1] = c[1];
    d[i + 2] = c[2];
    d[i + 3] = 255;
  }
};
