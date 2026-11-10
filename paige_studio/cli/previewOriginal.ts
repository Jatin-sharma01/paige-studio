import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {bundle} from '@remotion/bundler';
import {selectComposition, renderMedia} from '@remotion/renderer';
import {ORIGINAL_CATALOG,originalCatalogErrors} from './originalLibrary';
import {SCENE_RECIPES,resolveRecipe} from '../library/original/recipes';
import {recipePreviewArgs} from '../library/original/previewOptions';
if(process.argv.includes('--list-recipes')) {
  console.log(JSON.stringify(SCENE_RECIPES,null,2));
  process.exit(0);
}
const {recipeId,options,suffix}=recipePreviewArgs(process.argv.slice(2));
const errors=originalCatalogErrors();
if(errors.length) throw new Error(errors.join('\n'));
const out = resolve(ORIGINAL_CATALOG.outputRoot);
mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: resolve('engine/previews/original_entry.tsx'), outDir: resolve(out, 'bundle')});
// Catalogue order is the priority if multiple preview flags are supplied.
const inputProps=recipeId?{recipeId,options}:undefined;
const preview = (recipeId?ORIGINAL_CATALOG.entries.find(item=>item.id==='recipe'):undefined)
  ?? ORIGINAL_CATALOG.entries.find(item=>process.argv.includes(item.flag))
  ?? ORIGINAL_CATALOG.entries.find(item=>item.id==='cast')!;
const composition = await selectComposition({serveUrl, id: preview.composition,inputProps});
const file = recipeId?`recipe_${recipeId.replaceAll('-','_')}${suffix}.mp4`:preview.output;
await renderMedia({serveUrl, composition,inputProps, codec: 'h264', outputLocation: resolve(out, file),
  frameRange: [0, (preview.previewFrames ?? composition.durationInFrames)-1], chromiumOptions: {gl: 'angle'}});
console.log(resolve(out, file));
if(recipeId) writeFileSync(resolve(out,file.replace(/\.mp4$/,'.json')),JSON.stringify({recipeId,options,recipe:resolveRecipe(recipeId,0,options).recipe,fps:composition.fps,durationInFrames:composition.durationInFrames,output:file},null,2)+'\n');
