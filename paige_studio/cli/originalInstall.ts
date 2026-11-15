import {withProjectWrite} from './projectWrite';
import {constants,copyFileSync,existsSync,mkdirSync,readFileSync,realpathSync,renameSync,writeFileSync} from 'node:fs';
import {createHash,randomUUID} from 'node:crypto';
import {dirname,resolve,relative,isAbsolute,basename} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {originalClipPlan,type RecipeRenderSettings} from '../library/original/clipPlan';
import {projectDir,ROOT} from './project';

type Package={renderSettings:RecipeRenderSettings;shotDuration:number;layer:{from:number};sourcePreview:string;sha256:string};
const hash=(file:string)=>createHash('sha256').update(readFileSync(file)).digest('hex');
/** Resolve existing ancestors, including junctions, before any destination write. */
function bounded(root:string,path:string) {
  const rel=relative(root,path);
  if(rel.startsWith('..') || isAbsolute(rel)) throw new Error('Path is outside intended directory');
  let ancestor=path;
  while(!existsSync(ancestor)) ancestor=dirname(ancestor);
  const real=realpathSync(ancestor),r=relative(root,real);
  if(r.startsWith('..') || isAbsolute(r)) throw new Error('Path crosses a link outside intended directory');
  return path;
}
export function installOriginalClip(project:string,packageFile:string,apply=false,studioRoot=ROOT,projectDirectory?:string) {
  if(!apply)return installOriginalUnlocked(project,packageFile,apply,studioRoot,projectDirectory);
  return withProjectWrite(projectDirectory ?? projectDir(project),()=>installOriginalUnlocked(project,packageFile,apply,studioRoot,projectDirectory));
}
function installOriginalUnlocked(project:string,packageFile:string,apply=false,studioRoot=ROOT,projectDirectory?:string) {
  const out=realpathSync(resolve(studioRoot,'out'));
  const packagePath=bounded(out,realpathSync(resolve(studioRoot,packageFile)));
  const pack=JSON.parse(readFileSync(packagePath,'utf8')) as Package;
  const plan=originalClipPlan(pack.renderSettings,pack.shotDuration,pack.layer.from);
  const source=bounded(out,realpathSync(resolve(studioRoot,pack.sourcePreview)));
  if(!/^[a-f0-9]{64}$/.test(pack.sha256) || hash(source)!==pack.sha256) throw new Error('Source clip changed; regenerate its package');
  const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries','stream=codec_type,nb_frames:format=duration','-of','json',source],{encoding:'utf8'}));
  if(probe.streams.length!==1 || probe.streams[0].codec_type!=='video' || Number(probe.streams[0].nb_frames)!==pack.renderSettings.durationInFrames || Math.abs(Number(probe.format.duration)-plan.clipDuration)>1/pack.renderSettings.fps) throw new Error('Source must be the matching silent recipe render');
  const dir=realpathSync(projectDirectory ?? projectDir(project));
  const release=resolve(dir,'release.json');
  if(existsSync(release) && JSON.parse(readFileSync(release,'utf8')).delivery?.state==='delivered') throw new Error('Delivered project is frozen; reopen it before installing animation clips');
  const stem=basename(pack.renderSettings.output,'.mp4'),file=`assets/clips/${stem}_${pack.sha256.slice(0,12)}.mp4`;
  const destination=bounded(dir,resolve(dir,file));
  const indexPath=bounded(dir,resolve(dir,'assets/index.json'));
  const metadataPath=bounded(dir,resolve(dir,'review/original_animations',`${stem}_${pack.sha256.slice(0,12)}.json`));
  const index=existsSync(indexPath)?JSON.parse(readFileSync(indexPath,'utf8')):{assets:[]};
  if(!Array.isArray(index.assets)) throw new Error('Invalid asset index; preserve it and repair before installation');
  if(existsSync(destination) && hash(destination)!==pack.sha256) throw new Error('Destination conflict; preserve existing media');
  const asset={...plan.asset,file,source:`review/original_animations/${basename(metadataPath)}`};
  const existing=index.assets.find((a:{file:string})=>a.file===file);
  if(existing && JSON.stringify(existing)!==JSON.stringify(asset)) throw new Error('Existing asset metadata differs; review it instead of overwriting');
  const provenance={version:1,project,asset:file,sha256:pack.sha256,renderSettings:pack.renderSettings,clipDuration:plan.clipDuration,notes:plan.notes};
  if(existsSync(metadataPath) && JSON.stringify(JSON.parse(readFileSync(metadataPath,'utf8')))!==JSON.stringify(provenance)) throw new Error('Existing regeneration metadata differs; preserve it for review');
  if(apply) {
    mkdirSync(dirname(destination),{recursive:true});
    mkdirSync(dirname(metadataPath),{recursive:true});
    if(!existsSync(destination)) copyFileSync(source,destination,constants.COPYFILE_EXCL);
    if(hash(destination)!==pack.sha256) throw new Error('Copied clip hash mismatch; preserve it for inspection before retrying');
    if(!existsSync(metadataPath)) writeFileSync(metadataPath,JSON.stringify(provenance,null,2)+'\n',{flag:'wx'});
    if(!existing) {
      const temporary=`${indexPath}.${randomUUID()}.tmp`;
      writeFileSync(temporary,JSON.stringify({...index,assets:[...index.assets,asset]},null,2)+'\n');
      renameSync(temporary,indexPath);
    }
  }
  return {applied:apply,alreadyInstalled:!!existing && existsSync(destination) && existsSync(metadataPath),file,source,sha256:pack.sha256,layer:{...plan.layer,file},writes:[file,relative(dir,indexPath),relative(dir,metadataPath)],note:'No scenes or plans changed. Add the returned existing-video layer through the normal edit workflow.'};
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const [project,packageFile,...flags]=process.argv.slice(2);
  if(!project || !packageFile || flags.some(flag=>flag!=='--apply')) throw new Error('Usage: npm run animationinstall -- <project> <recipe.package.json> [--apply]');
  console.log(JSON.stringify(installOriginalClip(project,packageFile,flags.includes('--apply')),null,2));
}
