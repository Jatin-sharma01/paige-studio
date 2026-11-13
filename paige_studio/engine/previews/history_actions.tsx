import {Composition,registerRoot,useCurrentFrame} from 'remotion';
import {ACTIONS} from '../src/history/actions';
import {Scene,type SceneActor} from '../src/history/Scene';
import {C,FONT} from '../src/history/theme';
function Sample({name,phase}:{name:string;phase:number}){
 const paired=['handshake','hug','argue','turn_to','point_at'].includes(name);
 const verb=['hold_up','drop','toss'].includes(name)?name+':red_folder':name==='look_at'?'look_at:1500,560':name;
 const actors:SceneActor[]=[{look:'voter_young',x:paired?690:900,scale:1.4,sit:name==='stand_up',actions:[{at:.2,do:verb,...(paired?{with:1}:{}),...(['walk_to','run_to'].includes(name)?{x:1320}:{})}]}];
 if(paired)actors.push({look:'shopkeeper',x:1240,scale:1.4});
 return <Scene shot={{template:'scene',set:{kind:'interior',accent:'window'},actors,dur:3}} id={name+phase} t={phase}/>;
}
const heroes=['handshake','sign_document','bang_gavel','take_oath','argue'];
function Sheet(){const f=useCurrentFrame(),names=ACTIONS.slice(f*12,f===3?undefined:f*12+12);
 return <div style={{width:1920,height:4680,background:C.parchment}}>{names.flatMap((name,row)=>[.19,name==='bang_gavel'?1.07:name==='pace_back_forth'?.5:.76,1.9].map((t,col)=><div key={name+col} style={{position:'absolute',left:col*640,top:row*360,width:640,height:360,overflow:'hidden'}}><div style={{width:1920,height:1080,transform:'scale(.333333)',transformOrigin:'top left',position:'relative'}}><Sample name={name} phase={t}/></div><span style={{position:'absolute',top:5,left:8,color:C.white,background:C.tagBg,font:`24px ${FONT}`,padding:'0 8px'}}>{name} · {['start','mid','settle'][col]}</span></div>))}</div>}
function Hero(){const name=heroes[useCurrentFrame()];return <Sample name={name} phase={name==='bang_gavel'?1.07:name==='pace_back_forth'?.5:.76}/>}
registerRoot(()=><><Composition id="ActionSheets" component={Sheet} width={1920} height={4680} fps={30} durationInFrames={4}/><Composition id="ActionHeroes" component={Hero} width={1920} height={1080} fps={30} durationInFrames={5}/></>);
