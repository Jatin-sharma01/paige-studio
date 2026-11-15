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
 [{kind:'exterior',path:1000,sky:'dusk',items:[{kind:'tent',x:680,scale:.8,far:true},{kind:'tent',x:350,scale:.65,far:true},{kind:'pine',x:1700,far:true}]},{count:25,layout:'queue',facing:0,looks:[{look:'child',weight:1},{look:'voter_old',weight:1},{look:'shopkeeper',weight:1}]}],
 [{kind:'place',name:'street'},{count:32,layout:'blob',reactions:[{at:1,react:'scatter'}]}],
 [{kind:'exterior',items:[{kind:'stage',x:960,far:true}]},{count:12,layout:'rows',mood:'cheer',reactions:[{at:2,react:'freeze'}]}]
];
const dressing:Record<number,Pick<SceneShotBody,'actors'|'props'>>={
  0:{actors:[{look:'mayor',x:640,scale:.8}],props:[{prop:'lectern_with_mics',x:640,y:786,scale:1.18,front:true}]},
  2:{actors:[{look:'judge',x:960,scale:.92}],props:[{prop:'scales_of_justice',x:960,y:285,scale:.8},{prop:'law_book_stack',x:1040,y:878,scale:.7,front:true}]},
  3:{props:[{prop:'voting_booth',x:1750,y:780,scale:1.2,front:true}]},
  4:{actors:[{look:'shopkeeper',x:370,scale:.95}],props:[{prop:'shopping_cart',x:530,y:925,scale:1.2,front:true},{prop:'wheat_sack',x:220,y:923,scale:.72,front:true},{prop:'bread_loaf',x:525,y:836,scale:.48,front:true}]},
  7:{props:[{prop:'wheat_sack',x:1480,y:915,scale:.4,front:true}]}
};
function Proof(){
  const f=useCurrentFrame(),index=f===11?8:Math.min(9,f),[set,base]=examples[index];
  const crowd:LayeredCrowd=f===11?{...base,featured:[{index:26,look:'shopkeeper'}],spotlight:{index:26,at:1,zoom:1.5},signs:[{symbol:'heart',share:.3}]}:base;
  return <Scene shot={{template:'scene',dur:5,set,crowd,...dressing[index]}} t={f===10?3:1.5} id="crowd-proof"/>;
}
registerRoot(()=> <Composition id="Crowds" component={Proof} width={1920} height={1080} fps={30} durationInFrames={12}/>);
