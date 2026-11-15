import {useCurrentFrame,useVideoConfig} from 'remotion';
import {OriginalCharacter, ORIGINAL_CAST} from '../../characters/OriginalCharacter';
import {dressCharacter, type OutfitId} from '../../wardrobe/wardrobe';
import {performanceAt, type Performance} from '../../actions/performance/performances';
import {CYCLE, STRIDE} from '../../rig/motion';

export const WardrobeProof=()=>{
  const t=useCurrentFrame()/useVideoConfig().fps;
  const walking=t>=3, local=walking?t-3:t;
  const studies:{outfit:OutfitId;label:string;action:Performance}[]=[
    {outfit:'laborer',label:'Work shirt · cap · boots',action:'explain'},
    {outfit:'craftsperson',label:'Apron · strap · pocket',action:'greet'},
    {outfit:'traveler',label:'Belted tunic · boots',action:'concern'},
  ];
  return <svg viewBox="0 0 1600 900" width="100%" height="100%" style={{background:'#e6dfd3'}}>
    <text x={60} y={64} fontFamily="Georgia" fontSize={32} fill="#302b31">Original wardrobe · interchangeable costume studies</text>
    <text x={60} y={103} fontFamily="sans-serif" fontSize={20} fill="#6b6155">History-inspired sketches; date and region must be checked for each episode.</text>
    <path d="M0 815H1600V900H0Z" fill="#c3b9a4"/>
    {studies.map((study,i)=><g key={study.outfit}>
      <text x={175+i*480} y={190} fontFamily="sans-serif" fontSize={22} fill="#514b41">{study.label}</text>
      <ellipse cx={walking?210+i*460+local/CYCLE*STRIDE:290+i*480} cy={816} rx={60} ry={8} fill="#514b41" opacity={0.15}/>
      <g transform={`translate(${walking?210+i*460:290+i*480},815) scale(${walking?1:1.12}) translate(-240,-754)`}>
        <OriginalCharacter t={walking?local:local+i*0.3} walking={walking} look={dressCharacter(ORIGINAL_CAST[i],study.outfit)} {...performanceAt(walking?-1:local,study.action)}/>
      </g>
    </g>)}
  </svg>;
};
