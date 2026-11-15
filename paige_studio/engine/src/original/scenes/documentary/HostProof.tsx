import {Episode} from '../../../Episode';
import type {Scene,Word} from '../../../schema';

const scenes:Scene[]=[
  {id:'left',layout:'host',template:'host-original-flow',side:'left',start:0,end:3,host:{pose:'explain'},
    screen:[{layer:'flow',title:'How an example transfer moves',source:'Illustrative proof only',nodes:[{label:'Sender'},{label:'Intermediary'},{label:'Recipient'}],links:[{from:0,to:1,label:'First step'},{from:1,to:2,label:'Second step'}],times:[.5,1.65]}]},
  {id:'right',layout:'host',template:'host-original-flow',side:'right',start:3,end:6,transition:'cut',close:true,host:{pose:'think'},
    screen:[{layer:'card',text:'Hold for the explanation',sub:'A closer original profile'}]},
  {id:'cameo',layout:'full',start:6,end:9,transition:'fade',host:{side:'right',pose:'wave',at:.3,until:2.8},
    layers:[{layer:'card',text:'Original host in a corner',sub:'The main visual stays readable'}],caption:{text:'Caption stays above the character',at:1.1}},
  {id:'kinetic',layout:'kinetic',start:9,end:12,transition:'cut',style:'notebook',host:{side:'left',pose:'explain',at:.3,until:2.9},
    text:'Words and illustration have their own space',emphasis:['illustration']},
];
const words:Word[]=scenes.flatMap(s=>('This is an illustrative staging example').split(' ').map((word,i)=>({word,start:s.start+.25+i*.37,end:s.start+.25+i*.37+.28})));
export const HostProof=()=> <><Episode title="Original Paige host QA" theme="whiteboard" px={1} hostArt="original" scenes={scenes} words={words}/>
  <div style={{position:'absolute',left:18,top:12,padding:'6px 10px',background:'#26232d',color:'#f6eddd',font:'22px sans-serif'}}>ORIGINAL PAIGE HOST · SYNTHETIC QA</div></>;
