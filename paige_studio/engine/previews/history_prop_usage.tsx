import {Composition,registerRoot,useCurrentFrame} from 'remotion';
import {Scene,type SceneShotBody} from '../src/history/Scene';
import {Studio} from '../src/history/Studio';
const Usage = () => {
 const f=useCurrentFrame();
 if(f===0) return <Studio id="prop-usage-studio" shot={{template:'studio',dur:6,exhibits:[{kind:'prop',prop:'safe',tone:'warn',open:true,label:'unknown',at:0}]}} t={2}/>;
 const shot: SceneShotBody & {dur:number} = {template:'scene',dur:6,set:{kind:'exterior'}, actors:[{look:'judge',x:835},{look:'defence_lawyer',x:1085,facing:-1}],holds:[{actor:0,prop:'red_folder',tone:'primary',stack:2,at:0,give:[{at:3,to:1}]}],props:[{prop:'safe',x:1350,y:800,scale:.6,open:true,tone:'neutral'},{prop:'law_book_stack',x:590,y:850,scale:.5,stack:3,label:'unknown'}]};
 if(f===3) {shot.actors=[];shot.holds=[];shot.props=[];shot.crowd={look:'voter_young',count:4,x0:400,x1:1500,signs:[{symbol:'hearts'},{symbol:'check_mark'},{symbol:'question_mark'},{symbol:'exclamation'}]};}
 return <Scene shot={shot} t={f===2?4:2} id="prop-usage"/>;
};
registerRoot(()=> <Composition id="PropUsage" component={Usage} width={1920} height={1080} fps={30} durationInFrames={4}/>);
