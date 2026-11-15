import {createHash} from 'node:crypto';
import {existsSync,mkdirSync,readFileSync,realpathSync} from 'node:fs';
import {isAbsolute,join,relative} from 'node:path';
import {isDeepStrictEqual} from 'node:util';
import {withProjectWrite,atomicText} from '../../cli/projectWrite';
import {adviseBeat,type SceneFamily} from '../../library/original/sceneChoice';
import {sceneFamily,visualFiles,type PlanningInput} from '../../library/planning/scenePlan';
import {checkProject} from '../../rules/check/check';
import type {EpisodeProps,Scene} from '../../engine/src/schema';
export class PlanningConflict extends Error{constructor(message:string,public status=409){super(message);}}
const hash=(v:string|Buffer)=>createHash('sha256').update(v).digest('hex');
const bytes=(dir:string,path:string)=>existsSync(join(dir,path))?readFileSync(join(dir,path)):Buffer.from('');
const file=(dir:string)=>join(dir,'review/scene_plan.json');
type Choice={sceneId:string;baseScene:Scene;appliedScene:Scene;intent:PlanningInput['intent'];family:SceneFamily;reason:string;assetHashes:Record<string,string>};
export function planningSource(dir:string,episode:EpisodeProps) {
  const number=(n:number)=>{const b=Buffer.alloc(8);b.writeDoubleBE(n===0?0:n);return b.toString('hex');};
  const spans=JSON.stringify(episode.scenes.map(s=>[s.id,number(s.start),number(s.end)]));
  const words=typeof episode.words==='string'?bytes(dir,episode.words):Buffer.from(JSON.stringify((episode.words ?? []).map(w=>[w.word,number(w.start),number(w.end)])));
  return hash(Buffer.concat([bytes(dir,'script.md'),Buffer.from('\0'),words,Buffer.from('\0'+(episode.audio ?? '')+'\0'+spans)]));
}
export function readScenePlan(dir:string) {
  const episode=JSON.parse(readFileSync(join(dir,'scenes.json'),'utf8')) as EpisodeProps,raw=existsSync(file(dir))?readFileSync(file(dir),'utf8'):'';
  const data=raw?JSON.parse(raw):{version:1,choices:[]};
  if(data.version!==1 || !Array.isArray(data.choices))throw new Error('Invalid scene planning file; preserve it for inspection');
  const release=join(dir,'release.json');
  return {revision:hash(raw),sourceVersion:planningSource(dir,episode),stale:!!raw && data.sourceVersion!==planningSource(dir,episode),readOnly:existsSync(release) && JSON.parse(readFileSync(release,'utf8')).delivery?.state==='delivered',choices:data.choices as Choice[],episode};
}
export function evaluatePlanning(dir:string,input:PlanningInput) {
  const state=readScenePlan(dir),base=state.episode.scenes.find(s=>s.id===input.sceneId);
  if(!base || input.intent?.id!==base.id || !Array.isArray(input.proposals) || !input.proposals.length || input.proposals.length>12)throw new Error('Choose an existing scene and1–12 proposals for the same intent ID');
  const indexFile=join(dir,'assets/index.json'),index=existsSync(indexFile)?JSON.parse(readFileSync(indexFile,'utf8')).assets ?? []:[];
  const licenses=new Set(['public-domain','cc0','us-government','no-known-restrictions','cc-by','cc-by-sa','owner-provided','ai-generated','own-work']);
  const root=realpathSync(dir);
  const prior=state.episode.scenes.slice(Math.max(0,state.episode.scenes.indexOf(base)-2),state.episode.scenes.indexOf(base));
  const results=input.proposals.map((proposal,i)=>{
    const problems:string[]=[],scene=proposal.scene;
    if(!scene || scene.id!==base.id || scene.start!==base.start || scene.end!==base.end)throw new Error('Proposal IDs and narration boundaries must match the existing shot');
    if(scene.chapterTitle!==base.chapterTitle)throw new Error('Visual proposals must preserve the chapter title.');
    if(typeof proposal.reason!=='string' || proposal.reason.trim().length<10 || proposal.reason.length>1000)throw new Error('Explain the visual purpose in10–1000 characters');
    if(scene.layout==='stage' && scene.characters?.length && !scene.originalStage)problems.push('New actor proposals must use our original characters.');
    const assetHashes:Record<string,string>={};
    for(const path of visualFiles(scene)) {
      if(path.split('/').some(p=>p==='..' || p==='.') || /placeholder/i.test(path) || !existsSync(join(dir,path))){problems.push(`Missing/placeholder/outside media: ${path}`);continue;}
      const rel=relative(root,realpathSync(join(dir,path)));
      if(isAbsolute(rel) || rel.startsWith('..')){problems.push(`Media resolves outside project: ${path}`);continue;}
      if(!index.some((a:{file:string;license:string})=>a.file===path && licenses.has(a.license))){problems.push(`Media licence/provenance is not registered: ${path}`);continue;}
      if(input.intent.evidence!=='illustration' && index.some((a:{file:string;license:string})=>a.file===path && a.license==='ai-generated'))problems.push(`Generated media cannot provide the requested primary historical evidence: ${path}`);
      assetHashes[path]=hash(readFileSync(join(dir,path)));
    }
    const family=sceneFamily(scene);
    const available:SceneFamily[]=problems.length?[]:[family];
    const advice=adviseBeat({...input.intent,available,authoredAnimationAvailable:family==='animated-action' && !problems.length,previousFamilies:prior.map(sceneFamily)});
    const status=advice.choices.find(c=>c.family===family);
    if(status?.status!=='ready')problems.push(status?.reason ?? 'Proposal family does not serve this visual intent.');
    const episode={...state.episode,scenes:state.episode.scenes.map(s=>s.id===base.id?scene:s)};
    const issues=checkProject('planning_preview',{episode,dir}).filter(i=>!i.scene || i.scene===scene.id);
    for(const issue of issues.filter(i=>i.level==='error'))problems.push(`${issue.rule}: ${issue.msg}`);
    const repeats=prior.filter(s=>s.template===scene.template).length;
    return {index:i,family,ready:!problems.length,problems,warnings:[...advice.warnings,...issues.filter(i=>i.level==='warn').map(i=>`${i.rule}: ${i.msg}`)],priority:advice.choices.findIndex(c=>c.family===family),repeats,assetHashes,proposal};
  });
  const ranked=results.filter(r=>r.ready).sort((a,b)=>a.priority-b.priority || a.repeats-b.repeats || a.index-b.index);
  const selected=input.pick===undefined?ranked[0]:results.find(r=>r.index===input.pick && r.ready);
  return {state,base,results,selected};
}
export function resetScenePlan(dir:string,input:{revision:string;sourceVersion:string}) {
  return withProjectWrite(dir,()=>{
    const state=readScenePlan(dir);
    if(state.readOnly)throw new PlanningConflict('Delivered project is frozen',423);
    if(input.revision!==state.revision || input.sourceVersion!==state.sourceVersion)throw new PlanningConflict('Planning source changed');
    const history=join(dir,'review/scene_plan_history');mkdirSync(history,{recursive:true});
    if(existsSync(file(dir)))atomicText(join(history,`${state.revision}.json`),readFileSync(file(dir),'utf8'));
    atomicText(file(dir),JSON.stringify({version:1,sourceVersion:state.sourceVersion,choices:[]},null,2)+'\n');return readScenePlan(dir);
  });
}
export function saveScenePlan(dir:string,input:PlanningInput & {revision:string;sourceVersion:string}) {
  return withProjectWrite(dir,()=>{
    const evaluation=evaluatePlanning(dir,input),{state,base,selected}=evaluation;
    if(state.readOnly)throw new PlanningConflict('Delivered project is frozen',423);
    if(state.revision!==input.revision || state.sourceVersion!==input.sourceVersion || state.stale)throw new PlanningConflict('Script, timing or scene plan changed. Refresh/rebase before choosing.');
    if(!selected)throw new Error('No ready proposal; resolve the reported evidence, source or validation dependencies');
    const previous=state.choices.find(c=>c.sceneId===base.id);
    const visual=({chapterTitle: _title,...scene}:Scene)=>scene;
    if(previous && !isDeepStrictEqual(visual(base),visual(previous.baseScene)) && !isDeepStrictEqual(visual(base),visual(previous.appliedScene)))throw new PlanningConflict('This scene was edited after the planning choice. Preserve those edits.');
    const baseScene=previous?{...previous.baseScene,chapterTitle:base.chapterTitle}:base;
    const choice:Choice={sceneId:base.id,baseScene,appliedScene:selected.proposal.scene,intent:input.intent,family:selected.family,reason:selected.proposal.reason,assetHashes:selected.assetHashes};
    mkdirSync(join(dir,'review'),{recursive:true});atomicText(file(dir),JSON.stringify({version:1,sourceVersion:state.sourceVersion,choices:state.choices.filter(c=>c.sceneId!==base.id).concat(choice)},null,2)+'\n');
    return {...readScenePlan(dir),evaluation:{results:evaluation.results,selected:selected.index}};
  });
}
