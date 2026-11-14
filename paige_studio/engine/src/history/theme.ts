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
    golden: ['#e9b784', '#f3d5a0', '#ffe3a0'], // T17: low warm sun, between day and dusk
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
  snowCap: '#f1f5f5', // flat white on roofs, branches and ledges when the weather is snow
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

// vehicles, animals and moving things (Movers.tsx)
export const MOVER = {horse: '#a8703f', horseDark: '#7d5230', mane: '#4a3122', camel: '#d6ad78', camelDark: '#ad8453', elephant: '#a3a4ac', elephantDark: '#7c7d88', donkey: '#9d9690', donkeyDark: '#77716c',
  ox: '#c9a074', oxDark: '#9c7750', cow: '#f4eede', cowPatch: '#4a4044', wool: '#f6f1e4', woolShade: '#d2cab8', face: '#4d4448', pig: '#efb6ac', pigDark: '#cf8e86', feather: '#f0e9d9', featherShade: '#cdc4b0',
  comb: '#c4473b', beak: '#e8b93c', cat: '#e59a52', catDark: '#b9733a', pigeon: '#9aa4b4', pigeonDark: '#6f7889', eagle: '#6e4d36', eagleDark: '#4c3424', wolf: '#959aa2', wolfDark: '#6c7079',
  bear: '#84593f', bearDark: '#5e3d2b', lion: '#e0ae5c', lionMane: '#a36a34', rat: '#8f8a86', ratDark: '#6b6663', whale: '#5b7896', whaleBelly: '#dbe5e8', fish: '#86b6c4', fishDark: '#5d8d9c', hoof: '#3a3034', horn: '#efe6cf',
  navy: '#7d8b9a', navyDark: '#59656f', hull: '#414b5a', hullRed: '#a8483a', white: '#f6f2e8', whiteShade: '#d3cdbf', olive: '#7f875c', oliveDark: '#5c6344', fire: '#c9473a', fireDark: '#97342b',
  amber: '#f2a93b', flame: '#f6c545', flameHot: '#fbe9a8', bill: '#93c79e', billDark: '#5f9a6e', coin: '#ecc04a', coinDark: '#b98a24', wood: '#ad7b50', woodDark: '#7b5236', black: '#3a3740', blackShade: '#26242a',
  silver: '#cdd2d6', silverDark: '#959da5', curtain: '#a83d3d', curtainDark: '#7d2a2a', gold: '#e3b955', sky: '#8fb4d6', lightRed: '#e2574a', lightBlue: '#4f8fe0', brass: '#c9a24a', paper: '#fbf6ea', paperShade: '#d9d2c0',
  school: '#e9b23c', green: '#5f9a6e', greenDark: '#3f7350', rubber: '#55525a', seat: '#8a3f3a', trouser: '#4f566b'};

// map layers (MapLayers.tsx): flows, markers, tally, city plan
export const MAP = {edge: '#f6ecd4', disputed: '#d6402c', historic: '#e8cf9a', trade: '#f2c230', money: '#5fae6e', people: '#f4f1ea', troops: '#b3402f', sanction: '#d6402c', supply: '#c98a4b', coin: '#f2c230', coinDark: '#b98a24',
  chip: '#f4f1ea', chipBack: '#cfc9bd', badge: '#27344f', steel: '#aab4bd', hull: '#8a5a33', pulse: '#f2c230', sea: '#bfe3fb',
  planBlock: '#e6dcc4', planStreet: '#fbf7ec', planMajor: '#f3d98a', planEdge: '#b9ab8c', planPark: '#a9c79a', planTree: '#7fa672', planWater: '#8fc0d8', planWaterEdge: '#5f93ad', planWaterLight: '#d3ecf5', planWall: '#8d7a66'};

// charts and diagrams (Charts.tsx)
export const CHART = {series: ['#3f78b5', '#c8503c', '#e0a83a', '#4f9a62', '#8a6aa8', '#4a9a9a'], grid: '#cbbf9f', axis: '#28201c', muted: '#b9b2a6', paper: '#fbf6ea', card: '#f4f1ea', cardShade: '#ddd5c2',
  good: '#4f9a62', bad: '#c8503c', gold: '#f0b429', goldDark: '#c48a12', bill: '#8fc49a', billDark: '#5f9a6e', billLight: '#c9e6cf', wood: '#a8713a', woodDark: '#8a5f2c', steel: '#aab4bd', rope: '#c9a66b', highlight: '#fbe08a'};

// lettering (Lettering.tsx, Documents.tsx, MediaMocks.tsx, TextCards.tsx)
// One type scale at 1080p. Nothing on screen goes under `small` (28 px).
export const TYPE = {small: 28, label: 36, body: 48, title: 72, display: 120};
// Faces. All four ship in engine/assets/fonts under the SIL Open Font License (fonts.ts loads the last three).
export const FACE = {hand: FONT, headline: "'PT Serif', Georgia, serif", small: "'PT Sans', Arial, sans-serif", mono: "'Courier Prime', 'Courier New', monospace"};
export const LETTER = {plate: '#1f2536', plateSoft: '#c9cbd6', accent: '#d6402c', chip: '#f4f1ea', shout: '#f2c230', sticky: '#f6dd73', stickyFold: '#d9bd4c', tape: '#e9e4d2',
  paper: '#f6f0e1', paperAged: '#e9d9b4', paperEdge: '#cdbb8e', paperLine: '#b9c7d6', highlight: '#f7e36a', redact: '#17171b', stamp: '#c8372b', stampBlue: '#2f5f9e', inkBlue: '#27408b',
  news: '#b3261e', newsDark: '#7d1712', tvFrame: '#22242c', screen: '#dfe6ee', bubbleMe: '#3f78b5', bubbleThem: '#e6e2d8', cardDark: '#12131c', cardDarkMid: '#23263a', gold: '#e3b955', felt: '#2e5d57', line: '#8b7a5c'};

