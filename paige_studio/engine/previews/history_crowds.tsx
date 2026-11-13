import {Composition,registerRoot,useCurrentFrame} from 'remotion';
import {Scene,type SceneShotBody} from '../src/history/Scene';
import type {LayeredCrowd} from '../src/history/CrowdLayer';
const examples: [SceneShotBody['set'],LayeredCrowd][]=[
 [{kind:'rally',view:'speaker'},{count:60,layout:'arc',mood:'cheer'}],
 [{kind:'place',name:'street'},{count:30,layout:'rows',signs:[{symbol:'heart',share:1/3,colour:'#f2c230'}]}],
 [{kind:'interior',accent:'window'},{count:24,layout:'rows',seated:true}],
 [{kind:'place',name:'office'},{count:18,layout:'queue',facing:1920}],
 [{kind:'place',name:'street'},{count:30,layout:'blob'}],
 [{kind:'exterior'},{count:40,layout:'march',looks:[{look:'soldier_modern',weight:1}]}],
 [{kind:'exterior'},{count:80,layout:'stands',seated:true,mood:'wave'}],
 [{kind:'exterior'},{count:25,layout:'queue',facing:0}],
 [{kind:'place',name:'street'},{count:32,layout:'blob',reactions:[{at:1,react:'scatter'}]}],
 [{kind:'rally',view:'park'},{count:40,layout:'arc',mood:'cheer',reactions:[{at:2,react:'freeze'}]}]
];
function Proof(){const f=useCurrentFrame(),index=Math.min(9,f),[set,crowd]=examples[index];return <Scene shot={{template:'scene',dur:5,set,crowd,...(index===0?{actors:[{look:'mayor',x:640,scale:.80}],props:[{prop:'lectern_with_mics',x:640,y:786,scale:1.18,front:true}]}:index===3?{props:[{prop:'voting_booth',x:1750,y:780,scale:1.2,front:true}]}:{})}} t={f===10?3:1.5} id="crowd-proof"/>}
registerRoot(()=> <Composition id="Crowds" component={Proof} width={1920} height={1080} fps={30} durationInFrames={11}/>);
