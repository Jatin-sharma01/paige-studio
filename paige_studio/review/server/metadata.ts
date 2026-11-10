import {withProjectWrite} from '../../cli/projectWrite';
import {createHash,randomUUID} from 'node:crypto';
import {existsSync,mkdirSync,readFileSync,renameSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {groupChapters,timeLabel} from '../shared/timeline';
import {chapterChecks,metadataChecks,validateMetadata,type MetadataDraft,type MetadataState} from '../shared/metadata';
import type {EpisodeProps} from '../../engine/src/schema';

export class MetadataConflict extends Error {constructor(message:string,public status=409){super(message);}}
const digest=(text:string)=>createHash('sha256').update(text).digest('hex');
export function readMetadata(dir:string):MetadataState {
  const scenes=readFileSync(join(dir,'scenes.json'),'utf8'),episode=JSON.parse(scenes) as EpisodeProps;
  const script=existsSync(join(dir,'script.md'))?readFileSync(join(dir,'script.md'),'utf8'):'';
  const sourceVersion=digest(JSON.stringify([scenes,script]));
  const path=join(dir,'review/metadata.json'),raw=existsSync(path)?readFileSync(path,'utf8'):'';
  const saved=raw?JSON.parse(raw):null;
  if(saved && (saved.version!==1 || typeof saved.sourceVersion!=='string'))throw new Error('Unsupported metadata file; inspect it before editing');
  const draft:MetadataDraft=saved?validateMetadata(saved.draft):{titles:[episode.title ?? 'Untitled video'],selected:0,description:'',tags:[],thumbnailPromise:'',sourceNotes:'',includeChapters:true};
  const release=join(dir,'release.json');
  const chapters=groupChapters(episode.scenes).map(g=>({time:g.scenes[0].start===0?'00:00':timeLabel(g.scenes[0].start),title:g.title,seconds:Math.floor(g.scenes[0].start)}));
  const chapterIssues=chapterChecks(chapters,Math.max(0,...episode.scenes.map(s=>s.end)));
  return {revision:digest(raw),sourceVersion,stale:!!saved && saved.sourceVersion!==sourceVersion,readOnly:existsSync(release) && JSON.parse(readFileSync(release,'utf8')).delivery?.state==='delivered',draft,checks:metadataChecks(draft),chapterChecks:chapterIssues,chapters};
}
export function saveMetadata(dir:string,input:{revision:string;sourceVersion:string;draft:unknown}) {return withProjectWrite(dir,()=>saveMetadataUnlocked(dir,input));}
function saveMetadataUnlocked(dir:string,input:{revision:string;sourceVersion:string;draft:unknown}) {
  const state=readMetadata(dir);
  if(state.readOnly)throw new MetadataConflict('Delivered project is frozen',423);
  if(input.revision!==state.revision || input.sourceVersion!==state.sourceVersion)throw new MetadataConflict('Metadata or script/scenes changed. Reload before saving.');
  const draft=validateMetadata(input.draft),folder=join(dir,'review');mkdirSync(folder,{recursive:true});
  const temporary=join(folder,`.metadata-${randomUUID()}.tmp`);
  writeFileSync(temporary,JSON.stringify({version:1,sourceVersion:state.sourceVersion,draft},null,2)+'\n','utf8');renameSync(temporary,join(folder,'metadata.json'));
  return readMetadata(dir);
}
export function exportMetadata(dir:string,revision:string):string {
  const state=readMetadata(dir),d=state.draft;
  if(state.stale || state.revision!==revision)throw new MetadataConflict('Saved metadata is stale; review and save it before export');
  if(!d.description.trim() || /\[VERIFY\]|\[TODO\]|\{\{/i.test(d.titles.join(' ')+' '+d.description))throw new Error('Complete the description and resolve verification markers before export');
  if(d.includeChapters && state.chapterChecks.length)throw new Error(state.chapterChecks.join(' ')+' Review the scene markers or export without chapters.');
  const chapters=d.includeChapters?'\n\nChapters\n'+state.chapters.map(c=>`${c.time} ${c.title}`).join('\n'):'';
  if((d.description.trim()+chapters).length>5000)throw new Error('Description including chapters exceeds5000characters');
  return `# Title\n\n${d.titles[d.selected]}\n\n# Description\n\n${d.description.trim()}${chapters}\n\n# Tags\n\n${d.tags.join(', ')}\n`;
}
