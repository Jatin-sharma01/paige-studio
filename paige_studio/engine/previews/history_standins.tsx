import {AbsoluteFill,Composition,registerRoot,useCurrentFrame} from 'remotion';
import {Person,lookOf,actorAt} from '../src/history/Cast';
import {PillTag} from '../src/history/devices';
import {Scene} from '../src/history/Scene';
import {resolveStandins,standinRecipe,type StandinLibrary,STANDIN_PREFIX} from '../src/history/standins';
import examples from '../src/history/standinExamples.json';
import {C,FONT} from '../src/history/theme';
const library=examples as StandinLibrary;const names=Object.keys(library);const ages=[30,45,60] as const;
const Solo=()=>{const f=useCurrentFrame(),id=names[Math.floor(f/3)],age=ages[f%3];return <AbsoluteFill style={{background:C.parchment}}><svg width={640} height={800}>
<Person look={lookOf(STANDIN_PREFIX+JSON.stringify(standinRecipe(library[id],{age})))} state={actorAt(1.3,{x:320})} ground={650} scale={1.15} t={1.3}/>
<PillTag p={{text:library[id].name,x:320,y:710,at:0}} t={1.3}/><text x={320} y={768} textAnchor="middle" fontFamily={FONT} fontSize={25}>age {age} • appearance [VERIFY]</text></svg></AbsoluteFill>};
const Pair=()=>{const shot=resolveStandins({template:'scene' as const,dur:5,set:{kind:'exterior' as const},actors:[{look:`standin:${names[0]}`,x:700,talk:[[0,4]] as [number,number][]},{look:`standin:${names[1]}`,x:1200,side:true,facing:-1 as const}]},library).shot;return <Scene shot={shot} t={2} id="standin-pair"/>};
const Hearing=()=>{const shot=resolveStandins({template:'scene' as const,dur:5,set:{kind:'interior' as const,accent:'none' as const},actors:names.slice(0,6).map((id,i)=>({look:`standin:${id}`,x:200+i*300,scale:.65,sit:true}))},library).shot;return <Scene shot={shot} t={2} id="standin-seated"/>};
const Outfits=()=>{const outfits=['suit','casual','uniform','robe','prison_neutral','campaign_rolled_sleeves'] as const;return <AbsoluteFill style={{background:C.parchment}}><svg width={1920} height={1080}>{outfits.map((outfit,i)=><g key={outfit}><Person look={lookOf(STANDIN_PREFIX+JSON.stringify(standinRecipe(library[names[0]],{outfit,age:75})))} state={actorAt(1.3,{x:180+i*310})} ground={800} scale={.9} t={1.3}/><text x={180+i*310} y={900} textAnchor="middle" fontSize={22} fontFamily={FONT}>{outfit}</text></g>)}</svg></AbsoluteFill>};
registerRoot(()=><><Composition id="StandinOutfits" component={Outfits} width={1920} height={1080} fps={30} durationInFrames={1}/><Composition id="StandinProof" component={Solo} width={640} height={800} fps={30} durationInFrames={120}/><Composition id="StandinPair" component={Pair} width={1920} height={1080} fps={30} durationInFrames={1}/><Composition id="StandinSeated" component={Hearing} width={1920} height={1080} fps={30} durationInFrames={1}/></>);
