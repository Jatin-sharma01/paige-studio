import {Player} from '@remotion/player';
import {useEffect,useMemo,useState} from 'react';
import type {Scene} from '../../engine/src/schema';
import {RecipeProof} from '../../engine/src/original/scenes/SceneRecipe';
import {ORIGINAL_CAST} from '../../engine/src/original/characters/OriginalCharacter';
import {SCENE_RECIPES,recipeFrames,resolveRecipe,type RecipeId,type RecipeOptions,type RecipeOutfit} from '../../library/original/recipes';
import type {AnimationDrafts,AnimationPreviewJob} from '../shared/animation';
import {recipePreviewArguments} from '../../library/original/previewOptions';
import type {AnimationChoiceSummary} from '../shared/animation';
import {call,fmt} from './api';

type Props={project:string;scenes:Scene[];active?:string;toast:(message:string,level?:'info'|'error')=>void};
const outfits:RecipeOutfit[]=['original','laborer','craftsperson','traveler','court-1780s'];
const castLabels=['Brown bun','Short dark hair','Grey hair','Beard and glasses','Bald with glasses','Dark bun'];
export const Animations=({project,scenes,active,toast}:Props)=>{
  const [sceneId,setSceneId]=useState(active ?? scenes[0]?.id ?? '');
  const [recipeId,setRecipeId]=useState<RecipeId>('bank-review');
  const [options,setOptions]=useState<RecipeOptions>({});
  const [saved,setSaved]=useState<AnimationDrafts|null>(null);
  const [busy,setBusy]=useState(false),[error,setError]=useState('');
  const [dirty,setDirty]=useState(false);
  const [job,setJob]=useState<AnimationPreviewJob|null>(null);
  const [choices,setChoices]=useState<AnimationChoiceSummary[]>([]);
  const [reason,setReason]=useState('');
  const load=async()=>{
    setBusy(true);setError('');
    try {
      const [drafts,selections]=await Promise.all([call<AnimationDrafts>('GET',`/api/animation-drafts?project=${encodeURIComponent(project)}`),call<AnimationChoiceSummary[]>('GET',`/api/animation-choices?project=${encodeURIComponent(project)}`)]);
      setSaved(drafts);setChoices(selections);
    }
    catch(e){setError((e as Error).message);}finally{setBusy(false);}
  };
  useEffect(()=>{void load();},[project]);
  useEffect(()=>{
    let stopped=false;
    const poll=async()=>{
      try {const next=await call<AnimationPreviewJob|null>('GET',`/api/animation-preview?project=${encodeURIComponent(project)}`);if(!stopped)setJob(next);}
      catch(e){if(!stopped)setError((e as Error).message);}
    };
    void poll();
    const timer=setInterval(()=>void poll(),1000);
    return ()=>{stopped=true;clearInterval(timer);};
  },[project]);
  const {recipe,cast}=resolveRecipe(recipeId,0,options);
  const frames=recipeFrames(recipeId,options),duration=frames/30;
  const scene=scenes.find(s=>s.id===sceneId);
  const draft=saved?.drafts.find(d=>d.sceneId===sceneId);
  const singlePerformer=['write','carry','lift','sit','kneel','turn'].includes(recipe.action);
  const inputProps=useMemo(()=>({recipeId,options}),[recipeId,options]);
  const update=(next:Partial<RecipeOptions>)=>{try{const proposed={...options,...next};resolveRecipe(recipeId,0,proposed);setOptions(proposed);setDirty(true);setError('');}catch(e){setError((e as Error).message);}};
  const save=async()=>{
    if(!saved || !scene) return;
    setBusy(true);setError('');
    try {
      setSaved(await call<AnimationDrafts>('POST','/api/animation-drafts',{project,revision:saved.revision,sceneId,sceneFingerprint:saved.sceneFingerprints[sceneId],recipeId,options}));
      setDirty(false);toast(`Animation draft saved for ${sceneId}`);
    }catch(e){setError((e as Error).message);}finally{setBusy(false);}
  };
  const castControl=(index:0|1)=><select aria-label={`Character ${index+1}`} value={cast[index]} onChange={e=>{const next:[number,number]=[...cast];next[index]=Number(e.target.value);update({cast:next});}}>
    {ORIGINAL_CAST.map((_look,i)=><option key={i} value={i}>{i+1}. {castLabels[i]}</option>)}
  </select>;
  const outfitControl=(index:0|1)=><select aria-label={`Clothing ${index+1}`} value={recipe.outfits[index]} onChange={e=>{const next:[RecipeOutfit,RecipeOutfit]=[...recipe.outfits];next[index]=e.target.value as RecipeOutfit;update({outfits:next});}}>
    {outfits.map(outfit=><option key={outfit} value={outfit} disabled={recipe.environment==='salon' ? outfit!=='court-1780s' : outfit==='court-1780s' || index===0 && ((recipe.action==='sit' && outfit!=='laborer') || (recipe.action==='turn' && outfit!=='original'))}>{outfit==='original'?'Usual coat':outfit}</option>)}
  </select>;
  const command=`npm run animationpreview -- ${recipePreviewArguments(recipeId,options).join(' ')}`;
  const jobBusy=job?.state==='running' || job?.state==='cancelling';
  const matchesDraft=!!draft && JSON.stringify(recipePreviewArguments(draft.recipeId,draft.options))===JSON.stringify(recipePreviewArguments(recipeId,options));
  const previewAction=async(action:'start'|'stop'|'install'|'assign'|'restore')=>{
    setBusy(true);setError('');
    try {
      if(action==='start') setJob(await call<AnimationPreviewJob>('POST','/api/animation-preview',{project,sceneId,revision:saved?.revision}));
      if(action==='stop') setJob(await call<AnimationPreviewJob>('POST','/api/animation-preview/stop',{project}));
      if(action==='install') {
        const result=await call<{file:string}>('POST','/api/animation-preview/install',{project,id:job?.id});
        setJob(current=>current?{...current,installedFile:result.file}:null);
        toast('Clip installed in project assets. The video edit is unchanged.');
      }
      if(action==='assign') {
        await call('POST','/api/animation-preview/assign',{project,id:job?.id,reason});
        setJob(current=>current?{...current,assigned:true}:null);
        toast(`Animation applied to ${sceneId}; choice will survive rebuilds`);await load();
      }
      if(action==='restore') {
        await call('POST','/api/animation-choices/remove',{project,sceneId});
        toast(`Previous shot restored for ${sceneId}`);await load();
      }
    }catch(e){setError((e as Error).message);}finally{setBusy(false);}
  };
  return <div className="animation-workspace">
    <div className="animation-stage">
      <h2>Original animated scenes</h2>
      <p className="muted">Preview a reusable scene, save a draft, then render and apply a chosen clip to your shot.</p>
      <Player key={JSON.stringify(inputProps)} component={RecipeProof} inputProps={inputProps} compositionWidth={1600} compositionHeight={900} fps={30} durationInFrames={frames} controls style={{width:'100%',aspectRatio:'16/9'}}/>
      <p>{recipe.title} · {duration.toFixed(2)} seconds · {recipe.environment}</p>
      <p className="muted">{recipe.note}</p>
      {scene && <p className="muted">Chosen shot: {scene.id}, {fmt(scene.start)}–{fmt(scene.end)} ({(scene.end-scene.start).toFixed(2)} s). {Math.abs(scene.end-scene.start-duration)>.1?'Draft length differs from the shot; review timing before using it.':''}</p>}
      <details><summary>Regenerate this preview</summary><pre className="animation-command">{command}</pre><p className="muted">Shared source and all preview commands are indexed in docs/ANIMATION_CATALOG.md.</p></details>
      {job && <section className="animation-render-result" aria-label="Rendered animation preview">
        <h3>Rendered preview · {job.sceneId}</h3>
        <p>{job.recipeId} · {job.state}{jobBusy?` · ${Math.round(job.progress*100)}%`:''}</p>
        {jobBusy && <progress aria-label="Animation render progress" value={job.progress} max={1}/>}
        {job.note && <p role={job.state==='failed'?'alert':undefined}>{job.note}</p>}
        {job.state==='done' && <>
          <video key={job.id} controls preload="metadata" src={`/api/animation-preview/file?project=${encodeURIComponent(project)}&id=${job.id}`} style={{width:'100%'}}/>
          <p className="muted">Silent animation clip. Check its timing against narration before adding it to the edit.</p>
          <button disabled={busy || !saved || saved.readOnly || dirty || !matchesDraft || job.sceneId!==sceneId || draft?.updatedAt!==job.draftUpdatedAt || !!job.installedFile} onClick={()=>void previewAction('install')}>{job.installedFile?'Clip installed':'Install reviewed clip in project assets'}</button>
          {job.installedFile && <p className="muted animation-command">{job.installedFile} · ready for a deliberate plan edit.</p>}
          {job.installedFile && !job.assigned && job.sceneId===sceneId && <>
            <label className="animation-reason">What does this scene explain?<textarea value={reason} maxLength={1000} onChange={e=>setReason(e.target.value)} placeholder="Describe the action or relationship this shot communicates."/></label>
            <p className="muted">Applying replaces this shot's visual and keeps its narration and time boundaries. Old visual captions/effects are removed; the previous shot is retained for restore.</p>
            <button disabled={busy || !saved || saved.readOnly || dirty || !matchesDraft || reason.trim().length<10} onClick={()=>void previewAction('assign')}>Use installed clip for this shot</button>
          </>}
          {job.assigned && <p>Applied to the shot and saved for future rebuilds.</p>}
        </>}
      </section>}
    </div>
    <div className="animation-controls">
      <label>Shot<select value={sceneId} onChange={e=>setSceneId(e.target.value)}>{scenes.map(s=><option key={s.id} value={s.id}>{s.id} · {fmt(s.start)} · {s.note?.slice(0,65) || s.layout}</option>)}</select></label>
      <label>Scene recipe<select value={recipeId} onChange={e=>{setRecipeId(e.target.value as RecipeId);setOptions({});setDirty(true);}}>{Object.entries(SCENE_RECIPES).map(([id,r])=><option key={id} value={id}>{r.title} · {r.environment}</option>)}</select></label>
      <div className="animation-pair"><label>Character 1{castControl(0)}</label><label>Clothing 1{outfitControl(0)}</label></div>
      {!singlePerformer && <div className="animation-pair"><label>Character 2{castControl(1)}</label><label>Clothing 2{outfitControl(1)}</label></div>}
      {singlePerformer && <p className="muted">This action uses character 1 only.</p>}
      {recipe.action==='queue' && <p className="muted">Five original actors wait if the forward lane is occupied. The cast and clothing pair seed the group.</p>}
      {recipe.action==='walk-crowd' && <p className="muted">The cast and clothing pair seed ten original actors on two separate paths. This is scheduled traffic, with no reactive obstacle avoidance.</p>}
      {recipe.action==='gather' && <p className="muted">The cast and clothing pair seed this18-person symbolic ensemble; it uses six recurring original profiles.</p>}
      <label>Framing<select value={recipe.framing} onChange={e=>update({framing:e.target.value as 'wide'|'edited'})}><option value="wide">Wide shot</option><option value="edited" disabled={['carry','gather','sit','kneel','walk-crowd','turn','greet','queue'].includes(recipe.action)}>Wide and detail cuts</option></select></label>
      <label>Action speed · {(options.speed ?? 1).toFixed(2)}×<input aria-label="Action speed" type="range" min="0.5" max="2" step="0.05" value={options.speed ?? 1} onChange={e=>update({speed:Number(e.target.value)})}/></label>
      <label>Start delay · {(options.delay ?? 0).toFixed(2)} s<input aria-label="Start delay" type="range" min="0" max="3" step="0.05" value={options.delay ?? 0} onChange={e=>update({delay:Number(e.target.value)})}/></label>
      {error && <p role="alert" className="animation-error">{error}</p>}
      {saved?.readOnly && <p>Delivered video: drafts are read-only.</p>}
      <button onClick={save} disabled={busy || !saved || saved.readOnly || !scene}>{busy?'Working…':'Save draft for this shot'}</button>
      <button onClick={()=>void previewAction('start')} disabled={busy || jobBusy || !saved || saved.readOnly || dirty || !matchesDraft}>Render saved draft preview</button>
      {jobBusy && <button className="ghost" disabled={busy || job?.state==='cancelling'} onClick={()=>void previewAction('stop')}>Stop preview render</button>}
      <div className="row"><button className="ghost" disabled={busy} onClick={load}>Reload saved drafts</button>{draft && <button className="ghost" onClick={()=>{setRecipeId(draft.recipeId as RecipeId);setOptions(draft.options);setDirty(false);}}>Load saved draft</button>}</div>
      <p className="muted">{dirty?'Unsaved controls. ':''}{draft?`Saved ${new Date(draft.updatedAt).toLocaleString()}. `:'No draft saved for this shot. '}{draft && draft.sceneFingerprint!==saved?.sceneFingerprints[sceneId]?'The shot changed since this draft; review it before reuse.':''}</p>
      {choices.some(c=>c.sceneId===sceneId) && <section>
        <p>Original animation is assigned to this shot. The saved choice will be checked during rebuilds.</p>
        <button className="ghost" disabled={busy || !saved || saved.readOnly} onClick={()=>void previewAction('restore')}>Restore previous shot</button>
      </section>}
    </div>
  </div>;
};
