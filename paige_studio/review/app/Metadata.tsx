import {useEffect,useState} from 'react';
import type {ReviewState} from '../shared/types';
import type {MetadataState} from '../shared/metadata';
import {call} from './api';

export const Metadata=({state}:{state:ReviewState})=>{
  const [data,setData]=useState<MetadataState>(),[error,setError]=useState(''),[busy,setBusy]=useState(false),[saved,setSaved]=useState('');
  const load=async()=>{try{const d=await call<MetadataState>('GET',`/api/metadata?project=${encodeURIComponent(state.name)}`);setData(d);setSaved(JSON.stringify(d.draft));setError('');}catch(e){setError((e as Error).message);}};
  useEffect(()=>{let active=true;call<MetadataState>('GET',`/api/metadata?project=${encodeURIComponent(state.name)}`).then(d=>{if(active){setData(d);setSaved(JSON.stringify(d.draft));}}).catch(e=>{if(active)setError(e.message);});return ()=>{active=false;};},[state.name]);
  if(!data)return <div className="metadata-workspace">{error || 'Loading metadata…'}</div>;
  const d=data.draft,dirty=JSON.stringify(d)!==saved;
  const update=(patch:Partial<typeof d>)=>setData({...data,draft:{...d,...patch}});
  const save=async()=>{setBusy(true);try{const result=await call<MetadataState>('POST','/api/metadata',{project:state.name,revision:data.revision,sourceVersion:data.sourceVersion,draft:d});setData(result);setSaved(JSON.stringify(result.draft));setError('');}catch(e){setError((e as Error).message);}finally{setBusy(false);}};
  const download=async()=>{try{const result=await call<{markdown:string}>('GET',`/api/metadata/export?project=${encodeURIComponent(state.name)}&revision=${data.revision}`);const url=URL.createObjectURL(new Blob([result.markdown],{type:'text/markdown;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=`${state.name}_youtube_upload.md`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch(e){setError((e as Error).message);}};
  const thumb=state.thumbs.items.find(t=>state.thumbs.picked.includes(t.id) && t.url) ?? state.thumbs.items.find(t=>t.url);
  return <div className="metadata-workspace"><div className="row"><h2>Video packaging</h2><span className="spacer"/><button className="ghost" disabled={busy} onClick={load}>Reload saved draft</button></div>
    <p className="muted">Develop title angles, align the thumbnail promise, and prepare the description, chapters and tags from the actual video. This workspace does not verify claims or predict performance.</p>
    {error?<p role="alert" className="error">{error}</p>:null}{data.stale?<p role="status">Script or scenes changed since this draft. Review the claims and chapters before saving.</p>:null}
    {data.readOnly?<p>Delivered project: metadata is read-only.</p>:null}
    <div className="metadata-grid"><fieldset disabled={busy || data.readOnly}>
      <h3>Title candidates</h3>{d.titles.map((title,i)=><div className="row" key={i}><input type="radio" name="metadata-title" aria-label={`Select title ${i+1}`} checked={d.selected===i} onChange={()=>update({selected:i})}/><input aria-label={`Title candidate ${i+1}`} maxLength={100} value={title} onChange={e=>update({titles:d.titles.map((t,j)=>j===i?e.target.value:t)})}/>{d.titles.length>1?<button className="ghost small" aria-label={`Remove title ${i+1}`} onClick={()=>update({titles:d.titles.filter((_,j)=>j!==i),selected:d.selected===i?0:d.selected>i?d.selected-1:d.selected})}>×</button>:null}</div>)}
      <button className="ghost small" disabled={d.titles.length>=12} onClick={()=>update({titles:[...d.titles,'']})}>Add title angle</button>
      <label>Title + thumbnail promise<textarea value={d.thumbnailPromise} maxLength={400} onChange={e=>update({thumbnailPromise:e.target.value})} placeholder="What supported question or consequence makes these work together?"/></label>
      <label>Description<textarea rows={12} value={d.description} maxLength={5000} onChange={e=>update({description:e.target.value})}/></label>
      <label><input type="checkbox" checked={d.includeChapters} onChange={e=>update({includeChapters:e.target.checked})}/> Include chapters from the current scene plan</label>
      <label>Tags · one per line<textarea rows={5} value={d.tags.join('\n')} onChange={e=>update({tags:e.target.value.split('\n')})}/></label>
      <label>Private source/script notes<textarea rows={5} value={d.sourceNotes} maxLength={10000} onChange={e=>update({sourceNotes:e.target.value})} placeholder="Passages and source references supporting title/description claims. Not included in the public export."/></label>
    </fieldset><aside><h3>Packaging preview</h3>{thumb?.url?<img src={thumb.url} alt="Current thumbnail candidate"/>:null}<b>{d.titles[d.selected]}</b><p>{d.thumbnailPromise}</p><h3>Current chapter markers</h3>{data.chapters.map((c,i)=><div className="muted mono" key={i}>{c.time} · {c.title}</div>)}{d.includeChapters?data.chapterChecks.map(c=><p className="muted" key={c}>{c}</p>):null}<h3>Saved-draft checks</h3>{data.checks.length?data.checks.map(c=><p className="muted" key={c}>{c}</p>):<p className="muted">Authoring checklist complete. Source and editorial review still apply.</p>}</aside></div>
    <div className="row"><button disabled={busy || data.readOnly} onClick={save}>Save reviewed draft</button><button className="ghost" disabled={busy || dirty || data.stale} onClick={download}>Download upload text</button>{dirty?<span className="muted">Save changes before export.</span>:null}</div>
  </div>;
};
