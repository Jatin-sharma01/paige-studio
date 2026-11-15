import {readFileSync,writeFileSync,realpathSync} from 'node:fs';
import {dirname,resolve,relative,sep,basename} from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {originalClipPlan,type RecipeRenderSettings} from '../library/original/clipPlan';

const args=process.argv.slice(2),input=args[0];
if(!input || input.startsWith('--')) throw new Error('Usage: npm run animationpack -- <recipe-preview.json> [--duration seconds] [--from seconds]');
const numberOption=(flag:string,fallback:number)=>{
  const positions=args.flatMap((a,i)=>a===flag?[i]:[]);
  if(positions.length>1) throw new Error(`Duplicate ${flag}`);
  return positions.length?Number(args[positions[0]+1]):fallback;
};
const root=realpathSync(resolve('out'));
const inside=(file:string)=>{
  const full=realpathSync(file),rel=relative(root,full);
  if(rel==='..' || rel.startsWith(`..${sep}`) || resolve(root,rel)!==full) throw new Error('Preview inputs must stay inside out/');
  return full;
};
const settingsPath=inside(resolve(input));
const settings=JSON.parse(readFileSync(settingsPath,'utf8')) as RecipeRenderSettings;
// Validate filename/timing before resolving the media path or launching ffprobe.
const plan=originalClipPlan(settings,numberOption('--duration',settings.durationInFrames/settings.fps),numberOption('--from',0));
const mediaPath=inside(resolve(dirname(settingsPath),settings.output));
const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries','stream=codec_type,nb_frames,width,height:format=duration','-of','json',mediaPath],{encoding:'utf8'}));
const videos=probe.streams.filter((s:{codec_type:string})=>s.codec_type==='video');
if(videos.length!==1 || probe.streams.some((s:{codec_type:string})=>s.codec_type==='audio')) throw new Error('Expected one silent video stream');
if(Number(videos[0].nb_frames)!==settings.durationInFrames || Math.abs(Number(probe.format.duration)-plan.clipDuration)>1/settings.fps) throw new Error('Media does not match render settings; regenerate');
const sha256=createHash('sha256').update(readFileSync(mediaPath)).digest('hex');
const result={...plan,renderSettings:settings,sourcePreview:relative(resolve('.'),mediaPath).split(sep).join('/'),sha256,width:videos[0].width,height:videos[0].height};
const output=resolve(dirname(settingsPath),`${basename(settings.output,'.mp4')}.package.json`);
writeFileSync(output,JSON.stringify(result,null,2)+'\n');
console.log(output);
