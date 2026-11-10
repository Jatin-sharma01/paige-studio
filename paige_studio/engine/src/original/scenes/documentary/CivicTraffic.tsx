import {CivicStage} from '../../environments/CivicStage';
import {OriginalCharacter,ORIGINAL_CAST} from '../../characters/OriginalCharacter';
import {crowdTraffic} from '../../actions/locomotion/crowdTraffic';
import {dressCharacter} from '../../wardrobe/wardrobe';
import type {RecipeOutfit} from '../../../../../library/original/recipes';

export const CivicTraffic=({t,cast,outfits}:{t:number;cast:readonly [number,number];outfits:readonly [RecipeOutfit,RecipeOutfit]})=><g>
  <CivicStage setting="civic"/>
  <rect x={1010} y={40} width={858} height={48} rx={6} fill="#eee8da" stroke="#968c78"/>
  <text x={1030} y={73} fontFamily="sans-serif" fontSize={26} fill="#4e4b44">ORIGINAL ILLUSTRATION · CHOREOGRAPHED FOOT TRAFFIC</text>
  {crowdTraffic(t).map(actor=>{
    const identity=(actor.column+cast[actor.lane]+actor.lane*2)%ORIGINAL_CAST.length;
    const base=ORIGINAL_CAST[identity],outfit=outfits[(actor.column+actor.lane)%2];
    const look=outfit==='original'?base:dressCharacter(base,outfit);
    return <g key={actor.id}>
      <ellipse cx={actor.x} cy={actor.ground+3} rx={60*actor.scale} ry={9*actor.scale} fill="#63584a" opacity={.15}/>
      <g transform={`translate(${actor.anchor},${actor.ground}) scale(${actor.scale*actor.facing},${actor.scale}) translate(-240,-754)`}>
        <OriginalCharacter t={t+actor.id*.19} walking={false} locomotion={actor.locomotion} look={look}/>
      </g>
    </g>;
  })}
</g>;
