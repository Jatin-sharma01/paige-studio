const fs = require('fs');
const path = require('path');
const {bundle} = require('@remotion/bundler');
const {selectComposition,renderMedia} = require('@remotion/renderer');
const {execFileSync} = require('child_process');
async function main() {
 const props = JSON.parse(fs.readFileSync('out/obama_bailout/props.json'));
 const jobs = JSON.parse(fs.readFileSync('out/obama_bailout/map_quality_v2/jobs.json'));
 const serveUrl = await bundle({entryPoint:path.resolve('engine/src/index.ts'),publicDir:path.resolve('projects/obama_bailout')});
 const browserExecutable = process.env.PAIGE_BROWSER || (fs.existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe')?'C:/Program Files/Google/Chrome/Application/chrome.exe':null);
 const options = {serveUrl,inputProps:props,browserExecutable,chromiumOptions:{gl:'angle'}};
 const composition = await selectComposition({...options,id:'Episode'});
 for (const job of jobs) {
  if (fs.existsSync(job.path) && Number(execFileSync('ffprobe',['-v','error','-select_streams','v','-show_entries','stream=nb_frames','-of','csv=p=0',job.path],{encoding:'utf8'}).trim())===job.b-job.a) continue;
  const intermediate=job.path+'.4k.mp4';
  await renderMedia({...options,composition,outputLocation:intermediate,frameRange:[job.a,job.b-1],scale:2,concurrency:6,codec:'h264',crf:10,imageFormat:'png',muted:true,x264Preset:'veryfast'});
  execFileSync('ffmpeg',['-loglevel','error','-y','-i',intermediate,'-vf','scale=1920:1080:flags=lanczos','-pix_fmt','yuv420p','-c:v','libx264','-crf','14','-preset','fast',job.path]);
  console.log('Finished',job.a,job.b);
 }
}
main().catch(e=>{console.error(e);process.exitCode=1});

