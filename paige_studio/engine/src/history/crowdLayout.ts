export type CrowdBox={x:number;y:number;w:number;h:number};
export function signOverlaps(a:CrowdBox,b:CrowdBox){
  return Math.abs(a.x-b.x)*2<a.w+b.w && Math.abs(a.y-b.y)*2<a.h+b.h;
}
export const fullFrame={x:960,y:540,w:1920,h:1080};
export function clearSign(x:number,y:number,w:number,h:number,occupied:CrowdBox[],view=fullFrame):CrowdBox|undefined{
  const left=view.x-view.w/2+w/2, right=view.x+view.w/2-w/2;
  const top=view.y-view.h/2+h/2, bottom=view.y+view.h/2-h/2;
  if(left>right||top>bottom)return;
  const near=Math.max(left,Math.min(right,x));
  const columns=[near,...occupied.flatMap(b=>[b.x-(b.w+w)/2-2,b.x+(b.w+w)/2+2])]
    .filter(cx=>cx>=left&&cx<=right).sort((a,b)=>Math.abs(a-near)-Math.abs(b-near));
  const blockers=[...occupied].sort((a,b)=>b.y-a.y);
  for(const cx of columns){
    const board={x:cx,y:Math.min(bottom,Math.max(top,y)),w,h};
    for(const b of blockers)if(signOverlaps(board,b))board.y=b.y-(b.h+h)/2-2;
    if(board.y>=top)return board;
  }
}
