export type CrowdBox={x:number;y:number;w:number;h:number};
export function signOverlaps(a:CrowdBox,b:CrowdBox){
  return Math.abs(a.x-b.x)*2<a.w+b.w && Math.abs(a.y-b.y)*2<a.h+b.h;
}
// Move a board up the pole until it clears every projected face and earlier board.
export function clearSign(x:number,y:number,w:number,h:number,occupied:CrowdBox[]):CrowdBox{
  const board={x:Math.max(w/2,Math.min(1920-w/2,x)),y,w,h};
  for(const b of [...occupied].sort((a,b)=>b.y-a.y)){
    if(signOverlaps(board,b))board.y=b.y-(b.h+h)/2-4;
  }
  return board;
}
