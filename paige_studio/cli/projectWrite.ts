import {randomUUID} from 'node:crypto';
import {closeSync,existsSync,openSync,readFileSync,renameSync,unlinkSync,writeFileSync} from 'node:fs';
import {dirname,join,resolve} from 'node:path';

export class ProjectWriteConflict extends Error {readonly status=409;}
export const leasePath=(dir:string)=>join(resolve(dir),'.studio-write.lock');
export function withProjectWrite<T>(dir:string,work:()=>T):T {
  const file=leasePath(dir),token=randomUUID();let fd:number;
  try{fd=openSync(file,'wx');}catch(error){if((error as NodeJS.ErrnoException).code==='EEXIST')throw new ProjectWriteConflict('Another studio process is writing this project. Retry after it finishes. Stale locks require explicit recovery.');throw error;}
  try {
    writeFileSync(fd,JSON.stringify({version:1,pid:process.pid,token,createdAt:new Date().toISOString()}));
    closeSync(fd);fd=-1;
    return work();
  } finally {
    if(fd>=0)closeSync(fd);
    // Never remove a replaced/unrecognised lease, even during error cleanup.
    if(existsSync(file))try{if(JSON.parse(readFileSync(file,'utf8')).token===token)unlinkSync(file);}catch{/* preserve for inspection */}
  }
}
export function atomicText(file:string,text:string) {
  const temp=join(dirname(file),`.${randomUUID()}.tmp`);writeFileSync(temp,text,'utf8');renameSync(temp,file);
}
export function recoverProjectWrite(dir:string):void {
  const file=leasePath(dir),raw=readFileSync(file,'utf8'),data=JSON.parse(raw);
  if(data.version!==1 || !Number.isInteger(data.pid) || data.pid<=0 || typeof data.token!=='string')throw new Error('Unknown lock owner. Preserve the lock for manual inspection.');
  let alive=true;try{process.kill(data.pid,0);}catch(error){if((error as NodeJS.ErrnoException).code==='ESRCH')alive=false;}
  if(alive)throw new ProjectWriteConflict('Lock owner is still running; recovery refused. Lock age alone is never sufficient.');
  if(readFileSync(file,'utf8')!==raw)throw new ProjectWriteConflict('Lock changed during recovery');
  unlinkSync(file);
}
