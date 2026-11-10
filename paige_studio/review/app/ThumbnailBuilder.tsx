import {useEffect,useReducer,useState} from 'react';
import type {ReviewState} from '../shared/types';
import {THUMB_LAYOUTS,thumbnailElements,type ThumbnailBuilderState,type ThumbnailDesign} from '../shared/thumbnailBuilder';
import {call} from './api';
import {editThumbnail,thumbnailHistory} from '../shared/thumbnailHistory';

const Preview=({design}:{design:ThumbnailDesign})=>{
  let elements;try{elements=thumbnailElements(design);}catch{return <div className="tb-placeholder">Choose source images and enter one to three headline words.</div>;}
  return <svg viewBox="0 0 1920 1080" role="img" aria-label="Thumbnail layout preview">
    {elements.map((e,i)=>{
      if(e.kind==='box')return <rect key={i} x={e.x as number} y={e.y as number} width={e.w as number} height={e.h as number} fill={e.color as string}/>;
      if(e.kind==='frame')return <foreignObject key={i} x={e.x as number} y={e.y as number} width={e.w as number} height={e.h as number}>
        <div style={{width:'100%',height:'100%',overflow:'hidden'}}><img alt="" src={`/project/${(e.file as string).split('/').map(encodeURIComponent).join('/')}`} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:`${(e.focus as number[])[0]*100}% ${(e.focus as number[])[1]*100}%`,transform:`scale(${e.zoom})`,transformOrigin:`${(e.focus as number[])[0]*100}% ${(e.focus as number[])[1]*100}%`}}/></div>
      </foreignObject>;
      const size=Math.min(e.size as number,(e.maxw as number)/Math.max(1,(e.text as string).length*.58));
      return <text key={i} x={e.x as number} y={e.y as number} textAnchor="middle" dominantBaseline="central" fontFamily="Impact, sans-serif" fontSize={size} fill={e.fill as string} stroke={e.stroke as string} strokeWidth={3} paintOrder="stroke">{e.text as string}</text>;
    })}
  </svg>;
};

