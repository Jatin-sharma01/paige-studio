import {useCurrentFrame,useVideoConfig} from 'remotion';
import {OriginalCharacter,ORIGINAL_CAST} from '../../characters/OriginalCharacter';
import {dressCharacter,type OutfitId} from '../../wardrobe/wardrobe';
import {accentAt,CYCLE,STRIDE} from '../../rig/motion';

/** Same identity through four outfits, two facings, reach and full walk gait. */
export const BodyFitProof=()=>{
  const t=useCurrentFrame()/useVideoConfig().fps,page=Math.floor(t/2),local=t%2;
  const walking=page===3,facing=page===2?-1:1,scale=walking?1.05:1.1;
  const modes=['Standing','Reaching','Mirrored reach','Walking'];
  const looks: {label:string;outfit:OutfitId}[]=[
    {label:'Cyan coat',outfit:'office'},{label:'Work shirt',outfit:'laborer'},
    {label:'Apron',outfit:'craftsperson'},{label:'Tunic',outfit:'traveler'},
  ];
  return <svg viewBox="0 0 1600 900" width="100%" height="100%" style={{background:'#e6dfd3'}}>
    <text x={55} y={65} fontFamily="Georgia" fontSize={30} fill="#302b31">Broad character · consistent shoulder and back fit</text>
    <text x={55} y={105} fontFamily="sans-serif" fontSize={20} fill="#6b6155">{modes[page]} · same identity, four garments</text>
    <path d="M0 820H1600V900H0Z" fill="#c3b9a4"/>
    {looks.map(({label,outfit},i)=>{
      const look=outfit==='office'?ORIGINAL_CAST[1]:dressCharacter(ORIGINAL_CAST[1],outfit);
      const root=walking?60+i*380:180+i*400;
      return <g key={outfit}>
        <text x={110+i*400} y={180} fontFamily="sans-serif" fontSize={22} fill="#514b41">{label}</text>
        <ellipse cx={root+(walking?local/CYCLE*STRIDE*scale:0)} cy={821} rx={55} ry={8} fill="#514739" opacity={0.15}/>
        <g transform={`translate(${root},820) scale(${scale*facing},${scale}) translate(-240,-754)`}>
          <OriginalCharacter t={walking?local:local+i*0.2} look={look} walking={walking}
            gesture={page===1 || page===2?accentAt(local,0.1,0.55)*0.8:0}/>
        </g>
      </g>;
    })}
  </svg>;
};
