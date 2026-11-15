import {useCallback,useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import type {Scene} from '../../engine/src/schema';
import {anchoredScroll,clamp,groupChapters,rulerTicks,timeLabel,timelineFrame} from '../shared/timeline';

export const Timeline=({scenes,frame,fps,onSeek,collapsed,onToggle}:{scenes:Scene[];frame:number;fps:number;onSeek:(frame:number)=>void;collapsed:boolean;onToggle:()=>void})=>{
  const viewport=useRef<HTMLDivElement>(null);
  const pending=useRef<{oldWidth:number;scroll:number;anchor:number}>();
  const [zoom,setZoom]=useState(1),[width,setWidth]=useState(600),[scroll,setScroll]=useState(0),[follow,setFollow]=useState(false);
  const chapters=useMemo(()=>groupChapters(scenes),[scenes]);
  const end=Math.max(0,...scenes.map(s=>s.end)),contentWidth=width*zoom;
  const ticks=useMemo(()=>rulerTicks(end,contentWidth),[end,contentWidth]);
  const current=clamp(frame/fps,0,end),lastFrame=timelineFrame(end,end,fps);
  const seek=(seconds:number)=>onSeek(timelineFrame(seconds,end,fps));
  const changeZoom=useCallback((value:number,anchor?:number)=>{
    const el=viewport.current;if(!el)return;
    const next=clamp(value,1,64);if(next===zoom)return;
    pending.current={oldWidth:el.clientWidth*zoom,scroll:el.scrollLeft,anchor:anchor ?? el.clientWidth/2};
    setZoom(next);
  },[zoom]);
  useLayoutEffect(()=>{
    const el=viewport.current;if(!el)return;
    const resize=new ResizeObserver(()=>{if(el.clientWidth>0)setWidth(el.clientWidth);});
    resize.observe(el);setWidth(el.clientWidth || 600);return ()=>resize.disconnect();
  },[]);
  useLayoutEffect(()=>{
    const el=viewport.current,p=pending.current;if(!el || !p)return;
    el.scrollLeft=anchoredScroll(p.oldWidth,contentWidth,p.scroll,p.anchor,el.clientWidth);
    setScroll(el.scrollLeft);pending.current=undefined;
  },[contentWidth]);
  useEffect(()=>{
    const el=viewport.current;if(!el)return;
    const wheel=(e:WheelEvent)=>{
      if((e.target as HTMLElement).closest('input'))return;
      if(e.ctrlKey || e.metaKey){e.preventDefault();changeZoom(zoom*Math.exp(-e.deltaY*.003),e.clientX-el.getBoundingClientRect().left);return;}
      if(el.scrollWidth<=el.clientWidth+1)return;
      e.preventDefault();setFollow(false);
      el.scrollLeft+=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
    };
    el.addEventListener('wheel',wheel,{passive:false});return ()=>el.removeEventListener('wheel',wheel);
  },[zoom,changeZoom]);
  useEffect(()=>{
    const el=viewport.current;if(!el || !follow || !end)return;
    const x=current/end*contentWidth;
    if(x<el.scrollLeft+16 || x>el.scrollLeft+el.clientWidth-24)el.scrollLeft=clamp(x-el.clientWidth*.25,0,contentWidth-el.clientWidth);
  },[current,contentWidth,end,follow]);
  const focus=()=>{const el=viewport.current;if(el && end)el.scrollLeft=clamp(current/end*contentWidth-el.clientWidth/2,0,contentWidth-el.clientWidth);};
  if(!end)return null;
  return <section className="timeline" aria-label="Video timeline">
    <div className="timeline-tools">
      <button className="ghost small review-collapse" aria-expanded={!collapsed} aria-controls="review-timeline-body" onClick={onToggle}>
        <span aria-hidden>{collapsed ? '▸' : '▾'}</span> Timeline
      </button><span className="mono">{timeLabel(current)} / {timeLabel(end)}</span><span className="spacer"/>
      <div className="timeline-controls" hidden={collapsed}><button className="ghost small" onClick={()=>changeZoom(zoom/1.5)} disabled={zoom<=1} aria-label="Zoom timeline out">−</button>
      <label className="timeline-zoom">Zoom <input aria-label="Timeline zoom" type="range" min={0} max={6} step={.05} value={Math.log2(zoom)} onChange={e=>changeZoom(2**Number(e.target.value))}/></label>
      <button className="ghost small" onClick={()=>changeZoom(zoom*1.5)} disabled={zoom>=64} aria-label="Zoom timeline in">+</button>
      <button className="ghost small" onClick={()=>{setFollow(false);changeZoom(1,0);}} disabled={zoom===1}>Fit</button>
      <button className="ghost small" onClick={focus}>Show playhead</button>
      <label><input type="checkbox" checked={follow} onChange={e=>setFollow(e.target.checked)}/> Follow</label></div>
    </div>
    <div id="review-timeline-body" hidden={collapsed}>
    <div className="timeline-viewport" ref={viewport} onPointerDown={()=>setFollow(false)} onScroll={e=>setScroll(e.currentTarget.scrollLeft)}>
      <div className="timeline-content" style={{width:contentWidth}}>
        <div className="timeline-ruler" role="slider" tabIndex={0} aria-label="Video position" aria-valuemin={0} aria-valuemax={lastFrame} aria-valuenow={clamp(frame,0,lastFrame)} aria-valuetext={`${timeLabel(current)}, frame ${frame}`}
          onPointerDown={e=>{e.currentTarget.focus();e.currentTarget.setPointerCapture(e.pointerId);seek((e.clientX-e.currentTarget.getBoundingClientRect().left)/contentWidth*end);}}
          onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))seek((e.clientX-e.currentTarget.getBoundingClientRect().left)/contentWidth*end);}}
          onPointerUp={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);}}
          onKeyDown={e=>{const delta=e.shiftKey?fps:1;const target=e.key==='ArrowLeft'?frame-delta:e.key==='ArrowRight'?frame+delta:e.key==='Home'?0:e.key==='End'?lastFrame:undefined;if(target!==undefined){e.preventDefault();e.stopPropagation();onSeek(clamp(target,0,lastFrame));}}}>
          {ticks.map(t=><span className="timeline-tick" key={t} style={{left:`${t/end*100}%`}}>{t<1 && t>0?t.toFixed(1):timeLabel(t)}</span>)}
        </div>
        <div className="timeline-chapters">{chapters.map((c,i)=>{
          const start=c.scenes[0].start,stop=chapters[i+1]?.scenes[0].start ?? end;
          return <button className="timeline-chapter" key={c.id} title={`${c.title} · ${timeLabel(start)}`} onClick={()=>seek(start)} style={{left:`${start/end*100}%`,width:`${(stop-start)/end*100}%`}}>{c.title}</button>;
        })}</div>
        <div className="timeline-scenes">{scenes.map(s=><button key={s.id} className={`timeline-scene ${s.layout}${s.start<=current && s.end>current?' active':''}`} aria-label={`Jump to scene ${s.id}`} aria-current={s.start<=current && s.end>current?'true':undefined} title={`${s.id} · ${timeLabel(s.start)} · ${s.note ?? s.template ?? s.layout}`}
          onClick={()=>seek(s.start)} style={{left:`${s.start/end*100}%`,width:`${(s.end-s.start)/end*100}%`}}>{(s.end-s.start)/end*contentWidth>35?s.id:''}</button>)}</div>
        <div className="timeline-playhead" aria-hidden style={{left:`${current/end*100}%`}}/>
      </div>
    </div>
    <div className="timeline-pan"><label htmlFor="timeline-scroll">Scroll</label><input id="timeline-scroll" aria-label="Scroll timeline horizontally" type="range" min={0} max={Math.max(0,contentWidth-width)} step={1} disabled={zoom===1} value={clamp(scroll,0,Math.max(0,contentWidth-width))} onChange={e=>{setFollow(false);if(viewport.current)viewport.current.scrollLeft=Number(e.target.value);}}/><span className="muted">Ctrl + wheel to zoom · wheel to pan</span></div>
    </div>
  </section>;
};
