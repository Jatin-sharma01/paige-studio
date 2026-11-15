// Test a staged recipe through the real Episode/FullLayout/VideoLayer consumer.
// Only generated out/ data is written; no project is installed or rebuilt.
import {copyFileSync,mkdirSync,readFileSync,realpathSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,relative,sep,basename} from 'node:path';
import {bundle} from '@remotion/bundler';
import {selectComposition,renderMedia} from '@remotion/renderer';
import type {EpisodeProps} from '../engine/src/schema';
import {originalClipPlan,type RecipeRenderSettings} from '../library/original/clipPlan';

const input=process.argv[2];
if(!input) throw new Error('Usage: npm run animationplayback -- <recipe.package.json>');
const outRoot=realpathSync(resolve('out'));
const generatedFile=(file:string)=>{
  const full=realpathSync(resolve(file)),rel=relative(outRoot,full);
  if(rel==='..' || rel.startsWith(`..${sep}`) || resolve(outRoot,rel)!==full) throw new Error('Inputs must resolve inside out/');
  return full;
};
const pack=JSON.parse(readFileSync(generatedFile(input),'utf8')) as {renderSettings:RecipeRenderSettings;shotDuration:number;layer:{from:number};sourcePreview:string;sha256:string};
const plan=originalClipPlan(pack.renderSettings,pack.shotDuration,pack.layer.from);
const source=generatedFile(pack.sourcePreview);
if(createHash('sha256').update(readFileSync(source)).digest('hex')!==pack.sha256) throw new Error('Preview has changed; regenerate its package');
const output=resolve('out/motion_lab/original_character/playback',basename(pack.renderSettings.output,'.mp4'));
const publicDir=resolve(output,'public');
mkdirSync(resolve(publicDir,'assets/clips'),{recursive:true});
copyFileSync(source,resolve(publicDir,plan.layer.file));
const inputProps:EpisodeProps={title:'Original scene playback proof',theme:'whiteboard',fps:pack.renderSettings.fps,px:1,scenes:[{id:'original-playback-proof',start:0,end:pack.shotDuration,layout:'full',transition:'cut',layers:[plan.layer]}]};
writeFileSync(resolve(output,'props.json'),JSON.stringify(inputProps,null,2)+'\n');
const serveUrl=await bundle({entryPoint:resolve('engine/src/index.ts'),publicDir,outDir:resolve(output,'bundle')});
const composition=await selectComposition({serveUrl,id:'Episode',inputProps});
const file=resolve(output,'episode_playback.mp4');
await renderMedia({serveUrl,composition,inputProps,codec:'h264',outputLocation:file,scale:.5,muted:true,chromiumOptions:{gl:'angle'}});
console.log(file);
