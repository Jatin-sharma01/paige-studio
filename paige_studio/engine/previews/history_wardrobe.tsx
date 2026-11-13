import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from 'remotion';
import {actorAt, castFromRecipe, lookOf, Person, type CastRecipe, type RigGarment} from '../src/history/Cast';
import {CAST_PACK} from '../src/history/castPack';
import {C, FONT, RIG} from '../src/history/theme';
// Wardrobe proof: frame 0 = every garment, frame 1 = garments in action poses, frames 2.. = the cast pack, 10 per page.
const c = RIG.costume;
const garments: [RigGarment, Partial<CastRecipe>][] = [
  ['suit_jacket', {colour: c.night, accessories: ['tie'], hair: 'short_back_sides', skin: 'fair'}],
  ['shirt', {colour: c.blue, hair: 'curly', skin: 'brown', rolledSleeves: true}],
  ['long_coat', {colour: c.brown, accessories: ['scarf'], trim: c.red, hair: 'bob', skin: 'warm'}],
  ['robe', {colour: c.night, hair: 'grey', skin: 'olive', glasses: 'round'}],
  ['uniform', {colour: c.moss, accessories: ['medal_bar'], hat: 'military_cap', hair: 'buzz', skin: 'tan', head: 'square_jaw'}],
  ['dress', {colour: c.red, hair: 'braids', skin: 'copper'}],
  ['apron', {colour: c.linen, trim: c.brown, hair: 'bun', skin: 'peach'}],
  ['armour', {colour: c.steel, trim: c.night, hat: 'helmet', beard: 'full', skin: 'fair', build: 'broad'}],
  ['overalls', {colour: c.teal, hat: 'hardhat', hair: 'buzz', skin: 'deep'}],
  ['hoodie', {colour: c.gold, hair: 'afro', skin: 'ebony'}],
  ['lab_coat', {colour: c.linen, hair: 'ponytail', skin: 'porcelain', accessories: ['name_badge']}],
  ['vest', {colour: c.plum, accessories: ['bow_tie'], hair: 'receding', beard: 'handlebar', skin: 'warm'}],
];
const poses = ['point', 'folded', 'both_up', 'hands_on_hips', 'wave', 'shrug', 'hand_to_chin', 'fist', 'clap', 'holding_front', 'raised', 'down'] as const;
const names = Object.keys(CAST_PACK);
const Sheet = () => {
  const frame = useCurrentFrame();
  const label = (x: number, y: number, s: string) => <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontSize={30} fill={C.ink}>{s}</text>;
  if (frame < 2) return <AbsoluteFill style={{background: '#f5efdf'}}><svg width={1920} height={1080}>
    {garments.map(([garment, r], i) => {
      const x = 170 + (i % 6) * 316, y = 470 + Math.floor(i / 6) * 520;
      const recipe: CastRecipe = {garment, ...r, view: frame ? (i % 2 ? 'three_quarter' : 'front') : 'front', ...(frame ? {pose: poses[i], expression: (['happy', 'smug', 'laugh', 'angry', 'happy', 'worried', 'bored', 'shout', 'happy', 'neutral', 'surprised', 'sad'] as const)[i]} : {})};
      return <g key={garment}><Person look={castFromRecipe(recipe)} state={actorAt(1.3, {x})} ground={y} scale={1.05} t={1.3} seed={i}/>{label(x, y + 46, garment)}</g>;
    })}
  </svg></AbsoluteFill>;
  const page = names.slice((frame - 2) * 10, (frame - 1) * 10);
  return <AbsoluteFill style={{background: '#f5efdf'}}><svg width={1920} height={1080}>
    {page.map((name, i) => {
      const x = 200 + (i % 5) * 380, y = 470 + Math.floor(i / 5) * 520;
      return <g key={name}><Person look={lookOf(`pack:${name}`)} state={actorAt(1.3, {x})} ground={y} scale={1.05} t={1.3} seed={i}/>{label(x, y + 46, name)}</g>;
    })}
  </svg></AbsoluteFill>;
};
registerRoot(() => <Composition id="Wardrobe" component={Sheet} width={1920} height={1080} fps={30} durationInFrames={2 + Math.ceil(names.length / 10)}/>);
