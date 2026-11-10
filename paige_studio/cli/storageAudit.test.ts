import assert from 'node:assert/strict';
import {existsSync,mkdtempSync,mkdirSync,writeFileSync,utimesSync,symlinkSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {storageAudit} from './storageAudit';

const root=mkdtempSync(join(tmpdir(),'paige-storage-test-'));
try {
  const old=new Date(Date.now()-10*86400000);
  for(const [name,state] of [['active','active'],['frozen','delivered'],['motion_lab','active']]) {
    const p=join(root,'projects',name);mkdirSync(p,{recursive:true});
    writeFileSync(join(p,'release.json'),JSON.stringify({delivery:{state}}));
    const out=join(root,'out',name);mkdirSync(out,{recursive:true});
    writeFileSync(join(out,'clip.mp4'),'12345');
    utimesSync(join(out,'clip.mp4'),old,old);utimesSync(out,old,old);
    mkdirSync(join(p,'audio'));writeFileSync(join(p,'audio','voice.wav'),'keep this source');
  }
  mkdirSync(join(root,'out','orphan'),{recursive:true});
  writeFileSync(join(root,'out','orphan','clip.mp4'),'12');
  // A junction to another project must never be traversed or counted twice.
  symlinkSync(join(root,'projects','active'),join(root,'projects','linked'),'junction');
  mkdirSync(join(root,'external','fit'),{recursive:true});
  writeFileSync(join(root,'external','fit','not-temporary.bin'),'do not count');
  symlinkSync(join(root,'external'),join(root,'projects','active','assets'),'junction');
  mkdirSync(join(root,'out','linked'),{recursive:true});
  const rows=storageAudit(root);
  const active=rows.find(r=>r.project==='active')!;
  assert.equal(active.temporaryBytes,5);assert.equal(active.stale,true);assert.equal(active.protection,'active project');
  assert.equal(active.skippedLinks,1);
  assert.equal(rows.find(r=>r.project==='frozen')!.protection,'delivered/frozen');
  assert.equal(rows.find(r=>r.project==='motion_lab')!.protection,'shared lab/template');
  assert.equal(rows.find(r=>r.project==='orphan')!.protection,'orphan output: owner review');
  assert.equal(rows.find(r=>r.project==='linked')!.protection,'linked project');
  assert.equal(rows.find(r=>r.project==='linked')!.temporaryBytes,0);
  assert.ok(existsSync(join(root,'projects','active','audio','voice.wav')));
  assert.ok(existsSync(join(root,'out','active','clip.mp4')));
  assert.throws(()=>storageAudit(root,0));assert.throws(()=>storageAudit(root,7,Date.now(),'../outside'));
  console.log('Storage audit age, protection, link skipping, scope and read-only checks passed.');
} finally {
  const target=resolve(root),base=resolve(tmpdir());
  assert.ok(target.startsWith(base+'\\') || target.startsWith(base+'/'));
  assert.ok(target.slice(base.length+1).startsWith('paige-storage-test-'));
  rmSync(target,{recursive:true,force:true});
}
