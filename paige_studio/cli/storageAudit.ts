import {existsSync,lstatSync,readdirSync,readFileSync} from 'node:fs';
import {dirname,join,resolve,relative,sep} from 'node:path';
import {fileURLToPath} from 'node:url';

type Measure={bytes:number;files:number;latest:number;skippedLinks:number;errors:number};
const empty=():Measure=>({bytes:0,files:0,latest:0,skippedLinks:0,errors:0});
function linkedPath(root:string,path:string) {
  let cursor=resolve(root);
  for(const part of relative(cursor,path).split(sep)) {
    cursor=join(cursor,part);
    if(existsSync(cursor) && lstatSync(cursor).isSymbolicLink()) return true;
  }
  return false;
}
function measure(path:string):Measure {
  const total=empty();
  if(!existsSync(path)) return total;
  try {
    const st=lstatSync(path);
    if(st.isSymbolicLink()) return {...total,skippedLinks:1};
    total.latest=st.mtimeMs;
    if(!st.isDirectory()) return {...total,bytes:st.size,files:1};
    for(const entry of readdirSync(path)) {
      const item=measure(join(path,entry));
      total.bytes+=item.bytes;total.files+=item.files;
      total.latest=Math.max(total.latest,item.latest);
      total.skippedLinks+=item.skippedLinks;total.errors+=item.errors;
    }
  } catch {total.errors++;}
  return total;
}
function directories(path:string) {
  if(!existsSync(path) || lstatSync(path).isSymbolicLink()) return [];
  return readdirSync(path,{withFileTypes:true}).filter(e=>e.isDirectory() && !e.isSymbolicLink()).map(e=>e.name);
}
export function storageAudit(root:string,days=7,now=Date.now(),only?:string) {
  if(!Number.isFinite(days) || days<1) throw new Error('--days must be a positive number');
  if(only && !/^[a-zA-Z0-9_-]+$/.test(only)) throw new Error('Invalid project name');
  const names=[...new Set([...directories(join(root,'projects')),...directories(join(root,'out'))])].sort();
  return names.filter(name=>!only || name===only).map(name=>{
    const project=join(root,'projects',name);
    // Linked project roots are not traversed, even when discovered via out/.
    const linked=linkedPath(root,project);
    let delivery='unknown',metadataError=false;
    if(!linked && existsSync(join(project,'release.json'))) {
      try {delivery=JSON.parse(readFileSync(join(project,'release.json'),'utf8')).delivery?.state ?? 'unknown';}
      catch {metadataError=true;}
    }
    const targets=[join(root,'out',name),...(!linked?[join(project,'scratch'),join(project,'assets','fit')]:[])];
    const parts=targets.map(path=>({path,...(linkedPath(root,path)?{...empty(),skippedLinks:1}:measure(path))}));
    const bytes=parts.reduce((n,p)=>n+p.bytes,0);
    const lastWrite=Math.max(...parts.map(p=>p.latest));
    const stale=lastWrite>0 && now-lastWrite>=days*86400000;
    const protection=linked?'linked project':name==='motion_lab' || name.startsWith('_')?'shared lab/template':
      delivery==='delivered'?'delivered/frozen':delivery==='active'?'active project':
      metadataError?'invalid release metadata':!existsSync(project)?'orphan output: owner review':'completion unknown';
    return {project:name,delivery,protection,temporaryBytes:bytes,temporaryFiles:parts.reduce((n,p)=>n+p.files,0),
      lastTemporaryWrite:lastWrite?new Date(lastWrite).toISOString():null,
      temporaryAgeDays:lastWrite?Math.max(0,(now-lastWrite)/86400000):null,stale,
      skippedLinks:parts.reduce((n,p)=>n+p.skippedLinks,0),errors:parts.reduce((n,p)=>n+p.errors,0),parts};
  });
}

if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const args=process.argv.slice(2);
  const value=(flag:string)=>{const i=args.indexOf(flag);return i<0?undefined:args[i+1];};
  const days=Number(value('--days') ?? 7);
  const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
  const rows=storageAudit(root,days,Date.now(),value('--project'));
  if(args.includes('--json')) console.log(JSON.stringify({readOnly:true,days,rows},null,2));
  else {
    console.log(`# Temporary storage review (${days}-day threshold)\n`);
    console.log('Read-only. Logical sizes are not guaranteed freed disk space (hard links). No files deleted.\n');
    console.log('| Project | Temp GiB | Last temp write | Age days | Status / protection |');
    console.log('|---|---:|---|---:|---|');
    for(const r of rows) console.log(`| ${r.project} | ${(r.temporaryBytes/1073741824).toFixed(3)} | ${r.lastTemporaryWrite?.slice(0,10) ?? 'none'} | ${r.temporaryAgeDays?.toFixed(1) ?? '-'} | ${r.stale?'OLD TEMP: review':'retain'}; ${r.protection}${r.errors?`; ${r.errors} read errors`:''}${r.skippedLinks?`; ${r.skippedLinks} links skipped`:''} |`);
    console.log('\nScope: out/<project>, project scratch/, assets/fit only. Source assets, audio, finals and whole-project size are excluded. Age describes temporary writes, not delivery or project completion. All removal requires separate review.');
  }
}
