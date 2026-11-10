import {readdirSync,readFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {ROOT,projectDir} from './project';
import type {Scene} from '../engine/src/schema';
import type {TemplateInfo} from '../review/shared/templateCatalog';

export function templateCatalog():TemplateInfo[] {
  return readdirSync(join(ROOT,'library/templates')).filter(f=>f.endsWith('.json')).map(file=>{
    const data=JSON.parse(readFileSync(join(ROOT,'library/templates',file),'utf8'));
    const layers=[...(data.scene?.layers ?? []),...(data.scene?.screen ?? [])];
    return {name:data.name,layout:data.layout,description:data.description ?? '',use:data.use ?? '',avoid:data.avoid ?? '',length:data.length ?? '',fill:data.fill ?? {},layers:layers.map((l:{layer:string})=>l.layer)};
  }).sort((a,b)=>a.name.localeCompare(b.name));
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const args=process.argv.slice(2),value=(key:string)=>{const i=args.indexOf(key);return i<0?undefined:args[i+1];};
  const project=value('--project'),search=value('--search')?.toLowerCase();
  if(project && !/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(project))throw new Error('Expected a project folder name');
  let scenes:Scene[]=[];
  if(project)scenes=JSON.parse(readFileSync(join(projectDir(project),'scenes.json'),'utf8')).scenes;
  const rows=templateCatalog().map(t=>({...t,uses:scenes.filter(s=>s.template===t.name).length})).filter(t=>(!search || JSON.stringify(t).toLowerCase().includes(search)) && (!args.includes('--unused') || t.uses===0));
  console.log(JSON.stringify({project:project ?? null,templates:rows},null,2));
}
