// J2-5 overrides T22's video benchmark: only single-frame renders are permitted.
import {readFileSync,writeFileSync,mkdirSync,existsSync,copyFileSync} from 'node:fs';
import {resolve,join,dirname,sep} from 'node:path';
import {availableParallelism} from 'node:os';
import {bundle} from '@remotion/bundler';
import {openBrowser,selectComposition,renderStill} from '@remotion/renderer';
import {treeHash,stillKey,assertBenchmarkAllowed} from './historyStillCache';
const args=process.argv.slice(2),project=args[0];if(!project||!/^[\w-]+$/.test(project))throw new Error('Usage: npm run bench:render -- project --seconds 30');
const dir=resolve('projects',project);assertBenchmarkAllowed(dir,args);
const option=(key:string,fallback:string)=>args.includes(key)?args[args.indexOf(key)+1]:fallback;
const seconds=Number(option('--seconds','30')),from=Number(option('--from','0')),to=Number(option('--to',String(from+seconds)));
const selection=option('--shot','').split('..').map(Number);if(!Number.isFinite(to)||!Number.isFinite(from)||from<0||to<=from)throw new Error('Invalid time range');
const props=JSON.parse(readFileSync(resolve('out',project,'history_props.json'),'utf8'));
let start=0;const selected=props.shots.map((shot:any,i:number)=>{const row={shot,index:i+1,start};start+=shot.dur;return row;}).filter((r:any)=>args.includes('--shot')?r.index>=selection[0]&&r.index<=(selection[1]||selection[0]):r.start<to&&r.start+r.shot.dur>from);
if(!selected.length)throw new Error('No selected shots');
const out=resolve('out',project,'benchmark'),cache=join(out,'cache'),publicDir=join(out,'public');mkdirSync(cache,{recursive:true});mkdirSync(publicDir,{recursive:true});
function copyAssets(v:any){if(!v||typeof v!=='object')return;for(const [k,x]of Object.entries(v)){if(k==='file'&&typeof x==='string'&&!/^(data:|http)/.test(x)){const src=resolve(dir,x),dst=resolve(publicDir,x);if(!src.startsWith(dir+sep)||!dst.startsWith(publicDir+sep))throw new Error('Asset escapes project');mkdirSync(dirname(dst),{recursive:true});copyFileSync(src,dst);}else copyAssets(x);}}
selected.forEach((r:any)=>copyAssets(r.shot));
const engineHash=treeHash(resolve('engine')),workerCount=Math.max(1,Math.min(4,availableParallelism(),Number(option('--workers','4'))));
const began=performance.now(),cpu=process.cpuUsage(),rssStart=process.memoryUsage().rss;let peakRss=rssStart;const sample=setInterval(()=>{peakRss=Math.max(peakRss,process.memoryUsage().rss);},100);
const serveUrl=await bundle({entryPoint:resolve('engine/previews/history_golden.tsx'),publicDir});const browser=await openBrowser('chrome');const results:any[]=[];
try{const composition=await selectComposition({serveUrl,id:'Golden',puppeteerInstance:browser});let next=0;
 await Promise.all(Array.from({length:workerCount},async()=>{while(next<selected.length){const r=selected[next++],frame=Math.round(Math.min(r.shot.dur-.04,r.shot.dur/2)*30),key=stillKey(r.shot,frame,engineHash,dir,1),file=join(cache,key+'.png'),t=performance.now();const hit=existsSync(file)&&!args.includes('--cold');
  if(!hit)await renderStill({serveUrl,composition:{...composition,durationInFrames:Math.max(180,frame+1),props:{shots:[r.shot]}},inputProps:{shots:[r.shot]},frame,output:file,puppeteerInstance:browser});results.push({shot:r.index,template:r.shot.template,key,file,hit,seconds:(performance.now()-t)/1000});
 }}));
}finally{await browser.close({silent:true});clearInterval(sample);}
const elapsed=(performance.now()-began)/1000,usage=process.cpuUsage(cpu),result={mode:'stills only; no video FPS inference',seconds:elapsed,sourceSeconds:to-from,workers:workerCount,engineHash,runnerCpuSeconds:(usage.user+usage.system)/1e6,runnerPeakRssBytes:peakRss,childBrowserCpuGpuMemory:'not sampled',rendered:results.filter(r=>!r.hit).length,reused:results.filter(r=>r.hit).length,results};
const label=args.includes('--cold')?'cold':'warm';writeFileSync(join(out,label+'.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
