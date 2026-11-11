import {useCallback,useId} from 'react';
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
  const lightingId=useId();
  const shadowId=`${lightingId}-shadow`;
  const ambientId=`${lightingId}-ambient`;
  const keyId=`${lightingId}-key`;
  const solo = seated && scene.characters.length === 1 ? scene.characters[0] : undefined;
  const authored=corridor || seated || night;
  const progress=Math.max(0,Math.min(1,t/(scene.end-scene.start)));
  const eased=progress*progress*(3-2*progress);
  const baseWidth=solo ? 1140 : 1920;
  const baseHeight=baseWidth*9/16;
  const zoom=1+eased*(corridor ? .065 : seated ? .036 : night ? .042 : 0);
  const width=baseWidth/zoom,height=baseHeight/zoom;
  const x=(solo ? solo.x-baseWidth/2 : 0)+(baseWidth-width)*(corridor ? .62 : .5);
  const y=(solo ? 424 : 0)+(baseHeight-height)*(solo ? .20 : .48);
  const view=`${x} ${y} ${width} ${height}`;
  return <>
    <svg viewBox={view} width="100%" height="100%" style={{position:'absolute',inset:0}}>
      <defs>
        <radialGradient id={shadowId}><stop stopColor={night ? '#050f19' : '#282823'} stopOpacity={.68}/><stop offset="1" stopColor="#211c1a" stopOpacity="0"/></radialGradient>
        <radialGradient id={ambientId} cx={night ? '.55' : '.47'} cy={night ? '.43' : '.52'} r=".72">
          <stop offset=".46" stopColor="#141a22" stopOpacity="0"/><stop offset="1" stopColor={night ? '#09101c' : '#182733'} stopOpacity={night ? .48 : .35}/>
        </radialGradient>
        <radialGradient id={keyId} cx={corridor ? '.25' : '.52'} cy={night ? '.45' : '.28'} r=".58">
          <stop stopColor={night ? '#f1c38a' : '#ffe2ad'} stopOpacity={night ? .13 : .22}/><stop offset="1" stopColor="#f3dbb2" stopOpacity="0"/>
        </radialGradient>
      </defs>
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
        const shadowX=actor.x+(locomotion?.pose?.x ?? 0)*scale*(actor.facing ?? 1);
        return <g key={i}>
          {authored ? <>
            <ellipse cx={shadowX+(corridor ? 51 : 22)*scale} cy={ground+4} rx={(corridor ? 124 : 92)*scale} ry={16*scale}
              transform={`rotate(${corridor ? 8 : 2} ${shadowX} ${ground})`} fill={`url(#${shadowId})`} opacity={.72}/>
            <ellipse cx={shadowX} cy={ground+2} rx={61*scale} ry={9*scale} fill={`url(#${shadowId})`}/>
          </> : <ellipse cx={actor.x} cy={ground+4} rx={63*scale} ry={11*scale} fill="#63584a" opacity={.18}/>}
          <g transform={`translate(${actor.x},${ground}) scale(${scale*(actor.facing ?? 1)},${scale}) translate(-240,-754)`}>
            {seated && <OfficeChair/>}
            <OriginalCharacter t={t+i*.47} walking={false} look={corridor || seated ? formalLook : look} {...performance} locomotion={locomotion}/>
            {seated && <OfficeChair front/>}
          </g>
        </g>;
      })}
      {night && <path d="M0 1028q290-60 560 0t610-8 750 10v50H0Z" fill="#1d3039"/>}
      {authored && <>
        <rect width={1920} height={1080} fill={`url(#${keyId})`} style={{mixBlendMode:'screen'}}/>
        <rect width={1920} height={1080} fill={`url(#${ambientId})`}/>
      </>}
    </svg>
    <svg viewBox="0 0 1920 1080" width="100%" height="100%" style={{position:'absolute',inset:0}}>
      <rect x={1320} y={40} width={548} height={48} rx={6} fill="#eee8da" stroke="#968c78"/>
      <text x={1342} y={73} fontFamily="sans-serif" fontSize={26} fill="#4e4b44">ILLUSTRATION · SYMBOLIC STAGING</text>
    </svg>
    <PaintCanvas px={1} frame={frame} draw={draw}/>
  </>;
};
