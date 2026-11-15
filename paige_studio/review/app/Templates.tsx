import {useEffect,useMemo,useState} from 'react';
import {Thumbnail} from '@remotion/player';
import {Episode} from '../../engine/src/Episode';
import type {EpisodeProps} from '../../engine/src/schema';
import type {TemplateInfo} from '../shared/templateCatalog';
import {call} from './api';

export const Templates=({episode}:{episode:EpisodeProps})=>{
  const [catalog,setCatalog]=useState<TemplateInfo[]>([]),[search,setSearch]=useState(''),[layout,setLayout]=useState('all'),[unused,setUnused]=useState(false),[selected,setSelected]=useState<TemplateInfo>(),[error,setError]=useState('');
  useEffect(()=>{let active=true;call<{templates:TemplateInfo[]}>('GET','/api/templates').then(d=>{if(active)setCatalog(d.templates);}).catch(e=>{if(active)setError(e.message);});return ()=>{active=false;};},[]);
  const usage=useMemo(()=>new Map(catalog.map(t=>[t.name,episode.scenes.filter(s=>s.template===t.name)])),[catalog,episode.scenes]);
  const rows=catalog.filter(t=>(layout==='all' || t.layout===layout) && (!unused || !usage.get(t.name)?.length) && `${t.name} ${t.description} ${t.use} ${t.layers.join(' ')}`.toLowerCase().includes(search.toLowerCase()));
  const sample=selected?usage.get(selected.name)?.[0]:undefined;
  return <div className="template-explorer">
    <h2>Scene template library</h2><p className="muted">{catalog.length} templates · {catalog.filter(t=>!usage.get(t.name)?.length).length} unused in this episode. Choose by the beat's purpose, evidence and action.</p>
    {error?<p role="alert">{error}</p>:null}
    <div className="template-filters"><input aria-label="Search scene templates" placeholder="Search purpose, layer or template…" value={search} onChange={e=>setSearch(e.target.value)}/><select aria-label="Template layout" value={layout} onChange={e=>setLayout(e.target.value)}><option value="all">All layouts</option>{['full','host','stage','kinetic'].map(l=><option key={l}>{l}</option>)}</select><label><input type="checkbox" checked={unused} onChange={e=>setUnused(e.target.checked)}/> Unused here</label></div>
    <div className="template-explorer-grid"><div className="template-list">{rows.map(t=><button key={t.name} className={`ghost template-entry${selected?.name===t.name?' selected':''}`} onClick={()=>setSelected(t)}><b>{t.name}</b><span>{t.use || t.description}</span><small>{t.layout} · {t.length} · {usage.get(t.name)?.length ?? 0} uses here</small></button>)}{rows.length===0?<p className="muted">No matching templates.</p>:null}</div>
      <section className="template-detail">{selected?<>
        <h2>{selected.name}</h2><p>{selected.description}</p><h3>Use for</h3><p>{selected.use || 'Check the template source and its visual purpose.'}</p><h3>Avoid</h3><p>{selected.avoid || 'Unsupported claims, unreadable text and unsuitable evidence.'}</p><p className="muted">Suggested duration: {selected.length || 'Author to narration'}.</p>
        {sample?<><Thumbnail component={Episode} inputProps={episode} compositionWidth={1920} compositionHeight={1080} durationInFrames={Math.max(1,Math.round(Math.max(...episode.scenes.map(s=>s.end))*(episode.fps ?? 30)))} fps={episode.fps ?? 30} frameToDisplay={Math.round((sample.start+Math.min(.8,(sample.end-sample.start)/2))*(episode.fps ?? 30))} style={{width:'100%',aspectRatio:'16 / 9'}}/><p className="muted">Existing episode example · {sample.id}. This is a still, not a new generated scene.</p></>:<p className="muted">No example in this episode yet. Author a source-qualified sample before using this template.</p>}
        <h3>Authoring inputs</h3><dl>{Object.entries(selected.fill).map(([key,value])=><div key={key}><dt>{key}</dt><dd>{String(value)}</dd></div>)}</dl>
      </>:<p className="muted">Select a template to inspect its purpose, limits and required inputs.</p>}</section>
    </div>
  </div>;
};
