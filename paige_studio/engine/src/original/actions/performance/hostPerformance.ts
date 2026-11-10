import type {CharacterInScene,Word} from '../../../schema';
import {performanceAt,type Performance} from './performances';

const POSES:Record<string,Performance>={stand:'idle',explain:'explain',wave:'greet',think:'concern'};

export function assertOriginalHost(host:Partial<CharacterInScene>) {
  if(host.look!==undefined && host.look!=='paige')throw new Error('Original host mode supports the Paige identity only');
  if(host.pose!==undefined && !Object.hasOwn(POSES,host.pose))throw new Error('Original host supports stand, explain, wave and think');
  if(host.keys?.length || (host.hold && Object.keys(host.hold).length))throw new Error('Original host does not support legacy pose keys or held props; use an authored original action for contact');
  for(const value of [host.x,host.y,host.scale])if(value!==undefined && !Number.isFinite(value))throw new Error('Original host geometry must be finite');
  if(host.scale!==undefined && host.scale<=0)throw new Error('Original host scale must be positive');
  if(host.facing!==undefined && host.facing!==1 && host.facing!==-1)throw new Error('Original host must face left or right');
}

export function hostPerformance(t:number,duration:number,host:Partial<CharacterInScene>,words?:Word[],voice?:(time:number)=>number) {
  const pose=POSES[host.pose ?? 'explain'];
  const talking=t>=0 && t<duration && (host.talk===true || Array.isArray(host.talk) && host.talk.some(([a,b])=>t>=a&&t<b));
  const word=talking?words?.find(w=>t>=w.start && t<w.end):undefined;
  const syllable=word?Math.sin(Math.PI*(t-word.start)/Math.max(.025,word.end-word.start))**2*.58:0;
  const jaw=talking?Math.max(0,Math.min(1,voice?.(t) ?? syllable)):0;
  // Reset during the idle part of the motion, never at a raised-hand extreme.
  const action=performanceAt(pose==='greet'?Math.min(t,3.4):t%3.4,pose);
  return {...action,headTurn:pose==='greet'?.42:pose==='explain'?.25:action.headTurn,mouthOpen:jaw};
}
