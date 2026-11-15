// Usage: npx tsx projects/obama_firestorm/scratch/shiver.ts <shot> <x0,y0,x1,y1 crop at 1920x1080> : renders 12 consecutive frames at full size and prints the ink centroid y of the crop per frame
import {bundle} from '@remotion/bundler';
import {openBrowser,selectComposition,renderStill} from '@remotion/renderer';
import {readFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
const n=+process.argv[2];const crop=process.argv[3];
const props=JSON.parse(readFileSync('out/obama_firestorm/history_props.json','utf8'));
let st=0;for(let i=0;i<n-1;i++)st+=props.shots[i].dur;
const dir=resolve('out/obama_firestorm/stills/_shiver');mkdirSync(dir,{recursive:true});
(async()=>{const serveUrl=await bundle({entryPoint:resolve('engine/previews/history_episode.tsx'),publicDir:resolve('projects/obama_firestorm')});
const browser=await openBrowser('chrome');const composition=await selectComposition({serveUrl,id:'HistoryEpisode',inputProps:props,puppeteerInstance:browser});
const f0=Math.floor((st+props.shots[n-1].dur*0.6)*30);const files:string[]=[];
for(let k=0;k<12;k++){const f=resolve(dir,`${k}.png`);await renderStill({composition,serveUrl,inputProps:props,frame:f0+k,output:f,imageFormat:'png',puppeteerInstance:browser});files.push(f);}
await browser.close({silent:true});
spawnSync('python',['-I','-c',`import sys
from PIL import Image
x0,y0,x1,y1=map(int,sys.argv[1].split(','))
for f in sys.argv[2:]:
  im=Image.open(f).convert('L').crop((x0,y0,x1,y1));w,h=im.size;px=im.load();s=c=0
  for y in range(h):
    for x in range(w):
      if px[x,y]<60: s+=y;c+=1
  print(round(s/max(c,1),2),c)`,crop,...files],{stdio:'inherit'});})();
