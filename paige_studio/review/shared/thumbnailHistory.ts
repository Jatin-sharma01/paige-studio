import type {ThumbnailDesign} from './thumbnailBuilder';
export type ThumbnailHistory={present:ThumbnailDesign;past:ThumbnailDesign[];future:ThumbnailDesign[]};
export type ThumbnailEdit={type:'load';design:ThumbnailDesign}|{type:'patch';patch:Partial<ThumbnailDesign>}|{type:'undo'|'redo'};
export const thumbnailHistory=(design:ThumbnailDesign):ThumbnailHistory=>({present:design,past:[],future:[]});
export function editThumbnail(state:ThumbnailHistory,action:ThumbnailEdit):ThumbnailHistory {
  if(action.type==='load')return thumbnailHistory(action.design);
  if(action.type==='patch'){
    const next={...state.present,...action.patch};
    if(JSON.stringify(next)===JSON.stringify(state.present))return state;
    return {present:next,past:[...state.past,state.present].slice(-60),future:[]};
  }
  if(action.type==='undo')return state.past.length?{present:state.past.at(-1)!,past:state.past.slice(0,-1),future:[state.present,...state.future]}:state;
  return state.future.length?{present:state.future[0],past:[...state.past,state.present].slice(-60),future:state.future.slice(1)}:state;
}
