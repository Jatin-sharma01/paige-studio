import {SalonBackdrop} from '../../environments/SalonBackdrop';
import {OriginalCharacter,type CharacterLook} from '../../characters/OriginalCharacter';
import {journeyAt} from '../../actions/locomotion/journey';
import {performanceAt} from '../../actions/performance/performances';

export const SalonGreeting=({t,look,partner}:{t:number;look:CharacterLook;partner:CharacterLook})=>{
  if(look.garment!=='courtcoat1780' || partner.garment!=='courtcoat1780')throw new Error('Salon greeting requires the referenced late-1780s formal wardrobe');
  const step=journeyAt(t),action=performanceAt(t-2.85,'greet');
  return <svg viewBox="0 0 1920 1080" width="100%" height="100%">
    <SalonBackdrop/>
    <rect x={670} y={26} width={1200} height={54} rx={5} fill="#eee4cf" stroke="#8a7559"/>
    <text x={694} y={62} fontFamily="Georgia" fontSize={27} fill="#4f4539">COSTUME STUDY · FRENCH FORMAL DRESS, LATE 1780s · ILLUSTRATIVE SET</text>
    <ellipse cx={1450} cy={979} rx={76} ry={9} fill="#554334" opacity={.18}/>
    <g transform="translate(1450,976) scale(-1.16,1.16) translate(-240,-754)">
      <OriginalCharacter look={{...partner,coat:'#785650',shirt:'#cfb283',trousers:'#5a5147'}} t={t+.43} walking={false} {...performanceAt(t-3.2,'greet')}/>
    </g>
    <ellipse cx={690+step.pose.x*1.31} cy={1032} rx={90} ry={11} fill="#554334" opacity={.18}/>
    <g transform="translate(690,1029) scale(1.31) translate(-240,-754)"><OriginalCharacter look={look} t={t} walking={false} locomotion={step} {...action}/></g>
  </svg>;
};
