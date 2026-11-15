import {existsSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve,join,sep} from 'node:path';
import {menuNames,scaffold,type References} from '../engine/src/history/scaffold';
import {compileBeats,shotMix} from '../engine/src/history/beats';
import {qualityGates,gateTable} from '../engine/src/history/gates';
const project=process.argv[2];if(!project||!/^[\w-]+$/.test(project))throw new Error('Usage: npm run scaffold -- project');
const dir=resolve('projects',project),source=JSON.parse(readFileSync(join(dir,'beats.json'),'utf8'));
const words=JSON.parse(readFileSync(join(dir,source.words),'utf8')),script=readFileSync(join(dir,'script.md'),'utf8');
const allowed=menuNames(readFileSync('ENGINE_MENU.md','utf8'));
const pins:NonNullable<References['pins']>=[];
for(const row of source.shots){
  for(const pin of row.pins??[]){
    if(typeof pin.label==='string' && Array.isArray(pin.place) && !pins.some(p=>p.label===pin.label))
      pins.push({label:pin.label,place:pin.place,terrain:typeof row.terrain==='string' && source.terrains?.[row.terrain]?row.terrain:undefined});
  }
}
const ledger=join(dir,'assets','index.json');
const pictures:NonNullable<References['pictures']>=[];
const assets=existsSync(ledger)?JSON.parse(readFileSync(ledger,'utf8')).assets:[];
for(const asset of assets){
  const name=/^([A-Z][\w.’'-]+ [A-Z][\w.’'-]+) (?:official )?portrait/i.exec(asset.title??'');
  if(name && asset.file.startsWith('assets/images/') && !asset.file.includes('placeholder') &&
     asset.source && asset.license && existsSync(join(dir,asset.file)))
    pictures.push({subject:name[1],file:asset.file,source:asset.source});
}

for(const row of source.shots){
  if(row.kind!=='photo' || !row.from || !row.file || /placeholder/i.test(row.file))continue;
  const asset=assets.find((a:{file:string})=>a.file===row.file);
  const original=assets.find((a:{file:string})=>a.file===asset?.made_from)??asset;
  if(original?.source && original.license && existsSync(join(dir,row.file)))
    pictures.push({subject:row.from,file:row.file,source:original.source});
}
const settings:NonNullable<References['settings']>=[];
for(const row of source.shots){
  const set=typeof row.set==='string'?source.sets?.[row.set]:row.set;
  if(row.template==='scene' && row.from && set?.kind && !['exterior','interior'].includes(set.kind))
    settings.push({phrase:row.from,kind:set.kind});
}
const result=scaffold(script,words,allowed,{pins,pictures,settings,terrains:source.terrains});
if(Object.keys(result.standins).length)result.sheet.standins=result.standins;
result.sheet.words=source.words;result.sheet.audio=source.audio;result.sheet.terrains=source.terrains;
const out=resolve('out/history_format/scaffold',project);if(!out.startsWith(resolve('out')+sep))throw new Error('Output must stay in out/');mkdirSync(out,{recursive:true});
const compiled=compileBeats(result.sheet,words);
writeFileSync(join(out,'beats_draft.json'),JSON.stringify(result.sheet,null,2)+'\n');writeFileSync(join(out,'standins_draft.json'),JSON.stringify(result.standins,null,2)+'\n');
writeFileSync(join(out,'beats_draft_pictures.md'),'# Draft picture requests\n\n'+result.requests.join('\n')+'\n');
// Cast needed: named real people with no look of their own, by number of shots. N or more shots (default 3) is the drawing list.
const minShots=Number(process.env.CAST_MIN??3);
const need=result.castNeeded.filter(c=>c.count>=minShots);
writeFileSync(join(out,'cast_needed.json'),JSON.stringify(need,null,2)+'\n');
writeFileSync(join(out,'cast_needed.md'),`# Cast needed (${project})\n\nNamed real people in ${minShots} or more shots with no look of their own, most shots first. Until a look is drawn they stand in as a plain suit with a name tag.\n\n`+need.map(c=>`- ${c.name}${c.office?' ('+c.office+')':''}: ${c.count} shots (${c.shots.slice(0,12).join(', ')}${c.shots.length>12?', ...':''})`).join('\n')+'\n');
// Shots the human review pass should open first, with the reason.
const weak=(result.sheet.shots as unknown as {needsReview?:boolean;reviewReason?:string;note?:string}[]).flatMap((r,i)=>r.needsReview?[`- Shot ${i+1} (${compiled.shots[i]?.dur?.toFixed(1)} s): ${r.reviewReason}\n  "${(r.note??'').slice(0,140)}"`]:[]);
writeFileSync(join(out,'needs_review.md'),`# Shots to review first (${project}): ${weak.length} of ${result.sheet.shots.length}\n\n`+weak.join('\n')+'\n');
writeFileSync(join(out,'dress_report.json'),JSON.stringify(result.dressed,null,1)+'\n');
writeFileSync(join(out,'source_spans.json'),JSON.stringify(result.sources,null,2));
// The sound cue sheet omits silent pose and lettering changes. Include those
// rendered events when measuring the draft, without altering the sound cues.
const visible=compiled.shots.flatMap((shot,i)=>{
  const events=[...(shot.tags??[]),...(shot.template==='studio'?shot.poses??[]:[])];
  return events.map(event=>({t:compiled.starts[i]+event.at,kind:'visible',shot:i+1}));
});
const st2=result.stats as unknown as {wrongSets:number[];sceneCount:number;carried:number;split:number};
const over12=compiled.shots.map((sh,i)=>[i+1,sh.dur??0] as const).filter(([,d])=>d>12);
const flagged=(result.sheet.shots as unknown as {needsReview?:boolean}[]).filter(r=>r.needsReview).length;
const measures=`Flagged for review: ${flagged} of ${result.sheet.shots.length} (${(100*flagged/result.sheet.shots.length).toFixed(1)}%)
Scenes carried over from neighbours (same scene): ${st2.carried}
Wrong-set measure: ${st2.wrongSets.length} of ${st2.sceneCount} scenes (${(100*st2.wrongSets.length/Math.max(1,st2.sceneCount)).toFixed(1)}%) have a set with no support in their own words or the 2 shots either side: shots ${st2.wrongSets.slice(0,40).join(', ')}${st2.wrongSets.length>40?', ...':''}
Shots over 12 s: ${over12.length}${over12.length?' ('+over12.map(([n,d])=>n+':'+d.toFixed(1)+'s').join(', ')+')':''}`;
const report=`Draft only: ${result.sheet.shots.length} shots; ${result.sheet.shots.filter(r=>r.verify).length} verify flags; ${compiled.errors.length} compiler errors.\n\n${shotMix(compiled.shots).table.join('\n')}\n\n${gateTable(qualityGates({...compiled,cues:[...compiled.cues,...visible]}).filter(g=>g.name.startsWith('Rhythm')))}\n\n${measures}\n\n${compiled.errors.join('\n')}`;
writeFileSync(join(out,'draft_report.md'),report);console.log(report);
