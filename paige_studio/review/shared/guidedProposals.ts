import type {Layer,Scene,StageScene,Word} from '../../engine/src/schema';
import type {SceneProposal} from '../../library/planning/scenePlan';

export type GuidedVisual={kind:'photo';file:string;caption?:string}|{kind:'document';file:string;takeaway?:string;at?:number}|{
  kind:'flow';title:string;source:string;nodes:[string,string,string];links:[string,string];times:[number,number]};

export const eligibleProposalImage=(file:string)=>/^assets\/(images|documents|uploads|maps)\/.+\.(png|jpe?g|webp)$/i.test(file) &&
  !file.split('/').some(p=>p==='.' || p==='..') && !/placeholder|\\|[\x00-\x1f]/i.test(file);

export function sceneCueWords(scene:Scene,words:Word[]){
  return words.filter(w=>Number.isFinite(w.start) && w.start>=scene.start && w.start<scene.end)
    .map(w=>({word:w.word,at:w.start-scene.start}));
}

export function historyActionProposal(base:StageScene, edits:Pick<StageScene,'camera'|'objects'>, reason:string):SceneProposal {
  const why=reason.trim();
  if(why.length<10 || why.length>1000) throw new Error('Explain the framing or movement change in 10 to 1,000 characters.');
  const duration=base.end-base.start;
  const validate=(keys:{at:number;dur:number}[],start:number)=>{
    let end=start;
    for(const {at,dur} of keys){
      if(!Number.isFinite(at) || !Number.isFinite(dur) || dur<0 || at<end-1e-8 || at+dur>duration+1e-8)
        throw new Error('Moves on each track must fit inside the shot and follow one another in order.');
      end=at+dur;
    }
  };
  const keys=edits.camera?.keys ?? [];
  validate(keys.map(k=>({at:k.at,dur:k.dur ?? .45})),0);
  if(keys.some(k=>!Number.isFinite(k.zoom) || k.zoom<1 || k.focus?.some(v=>!Number.isFinite(v))))
    throw new Error('Use a zoom of at least 1 and finite camera coordinates.');
  for(const prop of edits.objects ?? []){
    if(prop.moves?.some(m=>!Number.isFinite(m.x) || !Number.isFinite(m.y)))
      throw new Error('Enter finite destination coordinates for every prop move.');
    validate(prop.moves ?? [],prop.at ?? 0);
  }
  return {reason:why,scene:{...structuredClone(base),...structuredClone(edits)}};
}

export function guidedProposal(base:Scene,visual:GuidedVisual,reason:string):SceneProposal {
  const dur=base.end-base.start;
  if(!Number.isFinite(dur) || dur<1.2)throw new Error('Choose a shot with at least1.2seconds to read');
  const clean=(value:string,max:number,label:string)=>{
    const text=value.trim().replace(/\s+/g,' ');
    if(!text || text.length>max)throw new Error(`${label}: enter1–${max} characters`);
    return text;
  };
  const why=clean(reason,1000,'Visual purpose');
  if(why.length<10)throw new Error('Explain why this visual serves the beat in at least10 characters');
  let template:string,layers:Layer[],caption:string|undefined;
  if(visual.kind==='flow'){
    const [a,b]=visual.times;
    if(!Number.isFinite(a) || !Number.isFinite(b) || a<0 || b-a<.5 || dur-b<1.2)throw new Error('Place the two reveals at least0.5s apart and leave1.2s to read the final transfer');
    template='full-flow';layers=[{layer:'flow',title:clean(visual.title,100,'Board title'),source:clean(visual.source,160,'Source label'),
      nodes:visual.nodes.map(n=>({label:clean(n,50,'Node')})),links:visual.links.map((l,i)=>({from:i,to:i+1,label:clean(l,65,'Transfer')})),times:visual.times}];
  } else {
    if(!eligibleProposalImage(visual.file))throw new Error('Select a usable project raster image');
    if(visual.kind==='photo'){
      template='full-source-portrait';layers=[{layer:'image',file:visual.file,fit:'contain',move:'none',grade:'none'}];
      if(visual.caption?.trim())caption=clean(visual.caption,110,'Photo caption');
    }else{
      template='full-document';layers=[{layer:'document',file:visual.file}];
      if(visual.takeaway?.trim()){
        if(visual.at===undefined || !Number.isFinite(visual.at) || visual.at<2 || dur-visual.at<2)throw new Error('Give the source and takeaway at least2s each');
        template='full-evidence-followthrough';layers.push({layer:'card',text:clean(visual.takeaway,100,'Takeaway'),sub:'Explanation of the source',at:visual.at});
      }
    }
  }
  return {reason:why,scene:{id:base.id,start:base.start,end:base.end,layout:'full',template,note:base.note,layers,
    ...(base.chapterTitle?{chapterTitle:base.chapterTitle}:{}),
    ...(caption?{caption}:{}),...(base.theme?{theme:base.theme}:{}),...(base.transition?{transition:base.transition}:{}),
    ...(base.transitionColor?{transitionColor:base.transitionColor}:{}),...(base.sfx?{sfx:structuredClone(base.sfx)}:{})}};
}
