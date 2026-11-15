import {Episode} from '../../../Episode';
import type {StageScene} from '../../../schema';

const scenes:StageScene[]=[
  {id:'discussion',start:0,end:4,layout:'stage',ground:1030,originalStage:{cast:[0,1],setting:'civic'},
    characters:[{look:'woman',x:620,scale:1.5,pose:'explain'},{look:'president',x:1300,scale:1.5,pose:'kneel',facing:-1}],
    texts:[{text:'Explain the decision',x:960,y:270,box:true}]},
  {id:'group',start:4,end:8,layout:'stage',ground:1030,originalStage:{cast:[0,1,4,5],setting:'rally'},
    characters:[500,850,1180,1510].map((x,i)=>({look:'plain',x,scale:1.5,pose:i%2?'cheer':'fist',facing:i>1?-1 as const:1 as const})),
    texts:[{text:'An illustrative crowd reaction',x:960,y:270,box:true}]},
];
export const StageProof=()=> <Episode theme="whiteboard" scenes={scenes}/>;
