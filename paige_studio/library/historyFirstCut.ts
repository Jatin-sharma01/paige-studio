import type {ProductionBlock} from './historyProduction';
import {adviseBeat,type BeatIntent,type SceneFamily} from './original/sceneChoice';
import {visualFiles} from './planning/scenePlan';

type Intent=Pick<BeatIntent,'purpose'|'evidence'|'sourceVerified'|'requiresPeriodAccuracy'>;
export type FirstCutBlock=Omit<ProductionBlock,'visual'> & {
  visual?: ProductionBlock['visual'];
  intent?: Intent;
  assetCandidates?: {file:string;family:'archival'|'document'|'map'}[];
};
type Timing={from:number;duration:number;cues:Record<string,number>};
type AssetStatus={ready:boolean;generated?:boolean;reason?:string};
const familyByKind={
  locator:'map',evidence:'archival',book:'mechanism',comparison:'chart',document:'document',explain:'mechanism',
  action:'animated-action','grain-room':'animated-action',scribe:'animated-action',
} as const satisfies Record<ProductionBlock['visual']['kind'],SceneFamily>;
const purposeByFamily={
  map:'spatial-change',archival:'show-human-action',mechanism:'explain-mechanism',document:'prove-document',
  chart:'compare-quantity','animated-action':'show-human-action',
} as const;
const templateByFamily:Record<SceneFamily,string[]> = {
  map:['full-history-locator'],archival:['full-history-evidence'],document:['full-document'],
  chart:['full-history-comparison'],mechanism:['full-history-book','full-flow'],
  'animated-action':['stage-history-action','full-history-scribe','full-history-grain-room'],
  host:['host-explain'],text:['kinetic-hook'],
};

export function reviewFirstCut(blocks:readonly FirstCutBlock[],timing:readonly Timing[] | undefined,fps:number,assetStatus:(file:string)=>AssetStatus) {
  const past:SceneFamily[]=[];
  const pictures=new Map<string,string>();
  return blocks.map((block,i)=>{
    const timed=timing?.[i];
    const family=block.visual ? familyByKind[block.visual.kind] : undefined;
    const intent=block.intent ?? (family ? {
      purpose:purposeByFamily[family],evidence:'illustration' as const,sourceVerified:false,
    } : undefined);
    const required=visualFiles(block.visual,false);
    const candidates=block.assetCandidates ?? [];
    const assets=[...new Set([...required,...candidates.map(item=>item.file)])].map(file=>{
      const status=assetStatus(file);
      return intent?.evidence!=='illustration' && status.generated
        ? {file,ready:false,reason:'Generated media cannot serve as primary evidence.'}
        : {file,...status};
    });
    const ready=(file:string)=>assets.some(asset=>asset.file===file && asset.ready);
    const available=new Set<SceneFamily>(candidates.filter(item=>ready(item.file)).map(item=>item.family));
    const authored=Boolean(family && required.every(ready));
    if(family && authored) available.add(family);
    const advice=intent && adviseBeat({...intent,id:block.id,sourceRefs:block.sources,note:block.note,
      available:[...available],authoredAnimationAvailable:authored && family==='animated-action',previousFamilies:past.slice(-2)});
    const warnings=[...(advice?.warnings ?? [])];
    if(timed && timed.from<90*fps && timed.duration>6.5*fps) warnings.push('Opening shot exceeds 6.5 seconds. Look for a motivated cut or visible change inside the shot.');
    for(const file of required){
      const earlier=pictures.get(file);
      if(earlier && (family==='archival' || family==='mechanism')) warnings.push(`Media already used in ${earlier}: ${file}. Give the return a new detail or purpose.`);
      if(!earlier) pictures.set(file,block.id);
    }
    const choices=advice?.choices.map(choice=>({...choice,templates:templateByFamily[choice.family]})) ?? [];
    const selected=advice?.selected?.family;
    const current=family ?? selected;
    if(current) past.push(current);
    return {id:block.id,...(timed && {seconds:timed.from/fps,duration:timed.duration/fps,cues:timed.cues}),visualPurpose:block.note,sources:block.sources,
      family,selected,choices,assets,warnings,
      next:!intent?'Declare what viewers need to see and what evidence the beat requires.'
        : required.some(file=>!ready(file))?'Resolve the flagged media before building this visual.'
        : !selected?'Resolve the blocked evidence or author a visual for the beat.'
        : !block.visual?'Author the selected visual from a suggested template.'
        : selected!==family?'Review the suggested family against the authored visual.'
        : 'Review framing, readability and timing.'};
  });
}
