// Stills only. Run from paige_studio with npx tsx engine/previews/history_proofs_render.ts.
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import {mkdirSync, writeFileSync, existsSync} from 'node:fs';
import {resolve, join} from 'node:path';
import {proofs, marks} from './history_proofs_data';
import {CAST_PACK} from '../src/history/castPack';
import examples from '../src/history/standinExamples.json';
const out=resolve('out/history_format/proofs_2026-11');
mkdirSync(out,{recursive:true});
const manifest:{key:string;group:string;file:string;frame:number;t?:number}[]=[];
const browser=await openBrowser('chrome');
try {
  for (const [entry,id,rows] of [
    ['history_proofs.tsx','Proofs',proofs],
    ['history_cast_pack.tsx','CastPackProof',['base','female','alternate'].flatMap(variant=>Object.keys(CAST_PACK).map(key=>({key,group:`cast_${variant}`})))],
    ['history_standins.tsx','StandinProof',Object.keys(examples).flatMap(key=>[30,45,60].map(age=>({key,group:`standins_${age}`})))],
  ] as const) {
    const serveUrl=await bundle({entryPoint:resolve('engine/previews',entry)});
    const composition=await selectComposition({serveUrl,id,puppeteerInstance:browser});
    const jobs=rows.map((row,frame)=>({...row,frame,file:`${row.group}/${row.key}.png`}));
    manifest.push(...jobs);
    let index=0;
    await Promise.all(Array.from({length:4},async()=>{
      while(index<jobs.length){
        const row=jobs[index++]; const output=join(out,row.file);
        mkdirSync(resolve(output,'..'),{recursive:true});
        if(!existsSync(output)) await renderStill({serveUrl,composition,frame:row.frame,output,puppeteerInstance:browser});
        if(index%25===0) console.log(`${id}: ${index}/${jobs.length}`);
      }
    }));
  }
} finally {await browser.close({silent:true});}
writeFileSync(join(out,'manifest.json'),JSON.stringify({manifest,marks},null,2));
console.log(`Done: ${manifest.length} stills`);
