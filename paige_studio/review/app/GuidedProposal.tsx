import {useMemo,useState} from 'react';
import type {Scene,Word} from '../../engine/src/schema';
import type {SceneProposal} from '../../library/planning/scenePlan';
import type {AssetFile} from '../shared/types';
import {eligibleProposalImage,guidedProposal,sceneCueWords,type GuidedVisual} from '../shared/guidedProposals';

export const GuidedProposal=({base,files,words,onAdd,onError}:{base:Scene;files:AssetFile[];words:Word[];onAdd:(p:SceneProposal)=>void;onError:(text:string)=>void})=>{
  const [kind,setKind]=useState<GuidedVisual['kind']>('photo'),[file,setFile]=useState(''),[reason,setReason]=useState('');
  const [caption,setCaption]=useState(''),[takeaway,setTakeaway]=useState(''),[at,setAt]=useState((base.end-base.start)/2);
  const [title,setTitle]=useState(''),[source,setSource]=useState(''),[nodes,setNodes]=useState<[string,string,string]>(['','','']);
  const [links,setLinks]=useState<[string,string]>(['','']),[times,setTimes]=useState<[number,number]>([.5,2]);
  const assets=useMemo(()=>files.filter(f=>f.logged && eligibleProposalImage(f.file)),[files]);
  const cues=useMemo(()=>sceneCueWords(base,words),[base,words]);
  const duration=base.end-base.start;
  const cue=(label:string,value:number,change:(n:number)=>void)=><div className="row">
    <label>{label} (seconds into shot)<input type="number" min={0} max={duration} step=".01" value={Number.isFinite(value)?value:''} onChange={e=>change(e.target.value===''?NaN:Number(e.target.value))}/></label>
    {cues.length>0?<label>Use a spoken word<select value="" onChange={e=>{if(e.target.value!=='')change(Number(e.target.value));}}><option value="">Choose a cue…</option>{cues.map((c,i)=><option key={i} value={c.at}>{c.at.toFixed(2)}s · {c.word}</option>)}</select></label>:null}
  </div>;
  const add=()=>{try{
    const visual:GuidedVisual=kind==='photo'?{kind,file,caption}:kind==='document'?{kind,file,takeaway,at}:{kind,title,source,nodes,links,times};
    onAdd(guidedProposal(base,visual,reason));
  }catch(e){onError((e as Error).message);}};
  return <details open><summary>Build a visual proposal</summary>
    <label>Visual type<select value={kind} onChange={e=>setKind(e.target.value as GuidedVisual['kind'])}>
      <option value="photo">Keep a source photo whole</option><option value="document">Document and optional takeaway</option><option value="flow">Three-step transfer diagram</option>
    </select></label>
    {kind!=='flow'?<label>Registered source file<select value={file} onChange={e=>setFile(e.target.value)}><option value="">Choose a project file…</option>{assets.map(f=><option key={f.file} value={f.file}>{f.file} · {f.license ?? 'no licence recorded'}</option>)}</select></label>:null}
    {kind==='photo'?<label>Accurate photo caption (optional)<input value={caption} maxLength={110} onChange={e=>setCaption(e.target.value)}/></label>:null}
    {kind==='document'?<><label>Plain-language takeaway (optional)<input value={takeaway} maxLength={100} onChange={e=>setTakeaway(e.target.value)}/></label>{takeaway.trim()?cue('Takeaway reveal',at,setAt):null}</>:null}
    {kind==='flow'?<>
      <label>Board title<input value={title} maxLength={100} onChange={e=>setTitle(e.target.value)}/></label>
      <label>Source label<input value={source} maxLength={160} onChange={e=>setSource(e.target.value)}/></label>
      {nodes.map((n,i)=><label key={i}>Participant {i+1}<input value={n} maxLength={50} onChange={e=>setNodes(v=>v.map((x,j)=>i===j?e.target.value:x) as typeof nodes)}/></label>)}
      {links.map((l,i)=><div key={i}><label>Transfer {i+1}<input value={l} maxLength={65} onChange={e=>setLinks(v=>v.map((x,j)=>i===j?e.target.value:x) as typeof links)}/></label>{cue(`Transfer ${i+1}`,times[i],n=>setTimes(v=>v.map((x,j)=>i===j?n:x) as typeof times))}</div>)}
    </>:null}
    <label>Why this visual belongs here<textarea value={reason} rows={2} maxLength={1000} onChange={e=>setReason(e.target.value)}/></label>
    <p className="muted">Keeps the spoken shot boundaries. Review the exact evidence and wording before queuing. {base.sfx?.length?'Existing sound cues stay with the proposal; check whether they still fit.':''}</p>
    <button type="button" className="ghost" onClick={add}>Add proposal for comparison</button>
  </details>;
};
