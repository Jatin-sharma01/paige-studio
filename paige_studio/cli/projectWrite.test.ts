import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,writeFileSync,existsSync,rmSync} from 'node:fs';
import {join,resolve,dirname,basename} from 'node:path';
import {tmpdir} from 'node:os';
import {spawn,spawnSync} from 'node:child_process';
import {withProjectWrite,leasePath,recoverProjectWrite,atomicText} from './projectWrite';
import {ROOT} from './project';
const dir=mkdtempSync(join(tmpdir(),'paige-project-writer-')),python=process.env.PAIGE_PYTHON ?? (process.platform==='win32'?'python':'python3');
try {
  const target=join(dir,'state.json');writeFileSync(target,'{"value":0}');
  assert.throws(()=>withProjectWrite(dir,()=>{withProjectWrite(dir,()=>atomicText(target,'bad'));}),/Another studio process/);
  assert.equal(readFileSync(target,'utf8'),'{"value":0}');assert.equal(existsSync(leasePath(dir)),false);
  assert.throws(()=>withProjectWrite(dir,()=>{throw new Error('Failure');}),/Failure/);assert.equal(existsSync(leasePath(dir)),false);
  withProjectWrite(dir,()=>{
    assert.throws(()=>recoverProjectWrite(dir),/still running/);
    const result=spawnSync(python,['-c',`import sys;sys.path.insert(0,sys.argv[1]);from project_io import project_write,ProjectBusy\ntry:\n with project_write(sys.argv[2]): raise RuntimeError('overlap')\nexcept ProjectBusy: print('blocked')`,join(ROOT,'agents/shared'),dir],{encoding:'utf8',windowsHide:true});
    assert.equal(result.status,0,result.stderr);assert.equal(result.stdout.trim(),'blocked');
  });
  const child=spawn(python,['-u','-c',`import sys;sys.path.insert(0,sys.argv[1]);from project_io import project_write\nwith project_write(sys.argv[2]):\n print('ready',flush=True)\n sys.stdin.readline()`,join(ROOT,'agents/shared'),dir],{windowsHide:true,stdio:['pipe','pipe','pipe']});
  try {
    await new Promise<void>((ok,fail)=>{const timeout=setTimeout(()=>fail(new Error('Python lock test timeout')),10000);child.once('error',fail);child.stdout.once('data',()=>{clearTimeout(timeout);ok();});});
    assert.throws(()=>withProjectWrite(dir,()=>atomicText(target,'bad')),/Another studio process/);
    assert.equal(readFileSync(target,'utf8'),'{"value":0}');
  } finally {child.stdin.end('release\n');await new Promise<void>(ok=>child.once('close',()=>ok()));}
  assert.equal(existsSync(leasePath(dir)),false);
  // Recover only an exited child, never merely an old/live lease.
  writeFileSync(leasePath(dir),JSON.stringify({version:1,pid:child.pid,token:'exited',createdAt:'2000-01-01'}));recoverProjectWrite(dir);assert.equal(existsSync(leasePath(dir)),false);
  withProjectWrite(dir,()=>atomicText(target,'{"value":1}'));assert.equal(JSON.parse(readFileSync(target,'utf8')).value,1);
} finally {assert.equal(dirname(resolve(dir)),resolve(tmpdir()));assert.ok(basename(dir).startsWith('paige-project-writer-'));rmSync(dir,{recursive:true,force:true});}
console.log('Cross-process TypeScript/Python writer exclusion, failure cleanup, live-owner protection, exited-owner recovery and atomic replacement pass.');
