import {useCallback} from 'react';
import {useCurrentFrame,useVideoConfig} from 'remotion';
import type {StageScene} from '../../../schema';
import {PaintCanvas} from '../../../paint/PaintCanvas';
import {paintOverlays,useEpisode} from '../../../layouts/shared';
import {OriginalCharacter,ORIGINAL_CAST} from '../../characters/OriginalCharacter';
import {DocumentarySet,OfficeChair} from './DocumentarySet';
import {journeyAt} from '../../actions/locomotion/journey';
import {postureTransition} from '../../actions/performance/postureTransition';
import {assertOriginalStage,stagePerformance} from '../../actions/performance/stagePerformance';

/** Existing stage schema and text timing, rendered with only our original art.
 * World positions/scale/facing are preserved. Profiles are symbolic actors,
 * explicitly labelled; they are not portraits or reconstructed physical events.
 */
export const OriginalStage=({scene}:{scene:StageScene})=>{
  assertOriginalStage(scene);
  const frame=useCurrentFrame(),{fps}=useVideoConfig(),ep=useEpisode(),t=frame/fps;
  const draw=useCallback((ctx:CanvasRenderingContext2D)=>paintOverlays(ctx,scene,t,scene.end-scene.start,ep.theme),[scene,t,ep.theme]);
  const {setting,cast}=scene.originalStage!;
  const corridor=setting==='west-wing', seated=setting==='meeting-room', night=setting==='election-night';
  const solo = seated && scene.characters.length === 1 ? scene.characters[0] : undefined;
  const view = solo ? `${solo.x-570} 424 1140 641.25` : '0 0 1920 1080';
  return <>
    <svg viewBox={view} width="100%" height="100%" style={{position:'absolute',inset:0}}>
      <DocumentarySet setting={setting} t={t}/>
      {scene.characters.map((actor,i)=>{
        // Own artwork: soles at754, head near260. Legacy authored scale means
        // approximately350px height at1x, so preserve that contract, not rig pixels.
        const scale=(actor.scale ?? 1)*350/494;
        const ground=Math.min(actor.y ?? scene.ground ?? 900,1030);
        const look=ORIGINAL_CAST[cast[i]];
        const formalLook=cast[i]===2
          ? {...look,coat:'#29384d',shirt:'#eadccd',trousers:'#2e3644',tie:'#9a3d3d',build:'tailored' as const}
          : {...look,coat:'#39414b',shirt:'#dedacf',trousers:'#333844',build:'tailored' as const};
        const performance=stagePerformance(t,actor,i);
        const locomotion=corridor ? journeyAt(t) : seated ? postureTransition(3,'sit').locomotion : performance.locomotion;
        return <g key={i}>
          <ellipse cx={actor.x} cy={ground+4} rx={63*scale} ry={11*scale} fill="#63584a" opacity={.18}/>
          <g transform={`translate(${actor.x},${ground}) scale(${scale*(actor.facing ?? 1)},${scale}) translate(-240,-754)`}>
            {seated && <OfficeChair/>}
            <OriginalCharacter t={t+i*.47} walking={false} look={corridor || seated ? formalLook : look} {...performance} locomotion={locomotion}/>
            {seated && <OfficeChair front/>}
          </g>
        </g>;
      })}
      {night && <path d="M0 1028q290-60 560 0t610-8 750 10v50H0Z" fill="#1d3039"/>}
    </svg>
    <svg viewBox="0 0 1920 1080" width="100%" height="100%" style={{position:'absolute',inset:0}}>
      <rect x={1320} y={40} width={548} height={48} rx={6} fill="#eee8da" stroke="#968c78"/>
      <text x={1342} y={73} fontFamily="sans-serif" fontSize={26} fill="#4e4b44">ILLUSTRATION · SYMBOLIC STAGING</text>
    </svg>
    <PaintCanvas px={1} frame={frame} draw={draw}/>
  </>;
};
