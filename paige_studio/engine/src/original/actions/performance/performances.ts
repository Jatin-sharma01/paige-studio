import {accentAt} from '../../rig/motion';

export type Performance='idle'|'explain'|'greet'|'concern';
/** Reusable timing presets on the existing gesture rig, not four new limb rigs. */
export function performanceAt(t:number,performance:Performance) {
  const accent=accentAt(t,0.6,1.3);
  return {
    gesture:accent*(performance==='greet'?0.95:performance==='explain'?0.7:performance==='concern'?0.2:0),
    reaction:performance==='concern'?accent*0.75:0,
    expression:performance==='concern'?'concerned' as const:performance==='greet'?'pleasant' as const:'neutral' as const,
    headTurn:performance==='idle'?accent*0.2:0,
  };
}
