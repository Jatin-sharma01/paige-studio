import type {Scene} from '../../engine/src/schema';
import {hasChapterBoundary} from '../../engine/src/chapters';
export const clamp=(n:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,n));
export const timelineFrame=(seconds:number,duration:number,fps:number)=>clamp(Math.round(seconds*fps),0,Math.max(0,Math.round(duration*fps)-1));
export const timeLabel=(seconds:number)=>{
  const n=Math.max(0,Math.floor(seconds)),h=Math.floor(n/3600),m=Math.floor(n/60)%60,s=String(n%60).padStart(2,'0');
  return h?`${h}:${String(m).padStart(2,'0')}:${s}`:`${m}:${s}`;
};
export function groupChapters(scenes:Scene[]) {
  const groups:{id:string;title:string;scenes:Scene[]}[]=[];
  for(const scene of scenes) {
    const layers=scene.layout==='full'?scene.layers:scene.layout==='host'?scene.screen:[];
    const chapter=layers.find(l=>l.layer==='chapter');
    if(!groups.length || chapter || hasChapterBoundary(scene)) {
      const card=layers.find(l=>l.layer==='card');
      const title=scene.chapterTitle?.trim() || (chapter?.layer==='chapter'?chapter.title:card?.layer==='card'?card.text:scene.template==='full-chapter-card'?scene.note || scene.id:'Opening');
      groups.push({id:scene.id,title,scenes:[]});
    }
    groups[groups.length-1].scenes.push(scene);
  }
  return groups;
}
/** Scroll needed to keep the same instant under the same viewport pixel. */
export function anchoredScroll(oldWidth:number,newWidth:number,scroll:number,anchor:number,viewport:number) {
  if(oldWidth<=0)return 0;
  return clamp((scroll+anchor)/oldWidth*newWidth-anchor,0,Math.max(0,newWidth-viewport));
}
export function rulerTicks(duration:number,width:number) {
  const steps=[.1,.2,.5,1,2,5,10,15,30,60,120,300,600,1200,1800,3600];
  const wanted=duration/Math.max(1,width)*86;
  const step=steps.find(s=>s>=wanted) ?? Math.ceil(wanted/3600)*3600;
  return Array.from({length:Math.min(2000,Math.floor(duration/step)+1)},(_,i)=>i*step);
}
