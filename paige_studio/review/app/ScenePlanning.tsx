import {useEffect,useState} from 'react';
import {Thumbnail} from '@remotion/player';
import {Episode} from '../../engine/src/Episode';
import type {Scene} from '../../engine/src/schema';
import type {ReviewState} from '../shared/types';
import type {BeatIntent} from '../../library/original/sceneChoice';
import type {SceneProposal} from '../../library/planning/scenePlan';
import {call} from './api';
type PlanState={revision:string;sourceVersion:string;stale:boolean;readOnly:boolean;choices:{sceneId:string;family:string;reason:string}[]};
type Evaluation={selected?:{index:number};results:{index:number;family:string;ready:boolean;problems:string[];warnings:string[];proposal:SceneProposal}[]};
const purposes=['prove-document','explain-mechanism','compare-quantity','spatial-change','show-human-action','emphasis'];
const proposal=(scene:Scene)=>JSON.stringify([{scene,reason:'Keep the authored visual if it serves this beat and has suitable evidence.'}],null,2);

export const ScenePlanning=({state}:{state:ReviewState})=>{
  const scenes=state.props?.scenes ?? [],first=scenes[0];
  const [saved,setSaved]=useState<PlanState>(),[sceneId,setSceneId]=useState(first?.id ?? ''),[text,setText]=useState(first?proposal(first):'[]'),[purpose,setPurpose]=useState<BeatIntent['purpose']>('explain-mechanism'),[evidence,setEvidence]=useState<BeatIntent['evidence']>('illustration'),[verified,setVerified]=useState(false),[sources,setSources]=useState(''),[note,setNote]=useState(''),[error,setError]=useState(''),[evaluation,setEvaluation]=useState<Evaluation>(),[pick,setPick]=useState<number>(),[busy,setBusy]=useState(false);
  const load=async()=>{try{setSaved(await call<PlanState>('GET',`/api/scene-plan?project=${encodeURIComponent(state.name)}`));setError('');}catch(e){setError((e as Error).message);}};
  useEffect(()=>{let active=true;call<PlanState>('GET',`/api/scene-plan?project=${encodeURIComponent(state.name)}`).then(d=>{if(active)setSaved(d);}).catch(e=>{if(active)setError(e.message);});return ()=>{active=false;};},[state.name]);
  const invalidate=()=>{setEvaluation(undefined);setPick(undefined);};
  const input=()=>({sceneId,intent:{id:sceneId,purpose,evidence,sourceVerified:verified,available:[],sourceRefs:sources.split('\n').map(s=>s.trim()).filter(Boolean),note},proposals:JSON.parse(text) as SceneProposal[],pick});
  const evaluate=async()=>{setBusy(true);try{const result=await call<Evaluation>('POST','/api/scene-plan/evaluate',{project:state.name,...input()});setEvaluation(result);setPick(result.selected?.index);setError('');}catch(e){setError((e as Error).message);}finally{setBusy(false);}};
  const queue=async()=>{if(!saved)return;setBusy(true);try{setSaved(await call<PlanState>('POST','/api/scene-plan',{project:state.name,...input(),revision:saved.revision,sourceVersion:saved.sourceVersion}));setError('Queued for the next builder rebuild. The current episode has not changed.');}catch(e){setError((e as Error).message);}finally{setBusy(false);}};
  const current=scenes.find(s=>s.id===sceneId),selected=evaluation?.results.find(r=>r.index===pick && r.ready)?.proposal.scene;
  const preview=(scene:Scene)=>state.props?<Thumbnail component={Episode} inputProps={{...state.props,scenes:scenes.map(s=>s.id===scene.id?scene:s)}} compositionWidth={1920} compositionHeight={1080} fps={state.props.fps ?? 30} durationInFrames={Math.max(1,Math.round(Math.max(...scenes.map(s=>s.end))*(state.props.fps ?? 30)))} frameToDisplay={Math.round((scene.start+Math.min(.6,(scene.end-scene.start)/2))*(state.props.fps ?? 30))} style={{width:'100%',aspectRatio:'16 / 9'}}/>:null;
  return <div className="planning-workspace"><div className="row"><h2>Scene planning</h2><span className="spacer"/><button className="ghost" disabled={busy} onClick={load}>Refresh source</button></div><p className="muted">Choose what the beat must communicate, then compare authored visual proposals. Availability comes from the proposed scene and registered files. Source verification remains an editorial declaration.</p>
    {error?<p role="status">{error}</p>:null}{saved?.stale?<p>Planning source changed. Build a fresh base with planning disabled, then archive/reset the old choices before reauthoring.</p>:null}
    <div className="planning-grid"><fieldset disabled={busy || saved?.readOnly}>
      <label>Shot<select value={sceneId} onChange={e=>{setSceneId(e.target.value);setText(proposal(scenes.find(s=>s.id===e.target.value)!));invalidate();}}>{scenes.map(s=><option key={s.id} value={s.id}>{s.id} · {s.note?.slice(0,70) || s.layout}</option>)}</select></label>
      <label>Visual purpose<select value={purpose} onChange={e=>{setPurpose(e.target.value as BeatIntent['purpose']);invalidate();}}>{purposes.map(p=><option key={p}>{p}</option>)}</select></label>
      <label>Required evidence<select value={evidence} onChange={e=>{setEvidence(e.target.value as BeatIntent['evidence']);invalidate();}}>{['illustration','document','event','data','geography'].map(e=><option key={e}>{e}</option>)}</select></label>
      <label><input type="checkbox" checked={verified} onChange={e=>{setVerified(e.target.checked);invalidate();}}/> Source claim verified by the author</label>
      <label>Source links · one per line<textarea rows={3} value={sources} onChange={e=>{setSources(e.target.value);invalidate();}}/></label>
      <label>What viewers must understand<textarea rows={3} value={note} onChange={e=>{setNote(e.target.value);invalidate();}}/></label>
      <details><summary>Author visual proposals · advanced / agent inputs</summary><p className="muted">An array of scene/reason objects using existing templates and fields. Keep the same shot ID and narration bounds. Use Scene templates for purpose, limits and required inputs.</p><textarea className="mono" rows={18} value={text} onChange={e=>{setText(e.target.value);invalidate();}}/></details>
      <div className="row"><button disabled={busy || !saved} onClick={evaluate}>Evaluate proposals</button><button className="ghost" disabled={busy || !saved || saved.readOnly || saved.stale || pick===undefined || !evaluation} onClick={queue}>Queue selected visual</button></div>
    </fieldset><section>
      <div className="planning-previews"><div><h3>Current</h3>{current?preview(current):null}</div><div><h3>Selected ready proposal</h3>{selected?preview(selected):<p className="muted">Evaluate a proposal first.</p>}</div></div>
      {evaluation?.results.map(r=><div className="planning-result" key={r.index}><label><input type="radio" name="planning-choice" checked={pick===r.index} disabled={!r.ready} onChange={()=>setPick(r.index)}/> Proposal{r.index+1} · {r.family} · {r.ready?'ready':'blocked/support only'}</label><p>{r.proposal.reason}</p>{[...r.problems,...r.warnings].map((p,i)=><p className="muted" key={i}>{p}</p>)}</div>)}
      <h3>Queued choices · {saved?.choices.length ?? 0}</h3>{saved?.choices.map(c=><p key={c.sceneId}><b>{c.sceneId} · {c.family}</b> · {c.reason}</p>)}
      <button className="ghost small" disabled={busy || !saved || saved.readOnly || !saved.choices.length} onClick={async()=>{if(!saved)return;try{setSaved(await call<PlanState>('POST','/api/scene-plan/reset',{project:state.name,revision:saved.revision,sourceVersion:saved.sourceVersion}));invalidate();setError('Old choices archived. No episode scenes or media were deleted.');}catch(e){setError((e as Error).message);}}}>Archive choices & reset</button>
    </section></div>
  </div>;
};
