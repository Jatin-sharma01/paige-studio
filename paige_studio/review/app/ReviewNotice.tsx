import {useState} from 'react';

/** A normal-flow notice, never an overlay on the video. Hiding it only affects
 * this notice; pending approvals remain visible in the sign-off controls.
 */
export const ReviewNotice=({stages,onOpen}:{stages:string[];onOpen:()=>void})=>{
  const [hidden,setHidden]=useState(false);
  if(hidden)return null;
  return <div className="review-notice" role="status">
    <span><b>Review requested</b><span className="muted"> · {stages.join(', ')}</span></span>
    <span className="spacer"/>
    <button className="ghost small" onClick={onOpen}>Open sign-off</button>
    <button className="ghost small" aria-label="Hide review notice" title="Hide notice; approvals remain pending" onClick={()=>setHidden(true)}>×</button>
  </div>;
};
