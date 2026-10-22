import {PAINT} from '../paint/palette';

// How a character is dressed. Scenes pick a look by name; add new ones here.
export type Look = {
  skin: string; // head fill
  line: string; // limbs and outlines
  hat?: 'tophat' | 'crown' | 'tricorn' | 'straw' | 'cap' | 'helmet' | 'turban' | 'bonnet';
  hatColor?: string;
  hair?: 'long' | 'bun' | 'wig';
  hairColor?: string;
  outfit?: 'coat' | 'dress' | 'robe' | 'cape';
  outfitColor?: string;
  face?: ('mustache' | 'beard' | 'monocle')[];
  scarf?: string; // scarf colour
  hold?: {front?: string; back?: string};
};

export const LOOKS: Record<string, Look> = {
  // The Noesis host: a banker in a top hat with a red scarf.
  mascot: {skin: PAINT.white, line: PAINT.black, hat: 'tophat', hatColor: PAINT.black, scarf: PAINT.red, face: ['monocle']},
  plain: {skin: PAINT.white, line: PAINT.black},
  banker: {skin: PAINT.white, line: PAINT.black, hat: 'tophat', hatColor: PAINT.black, outfit: 'coat', outfitColor: PAINT.navy, face: ['mustache']},
  king: {skin: PAINT.white, line: PAINT.black, hat: 'crown', hatColor: PAINT.gold, outfit: 'cape', outfitColor: PAINT.red, face: ['beard']},
  queen: {skin: PAINT.white, line: PAINT.black, hat: 'crown', hatColor: PAINT.gold, hair: 'long', hairColor: PAINT.brown, outfit: 'dress', outfitColor: PAINT.purple},
  peasant: {skin: PAINT.white, line: PAINT.black, hat: 'cap', hatColor: PAINT.brown, outfit: 'coat', outfitColor: PAINT.khaki},
  farmer: {skin: PAINT.white, line: PAINT.black, hat: 'straw', hatColor: PAINT.yellow},
  woman: {skin: PAINT.white, line: PAINT.black, hair: 'bun', hairColor: PAINT.brown, outfit: 'dress', outfitColor: PAINT.blue},
  merchant: {skin: PAINT.white, line: PAINT.black, hat: 'turban', hatColor: PAINT.orange, outfit: 'robe', outfitColor: PAINT.green, face: ['beard']},
  soldier: {skin: PAINT.white, line: PAINT.black, hat: 'tricorn', hatColor: PAINT.black, outfit: 'coat', outfitColor: PAINT.red},
  modernSoldier: {skin: PAINT.white, line: PAINT.black, hat: 'helmet', hatColor: PAINT.olive, outfit: 'coat', outfitColor: PAINT.olive},
  noble: {skin: PAINT.white, line: PAINT.black, hair: 'wig', hairColor: PAINT.white, outfit: 'coat', outfitColor: PAINT.teal},
  president: {skin: PAINT.white, line: PAINT.black, outfit: 'coat', outfitColor: PAINT.black},
};

export const lookOf = (name: string): Look => {
  const look = LOOKS[name];
  if (!look) throw new Error(`Unknown look "${name}". Known: ${Object.keys(LOOKS).join(', ')}`);
  return look;
};
