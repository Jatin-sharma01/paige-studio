import {useEffect,useState} from 'react';
import type {MusicState} from '../shared/music';
import {call} from './api';
export const Music=({project}:{project:string})=>{
  const [state,setState]=useState<MusicState|null>(null),[moods,setMoods]=useState(''),[under,setUnder]=useState(24),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  useEffect(()=>{
    let stopped=false,first=true;
    const load=async()=>{
      try {const next=await call<MusicState>('GET',`/api/music?project=${encodeURIComponent(project)}`);if(stopped)return;setState(next);if(first){setMoods(next.settings.moods.join(', '));setUnder(next.settings.underDb);first=false;}}
      catch(e){if(!stopped)setError((e as Error).message);}
    };
    void load();const timer=setInterval(()=>void load(),1500);return()=>{stopped=true;clearInterval(timer);};
  },[project]);
  const change=async(action:'generate'|'toggle')=>{
    setBusy(true);setError('');
    try {setState(await call<MusicState>('POST','/api/music',{project,action:action==='generate'?'generate':'enable',settings:{moods:moods.split(',').map(m=>m.trim()).filter(Boolean),underDb:under},enabled:!state?.enabled}));}
    catch(e){setError((e as Error).message);}finally{setBusy(false);}
  };
  const running=state?.job.state==='running';
  return <div className="studio-utility-view">
    <h2>Music</h2><p>Original instrumental music, with chapter moods and narration ducking.</p>
    {error && <p role="alert">{error}</p>}
    {state && <>
      <p>{state.enabled?'Enabled in this video':'Disabled in this video'} · {state.available?'Music file available':'No music generated yet'}</p>
      {state.stale && <p>Voice or chapter timing changed. Regenerate the music for this edit.</p>}
      <label>Chapter moods, opening first<input value={moods} onChange={e=>setMoods(e.target.value)} placeholder="tension, calm, drive"/></label>
      <p className="muted">Use calm, drive, tension or bright, separated by commas. The last mood continues for remaining chapters.</p>
      <label>Music level · {under} dB below narration<input type="range" min="12" max="40" step="1" value={under} onChange={e=>setUnder(Number(e.target.value))}/></label>
      <p className="muted">A larger number makes the music quieter. Short speech pauses are smoothed to avoid pumping.</p>
      <div className="row"><button disabled={busy || running || state.readOnly} onClick={()=>void change('generate')}>{running?'Generating music…':'Generate chapter music'}</button><button disabled={busy || running || state.readOnly || !state.available} className="ghost" onClick={()=>void change('toggle')}>{state.enabled?'Disable music':'Enable music'}</button></div>
      {state.job.note && <p>{state.job.note}</p>}
      {state.previewUrl && <><h3>Listen to the music bed</h3><audio key={state.previewUrl} controls preload="none" src={state.previewUrl}/><p className="muted">This is the music alone. Review the video to hear it with narration.</p><button className="ghost" onClick={()=>location.reload()}>Refresh video audio</button></>}
      {state.readOnly && <p>Delivered video: music settings are read-only.</p>}
    </>}
  </div>;
};
