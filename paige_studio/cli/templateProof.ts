import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {bundle} from '@remotion/bundler';
import {renderMedia,selectComposition} from '@remotion/renderer';
import {ROOT} from './project';
const cases=['stats','receipt','flow','portrait','delayed','followthrough'];
const args=process.argv.slice(2),index=args.indexOf('--case'),selected=index>=0?[args[index+1]]:cases;
if(selected.some(c=>!cases.includes(c)))throw new Error('Choose --case stats|receipt|flow|portrait|delayed|followthrough');
const out=resolve(ROOT,'out/template_quality');mkdirSync(out,{recursive:true});
const serveUrl=await bundle({entryPoint:join(ROOT,'engine/previews/templateQuality.tsx'),outDir:join(out,'bundle')});
for(const caseId of selected){
  const inputProps={caseId},composition=await selectComposition({serveUrl,id:'TemplateQuality',inputProps});
  await renderMedia({serveUrl,composition,inputProps,codec:'h264',muted:true,outputLocation:join(out,`${caseId}.mp4`),scale:.5,chromiumOptions:{gl:'angle'}});
  console.log(join(out,`${caseId}.mp4`));
}
writeFileSync(join(out,'last_run.json'),JSON.stringify({cases:selected,secondsEach:6,synthetic:true,at:new Date().toISOString()},null,2)+'\n');
