import {CivicStage} from '../../environments/CivicStage';
import {OriginalCharacter,ORIGINAL_CAST} from '../../characters/OriginalCharacter';
import {dressCharacter} from '../../wardrobe/wardrobe';
import {queueReservationsAt,QUEUE_SCALE,QUEUE_GROUND} from '../../actions/locomotion/queueReservations';
import type {RecipeOutfit} from '../../../../../library/original/recipes';

export const CivicQueue=({t,cast,outfits}:{t:number;cast:readonly [number,number];outfits:readonly [RecipeOutfit,RecipeOutfit]})=>{
  const identities=[...new Set([...cast,...ORIGINAL_CAST.keys()])];
  return <g>
  <CivicStage setting="civic"/>
  <rect x={1090} y={40} width={778} height={48} rx={6} fill="#eee8da" stroke="#968c78"/>
  <text x={1110} y={73} fontFamily="sans-serif" fontSize={26} fill="#4e4b44">ORIGINAL ILLUSTRATION · WAIT AND MOVE</text>
  <path d="M1425 719L1750 719L1786 744V766H1420Z" fill="#9b8263" stroke="#685843" strokeWidth={4}/>
  <path d="M1441 768H1762V1004H1441Z" fill="#8d765a" stroke="#685843" strokeWidth={4}/>
  <path d="M1458 790H1745V981H1458Z" fill="#a58c69" stroke="#74624c" strokeWidth={3}/>
  <path d="M1546 703l82-5 24 24-91 5Z" fill="#eee2c6" stroke="#817460" strokeWidth={2}/>
  <text x={1602} y={895} textAnchor="middle" fontFamily="sans-serif" fontSize={27} fill="#4c4235">SERVICE DESK</text>
  {queueReservationsAt(t).map(a=>{
    const outfit=outfits[a.id%2],base=ORIGINAL_CAST[identities[a.id]];
    const look=outfit==='original'?base:dressCharacter(base,outfit);
    const waitPhase=a.waiting?(t-a.request)/Math.max(.01,a.departure-a.request):0;
    const attention=Math.sin(Math.PI*waitPhase)**2;
    return <g key={a.id}>
      <ellipse cx={a.x} cy={QUEUE_GROUND+3} rx={62} ry={9} fill="#63584a" opacity={.15}/>
      <g transform={`translate(${a.anchor},${QUEUE_GROUND}) scale(${QUEUE_SCALE}) translate(-240,-754)`}>
        <OriginalCharacter t={t+a.id*.31} walking={false} look={look} locomotion={a.locomotion} headPitch={-4*attention} headTurn={.22*attention}/>
      </g>
    </g>;
  })}
</g>;
};
