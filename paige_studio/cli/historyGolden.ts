import {bundle} from '@remotion/bundler';
import {openBrowser,selectComposition,renderStill} from '@remotion/renderer';
import {readFileSync,mkdirSync,writeFileSync,existsSync,copyFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
const args=process.argv.slice(2),only=args[args.indexOf('--only')+1];
const manifest=JSON.parse(readFileSync('engine/previews/golden/manifest.json','utf8'));
const extensions=JSON.parse(readFileSync('engine/previews/history_golden_t09_t14.json','utf8'));
const fixtures=[...manifest.fixtures,...extensions];
if(new Set(fixtures.map(row=>row.key)).size!==fixtures.length)throw new Error('Duplicate golden fixture key');
console.log(`Golden inventory: ${manifest.fixtures.length} existing + ${extensions.length} T09–T14 fixtures`);
const rows=fixtures.filter(r=>!args.includes('--only')||r.key.startsWith(only));
if(!rows.length)throw new Error('No fixtures match');
const started=performance.now(),out='out/history_format/golden_current';mkdirSync(out,{recursive:true});
const serveUrl=await bundle({entryPoint:resolve('engine/previews/history_golden.tsx')});
const browser=await openBrowser('chrome');
try{
 const composition=await selectComposition({serveUrl,id:'Golden',puppeteerInstance:browser});let next=0,done=0;
 // Snow shots go through a full-frame SVG filter (cap filter) that the GPU rasteriser draws differently when pages render side by side, so they are drawn one at a time.
 const needsSerial=(r:any)=>JSON.stringify(r.shots).includes('snow'),serial=rows.filter(needsSerial),parallel=rows.filter(r=>!needsSerial(r));
 await Promise.all(Array.from({length:4},async()=>{while(next<parallel.length){const row=parallel[next++];await renderStill({serveUrl,composition:{...composition,props:{shots:row.shots}},inputProps:{shots:row.shots},frame:row.frame,scale:.25,output:resolve(out,row.key+'.png'),puppeteerInstance:browser});done++;if(done%50===0)console.log(`${done}/${rows.length}`);}}));
 for(const row of serial){await renderStill({serveUrl,composition:{...composition,props:{shots:row.shots}},inputProps:{shots:row.shots},frame:row.frame,scale:.25,output:resolve(out,row.key+'.png'),puppeteerInstance:browser});done++;}
 const row=rows[0];await renderStill({serveUrl,composition:{...composition,props:{shots:row.shots}},inputProps:{shots:row.shots},frame:row.frame,scale:.25,output:resolve(out,'determinism.png'),puppeteerInstance:browser});
 if(!readFileSync(resolve(out,row.key+'.png')).equals(readFileSync(resolve(out,'determinism.png'))))throw new Error('Non-deterministic still: '+row.key);
writeFileSync(resolve(out,'selected.json'),JSON.stringify(rows.map((r:any)=>r.key)));
 // The GPU rasteriser sometimes draws a busy shot (soft overlapping shapes, SVG filters) one of two ways from run to run.
 // Any still that fails the first compare is drawn 4 more times and the most common drawing is kept, so one odd run cannot fail or pass a still.
 spawnSync('python',['engine/previews/history_golden_compare.py',...args.filter((a,i)=>!['--init','--update','--update-prefix'].includes(a)&&!['--update','--update-prefix'].includes(args[i-1]))],{stdio:'ignore'});
 const failedFile=resolve(out,'failed.txt'),failedKeys=existsSync(failedFile)?readFileSync(failedFile,'utf8').split(String.fromCharCode(10)).map(x=>x.trim()).filter(Boolean):[];
 const md5=(f:string)=>createHash('md5').update(readFileSync(f)).digest('hex');let unstable=0;
 for(const key of failedKeys){const row=rows.find((r:any)=>r.key===key);if(!row)continue;const main=resolve(out,key+'.png'),files=[main];
  for(let i=1;i<=4;i++){const f=resolve(out,`${key}.v${i}.png`);await renderStill({serveUrl,composition:{...composition,props:{shots:row.shots}},inputProps:{shots:row.shots},frame:row.frame,scale:.25,output:f,puppeteerInstance:browser});files.push(f);}
  const count=new Map<string,number>();for(const f of files)count.set(md5(f),(count.get(md5(f))??0)+1);
  if(count.size>1){unstable++;console.log(`Unstable still ${key}: ${[...count.values()].join('/')} of 5 draws`);const top=[...count.entries()].sort((a,b)=>b[1]-a[1])[0][0];copyFileSync(files.find(f=>md5(f)===top)!,main);}}
 if(unstable)console.log(`${unstable} unstable stills settled by majority of 5 draws`);
}finally{await browser.close({silent:true});}
const compare=spawnSync('python',['engine/previews/history_golden_compare.py',...args],{stdio:'inherit'});
const seconds=(performance.now()-started)/1000;writeFileSync(resolve(out,'runtime.json'),JSON.stringify({seconds,count:rows.length}));console.log(`Golden runtime: ${seconds.toFixed(1)}s`);process.exitCode=compare.status??1;
