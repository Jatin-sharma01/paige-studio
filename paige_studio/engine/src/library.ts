// The engine reads the cast and the looks from library/. The JSON files there
// carry the descriptions agents use to choose; this file only turns them into
// what the drawing code needs, and gives clear errors for unknown names.
import posesJson from '../../library/poses.json';
import looksJson from '../../library/looks.json';
import propsJson from '../../library/props.json';
import objectsJson from '../../library/objects.json';
import chalkboard from '../../library/themes/chalkboard.json';
import gilded from '../../library/themes/gilded.json';
import ledgerNight from '../../library/themes/ledger-night.json';
import parchment from '../../library/themes/parchment.json';
import warEmber from '../../library/themes/war-ember.json';
import whiteboard from '../../library/themes/whiteboard.json';
import {PAINT} from './paint/palette';
import type {Brows, Eyes, Mouth, Theme, ThemeOverride} from './schema';

const names = (o: object) => Object.keys(o).filter((k) => !k.startsWith('_'));

// "Unknown pose "pont". Did you mean "point"?" so an agent can fix it in one go.
export const unknown = (kind: string, name: string, known: string[]) => {
  const near = known
    .map((k) => [k, distance(k.toLowerCase(), name.toLowerCase())] as const)
    .sort((a, b) => a[1] - b[1])
    .filter(([, d]) => d <= Math.max(2, name.length / 3))
    .map(([k]) => k);
  return new Error(`Unknown ${kind} "${name}".${near.length ? ` Did you mean "${near[0]}"?` : ''} Known: ${known.join(', ')}`);
};

const distance = (a: string, b: string) => {
  const d = Array.from({length: a.length + 1}, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return d[a.length][b.length];
};

export const color = (c: string | undefined, fallback: string): string => {
  if (!c) return fallback;
  if (c.startsWith('#')) return c.toLowerCase();
  const p = (PAINT as Record<string, string>)[c];
  if (!p) throw unknown('colour', c, Object.keys(PAINT));
  return p;
};

// ---- poses ----
export type Pose = {lean: number; head: number; sF: number; eF: number; sB: number; eB: number; hF: number; kF: number; hB: number; kB: number};
export type PoseDef = Pose & {mouth?: Mouth; eyes?: Eyes; brows?: Brows};

type PoseEntry = {angles: Partial<Pose>; face?: {mouth?: Mouth; eyes?: Eyes; brows?: Brows}};
const poseTable = posesJson as unknown as Record<string, PoseEntry>;
const stand = poseTable.stand.angles as Pose;
export const POSE_KEYS = Object.keys(stand) as (keyof Pose)[];
export const POSES: Record<string, PoseDef> = Object.fromEntries(
  names(poseTable).map((n) => [n, {...stand, ...poseTable[n].angles, ...poseTable[n].face}]),
);
export const poseOf = (name: string | undefined): PoseDef => {
  if (!name) return POSES.stand;
  const p = POSES[name];
  if (!p) throw unknown('pose', name, Object.keys(POSES));
  return p;
};

// ---- looks ----
export type Look = {
  skin: string;
  line: string;
  hat?: 'tophat' | 'crown' | 'tricorn' | 'straw' | 'cap' | 'helmet' | 'turban' | 'bonnet';
  hatColor?: string;
  hair?: 'long' | 'bun' | 'wig' | 'ponytail';
  hairColor?: string;
  outfit?: 'coat' | 'dress' | 'robe' | 'cape';
  outfitColor?: string;
  face?: ('mustache' | 'beard' | 'monocle' | 'glasses' | 'blush')[];
  scarf?: string;
  hold?: {front?: string; back?: string};
};
const lookTable = looksJson as unknown as Record<string, {look: Look}>;
const resolveLook = (l: Look): Look => ({
  ...l,
  skin: color(l.skin, PAINT.white),
  line: color(l.line, PAINT.black),
  hatColor: l.hatColor && color(l.hatColor, PAINT.black),
  hairColor: l.hairColor && color(l.hairColor, PAINT.brown),
  outfitColor: l.outfitColor && color(l.outfitColor, PAINT.navy),
  scarf: l.scarf && color(l.scarf, PAINT.red),
});
export const LOOKS: Record<string, Look> = Object.fromEntries(names(lookTable).map((n) => [n, resolveLook(lookTable[n].look)]));
export const lookOf = (name: string): Look => {
  const l = LOOKS[name];
  if (!l) throw unknown('look', name, Object.keys(LOOKS));
  return l;
};

export const PROP_NAMES = names(propsJson);
export const OBJECT_NAMES = names(objectsJson);

// ---- themes ----
export const THEMES: Record<string, Theme> = {
  'ledger-night': ledgerNight as Theme,
  parchment: parchment as Theme,
  'war-ember': warEmber as Theme,
  gilded: gilded as Theme,
  chalkboard: chalkboard as Theme,
  whiteboard: whiteboard as Theme,
};
export const DEFAULT_THEME = 'ledger-night';

const merge = <T extends object>(a: T, b: Partial<T>): T => {
  const out = {...a} as Record<string, unknown>;
  for (const [k, v] of Object.entries(b)) {
    if (v && typeof v === 'object' && !Array.isArray(v) && out[k] && typeof out[k] === 'object') out[k] = merge(out[k] as object, v as object);
    else if (v !== undefined) out[k] = v;
  }
  return out as T;
};

export const themeOf = (t: string | ThemeOverride | undefined, parent?: Theme): Theme => {
  if (!t) return parent ?? THEMES[DEFAULT_THEME];
  if (typeof t === 'string') {
    const th = THEMES[t];
    if (!th) throw unknown('theme', t, Object.keys(THEMES));
    return th;
  }
  const {base, ...rest} = t;
  return merge(base ? themeOf(base) : parent ?? THEMES[DEFAULT_THEME], rest as Partial<Theme>);
};

// Colours in scenes can name the theme's accents, so a scene looks right in any theme.
export const tone = (c: string | undefined, theme: Theme, fallback: string): string => {
  if (!c) return fallback;
  if (c === 'accent') return theme.accent;
  if (c === 'accent2') return theme.accent2;
  return color(c, fallback);
};
