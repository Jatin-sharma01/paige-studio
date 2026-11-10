import {build} from 'vite';
import react from '@vitejs/plugin-react';
import {mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {gzipSync} from 'node:zlib';
import {ROOT} from './project';

const out=join(ROOT,'out/studio_bundle',new Date().toISOString().replace(/[:.]/g,'-'));
mkdirSync(out,{recursive:true});
const result=await build({configFile:false,root:join(ROOT,'review/app'),mode:'production',plugins:[react()],
  define:{'process.env.NODE_ENV':JSON.stringify('production')},
  build:{outDir:out,emptyOutDir:false,manifest:true}});
const outputs=(Array.isArray(result)?result:[result]).flatMap(r=>'output' in r?r.output:[]);
const chunks=outputs.filter(o=>o.type==='chunk').map(o=>({name:o.fileName,entry:o.isEntry,dynamic:o.isDynamicEntry,
  bytes:Buffer.byteLength(o.code),gzipBytes:gzipSync(o.code).length,imports:o.imports,dynamicImports:o.dynamicImports}));
const report={at:new Date().toISOString(),chunks,entryBytes:chunks.filter(c=>c.entry).reduce((n,c)=>n+c.bytes,0),
  entryGzipBytes:chunks.filter(c=>c.entry).reduce((n,c)=>n+c.gzipBytes,0),
  limits:'Bundle sizes only. Live studio uses Vite middleware; runtime/browser profiling still required.'};
writeFileSync(join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
console.log(`Bundle entry: ${report.entryBytes} bytes / ${report.entryGzipBytes} gzip. Report: ${join(out,'report.json')}`);
