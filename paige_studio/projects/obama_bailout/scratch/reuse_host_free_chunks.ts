import {existsSync,linkSync,readFileSync,writeFileSync} from 'node:fs';
import {loadProps} from '../../../cli/project';
import {planChunks} from '../../../cli/chunkcache';
import type {EpisodeProps,Scene} from '../../../engine/src/schema';
const project='obama_bailout';
const out='out/obama_bailout/final_edit';
const final=loadProps(project);
const old=JSON.parse(readFileSync(out+'/pre_host.props.json','utf8')) as EpisodeProps;
if(final.hostArt!=='original' || old.hostArt) throw new Error('Expected a classic-to-original host migration');
const {hostArt: _oldArt,scenes: _oldScenes,...oldGlobal}=old;
const {hostArt: _newArt,scenes: _newScenes,...newGlobal}=final;
const stable=(value:object)=>JSON.stringify(Object.entries(value).sort(([a],[b])=>a.localeCompare(b)));
if(stable(oldGlobal)!==stable(newGlobal)) throw new Error('A global property besides host art changed');
const fps=final.fps ?? 30;
const end=Math.ceil(Math.max(...final.scenes.map(s=>s.end))*fps);
const prev=planChunks(project,old,end);
const next=planChunks(project,final,end);
const proof=[];
for(const chunk of next){
  const source=prev.find(c=>c.from===chunk.from && c.to===chunk.to);
  if(!source || !existsSync(source.file)) continue;
  // Keep a conservative two-second guard for outgoing transition overlap.
  const near=(s:Scene)=>Math.round(s.start*fps)<=chunk.to && Math.round(s.end*fps)+2*fps>=chunk.from;
  const scenes=final.scenes.filter(near);
  if(JSON.stringify(scenes)!==JSON.stringify(old.scenes.filter(near))) continue;
  if(scenes.some(s=>s.layout==='host'||((s.layout==='full'||s.layout==='kinetic')&&s.host)))continue;
  if(process.argv.includes('--apply') && !existsSync(chunk.file))linkSync(source.file,chunk.file);
  proof.push({from:chunk.from,to:chunk.to,source:source.file,output:chunk.file});
}
writeFileSync(out+'/host_cache_reuse.json',JSON.stringify(proof,null,2));
console.log(proof.length,'host-free chunks eligible from this exact engine and identical scene windows.',
  proof.reduce((sum,c)=>sum+c.to-c.from+1,0),'frames');
