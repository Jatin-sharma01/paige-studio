import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from 'remotion';
import {CAST, actorAt, castFromRecipe, lookOf, Person} from '../src/history/Cast';
import {CAST_PACK, packRecipe} from '../src/history/castPack';
import {C, FONT} from '../src/history/theme';
export const castPackNames = Object.keys(CAST_PACK);
export const castPackPairs = [
 ['judge','defence_lawyer'],['anchor','cabinet_minister'],['senator','lobbyist'],['banker','regulator'],
 ['head_of_state_modern','ambassador'],['mayor','union_leader'],['press_secretary','field_reporter'],['prosecutor','whistleblower'],
 ['governor','civil_servant'],['central_banker','trader_with_phones'],['police_officer','protester'],['voter_old','pollster_clipboard'],
];
const figure = (name:string, x:number, ground:number, scale:number, side=false, occurrence=0, variant:'base'|'female'|'alternate'='base') => {
 const look = lookOf(`pack:${name}`, {occurrence,variant});
 return <Person look={{...look,recipe:{...look.recipe,view:side?'side':'three_quarter'}}} state={actorAt(1.3,{x,facing:side?-1:1})} ground={ground} scale={scale} t={1.3} seed={occurrence}/>;
};
const Solo = () => {
 const frame = useCurrentFrame(); const name = castPackNames[frame % castPackNames.length];
 const variant = frame >= castPackNames.length * 2 ? 'alternate' : frame >= castPackNames.length ? 'female' : 'base';
 return <AbsoluteFill style={{background:'#f5efdf'}}><svg width={640} height={800}>
 {figure(name,320,705,1.35,false,0,variant)}
 <text x={320} y={752} textAnchor="middle" fontFamily={FONT} fontSize={23} fill={C.ink}>{name}</text>
 <text x={320} y={780} textAnchor="middle" fontFamily={FONT} fontSize={19} fill={C.ink}>{CAST_PACK[name].era} / {variant}</text>
 </svg></AbsoluteFill>;
};
const Pair = () => {
 const frame=useCurrentFrame(); const [a,b]=castPackPairs[frame % castPackPairs.length];
 return <AbsoluteFill style={{background:'#f5efdf'}}><svg width={1920} height={1080}>
 {figure(a,790,850,1.3)}{figure(b,1130,850,1.3,true)}
 <text x={960} y={960} textAnchor="middle" fontFamily={FONT} fontSize={40} fill={C.ink}>{a} + {b}</text>
 </svg></AbsoluteFill>;
};
const Variants = () => <AbsoluteFill style={{background:'#f5efdf'}}><svg width={1920} height={1080}>
 {(['light','tan','brown','dark'] as const).map((skin,i)=><Person key={skin} look={lookOf('voter_old',{skin,occurrence:i,build:i%2?'broad':'slim'})} state={actorAt(1.3,{x:300+i*440})} ground={850} scale={1.4} t={1.3} seed={i}/>)}
 </svg></AbsoluteFill>;
registerRoot(() => <>
 <Composition id="CastPackProof" component={Solo} width={640} height={800} fps={30} durationInFrames={castPackNames.length*3}/>
 <Composition id="CastPackPairs" component={Pair} width={1920} height={1080} fps={30} durationInFrames={12}/>
 <Composition id="CastPackVariants" component={Variants} width={1920} height={1080} fps={30} durationInFrames={1}/>
</>);
