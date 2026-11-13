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
  skin: {porcelain: '#ffe2cf', fair: '#f7d2af', peach: '#f1bb98', warm: '#e5ae80', olive: '#c89d73', tan: '#c68d63', copper: '#b57854', brown: '#996747', deep: '#7d5039', ebony: '#603e30'},
  costume: {red: '#db786b', plum: '#a080b4', blue: '#65a1be', moss: '#82aa84', linen: '#fff0d5', gold: '#edbf60', steel: '#a3bdcc', brown: '#b78a69', night: '#586d99', teal: '#62a7a0'},
  cloth: '#70a6c1', trim: '#ffe1a0', shade: '#28201c', glass: '#8dd5ed',
  cheek: '#e89887', mouth: '#663438', tongue: '#e58d94',
  hair: '#493327', grey: '#b9b5ad', seat: '#8a5a3c', shadow: 'rgba(40,32,28,0.2)',
} as const;

export const EXTERIOR_PALETTE = {
  sky: {
    dawn: ['#edb7a7', '#bd8991', '#ffe0a1'],
    day: ['#a8cee0', '#cde0dc', '#fff0b6'],
    dusk: ['#c89084', '#9c7f93', '#ffd08c'],
    night: ['#25354c', '#3e4b62', '#e6e3ca'],
  },
  land: {
    lawn: ['#819168', '#5e7758', '#c8bf9f'],
    street: ['#97908b', '#655f63', '#d5c5ac'],
    field: ['#a9a167', '#776443', '#c6b475'],
    water: ['#7a9fb0', '#527789', '#bad0cf'],
    earth: ['#aa9378', '#7e6855', '#cab397'],
    sand: ['#d6af81', '#b38561', '#efd1a0'],
    snow: ['#d7e2e5', '#9fb3c1', '#f5f7f3'],
  },
  facade: ['#e1ceb2', '#aa9485', '#877d7c', '#e9dcc9'],
  weather: {cloud: '#d8dedb', rain: '#e3f0ff', storm: '#2d354c', dust: '#c9a477'},
  // shared town and country colours for the exterior kit
  town: {glass: '#7fa6c2', glassDark: '#4f6a86', lit: '#f6d98a', concrete: '#cfc9be', concreteShade: '#a8a197', paint: '#f1ead9', brick: '#b9735a', brickDark: '#8f5340',
    stoneWarm: '#e1ceb2', stoneShade: '#b9a58c', towerBlue: '#8fa9c0', towerGrey: '#a9aab2', towerTan: '#cdb89c', towerDark: '#6f7890', asphalt: '#85817f', asphaltDark: '#686466', kerb: '#c9c2b5', line: '#efe8d6',
    roofRed: '#a8523f', roofGrey: '#6b6f7a', roofBrown: '#7c5a44', steel: '#9aa4ae', steelDark: '#5d6670', rust: '#a8603c', rustDark: '#7c432b', door: '#7b5236', tyre: '#2f2d30',
    green: '#7d9a62', greenDark: '#5f7d55', greenDeep: '#48633f', trunk: '#8a6242', trunkDark: '#5e4230', wheat: '#dcbc68', wheatDark: '#b8964a', dirt: '#b39a7a', dirtDark: '#8c755e', mud: '#7d6a58', mudDark: '#5f5046',
    sand: '#e2bb86', sandShade: '#c4955f', sandLight: '#f1d6a4', snow: '#f1f5f5', snowShade: '#c3d2dc', rock: '#938d8a', rockDark: '#6d696b', rockLight: '#b5aeaa', water: '#6f9bb0', waterDark: '#527789', waterLight: '#b4d0d6',
    yellow: '#e8b93c', red: '#b8483c', blue: '#4f78a8', khaki: '#8d9268', khakiDark: '#6c7150', canvas: '#d3c7a2', canvasShade: '#b0a37e', barn: '#a8483a', barnDark: '#7f3329', cream: '#efe0bf', teal: '#5e9a94', plum: '#8a6a9c'},
  // maintained baroque palace: pale dressed stone, slate, gilding, clipped green
  palace: {stoneLight: '#f8eed8', stone: '#ecdfc2', stoneShade: '#cdbc9c', stoneDeep: '#a3927a', roof: '#62708a', roofDark: '#485570', glass: '#3d4a66', lamp: '#f6d98a',
    gold: '#e3b955', iron: '#2f2f36', door: '#7b5236', doorDark: '#4f3524', hedge: '#62825a', hedgeDark: '#496442', gravel: '#e6d6b2', gravelShade: '#cdb98f', water: '#8ec5d8', flower: '#c9615a', flag: '#b8483c'},
  // old town palace: yellowed plaster over brick, terracotta tile, dark timber, worn cobbles
  oldPalace: {plaster: '#e2cc9c', plasterShade: '#bfa57a', brick: '#b46c4d', brickDark: '#8a4c36', stone: '#b8aa92', stoneDark: '#857967', stoneTrim: '#d6c9ae', dark: '#2c2a30',
    tile: '#b85c41', tileDark: '#8b3f2e', timber: '#75503a', timberDark: '#4d3325', shutter: '#5e7a5a', iron: '#3a3a40', rope: '#c9ad7a', cloth: '#a8483a', ivy: '#6f8a58',
    cobble: '#b3a288', cobbleDark: '#8f7f69', cobbleLight: '#cbbda3'},
  // castle set: warm limestone in four steps, slate roof, timber, iron, and a red and gold banner
  castle: {stoneLight: '#efe0c4', stone: '#dcc6a2', stoneShade: '#b59f85', stoneDark: '#8d7c6f', stoneDeep: '#6b5f59', rock: '#9a8b78', dark: '#2a2f3d',
    roof: '#5f6b80', roofDark: '#465063', timber: '#9a6c45', timberLight: '#c08f5e', timberDark: '#5e4230', iron: '#48464a', rope: '#c9ad7a',
    banner: '#b8483c', gold: '#e3b955', flame: '#f2a23a', flameCore: '#ffe79a', forest: '#56704f', ivy: '#6f8a58', hay: '#e0bd6a', waterDeep: '#3f6475'},
} as const;
