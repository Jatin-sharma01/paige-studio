import {execFileSync} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {ROOT} from '../../cli/project';
import type {Scene} from '../../engine/src/schema';
import type {AnimationChoiceSummary} from '../shared/animation';

export function readAnimationChoices(dir:string):AnimationChoiceSummary[] {
  const path=join(dir,'review/animation_choices.json');
  if(!existsSync(path)) return [];
  const data=JSON.parse(readFileSync(path,'utf8'));
  if(data.version!==1 || !Array.isArray(data.choices)) throw new Error('Unsupported animation choice file');
  return data.choices.map((c:AnimationChoiceSummary)=>({sceneId:c.sceneId,file:c.file,reason:c.reason}));
}
export function changeAnimationChoice(dir:string,operation:'select'|'remove',request:{sceneId:string;file?:string;expectedScene?:Scene;reason?:string;from?:number;apply?:boolean}) {
  try {
    return JSON.parse(execFileSync(process.env.PAIGE_PYTHON ?? (process.platform==='win32'?'python':'python3'),[join(ROOT,'agents/builder/original_assignments.py'),'--project-dir',dir,'--operation',operation],{input:JSON.stringify(request),encoding:'utf8',windowsHide:true}));
  }catch(e){const error=e as {stderr?:string|Buffer;message:string};throw new Error(String(error.stderr ?? error.message).trim());}
}
