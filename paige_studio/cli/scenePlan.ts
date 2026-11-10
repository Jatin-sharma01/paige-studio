import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {projectDir} from './project';
import {readScenePlan,evaluatePlanning,saveScenePlan} from '../review/server/scenePlan';
import type {PlanningInput} from '../library/planning/scenePlan';
const args=process.argv.slice(2),[project,inputFile]=args.filter(a=>!a.startsWith('--'));
if(!project || !/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(project))throw new Error('Usage: npm run sceneplan -- <project> [proposal.json] [--apply]');
const dir=projectDir(project),state=readScenePlan(dir);
if(!inputFile)console.log(JSON.stringify(state,null,2));
else {
  const input=JSON.parse(readFileSync(resolve(inputFile),'utf8')) as PlanningInput;
  const evaluation=evaluatePlanning(dir,input);
  console.log(JSON.stringify({selected:evaluation.selected?.index ?? null,results:evaluation.results},null,2));
  if(args.includes('--apply')) {
    if(typeof (input as {revision?:string}).revision!=='string' || typeof (input as {sourceVersion?:string}).sourceVersion!=='string')throw new Error('Include the reviewed revision/sourceVersion from sceneplan state; --apply must not silently accept changed source');
    console.log(JSON.stringify(saveScenePlan(dir,input as PlanningInput & {revision:string;sourceVersion:string}),null,2));
  }
}
