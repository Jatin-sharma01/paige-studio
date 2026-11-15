export type MetadataDraft={titles:string[];selected:number;description:string;tags:string[];thumbnailPromise:string;sourceNotes:string;includeChapters:boolean};
export type MetadataState={revision:string;sourceVersion:string;stale:boolean;readOnly:boolean;draft:MetadataDraft;checks:string[];chapterChecks:string[];chapters:{time:string;title:string;seconds:number}[]};
// YouTube Help9884579, checked11November2026. Never invent/shift markers to fit.
export function chapterChecks(chapters:{seconds:number}[],duration:number):string[] {
  const notes=[];
  if(chapters.length<3)notes.push('Chapters: at least three timestamps are required.');
  if(chapters[0]?.seconds!==0)notes.push('Chapters: the first timestamp must start at00:00.');
  if(chapters.some((c,i)=>(chapters[i+1]?.seconds ?? Math.floor(duration))-c.seconds<10))notes.push('Chapters: timestamps must increase with at least10seconds per chapter, including the last.');
  return notes;
}
export function validateMetadata(raw:unknown):MetadataDraft {
  if(!raw || typeof raw!=='object' || Array.isArray(raw))throw new Error('Expected metadata fields');
  const d=raw as MetadataDraft;
  if(Object.keys(d).some(k=>!['titles','selected','description','tags','thumbnailPromise','sourceNotes','includeChapters'].includes(k)))throw new Error('Unknown metadata field');
  if(!Array.isArray(d.titles) || !d.titles.length || d.titles.length>12 || d.titles.some(t=>typeof t!=='string' || !t.trim() || t.length>100 || /[\r\n\x00-\x1f]/.test(t)))throw new Error('Use1–12 title candidates, each1–100 characters');
  if(!Number.isInteger(d.selected) || d.selected<0 || d.selected>=d.titles.length)throw new Error('Select an existing title');
  if(typeof d.description!=='string' || d.description.length>5000 || typeof d.thumbnailPromise!=='string' || d.thumbnailPromise.length>400 || typeof d.sourceNotes!=='string' || d.sourceNotes.length>10000 || typeof d.includeChapters!=='boolean')throw new Error('Invalid description, thumbnail promise or source notes');
  if(!Array.isArray(d.tags) || d.tags.length>50 || d.tags.some(t=>typeof t!=='string' || t.length>64 || /[\r\n\x00-\x1f]/.test(t)))throw new Error('Use up to50 short tags, one per line');
  const tags=[...new Set(d.tags.map(t=>t.trim()).filter(Boolean))];
  if(tags.join(', ').length>500)throw new Error('Keep the tag list under500 characters');
  return {...d,titles:d.titles.map(t=>t.trim()),tags};
}
export function metadataChecks(d:MetadataDraft):string[] {
  const notes=[];
  if(!d.description.trim())notes.push('Write a description that explains the actual video.');
  if(!d.thumbnailPromise.trim())notes.push('Record how the chosen title and thumbnail make one supported promise.');
  if(!d.sourceNotes.trim())notes.push('Record the source/script passages supporting the packaging claims.');
  if(new Set(d.titles.map(t=>t.toLowerCase())).size<d.titles.length)notes.push('Some title candidates repeat; develop distinct angles.');
  if(/\[VERIFY\]|\[TODO\]|\{\{/i.test(d.titles.join(' ')+' '+d.description))notes.push('Resolve verification/placeholders before exporting.');
  return notes;
}
