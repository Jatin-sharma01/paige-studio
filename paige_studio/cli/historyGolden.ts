import {bundle} from '@remotion/bundler';
import {openBrowser,selectComposition,renderStill} from '@remotion/renderer';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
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
 await Promise.all(Array.from({length:4},async()=>{while(next<rows.length){const row=rows[next++];await renderStill({serveUrl,composition:{...composition,props:{shots:row.shots}},inputProps:{shots:row.shots},frame:row.frame,scale:.25,output:resolve(out,row.key+'.png'),puppeteerInstance:browser});done++;if(done%50===0)console.log(`${done}/${rows.length}`);}}));
 const row=rows[0];await renderStill({serveUrl,composition:{...composition,props:{shots:row.shots}},inputProps:{shots:row.shots},frame:row.frame,scale:.25,output:resolve(out,'determinism.png'),puppeteerInstance:browser});
 if(!readFileSync(resolve(out,row.key+'.png')).equals(readFileSync(resolve(out,'determinism.png'))))throw new Error('Non-deterministic still: '+row.key);
}finally{await browser.close({silent:true});}
writeFileSync(resolve(out,'selected.json'),JSON.stringify(rows.map((r:any)=>r.key)));
const compare=spawnSync('python',['engine/previews/history_golden_compare.py',...args],{stdio:'inherit'});
const seconds=(performance.now()-started)/1000;writeFileSync(resolve(out,'runtime.json'),JSON.stringify({seconds,count:rows.length}));console.log(`Golden runtime: ${seconds.toFixed(1)}s`);process.exitCode=compare.status??1;
