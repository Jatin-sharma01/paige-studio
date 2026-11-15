import {useState} from 'react';
import type {StageScene,Word} from '../../engine/src/schema';
import type {SceneProposal} from '../../library/planning/scenePlan';
import {historyActionProposal,sceneCueWords} from '../shared/guidedProposals';

type Props={
  base:StageScene;
  words:Word[];
  onAdd:(proposal:SceneProposal)=>void;
  onError:(message:string)=>void;
};

export function HistoryActionProposal({base,words,onAdd,onError}:Props){
  const [camera,setCamera]=useState(()=>structuredClone(base.camera));
  const [objects,setObjects]=useState(()=>structuredClone(base.objects));
  const [reason,setReason]=useState('');
  const duration=base.end-base.start;
  const cues=sceneCueWords(base,words);
  const number=(label:string,value:number,change:(value:number)=>void,step='.01')=>
    <label>{label}<input type="number" step={step} value={Number.isFinite(value)?value:''} onChange={e=>change(e.target.valueAsNumber)}/></label>;
  const time=(label:string,value:number,change:(value:number)=>void)=><>
    {number(label,value,change)}
    {cues.length>0?<label>Aligned word<select value="" onChange={e=>{if(e.target.value)change(Number(e.target.value));}}>
      <option value="">Choose a word</option>
      {cues.map(({at,word},i)=><option key={i} value={at}>{at.toFixed(2)}s · {word}</option>)}
    </select></label>:null}
  </>;
  return <details open className="history-action-editor">
    <summary>Edit action and camera</summary>
    <p className="muted">Times are relative to this {duration.toFixed(2)}s shot. Add an alternative, then evaluate and scrub both versions.</p>
    {camera?.keys?.map((key,i)=>{
      const edit=(fields:Partial<typeof key>)=>setCamera(previous=>({...previous,keys:previous?.keys?.map((k,j)=>j===i?{...k,...fields}:k)}));
      return <details key={i} open={i===0}><summary>Camera framing {i+1}</summary>
        <div className="history-action-fields">{time('Camera start (s)',key.at,at=>edit({at}))}{number('Camera duration (s)',key.dur ?? .45,dur=>edit({dur}))}</div>
        <div className="history-action-fields">
          {number('Zoom',key.zoom,zoom=>edit({zoom}))}
          {key.follow===undefined?<>{number('Focus X',key.focus?.[0] ?? 960,x=>edit({focus:[x,key.focus?.[1] ?? 540]}),'1')}
          {number('Focus Y',key.focus?.[1] ?? 540,y=>edit({focus:[key.focus?.[0] ?? 960,y]}),'1')}</>:null}
        </div>
      </details>;
    })}
    {objects?.flatMap((object,i)=>object.moves?.map((move,j)=>{
      const edit=(fields:Partial<typeof move>)=>setObjects(previous=>previous?.map((p,k)=>k===i
        ? {...p,moves:p.moves?.map((m,index)=>index===j?{...m,...fields}:m)} : p));
      return <details key={`${i}-${j}`}><summary>{object.label || object.kind} · Move {j+1}</summary>
        <div className="history-action-fields">{time('Move start (s)',move.at,at=>edit({at}))}{number('Move duration (s)',move.dur,dur=>edit({dur}))}</div>
        <div className="history-action-fields">{number('Destination X',move.x,x=>edit({x}),'1')}{number('Destination Y',move.y,y=>edit({y}),'1')}</div>
      </details>;
    }) ?? [])}
    <label>Reason for the change<textarea value={reason} maxLength={1000} rows={2} onChange={e=>setReason(e.target.value)}/></label>
    <button type="button" className="ghost" onClick={()=>{
      try{onAdd(historyActionProposal(base,{camera,objects},reason));}
      catch(e){onError((e as Error).message);}
    }}>Add action alternative</button>
  </details>;
}
