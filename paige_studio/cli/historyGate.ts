import {existsSync,mkdirSync,readFileSync,writeFileSync,copyFileSync} from 'node:fs';
import {resolve,join,dirname,sep} from 'node:path';
import {spawnSync} from 'node:child_process';
import {bundle} from '@remotion/bundler';
import {openBrowser,renderStill,selectComposition} from '@remotion/renderer';
import {compileBeats,type BeatSheet,type Word} from '../engine/src/history/beats';
import {qualityGates,gateTable,type Gate} from '../engine/src/history/gates';
const project=process.argv[2];if(!project||!/^[\w-]+$/.test(project))throw new Error('Usage: npm run gate -- project');
const started=performance.now(),dir=resolve('projects',project),out=resolve('out',project,'gate');mkdirSync(out,{recursive:true});
const sheet=JSON.parse(readFileSync(join(dir,'beats.json'),'utf8')) as BeatSheet,words=JSON.parse(readFileSync(join(dir,sheet.words),'utf8')) as Word[];
const built=compileBeats(sheet,words),ack=existsSync(join(dir,'gate_ack.json'))?JSON.parse(readFileSync(join(dir,'gate_ack.json'),'utf8')):{};
const gates=qualityGates(built,ack),publicDir=join(out,'public');mkdirSync(publicDir,{recursive:true});
const files=new Set<string>();function scan(v:any){if(!v||typeof v!=='object')return;for(const [k,x]of Object.entries(v)){if(k==='file'&&typeof x==='string'&&!/^(data:|https?:)/.test(x))files.add(x);else scan(x);}}scan(built.shots);
for(const file of files){const source=resolve(dir,file),dest=resolve(publicDir,file);if(!source.startsWith(dir+sep)||!dest.startsWith(publicDir+sep))throw new Error('Asset escapes project: '+file);mkdirSync(dirname(dest),{recursive:true});copyFileSync(source,dest);}
const serveUrl=await bundle({entryPoint:resolve('engine/previews/history_gate.tsx'),publicDir});const browser=await openBrowser('chrome');
const metrics:any[]=[];
const renderErrors:{shot:number;error:string}[]=[];
try{const composition=await selectComposition({serveUrl,id:'Gate',puppeteerInstance:browser});let next=0;
 await Promise.all(Array.from({length:4},async()=>{while(next<built.shots.length){const i=next++,shot=built.shots[i];try{await renderStill({serveUrl,composition:{...composition,props:{shots:[shot]}},inputProps:{shots:[shot]},frame:Math.round(shot.dur/2*30),scale:.25,output:join(out,`shot_${i+1}.png`),puppeteerInstance:browser,onBrowserLog:log=>{const line=log.text;if(line.startsWith('GATE_METRICS:'))metrics.push({shot:i+1,...JSON.parse(line.slice(13))});}});}catch(e){renderErrors.push({shot:i+1,error:String(e)});}if((i+1)%25===0)console.log(`gate still ${i+1}/${built.shots.length}`);}}));
}finally{await browser.close({silent:true});}
writeFileSync(join(out,'text_metrics.json'),JSON.stringify(metrics));writeFileSync(join(out,'shots.json'),JSON.stringify(built));
writeFileSync(join(out,'render_errors.json'),JSON.stringify(renderErrors,null,2));gates.push({name:'Midpoint renders',status:renderErrors.length?'FAIL':'PASS',measured:`${renderErrors.length} errors`,target:'0'});
const imageCheck=spawnSync('python',['engine/previews/history_gate_analyse.py',project],{encoding:'utf8'});console.log(imageCheck.stdout);if(imageCheck.status!==0)throw new Error(imageCheck.stderr);
gates.push(...JSON.parse(readFileSync(join(out,'image_gates.json'),'utf8')));
if(!sheet.audio||!existsSync(join(dir,sheet.audio)))gates.push({name:'Sync',status:'NOT RUN',measured:'audio missing',target:'audio and audit'});
else{
 const sync=spawnSync('python',['agents/syncaudit/audit.py',project,'--no-write'],{encoding:'utf8'});writeFileSync(join(out,'sync.log'),sync.stdout+sync.stderr);gates.push({name:'Sync audit',status:sync.status===0?'PASS':'FAIL',measured:`exit ${sync.status}`,target:'0'});
 const check=spawnSync(process.execPath,['--import','tsx','rules/check/index.ts',project],{encoding:'utf8'});writeFileSync(join(out,'check.log'),check.stdout+check.stderr);gates.push({name:'Project check',status:check.status===0?'PASS':'FAIL',measured:`exit ${check.status}`,target:'0'});
}
const seconds=(performance.now()-started)/1000;const report=`# Quality gates: ${project}\n\n${gateTable(gates)}\n\nRuntime: ${seconds.toFixed(1)}s. Readability contrast/empty-frame and duplicate checks are screening proxies; human review remains required.\n`;
writeFileSync(resolve('out',project,'gate_report.md'),report);writeFileSync(join(out,'gate_results.json'),JSON.stringify(gates,null,2));console.log(report);process.exitCode=gates.some(g=>g.status==='FAIL'||g.status==='NOT RUN')?1:0;
