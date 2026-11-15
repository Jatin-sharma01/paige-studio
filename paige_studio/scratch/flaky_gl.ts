import {bundle} from '@remotion/bundler';
import {openBrowser,selectComposition,renderStill} from '@remotion/renderer';
import {readFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
const keys=process.argv.slice(2);
const manifest=JSON.parse(readFileSync('engine/previews/golden/manifest.json','utf8'));
const ext=JSON.parse(readFileSync('engine/previews/history_golden_t09_t14.json','utf8'));
const rows=[...manifest.fixtures,...ext].filter((r:any)=>keys.includes(r.key));
mkdirSync('out/flaky',{recursive:true});
const serveUrl=await bundle({entryPoint:resolve('engine/previews/history_golden.tsx')});
const browser=await openBrowser('chrome',{chromiumOptions:{gl:'angle'}});
const comp=await selectComposition({serveUrl,id:'Golden',puppeteerInstance:browser});
for(const row of rows){const hs:string[]=[];await Promise.all([0,1,2,3,4,5,6,7].map(async i=>{const o=resolve('out/flaky',row.key+'_'+i+'.png');await renderStill({serveUrl,composition:{...comp,props:{shots:row.shots}},inputProps:{shots:row.shots},frame:row.frame,scale:.25,output:o,puppeteerInstance:browser});hs.push(createHash('md5').update(readFileSync(o)).digest('hex').slice(0,6));}));console.log(row.key,row.frame,hs.join(' '));}
await browser.close({silent:true});
