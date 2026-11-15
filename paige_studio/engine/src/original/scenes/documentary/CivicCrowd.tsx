import {CivicStage} from '../../environments/CivicStage';
import {OriginalCharacter,ORIGINAL_CAST} from '../../characters/OriginalCharacter';
import {crowdBlocking,crowdPerformance} from '../../actions/performance/crowd';
import {dressCharacter} from '../../wardrobe/wardrobe';
import type {RecipeOutfit} from '../../../../../library/original/recipes';

export const CivicCrowd=({t,cast=[0,1],outfits=['original','original']}:{t:number;cast?:readonly [number,number];outfits?:readonly [RecipeOutfit,RecipeOutfit]})=><g>
  <CivicStage setting="rally"/>
  <rect x={1068} y={40} width={800} height={48} rx={6} fill="#eee8da" stroke="#968c78"/>
  <text x={1090} y={73} fontFamily="sans-serif" fontSize={26} fill="#4e4b44">ILLUSTRATIVE CROWD · ORIGINAL CHARACTERS</text>
  {crowdBlocking().map(actor=>{
    const identity=actor.id===0?cast[0]:actor.id===1?cast[1]:(actor.id+actor.row*2+cast[0]+cast[1])%ORIGINAL_CAST.length;
    const outfit=outfits[actor.id%2],look=outfit==='original'?ORIGINAL_CAST[identity]:dressCharacter(ORIGINAL_CAST[identity],outfit);
    return <g key={actor.id}>
      <ellipse cx={actor.x} cy={actor.ground+3} rx={54*actor.scale} ry={9*actor.scale} fill="#63584a" opacity={.15}/>
      <g transform={`translate(${actor.x},${actor.ground}) scale(${actor.scale*actor.facing},${actor.scale}) translate(-240,-754)`}>
        <OriginalCharacter t={t+actor.id*.19} walking={false} look={look} {...crowdPerformance(t,actor.id)}/>
      </g>
    </g>;
  })}
</g>;
