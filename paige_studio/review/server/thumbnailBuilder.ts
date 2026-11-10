import {withProjectWrite} from '../../cli/projectWrite';
import {createHash,randomUUID} from 'node:crypto';
import {existsSync,readFileSync,realpathSync,renameSync,writeFileSync} from 'node:fs';
import {isAbsolute,join,relative} from 'node:path';
import {thumbnailElements,validateThumbnailDesign,type ThumbnailBuilderState,type ThumbnailDesign} from '../shared/thumbnailBuilder';

type Plan={thumbnails:Array<{id:string;slug:string;title?:string;layers:unknown[];builder?:ThumbnailDesign;[key:string]:unknown}>;[key:string]:unknown};
export class ThumbnailConflict extends Error {constructor(message:string,public status=409){super(message);}}
const file=(dir:string)=>join(dir,'thumbnails.json');
const frozen=(dir:string)=>{const p=join(dir,'release.json');return existsSync(p) && JSON.parse(readFileSync(p,'utf8')).delivery?.state==='delivered';};
const read=(dir:string)=>{
  const raw=existsSync(file(dir))?readFileSync(file(dir),'utf8'):'';
  const plan:Plan=raw?JSON.parse(raw):{thumbnails:[]};
  if(!Array.isArray(plan.thumbnails) || new Set(plan.thumbnails.map(t=>t.id)).size!==plan.thumbnails.length)throw new Error('Invalid thumbnail plan; inspect it before editing');
  return {plan,revision:createHash('sha256').update(raw).digest('hex')};
};
export function readThumbnailBuilder(dir:string):ThumbnailBuilderState {
  const {plan,revision}=read(dir);
  return {revision,readOnly:frozen(dir),designs:plan.thumbnails.filter(t=>t.builder).map(t=>({id:t.id,design:validateThumbnailDesign(t.builder)}))};
}
export function saveThumbnailBuilder(dir:string,input:{revision:string;id?:string;design:unknown}) {return withProjectWrite(dir,()=>saveThumbnailBuilderUnlocked(dir,input));}
function saveThumbnailBuilderUnlocked(dir:string,input:{revision:string;id?:string;design:unknown}) {
  if(frozen(dir))throw new ThumbnailConflict('Delivered project is frozen',423);
  const {plan,revision}=read(dir);
  if(input.revision!==revision)throw new ThumbnailConflict('Thumbnail plan changed. Reload before saving.');
  const design=validateThumbnailDesign(input.design),root=realpathSync(dir);
  for(const name of [design.image,design.layout==='contrast-panels'?design.comparisonImage:undefined].filter(Boolean) as string[]) {
    if(!existsSync(join(root,name)))throw new Error(`Missing thumbnail image: ${name}`);
    const rel=relative(root,realpathSync(join(root,name)));
    if(isAbsolute(rel) || rel==='..' || rel.startsWith('..\\') || rel.startsWith('../'))throw new Error('Thumbnail image resolves outside this project');
  }
  const previous=input.id?plan.thumbnails.find(t=>t.id===input.id):undefined;
  if(input.id && !previous?.builder)throw new ThumbnailConflict('This design is not a builder-owned thumbnail; keep its authored layers intact');
  const id=previous?.id ?? `studio_${randomUUID().slice(0,8)}`;
  const next={...previous,id,slug:previous?.slug ?? id,title:design.title,layers:thumbnailElements(design),builder:design};
  if(previous)plan.thumbnails[plan.thumbnails.indexOf(previous)]=next;else plan.thumbnails.push(next);
  const temporary=join(dir,`.thumbnails-${randomUUID()}.tmp`);
  writeFileSync(temporary,JSON.stringify(plan,null,2)+'\n','utf8');renameSync(temporary,file(dir));
  return {id,...readThumbnailBuilder(dir)};
}
