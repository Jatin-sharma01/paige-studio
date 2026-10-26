// old vs new sticker outline on a synthetic 1920x1080 frame with a few blobs
const w = 1920, h = 1080;
const mk = () => { const d = new Uint8ClampedArray(w*h*4);
  for (const [cx,cy,r] of [[500,600,200],[1300,500,260],[900,300,90]]) for (let y=cy-r;y<=cy+r;y++) for (let x=cx-r;x<=cx+r;x++) if ((x-cx)**2+(y-cy)**2<=r*r){const i=(y*w+x)*4; d[i]=200;d[i+3]=255;}
  return d; };
const old = (d, r) => { const solid = new Uint8Array(w*h); for (let i=0;i<w*h;i++) solid[i]=d[i*4+3]>127?1:0;
  const offsets=[]; for (let dy=-r;dy<=r;dy++) for (let dx=-r;dx<=r;dx++) if ((dx||dy)&&dx*dx+dy*dy<=r*r+r) offsets.push([dx,dy]);
  for (let y=0;y<h;y++) for (let x=0;x<w;x++){const i=y*w+x; if (solid[i]) continue;
    for (const [dx,dy] of offsets){const xx=x+dx,yy=y+dy; if (xx>=0&&yy>=0&&xx<w&&yy<h&&solid[yy*w+xx]){d[i*4]=255;d[i*4+1]=255;d[i*4+2]=255;d[i*4+3]=255;break;}}}};
const INF = 65535;
const fast = (d, r) => { const dist = new Uint16Array(w*h); const lim = Math.round((r + 0.5) * 3);
  for (let i=0;i<w*h;i++) dist[i] = d[i*4+3]>127 ? 0 : INF;
  for (let y=0;y<h;y++) for (let x=0;x<w;x++){const i=y*w+x; let v=dist[i]; if (!v) continue;
    if (x>0 && dist[i-1]+3<v) v=dist[i-1]+3;
    if (y>0){ if (dist[i-w]+3<v) v=dist[i-w]+3; if (x>0 && dist[i-w-1]+4<v) v=dist[i-w-1]+4; if (x<w-1 && dist[i-w+1]+4<v) v=dist[i-w+1]+4; }
    dist[i]=v; }
  for (let y=h-1;y>=0;y--) for (let x=w-1;x>=0;x--){const i=y*w+x; let v=dist[i]; if (!v) continue;
    if (x<w-1 && dist[i+1]+3<v) v=dist[i+1]+3;
    if (y<h-1){ if (dist[i+w]+3<v) v=dist[i+w]+3; if (x<w-1 && dist[i+w+1]+4<v) v=dist[i+w+1]+4; if (x>0 && dist[i+w-1]+4<v) v=dist[i+w-1]+4; }
    dist[i]=v; if (v<=lim){d[i*4]=255;d[i*4+1]=255;d[i*4+2]=255;d[i*4+3]=255;} } };
for (const [n,f] of [['old',old],['fast',fast]]) { const d=mk(); const t=performance.now(); f(d,4); console.log(n,(performance.now()-t).toFixed(0),'ms'); }
