import {useEffect,useState} from 'react';
import {Composition,registerRoot,delayRender,continueRender} from 'remotion';
import {HistoryPlayer,type HistoryProps} from '../src/history/Player';
function Frame(props:HistoryProps){
 const [handle]=useState(()=>delayRender('Measuring text'));
 useEffect(()=>{let cancelled=false;const collect=async()=>{for(let i=0;i<100;i++){await new Promise(r=>setTimeout(r,25));if(document.fonts.check('16px "Patrick Hand"')&&document.querySelector('svg'))break;}await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);if(cancelled)return;
  const text=[...document.querySelectorAll('svg text,div,span,p')].filter(el=>el.children.length===0&&el.textContent?.trim()).map(el=>{const s=getComputedStyle(el),r=el.getBoundingClientRect();return {text:el.textContent,box:[r.x,r.y,r.width,r.height],fontSize:parseFloat(s.fontSize),fill:el instanceof SVGElement?s.fill:s.color};});
  console.log('GATE_METRICS:'+JSON.stringify({text,width:document.documentElement.clientWidth,height:document.documentElement.clientHeight}));continueRender(handle);
 };collect();return()=>{cancelled=true;};},[handle]);
 return <HistoryPlayer {...props}/>;
}
registerRoot(()=> <Composition id="Gate" component={Frame} defaultProps={{shots:[]}} width={1920} height={1080} fps={30} durationInFrames={100000}/>);
