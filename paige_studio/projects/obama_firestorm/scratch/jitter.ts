// Usage: npx tsx projects/obama_firestorm/scratch/stills.ts <project> <name> <shots: 1,5,9 or 10-40> [fractions=0.8] [cols=6]
// One still per (shot, fraction) at quarter size, tiled into out/<project>/stills/<name>.jpg
import {bundle} from '@remotion/bundler';
import {openBrowser,selectComposition,renderStill} from '@remotion/renderer';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
const [project,name,spec,fr='0.8',colsArg='6']=process.argv.slice(2);
const props=JSON.parse(readFileSync(`out/${project}/history_props.json`,'utf8'));
const out=resolve(`out/${project}/stills`);const tmp=resolve(out,'_f');mkdirSync(tmp,{recursive:true});
const starts:number[]=[];let acc=0;for(const s of props.shots){starts.push(acc);acc+=s.dur;}
const want=spec.split(',').flatMap(p=>{const m=/^(\d+)-(\d+)$/.exec(p);return m?Array.from({length:+m[2]-+m[1]+1},(_,i)=>+m[1]+i):[+p];}).filter(n=>n>=1&&n<=props.shots.length);
const fracs=fr.split(',').map(Number);
(async()=>{
  const serveUrl=await bundle({entryPoint:resolve('engine/previews/history_episode.tsx'),publicDir:resolve('projects',project)});
  const browser=await openBrowser('chrome');
  const composition=await selectComposition({serveUrl,id:'HistoryEpisode',inputProps:props,puppeteerInstance:browser});
  const jobs:string[]=[];
  for(const n of want)for(const f of fracs){const s=props.shots[n-1];const file=resolve(tmp,`${n}_${f}.png`);
    try{await renderStill({composition,serveUrl,inputProps:props,frame:Math.min(composition.durationInFrames-1,Math.floor(starts[n-1]*30)+Math.round(f)),output:file,imageFormat:'png',scale:1,puppeteerInstance:browser});jobs.push(`${file}|${n} ${s.template}${s.kind?'.'+s.kind:''} ${s.dur.toFixed(1)}s`);}
    catch(e:any){console.log(`shot ${n} FAILED: ${String(e.message).slice(0,300)}`);}}
  await browser.close({silent:true});
  writeFileSync(resolve(tmp,'jobs.txt'),jobs.join('\n'));
  console.log(jobs.length);
})();