export const ThumbnailBuilder=({state,toast}:{state:ReviewState;toast:(message:string,level?:'info'|'error')=>void})=>{
  const files=state.files.map(f=>f.file).filter(f=>/^assets\/(images|uploads|documents)\/.+\.(png|jpe?g|webp)$/i.test(f));
  const blank=():ThumbnailDesign=>({layout:'split-focus',title:state.props?.title ?? '',headline:'',image:files[0] ?? '',comparisonImage:files[1] ?? '',accent:'#e3b54d',focus:[.5,.5],secondFocus:[.5,.5],zoom:1});
  const [editor,dispatch]=useReducer(editThumbnail,undefined,()=>thumbnailHistory(blank()));
  const design=editor.present,setDesign=(design:ThumbnailDesign)=>dispatch({type:'load',design});
  const [data,setData]=useState<ThumbnailBuilderState>(),[id,setId]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
  const [saved,setSaved]=useState('');
  useEffect(()=>{let alive=true;call<ThumbnailBuilderState>('GET',`/api/thumbs/builder?project=${encodeURIComponent(state.name)}`).then(d=>{if(alive)setData(d);}).catch(e=>{if(alive)setError(e.message);});return ()=>{alive=false;};},[state.name]);
  const reload=async()=>{try{const d=await call<ThumbnailBuilderState>('GET',`/api/thumbs/builder?project=${encodeURIComponent(state.name)}`);setData(d);setId('');setDesign(blank());setSaved('');setError('');}catch(e){setError((e as Error).message);}};
  const update=(patch:Partial<ThumbnailDesign>)=>dispatch({type:'patch',patch});
  const save=async()=>{
    if(!data)return;setBusy(true);setError('');
    try{const result=await call<ThumbnailBuilderState & {id:string}>('POST','/api/thumbs/builder',{project:state.name,revision:data.revision,id:id || undefined,design});setData(result);setId(result.id);const stored=result.designs.find(x=>x.id===result.id)!.design;setDesign(stored);setSaved(JSON.stringify(stored));toast('Thumbnail design saved. Draw it to inspect the exact rendered result.');}
    catch(e){setError((e as Error).message);}finally{setBusy(false);}
  };
  const pick=(value:string)=>{setId(value);const d=data?.designs.find(x=>x.id===value)?.design ?? blank();setDesign(d);setSaved(value?JSON.stringify(d):'');setError('');};
  const dirty=JSON.stringify(design)!==saved;
  return <section className="thumbnail-builder">
    <div className="row"><h2>Thumbnail builder</h2><span className="spacer"/><button className="ghost small" disabled={busy} onClick={reload}>Reload saved designs</button></div>
    <p className="muted">Start with a layout, choose this video's source images, then adjust the crop and words. Keep the headline's claim grounded in the script. These starter layouts can be extended with your references.</p>
    {error?<p role="alert" className="error">{error}</p>:null}
    {data?.readOnly?<p className="muted">Delivered project: designs are read-only.</p>:null}
    <div className="tb-grid">
      <fieldset disabled={busy || data?.readOnly || !data} className="tb-controls">
        <label>Design<select value={id} onChange={e=>pick(e.target.value)}><option value="">New design</option>{data?.designs.map(d=><option key={d.id} value={d.id}>{d.id} · {d.design.headline}</option>)}</select></label>
        <label>Layout<select value={design.layout} onChange={e=>update({layout:e.target.value as ThumbnailDesign['layout']})}>{THUMB_LAYOUTS.map(l=><option key={l.id} value={l.id}>{l.name}</option>)}</select></label>
        <p className="muted">{THUMB_LAYOUTS.find(l=>l.id===design.layout)?.use}</p>
        <label>Video title<input value={design.title} maxLength={160} onChange={e=>update({title:e.target.value})}/></label>
        <label>Thumbnail words<input value={design.headline} maxLength={40} placeholder="One to three words" onChange={e=>update({headline:e.target.value})}/></label>
        <label>Main image<select value={design.image} onChange={e=>update({image:e.target.value})}><option value="">Choose an image…</option>{files.map(f=><option key={f}>{f}</option>)}</select></label>
        {design.layout==='contrast-panels'?<label>Comparison image<select value={design.comparisonImage} onChange={e=>update({comparisonImage:e.target.value})}><option value="">Choose an image…</option>{files.map(f=><option key={f}>{f}</option>)}</select></label>:null}
        <div className="row"><button type="button" disabled={!editor.past.length} onClick={()=>dispatch({type:'undo'})}>Undo</button><button type="button" disabled={!editor.future.length} onClick={()=>dispatch({type:'redo'})}>Redo</button><button type="button" disabled={!id} onClick={()=>{setId('');setSaved('');}}>Duplicate as new</button></div>
        {design.layout==='split-focus'?<label>Image placement<select value={design.imageSide ?? 'left'} onChange={e=>update({imageSide:e.target.value as 'left'|'right'})}><option value="left">Image left</option><option value="right">Image right</option></select></label>:null}
        <label>Headline scale · {(design.textScale ?? 1).toFixed(2)}×<input type="range" min={.75} max={1.15} step={.01} value={design.textScale ?? 1} onChange={e=>update({textScale:Number(e.target.value)})}/></label>
        <label>Text colour<input type="color" value={design.textColor ?? '#ffffff'} onChange={e=>update({textColor:e.target.value})}/></label>
        <label>Background colour<input type="color" value={design.background ?? '#111318'} onChange={e=>update({background:e.target.value})}/></label>
        <label>Accent colour<input type="color" value={design.accent} onChange={e=>update({accent:e.target.value})}/></label>
        <label>Image zoom · {design.zoom.toFixed(2)}×<input type="range" min={1} max={2.5} step={.05} value={design.zoom} onChange={e=>update({zoom:Number(e.target.value)})}/></label>
        {design.layout==='contrast-panels'?<label>Comparison zoom · {(design.secondZoom ?? design.zoom).toFixed(2)}×<input type="range" min={1} max={2.5} step={.05} value={design.secondZoom ?? design.zoom} onChange={e=>update({secondZoom:Number(e.target.value)})}/></label>:null}
        {(['focus',...(design.layout==='contrast-panels'?['secondFocus']:[])] as const).map(key=><div key={key}><span>{key==='focus'?'Main image':'Comparison'} crop</span>{([0,1] as const).map(axis=><label key={axis}>{axis?'Vertical':'Horizontal'}<input type="range" min={0} max={1} step={.01} value={design[key as 'focus'|'secondFocus'][axis]} onChange={e=>{const focus=[...design[key as 'focus'|'secondFocus']] as [number,number];focus[axis]=Number(e.target.value);update({[key]:focus});}}/></label>)}</div>)}
      </fieldset>
      <div className="tb-previews"><Preview design={design}/><p className="muted">Layout preview. The saved Pillow render gives the exact typography and export pixels.</p><div className="tb-feed"><div style={{width:320}}><Preview design={design}/><span className="muted">Feed ·320px</span></div><div style={{width:160}}><Preview design={design}/><span className="muted">Small ·160px</span></div></div></div>
    </div>
    {files.length===0?<p className="muted">No project images yet. Add source images to the project to begin.</p>:null}
    <div className="row"><button onClick={save} disabled={!data || busy || data.readOnly || !files.length}>Save design</button><button className="ghost" disabled={!id || dirty || busy || data?.readOnly || !state.thumbs.episode} onClick={()=>call('POST','/api/thumbs/draw',{project:state.name,ids:[id]}).then(()=>toast('Thumbnail drawing queued. The rendered result appears below.')).catch(e=>setError(e.message))}>Draw saved design</button>{dirty && id?<span className="muted">Save changes before drawing.</span>:null}</div>
  </section>;
};
