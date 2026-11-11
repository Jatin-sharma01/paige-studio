import {execFileSync} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {ROOT} from './project';

const args=process.argv.slice(2),project=args.find(a=>!a.startsWith('--'));
if(project && !/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(project))throw new Error('Expected a project folder name');
if(args.some(a=>a.startsWith('--') && a!=='--render-proof'))throw new Error('Usage: npm run studiocheck -- [project] [--render-proof]');
const python=process.env.PAIGE_PYTHON ?? (process.platform==='win32'?'python':'python3');
const ts=(file:string,...rest:string[])=>[process.execPath,['--import','tsx',file,...rest]] as const;
const py=(file:string,...rest:string[])=>[python,[file,...rest]] as const;
const checks:Array<{name:string;command:readonly [string,readonly string[]]}>= [
  {name:'types',command:[process.execPath,['node_modules/typescript/bin/tsc','--noEmit']]},
  {name:'project-writers',command:ts('cli/projectWrite.test.ts')},
  {name:'timeline',command:ts('review/shared/timeline.test.ts')},
  {name:'template-content',command:ts('engine/src/layers/quality.test.ts')},
  {name:'thumbnail-builder',command:ts('review/server/thumbnailBuilder.test.ts')},
  {name:'thumbnail-render',command:ts('review/server/thumbnailRender.test.ts')},
  {name:'metadata',command:ts('review/server/metadata.test.ts')},
  {name:'catalogue',command:ts('cli/originalLibrary.ts','--check')},
  {name:'template-catalogue',command:ts('cli/templateCatalog.test.ts')},
  {name:'animation',command:ts('cli/testOriginal.ts')},
  {name:'planning',command:ts('library/original/sceneChoice.test.ts')},
  {name:'planning-integration',command:ts('review/server/scenePlan.test.ts')},
  {name:'drafts',command:ts('review/server/animationDrafts.test.ts')},
  {name:'installation',command:ts('cli/originalInstall.test.ts')},
  {name:'jobs',command:ts('review/server/animationJobs.test.ts')},
  {name:'assignments',command:py('agents/builder/test_original_assignments.py')},
  {name:'spoken-numbers',command:py('agents/syncaudit/test_numbers.py')},
  {name:'numeric-timing',command:py('agents/builder/test_numeric_timing.py')},
  {name:'editorial',command:py('agents/builder/test_editorial_review.py')},
  {name:'asset-intent',command:py('agents/builder/test_asset_intent.py')},
  {name:'editing-policy',command:py('agents/builder/test_editing_policy.py')},
  {name:'editorial-sound',command:py('agents/sound/test_editorial_sound.py')},
  {name:'clip-mix',command:py('agents/sound/test_clip_mix.py')},
  {name:'music-generation',command:py('agents/sound/test_music.py')},
  {name:'music-review',command:ts('review/server/music.test.ts')},
  {name:'storage',command:ts('cli/storageAudit.test.ts')},
  {name:'archive',command:py('agents/storage/test_archive.py')},
];
if(project)checks.push({name:'project-check',command:ts('cli/paige.ts','check',project)},{name:'project-sync',command:py('agents/syncaudit/audit.py',project,'--no-write')});
if(args.includes('--render-proof'))checks.push({name:'short-render-proof',command:ts('review/server/animationRender.test.ts')});
const stamp=new Date().toISOString().replace(/[:.]/g,'-'),out=resolve(ROOT,'out/studio_checks',stamp);mkdirSync(out,{recursive:true});
const results=[];
for(const check of checks) {
  const start=Date.now();let output='',code=0;
  try{output=execFileSync(check.command[0],[...check.command[1]],{cwd:ROOT,encoding:'utf8',windowsHide:true,timeout:120000,maxBuffer:8*1024*1024,stdio:['ignore','pipe','pipe']});}
  catch(error){const e=error as {status?:number;stdout?:string;stderr?:string;message:string};code=e.status ?? 1;output=String(e.stdout ?? '')+'\n'+String(e.stderr ?? e.message);}
  writeFileSync(join(out,`${check.name}.log`),output);
  results.push({name:check.name,code,elapsedMs:Date.now()-start,log:join(out,`${check.name}.log`)});
  console.log(`${code===0?'PASS':'FAIL'} ${check.name}`);
  if(code!==0)console.log(output.trim().split(/\r?\n/).slice(-8).join('\n'));
}
writeFileSync(join(out,'report.json'),JSON.stringify({at:new Date().toISOString(),project:project ?? null,renderProof:args.includes('--render-proof'),results},null,2)+'\n');
console.log(`${results.filter(r=>r.code===0).length}/${results.length} checks passed. Report: ${join(out,'report.json')}`);
process.exit(results.some(r=>r.code!==0)?1:0);
