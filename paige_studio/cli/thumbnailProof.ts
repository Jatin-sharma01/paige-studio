import {execFileSync} from 'node:child_process';
import {mkdirSync,readFileSync,realpathSync,writeFileSync} from 'node:fs';
import {isAbsolute,join,relative,sep} from 'node:path';
import {assetIndex,PROJECTS,projectDir,ROOT} from './project';
import {metadataChecks,validateMetadata} from '../review/shared/metadata';
import {thumbnailElements,validateThumbnailDesign} from '../review/shared/thumbnailBuilder';
import {readMetadata} from '../review/server/metadata';

const [project,input]=process.argv.slice(2);
if(!project || !/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(project) || !input)throw new Error('Use npm run thumbnailproof -- PROJECT DRAFT_JSON');
const root=realpathSync(projectDir(project)),projectPath=relative(realpathSync(PROJECTS),root);
const inside=(rel:string)=>!!rel && !isAbsolute(rel) && rel!=='..' && !rel.startsWith(`..${sep}`);
if(!inside(projectPath))throw new Error('Project resolves outside the studio projects folder');
const plan=JSON.parse(readFileSync(input,'utf8')) as {metadata:unknown;thumbs:{id:string;design:unknown}[]};
const metadata=validateMetadata(plan.metadata);
if(!Array.isArray(plan.thumbs) || !plan.thumbs.length || plan.thumbs.length>8 || new Set(plan.thumbs.map(t=>String(t.id).toLowerCase())).size!==plan.thumbs.length)throw new Error('Supply1–8 uniquely named thumbnail candidates');
const assets=assetIndex(root);
const candidates=plan.thumbs.map(t=>{
  if(typeof t.id!=='string' || !/^[A-Za-z0-9][A-Za-z0-9_-]{0,40}$/.test(t.id))throw new Error('Use a plain candidate name');
  const design=validateThumbnailDesign(t.design);
  if(!metadata.titles.includes(design.title))throw new Error('Each thumbnail must pair with a draft title');
  const media=[design.image,...(design.layout==='contrast-panels'?[design.comparisonImage!]:[])].map(file=>{
    if(!inside(relative(root,realpathSync(join(root,file)))))throw new Error(`Thumbnail image resolves outside the project: ${file}`);
    const entry=assets.find(a=>a.file===file);
    if(!entry?.license)throw new Error(`Thumbnail proof needs a registered licence: ${file}`);
    return {file,license:entry.license,credit:entry.credit,source:entry.source};
  });
  return {id:t.id,design,media,title:design.title,layers:thumbnailElements(design)};
});
const out=join(ROOT,'out',project,'packaging_proof',new Date().toISOString().replace(/[:.]/g,'-'));
const {chapters,chapterChecks}=readMetadata(root);
mkdirSync(out,{recursive:true});
execFileSync(process.env.PAIGE_PYTHON ?? (process.platform==='win32'?'python':'python3'),['-X','utf8',join(ROOT,'agents/thumbs/proof.py'),root,out],{
  input:JSON.stringify(candidates),stdio:['pipe','inherit','inherit'],encoding:'utf8',windowsHide:true});
writeFileSync(join(out,'report.json'),JSON.stringify({project,readOnly:true,metadata,checks:metadataChecks(metadata),
  ...(metadata.includeChapters?{chapters,chapterChecks}:{}),
  candidates:candidates.map(({layers,...c})=>c),limits:'Local proof only. Source and copy remain subject to editorial review. No publish, saved design or click-through measurement.'},null,2)+'\n');
console.log(out);
