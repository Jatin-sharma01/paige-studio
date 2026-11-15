// Usage: npx tsx projects/obama_firestorm/scratch/stills.ts <project> <name> <shots: 1,5,9 or 10-40> [fractions=0.8] [cols=6]
// One still per (shot, fraction) at quarter size, tiled into out/<project>/stills/<name>.jpg
import {bundle} from '@remotion/bundler';
import {openBrowser,selectComposition,renderStill} from '@remotion/renderer';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
const [project,name,spec,fr='0.8',colsArg='6']=process.argv.slice(2);
const props=JSON.parse(readFileSync(`out/${project}/history_props.json`,'utf8'));
const out=resolve(`out/${project}/stills`);const tmp=resolve(out,'_f');mkdirSync(tmp,{recursive:true});
const starts:number[]=[];let acc=0;for(const s of props.shots){starts.push(acc);acc+=s.dur;}
const want=spec.split(',').flatMap(p=>{const m=/^(\d+)-(\d+)$/.exec(p);return m?Array.from({length:+m[2]-+m[1]+1},(_,i)=>+m[1]+i):[+p];}).filter(n=>n>=1&&n<=props.shots.length);
const fracs=fr.split(',').map(Number);
(async()=>{
  const serveUrl=await bundle({entryPoint:resolve('engine/previews/history_episode.tsx'),publicDir:resolve('projects',project)});
  const browser=await openBrowser('chrome');
  const composition=await selectComposition({serveUrl,id:'HistoryEpisode',inputProps:props,puppeteerInstance:browser});
  const jobs:string[]=[];
  for(const n of want)for(const f of fracs){const s=props.shots[n-1];const file=resolve(tmp,`${n}_${f}.jpg`);
    try{await renderStill({composition,serveUrl,inputProps:props,frame:Math.min(composition.durationInFrames-1,Math.floor((starts[n-1]+s.dur*f)*30)),output:file,imageFormat:'jpeg',jpegQuality:82,scale:0.25,puppeteerInstance:browser});jobs.push(`${file}|${n} ${s.template}${s.kind?'.'+s.kind:''} ${s.dur.toFixed(1)}s`);}
    catch(e:any){console.log(`shot ${n} FAILED: ${String(e.message).slice(0,300)}`);}}
  await browser.close({silent:true});
  writeFileSync(resolve(tmp,'jobs.txt'),jobs.join('\n'));
  const py=`
import sys
from PIL import Image,ImageDraw
jobs=[l.strip().split('|') for l in open(sys.argv[1],encoding='utf-8') if l.strip()]
cols=int(sys.argv[3]);w,h=480,270;rows=(len(jobs)+cols-1)//cols
im=Image.new('RGB',(cols*w,rows*h),'black')
for i,(f,lab) in enumerate(jobs):
    x,y=(i%cols)*w,(i//cols)*h
    im.paste(Image.open(f).convert('RGB').resize((w,h)),(x,y))
    d=ImageDraw.Draw(im);d.rectangle((x,y,x+len(lab)*6+8,y+14),fill='black');d.text((x+4,y+2),lab,fill='white')
im.save(sys.argv[2],quality=86)
`;
  writeFileSync(resolve(tmp,'join.py'),py);
  spawnSync('python',['-I',resolve(tmp,'join.py'),resolve(tmp,'jobs.txt'),resolve(out,name+'.jpg'),colsArg],{stdio:'inherit'});
  console.log('wrote',resolve(out,name+'.jpg'),jobs.length);
})();
