import {Composition,registerRoot} from 'remotion';
import {Episode} from '../src/Episode';
import type {Scene} from '../src/schema';
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="1000"><rect width="600" height="1000" fill="#849c9b"/><rect x="16" y="16" width="568" height="968" fill="none" stroke="#e3b54d" stroke-width="20"/><circle cx="300" cy="190" r="110" fill="#c9906d"/><path d="M130 1000V450Q300 300 470 450V1000Z" fill="#5d556f"/><text x="300" y="360" text-anchor="middle" font-size="36">SYNTHETIC PORTRAIT</text></svg>`;
const image='data:image/svg+xml,'+encodeURIComponent(svg);
const excerpt='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="940" height="580"><rect width="940" height="580" fill="#f0e8d8"/><rect x="30" y="30" width="880" height="520" fill="none" stroke="#8e806e" stroke-width="4"/><text x="80" y="120" font-size="45" font-family="serif" fill="#373132">Synthetic source excerpt</text><path d="M80 160H855" stroke="#847767" stroke-width="3"/><text x="80" y="280" font-family="serif" font-size="36" fill="#373132">Applicants file before the stated date.</text><text x="80" y="478" font-size="27" font-family="sans-serif" fill="#71665c">QA illustration · not a historical document</text></svg>`);
const base={id:'quality',start:0,end:6,transition:'cut' as const};
export const QUALITY_CASES:Record<string,Scene>={
  stats:{...base,layout:'full',template:'full-stats-row',layers:[{layer:'stats',title:'Keep the amount and its unit together',source:'Synthetic QA data only',items:[{value:'$123.45 trillion',label:'A hypothetical long label for the first amount'},{value:'82.6 percent',label:'A hypothetical proportion'},{value:'1.25 million',label:'An illustrative quantity'},{value:'2016',label:'A year without a count-up'}],times:[.3,1.1,1.9,2.7]}]},
  receipt:{...base,layout:'full',template:'full-receipt',layers:[{layer:'receipt',title:'Read each step on its cue',source:'Synthetic QA arithmetic',lines:[{label:'First component',value:'$10.20'},{label:'Second component',value:'$12.40',op:'+'},{label:'Combined amount',value:'$22.60',op:'='}],times:[.3,1.8,3.2],stamp:'Illustration',stampAt:4.5}]},
  flow:{...base,layout:'full',template:'full-flow',layers:[{layer:'flow',title:'Follow the actual transfer direction',source:'Illustrative QA mechanism',nodes:[{label:'Issuer'},{label:'Intermediary'},{label:'Recipient'}],links:[{from:0,to:1,label:'First transfer'},{from:1,to:2,label:'Second transfer'}],times:[1,3]}]},
  portrait:{...base,layout:'full',template:'full-source-portrait',layers:[{layer:'image',file:image,fit:'contain',move:'none',grade:'none',credit:'Synthetic original test illustration'}]},
  delayed:{...base,layout:'full',layers:[{layer:'card',text:'This layer must wait until two seconds',at:2}]},
  followthrough:{...base,layout:'full',template:'full-evidence-followthrough',layers:[{layer:'document',file:excerpt,credit:'Synthetic test source'},{layer:'card',text:'The filing deadline controls eligibility',sub:'Explanation of the source',at:3}]},
};
const QualityProof=({caseId='stats'}:{caseId?:string})=>{
  if(!Object.hasOwn(QUALITY_CASES,caseId))throw new Error('Unknown template QA case');
  return <><Episode title="Template QA" theme="whiteboard" px={1} scenes={[QUALITY_CASES[caseId]]}/><div style={{position:'absolute',top:12,left:12,padding:'4px 8px',background:'#111d',color:'white',fontFamily:'sans-serif',fontSize:18}}>SYNTHETIC TEMPLATE QA · {caseId}</div></>;
};
registerRoot(()=> <Composition id="TemplateQuality" component={QualityProof} defaultProps={{caseId:'stats'}} width={1920} height={1080} fps={30} durationInFrames={180}/>);
