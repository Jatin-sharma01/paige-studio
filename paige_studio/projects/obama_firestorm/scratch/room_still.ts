import {bundle} from '@remotion/bundler';
import {openBrowser,selectComposition,renderStill} from '@remotion/renderer';
import {mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
const out=resolve('out/obama_firestorm/stills/rooms');mkdirSync(out,{recursive:true});
const lect={prop:'lectern_with_mics',x:960,y:900,front:true};
const sh=(kind:string,light:string,actors:any[],props:any[])=>({template:'scene',dur:4,set:{kind,light},actors,props});
const A=(x:number)=>({look:'obama',x});
const jobs:[string,any][]=[];
for(const l of ['day','evening']){
 jobs.push([`press_${l}_empty`,sh('press_briefing_room',l,[],[])]);
 jobs.push([`press_${l}_speaker`,sh('press_briefing_room',l,[A(960)],[lect])]);
 jobs.push([`leg_${l}_empty`,sh('legislature_chamber',l,[],[])]);
 jobs.push([`leg_${l}_speaker`,sh('legislature_chamber',l,[A(960)],[lect])]);
 jobs.push([`leg_${l}_three`,sh('legislature_chamber',l,[A(620),A(960),A(1300)],[])]);
}
(async()=>{
 const serveUrl=await bundle({entryPoint:resolve('engine/previews/history_episode.tsx'),publicDir:resolve('projects/obama_firestorm')});
 const browser=await openBrowser('chrome');
 const only=process.argv[2];
 for(const [n,shot] of jobs){ if(only&&!n.includes(only))continue;
  const props={shots:[shot]};
  const composition=await selectComposition({serveUrl,id:'HistoryEpisode',inputProps:props,puppeteerInstance:browser});
  try{await renderStill({composition,serveUrl,inputProps:props,frame:60,output:resolve(out,n+'.jpg'),imageFormat:'jpeg',jpegQuality:88,puppeteerInstance:browser});console.log('ok',n);}catch(e:any){console.log(n,'FAILED',String(e.message).slice(0,300));}
 }
 await browser.close({silent:true});
})();
