import {useEffect,useMemo,useState} from 'react';
import type {Scene} from '../../../engine/src/schema';
import {groupChapters,timeLabel} from '../../shared/timeline';
export {groupChapters} from '../../shared/timeline';

export const Chapters=({scenes,active,onPick}:{scenes:Scene[];active?:string;onPick:(s:Scene)=>void})=>{
  const groups=useMemo(()=>groupChapters(scenes),[scenes]);
  const current=groups.find(g=>g.scenes.some(s=>s.id===active))?.id;
  const [opened,setOpened]=useState<Set<string>>(()=>new Set(current?[current]:groups[0]?[groups[0].id]:[]));
  const [search,setSearch]=useState(''),[follow,setFollow]=useState(false);
  useEffect(()=>{if(follow && current)setOpened(old=>new Set([...old,current]));},[current,follow]);
  const query=search.trim().toLowerCase();
  const filtered=groups.map(g=>({...g,matches:g.scenes.filter(s=>!query || `${g.title} ${s.id} ${s.note ?? ''} ${s.template ?? ''} ${s.layout}`.toLowerCase().includes(query))})).filter(g=>g.matches.length);
  return <nav className="panel chapter-panel" aria-label="Chapters and scenes">
    <div className="chapter-tools">
      <input aria-label="Search chapters and scenes" placeholder="Find a chapter, scene or note…" value={search} onChange={e=>setSearch(e.target.value)}/>
      <div className="row"><button className="ghost small" onClick={()=>setOpened(new Set(groups.map(g=>g.id)))}>Expand all</button><button className="ghost small" onClick={()=>{setFollow(false);setSearch('');setOpened(new Set());}}>Collapse all</button></div>
      <label className="muted"><input type="checkbox" checked={follow} onChange={e=>setFollow(e.target.checked)}/> Open current chapter during playback</label>
    </div>
    {filtered.length===0?<p className="muted">No matching chapters or scenes.</p>:null}
    {filtered.map(g=>{
      const expanded=query?true:opened.has(g.id);
      return <section key={g.id} className={`chapter-group${g.id===current?' current':''}`}>
        <div className="chapter-heading">
          <button className="ghost chapter-toggle" aria-label={`${expanded?'Collapse':'Expand'} ${g.title}`} aria-expanded={expanded} aria-controls={`chapter-${g.id}`} disabled={!!query} onClick={()=>setOpened(old=>{const next=new Set(old);if(next.has(g.id))next.delete(g.id);else next.add(g.id);return next;})}>{expanded?'▾':'▸'}</button>
          <button className="ghost chapter-jump" onClick={()=>onPick(g.scenes[0])}><b>{g.title}</b><span className="muted">{timeLabel(g.scenes[0].start)} · {g.scenes.length} scenes</span></button>
        </div>
        {expanded?<div id={`chapter-${g.id}`} className="chapter-scenes">{g.matches.map(s=><button key={s.id} className={`ghost chapter-scene${s.id===active?' active':''}`} aria-current={s.id===active?'true':undefined} onClick={()=>onPick(s)}>
          <span className="mono">{timeLabel(s.start)} · {s.id}</span><span>{s.note || s.template || s.layout}</span>
        </button>)}</div>:null}
      </section>;
    })}
  </nav>;
};
