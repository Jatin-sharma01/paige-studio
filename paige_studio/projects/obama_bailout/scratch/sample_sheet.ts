// Usage: npx tsx projects/obama_bailout/scratch/sample_sheet.ts <from> <to> <count> <name>   one still per sampled shot, tiled
import {bundle} from '@remotion/bundler';
import {openBrowser,selectComposition,renderStill} from '@remotion/renderer';
import {readFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
const [from,to,count,name]=[+process.argv[2],+process.argv[3],+process.argv[4],process.argv[5]];
const props=JSON.parse(readFileSync('out/obama_bailout/history_props.json','utf8'));
const out=resolve('out/obama_bailout/owner_review_15nov/ch2_7');mkdirSync(resolve(out,'_f'),{recursive:true});
const starts:number[]=[];let acc=0;for(const s of props.shots){starts.push(acc);acc+=s.dur;}
const want=(process.argv[6]?process.argv[6].split(',').map(Number):Array.from({length:count},(_,i)=>Math.round(from+(to-from)*i/(count-1))));
(async()=>{
  const serveUrl=await bundle({entryPoint:resolve('engine/previews/history_episode.tsx'),publicDir:resolve('projects/obama_bailout')});
  const browser=await openBrowser('chrome');
  const composition=await selectComposition({serveUrl,id:'HistoryEpisode',inputProps:props,puppeteerInstance:browser});
  const files:string[]=[];
  for(const n of want){const s=props.shots[n-1];const f=resolve(out,'_f',`${n}.jpg`);
    await renderStill({composition,serveUrl,inputProps:props,frame:Math.floor((starts[n-1]+s.dur*0.75)*30),output:f,imageFormat:'jpeg',scale:0.25,puppeteerInstance:browser});
    spawnSync('ffmpeg',['-y','-loglevel','error','-i',f,'-vf',`drawtext=text='${n} ${s.template}':x=6:y=6:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.7`,f.replace('.jpg','t.jpg')]);files.push(f.replace('.jpg','t.jpg'));}
  await browser.close({silent:true});
  const cols=6,rows=Math.ceil(files.length/cols);
  const args=['-y','-loglevel','error'];files.forEach(f=>args.push('-i',f));
  const layout=files.map((_,i)=>`${(i%cols)*480}_${Math.floor(i/cols)*270}`).join('|');
  args.push('-filter_complex',`xstack=inputs=${files.length}:layout=${layout}:fill=black`,resolve(out,`${name}.jpg`));
  spawnSync('ffmpeg',args,{stdio:'inherit'});console.log('done',want.join(','),rows);
})();
