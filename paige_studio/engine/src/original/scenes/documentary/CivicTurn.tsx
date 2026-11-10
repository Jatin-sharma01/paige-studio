import {TurningCharacter} from '../../characters/TurningCharacter';
import type {CharacterLook} from '../../characters/OriginalCharacter';
import {CivicStage} from '../../environments/CivicStage';

export const CivicTurn=({look,t}:{look:CharacterLook;t:number})=><svg viewBox="0 0 1920 1080" width="100%" height="100%">
  <CivicStage setting="civic"/>
  <rect x={1130} y={40} width={738} height={48} rx={6} fill="#eee8da" stroke="#968c78"/>
  <text x={1150} y={73} fontFamily="sans-serif" fontSize={26} fill="#4e4b44">ORIGINAL ILLUSTRATION · TURN IN PLACE</text>
  <g transform="translate(960,1025) scale(1.47) translate(0,-754)"><TurningCharacter look={look} t={t}/></g>
</svg>;
