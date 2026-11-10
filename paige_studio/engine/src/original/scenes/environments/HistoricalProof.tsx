import {useCurrentFrame,useVideoConfig} from 'remotion';
import {HistoricalSetting} from '../../environments/HistoricalSetting';
import {OriginalCharacter, ORIGINAL_CAST} from '../../characters/OriginalCharacter';
import {DocumentExchange} from '../interactions/DocumentExchange';
import {dressCharacter} from '../../wardrobe/wardrobe';
import {performanceAt} from '../../actions/performance/performances';

export const HistoricalProof=()=>{
  const time=useCurrentFrame()/useVideoConfig().fps;
  const market=time<6, t=market?time:time-6;
  const giver=dressCharacter(ORIGINAL_CAST[0],market?'traveler':'craftsperson');
  const receiver=dressCharacter({...ORIGINAL_CAST[3],glasses:false},'laborer');
  const activity=<g>
    {[{x:235,y:660,s:0.47,look:dressCharacter(ORIGINAL_CAST[2],'traveler')},
      {x:1285,y:599,s:0.5,look:dressCharacter(ORIGINAL_CAST[1],'craftsperson')}].map((actor,i)=><g key={i}>
      <ellipse cx={actor.x+7} cy={actor.y+1} rx={33} ry={5} fill="#514739" opacity={0.15}/>
      <g transform={`translate(${actor.x},${actor.y}) scale(${actor.s}) translate(-240,-754)`}>
        <OriginalCharacter t={t+i*0.6} walking={false} look={actor.look} {...performanceAt(t,i?'explain':'idle')}/>
      </g>
    </g>)}
  </g>;
  return <svg viewBox="0 0 1600 900" width="100%" height="100%">
    <HistoricalSetting kind={market?'market':'workshop'} activity={activity}>
      <ellipse cx={660} cy={816} rx={50} ry={8} fill="#514739" opacity={0.18}/>
      <ellipse cx={948} cy={816} rx={52} ry={8} fill="#514739" opacity={0.18}/>
      <g transform="translate(288,143) scale(.8)">
        <DocumentExchange t={t} kind="paper" giverLook={giver} receiverLook={receiver}/>
      </g>
    </HistoricalSetting>
  </svg>;
};
