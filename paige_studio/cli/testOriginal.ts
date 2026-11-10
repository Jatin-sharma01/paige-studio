import {readdirSync} from 'node:fs';
import {join,relative} from 'node:path';
import {spawnSync} from 'node:child_process';
import {ORIGINAL_ROOT,ORIGINAL_CATALOG,originalCatalogErrors} from './originalLibrary';

const errors=originalCatalogErrors();
if(errors.length) throw new Error(errors.join('\n'));
const walk=(dir:string):string[]=>readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(dir,e.name)):e.name.endsWith('.test.ts')?[join(dir,e.name)]:[]);
const files=walk(join(ORIGINAL_ROOT,ORIGINAL_CATALOG.sourceRoot)).sort();
let failures=0;
for(const file of files) {
  console.log(`\n${relative(ORIGINAL_ROOT,file)}`);
  const result=spawnSync(process.execPath,['--import','tsx',file],{cwd:ORIGINAL_ROOT,stdio:'inherit'});
  if(result.error || result.status!==0) failures++;
}
console.log(`\n${files.length} animation test files; ${failures} failures.`);
process.exitCode=failures?1:0;
