// Usage: npx tsx projects/obama_bailout/scratch/review_strips.ts [from=34] [to=101]  (1-based shots)
import {bundle} from '@remotion/bundler';
import {openBrowser,selectComposition,renderStill} from '@remotion/renderer';
import {readFileSync,mkdirSync,writeFileSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
const FPS=30,P=[.15,.45,.75,.97];
const from=+(process.argv[2]??34),to=+(process.argv[3]??101);
const props=JSON.parse(readFileSync('out/obama_bailout/history_props_test.json','utf8'));
const shots=props.shots;
const out=resolve('out/obama_bailout/owner_review_15nov'),tmp=resolve(out,'_frames');mkdirSync(tmp,{recursive:true});
const starts:number[]=[];let acc=0;for(const s of shots){starts.push(acc);acc+=s.dur;}
const t0=performance.now(),failed:number[]=[];
const serveUrl=await bundle({entryPoint:resolve('engine/previews/history_episode.tsx'),publicDir:resolve('projects/obama_bailout')});
const browser=await openBrowser('chrome');
const lines:string[]=[],jobs:string[]=[];
try{
 const comp=await selectComposition({serveUrl,id:'HistoryEpisode',inputProps:props,puppeteerInstance:browser});
 const total=comp.durationInFrames;
 for(let n=from;n<=Math.min(to,shots.length);n++){
  const s=shots[n-1],st=starts[n-1],ts:number[]=[];
  try{
   for(let i=0;i<4;i++){
    const t=st+s.dur*P[i];ts.push(t);
    const frame=Math.min(total-1,Math.floor(t*FPS));
    await renderStill({serveUrl,composition:comp,inputProps:props,frame,scale:.5,imageFormat:'jpeg',jpegQuality:85,output:resolve(tmp,`${n}_${i}.jpg`),puppeteerInstance:browser});
   }
   jobs.push(`${n}|${ts.map(t=>t.toFixed(1)).join(',')}`);
  }catch(e:any){failed.push(n);console.log(`shot ${n} FAILED: ${e.message?.slice(0,150)}`);}
  lines.push(`${String(n).padStart(3,'0')}\t${s.template}\t${JSON.stringify(s.set??null)}\t${s.dur.toFixed(2)}s\tstart ${st.toFixed(2)}s`);
  if(n%10===0)console.log(`shot ${n} done`);
 }
}finally{await browser.close({silent:true});}
writeFileSync(resolve(tmp,'jobs.txt'),jobs.join('\n'));
writeFileSync(resolve(out,'index.txt'),lines.join('\n')+'\n');
const py=`
import sys
from PIL import Image,ImageDraw
tmp,out=sys.argv[1],sys.argv[2]
for line in open(tmp+'/jobs.txt'):
    n,ts=line.strip().split('|');ts=ts.split(',')
    im=Image.new('RGB',(3840,540+0))
    for i in range(4):
        f=Image.open(f'{tmp}/{n}_{i}.jpg').convert('RGB');im.paste(f,(i*960,0))
        d=ImageDraw.Draw(im);d.rectangle((i*960,0,i*960+250,26),fill=(0,0,0));d.text((i*960+6,6),f'shot {n}  t={ts[i]}s',fill=(255,255,255))
    im.save(f'{out}/shot_{int(n):03d}.jpg',quality=85)
`;
writeFileSync(resolve(tmp,'join.py'),py);
spawnSync('python',['-I',resolve(tmp,'join.py'),tmp,out],{stdio:'inherit'});
const sec=(performance.now()-t0)/1000;console.log(`Done ${lines.length} shots in ${sec.toFixed(0)}s (${(sec/lines.length).toFixed(1)}s/shot). Failed: ${failed.join(',')||'none'}`);