// Paige's outfits (Paige.tsx) and studio dressing (Studio.tsx)
export const PAIGE_OUTFIT = {suit: '#2f3b5c', suitDark: '#1f2840', robe: '#2b2a31', robeFold: '#45434d', wig: '#ece8dc', trench: '#c9a877', trenchDark: '#8f7448', gold: '#e3b955', pen: '#2f5f9e',
  vest: '#f08a2e', vestStripe: '#f6e36a', helmet: '#f2c230', helmetDark: '#c99a1c', cape: '#a8323a', jewelRed: '#d6402c', jewelBlue: '#2f7bb9', puffer: '#3f8f8a', pufferDark: '#2c6a66', hat: '#c8503c'};
export const STUDIO_DRESS = {floor: '#b5b5b5', wood: '#8a5f3c', woodDark: '#6b4a2c', woodTop: '#a8774d', lamp: '#3f8f8a', lampDark: '#2c6a66', glow: '#fff3c4', cork: '#c99a62', corkDark: '#a87c48', frame: '#6b4a2c', pin: '#d6402c', note: '#f6dd73', paper: '#f4f1ea',
  chalk: '#2f4a3f', chalkDust: '#e9efe6', screenFrame: '#22242c', screen: '#3a4660', screenGlow: '#8fb4d6', dust: '#ffffff'};

// T13 picture treatments: frames, tape, film, poster, badge and marker colours. Never hard-code these in Treatments.tsx.
export const TREAT = {
  gilt: '#d4a62f', giltLight: '#ecd07a', giltDark: '#8d6a1e', mat: '#efe6d0', tape: 'rgba(238,224,150,0.8)',
  film: '#1c1a18', filmHole: '#c3c3c3', poster: '#e8d8b0', posterInk: '#4a3a28', badge: '#f4f1ea', lanyard: '#2f7bb9', band: '#2e5d57',
  passport: '#e9e4d3', passportLine: '#b9b09a', print: '#fbf8f0', sheet: '#2b2623', marker: '#c8372b', highlight: '#f2c230', chip: '#4c4c4c', plaque: '#f1ead8',
  sepia: 'sepia(0.9) saturate(1.1) contrast(1.05) brightness(0.96)', ink: 'grayscale(1) contrast(1.25) brightness(0.92)', vignette: 'rgba(12,8,6,0.55)',
} as const;

// T17 light model. One entry per light/time-of-day setting: where the key light comes from (dir, x then y, pointing from the
// light into the set), its colour and strength, the flat wash laid over the whole frame, how strong the window patches on
// the floor are, and for lamplit rooms the warm pool colour. Rooms use day, evening, night (drawn as before), dawn,
// golden, overcast and lamplit (new). Exteriors use `time`: dawn, day, golden, dusk, night. No gradients, only flat shapes.
export const LIGHT = {
  day: {dir: [1, 0.6], colour: '#fff3c4', strength: 0.1, tint: '#fff3c4', tintOpacity: 0, patch: 0},
  evening: {dir: [1, 0.4], colour: '#edbf60', strength: 0.18, tint: '#edbf60', tintOpacity: 0.18, patch: 0},
  night: {dir: [0, 1], colour: '#2a3350', strength: 0.5, tint: '#2a3350', tintOpacity: 0.5, patch: 0},
  dawn: {dir: [-1, 0.3], colour: '#ffd9c2', strength: 0.2, tint: '#f4c9d0', tintOpacity: 0.1, patch: 0.2},
  golden: {dir: [1, 0.35], colour: '#ffd27a', strength: 0.26, tint: '#f2a65a', tintOpacity: 0.1, patch: 0.26},
  overcast: {dir: [0.2, 1], colour: '#e6eef2', strength: 0.08, tint: '#9fb0bc', tintOpacity: 0.13, patch: 0.08},
  lamplit: {dir: [0, 1], colour: '#fff0b8', strength: 0.26, tint: '#27304a', tintOpacity: 0.34, patch: 0, pool: '#ffe29a'},
} as const;

// T17 ambient loops: colours (Ambient.tsx). Every loop repeats every 8 seconds, so any shot length loops cleanly.
export const AMBIENT = {
  shaft: '#fff7d6', mote: '#ffffff', fanBlade: '#8a5f3c', fanHub: '#c9a24a', leaf: ['#c9873a', '#a85a2c', '#d9a441'],
  glint: '#fffbe0', jet: '#f4f6f6', jetShade: '#aab4bd', trail: '#ffffff', speck: '#fff3c4', curtainFold: '#28201c',
} as const;

// T17b actor shade (a flat darker copy of the actor on the shadow side: brightness drop = base + light strength * gain; edge = px from the
// actor's centre line, in actor units), depth fade (a flat grey veil over the backdrop) and foreground pieces (dark, two tones, cut by the frame).
export const SHADE = {base: 0.08, gain: 0.3, edge: 16} as const;
export const DEPTH = {day: '#b9b3a6', night: '#4a5068', opacity: 0.16} as const;
export const FOREGROUND = {base: '#2c2621', shade: '#3a322b', leaf: '#2f3a28', leafShade: '#3b4832'} as const;
