import type {CharacterLook} from '../characters/OriginalCharacter';

export type Garment='coat'|'workshirt'|'apron'|'tunic';
export type Headwear='none'|'cloth-cap';
export type Footwear='shoe'|'boot';
export type OutfitId='office'|'laborer'|'craftsperson'|'traveler';
type Outfit=Pick<CharacterLook,'coat'|'shirt'|'trousers'> & {
  garment:Garment;headwear:Headwear;footwear:Footwear;
};

/** Generic illustrated costume studies, NOT verified date/region reconstructions.
 * Identity stays independent of occupation, costume, skin and hair palette.
 */
export const OUTFITS:Record<OutfitId,Outfit>={
  office:{garment:'coat',coat:'#795764',shirt:'#c69b4c',trousers:'#535562',headwear:'none',footwear:'shoe'},
  laborer:{garment:'workshirt',coat:'#9a9b79',shirt:'#c9bd9b',trousers:'#605749',headwear:'cloth-cap',footwear:'boot'},
  craftsperson:{garment:'apron',coat:'#8c7661',shirt:'#cebfa1',trousers:'#53594e',headwear:'none',footwear:'boot'},
  traveler:{garment:'tunic',coat:'#6c7863',shirt:'#d3c4a3',trousers:'#685b4f',headwear:'none',footwear:'boot'},
};
export function dressCharacter(identity:CharacterLook,outfit:OutfitId):CharacterLook {
  return {...identity,...OUTFITS[outfit]};
}
