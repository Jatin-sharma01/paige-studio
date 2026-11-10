import type {CharacterInScene,Word} from '../../schema';
import {assertOriginalHost,hostPerformance} from '../actions/performance/hostPerformance';
import {OriginalCharacter,type CharacterLook} from './OriginalCharacter';

/** Paige-owned wardrobe/identity. The lapel is a narrow profile edge. */
export const PAIGE_HOST_LOOK:CharacterLook={coat:'#625176',shirt:'#d8ac5c',trousers:'#424052',skin:'#c79273',hair:'#332b30',
  bun:true,glasses:true,build:'tailored',lapelPin:true};

export const OriginalPaigeHost=({host,t,ground,duration,words,voice}:{host:CharacterInScene;t:number;ground:number;duration:number;words?:Word[];voice?:(time:number)=>number})=>{
  assertOriginalHost(host);
  const scale=(host.scale ?? 1.5)*.72,facing=host.facing ?? 1;
  const floor=host.y ?? ground;
  return <svg aria-hidden width="1920" height="1080" viewBox="0 0 1920 1080" style={{position:'absolute',inset:0,pointerEvents:'none',overflow:'hidden'}}>
    <g transform={`translate(${host.x},${floor}) scale(${scale*facing},${scale}) translate(-240,-754)`}>
      <OriginalCharacter t={t} walking={false} look={PAIGE_HOST_LOOK} {...hostPerformance(t,duration,host,words,voice)}/>
    </g>
  </svg>;
};
