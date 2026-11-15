import {spawnSync} from 'node:child_process';
import {readFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';

export type Credit = {file:string; source?:string; license?:string; credit?:string};
export function creditCheck(entry?:Credit):string|undefined {
  if (!entry) return 'picture has no entry in assets/index.json';
  if (!entry.license?.trim()) return 'asset ledger is missing the licence';
  if (!entry.source?.trim() && !['owner-provided','ai-generated','own-work'].includes(entry.license)) return 'asset ledger is missing the source';
  if (entry.license.startsWith('cc-by') && !entry.credit?.trim()) return 'asset ledger is missing the required attribution';
}
export function pictureCredits(dir:string){
  const path=join(dir,'assets','index.json');
  const entries:Credit[]=existsSync(path)?JSON.parse(readFileSync(path,'utf8')).assets:[];
  const key=(s:string)=>s.replaceAll('\\','/').replace(/^\.\//,'');
  const ledger=new Map(entries.map(entry=>[key(entry.file),entry]));
  return (file:string)=>creditCheck(ledger.get(key(file)));
}
export function durationCheck(voice:number,shots:number,partial:boolean):string|undefined {
  // The compiler adds a 0.6s tail after the last aligned word. Allow that plus one frame.
  const tolerance=.6+1/30;
  if (shots-voice>tolerance || (!partial && voice-shots>tolerance))
    return `compiled shots total ${shots.toFixed(2)}s, narration file is ${voice.toFixed(2)}s`;
}
export function probeNarration(file:string){
  const probe=spawnSync('ffprobe',['-v','error','-select_streams','a:0','-show_entries','stream=duration:format=duration','-of','json',file],{encoding:'utf8',timeout:15000});
  if(probe.status!==0)return undefined;
  const data=JSON.parse(probe.stdout);
  if (!data.streams?.length)return undefined;
  for(const value of [data.streams[0].duration,data.format?.duration]){
    const seconds=Number(value);if(Number.isFinite(seconds)&&seconds>0)return seconds;
  }
}
