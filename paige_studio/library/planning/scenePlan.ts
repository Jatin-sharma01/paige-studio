import families from './families.json';
import type {Scene} from '../../engine/src/schema';
import type {BeatIntent,SceneFamily} from '../original/sceneChoice';
export type SceneProposal={scene:Scene;reason:string};
export type PlanningInput={sceneId:string;intent:BeatIntent;proposals:SceneProposal[];pick?:number};
export function visualFiles(value:unknown):string[] {
  const files:string[]=[];
  const visit=(v:unknown)=>{if(Array.isArray(v))v.forEach(visit);else if(v && typeof v==='object')for(const [key,item] of Object.entries(v)){if((key==='file' || key==='image') && typeof item==='string' && item.startsWith('assets/'))files.push(item);else visit(item);}};
  visit(value);return [...new Set(files)].sort();
}
export function sceneFamily(scene:Scene):SceneFamily {
  if(scene.layout==='kinetic')return 'text';
  if(scene.layout==='stage')return scene.originalStage?'animated-action':'mechanism';
  const layers=scene.layout==='full'?scene.layers:scene.screen;
  if(layers.some(l=>l.layer==='video' && l.file.startsWith('assets/clips/original_')))return 'animated-action';
  for(const family of ['document','map','chart','mechanism','archival','text'] as const)
    if(layers.some(l=>families[family].includes(l.layer)))return family;
  return scene.layout==='host'?'host':'text';
}
