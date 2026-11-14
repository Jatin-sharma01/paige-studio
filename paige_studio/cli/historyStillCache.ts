import {createHash} from 'node:crypto';
import {readdirSync,readFileSync,existsSync,mkdirSync,writeFileSync} from 'node:fs';
import {resolve,join,sep} from 'node:path';
export const hash=(v:Buffer|string)=>createHash('sha256').update(v).digest('hex');
export function treeHash(folder:string):string{
 const files:string[]=[];const visit=(dir:string)=>{for(const e of readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){const p=join(dir,e.name);if(e.isDirectory())visit(p);else if(/\.(tsx?|json|ttf)$/.test(e.name))files.push(p);}};visit(folder);
 const h=createHash('sha256');for(const file of files){h.update(file.slice(folder.length));h.update(readFileSync(file));}return h.digest('hex');
}
export function stillKey(shot:unknown,frame:number,engineHash:string,projectDir:string,scale:number){
 const assets:Record<string,string>={};
 const visit=(v:any)=>{if(!v||typeof v!=='object')return;for(const [k,x]of Object.entries(v)){if(k==='file'&&typeof x==='string'){
  if(/^(data:)/.test(x))assets[x]=hash(x);
  else if(/^https?:/.test(x))throw new Error('Remote assets cannot be content-addressed; download to project first');
  else {const file=resolve(projectDir,x);if(!file.startsWith(resolve(projectDir)+sep))throw new Error('Asset path escapes project');if(!existsSync(file))throw new Error('Missing asset '+x);assets[x]=hash(readFileSync(file));}
 }else visit(x);}};visit(shot);
 return hash(JSON.stringify({shot,frame,engineHash,assets,scale,renderer:JSON.parse(readFileSync('node_modules/@remotion/renderer/package.json','utf8')).version}));
}
export function assertBenchmarkAllowed(projectDir:string,args:string[]){
 const release=join(projectDir,'release.json');if(existsSync(release)&&JSON.parse(readFileSync(release,'utf8')).delivery?.state==='delivered')throw new Error('Delivered project is frozen');
 if(args.includes('--final'))throw new Error('This benchmark supports stills only; final/video export is not implemented here');
}
