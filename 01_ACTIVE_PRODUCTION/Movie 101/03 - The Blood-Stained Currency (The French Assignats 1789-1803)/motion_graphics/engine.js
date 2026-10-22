/* Ep 03 paper-cut engine. Core (rng, cut, txt, tag, grain) is the papercut-motion skill engine,
   unchanged. Below it: the reusable Ep 03 kit (people, notes, coins, press, map, stamps, charts).
   Every draw function is deterministic in f. Shot functions live in act files as S[id]=(f,n)=>{}. */
const W=1920,H=1080,FPS=24;
const C={cream:'#f8f5eb',navy:'#0f141f',red:'#b22222',gold:'#c9a227',amber:'#e8a317',tan:'#e6dcc0',
 wood:'#9a6b3a',dwood:'#5c3b1a',bnavy:'#1f2b47',paper:'#efe6cc',stone:'#8d8a80',dstone:'#5d5a52',
 skin:'#e8c9a1',seine:'#4f7aa6',green:'#6f8f4e',dgreen:'#46603a',silver:'#c8ccd2',ink:'#2a2118',grey:'#b9b3a3'};
const cv=document.getElementById('c'),g=cv.getContext('2d');
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const seg=(f,a,b)=>cl((f-a)/(b-a));
const E={out:t=>1-Math.pow(1-t,3),back:t=>1+2.7*Math.pow(t-1,3)+1.7*Math.pow(t-1,2),io:t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2};
const fill=c=>{g.fillStyle=c;g.fillRect(0,0,W,H)};
const lerp=(a,b,t)=>a+(b-a)*t;

/* paper grain */
const gr=document.createElement('canvas');gr.width=gr.height=300;
{const x=gr.getContext('2d'),d=x.createImageData(300,300),r=rng(5);for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=r()*255;d.data[i+3]=r()*34}x.putImageData(d,0,0)}
let pat=null;
function grain(f){
 if(!pat)pat=g.createPattern(gr,'repeat');
 g.save();g.translate(((f>>1)*47)%300,((f>>1)*71)%300);g.fillStyle=pat;g.fillRect(-300,-300,W+600,H+600);g.restore();
 const v=g.createRadialGradient(W/2,H/2,H*.45,W/2,H/2,H*.95);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.28)');g.fillStyle=v;g.fillRect(0,0,W,H);
}

/* shape helpers */
const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
const circ=(r,n=16,cx=0,cy=0)=>Array.from({length:n},(_,i)=>[cx+Math.cos(i/n*6.2832)*r,cy+Math.sin(i/n*6.2832)*r]);
const ell=(rx,ry,n=20,cx=0,cy=0)=>Array.from({length:n},(_,i)=>[cx+Math.cos(i/n*6.2832)*rx,cy+Math.sin(i/n*6.2832)*ry]);
const star=(r1,r2,n)=>Array.from({length:n*2},(_,i)=>{const r=i%2?r1:r2,a=i*Math.PI/n;return[Math.cos(a)*r,Math.sin(a)*r]});
function rough(p,seed,a=3,step=40){
 const r=rng(seed),o=[];
 for(let i=0;i<p.length;i++){
  const[x1,y1]=p[i],[x2,y2]=p[(i+1)%p.length],n=Math.max(1,Math.round(Math.hypot(x2-x1,y2-y1)/step));
  for(let k=0;k<n;k++){const t=k/n;o.push([x1+(x2-x1)*t+(r()-.5)*a*2,y1+(y2-y1)*t+(r()-.5)*a*2])}
 }
 return o;
}
/* stop-motion wiggle strength for cutouts and text (1 = original, 0.5 = owner's pick after the hook preview) */
const BOIL=.5;
/* one paper cutout: torn edge, light rim, drop shadow, stop-motion boil every 2 frames */
function cut(p,fill,o={}){
 const{x=0,y=0,rot=0,sc=1,seed=1,f=0,sh=1,amt=2.5,bo=1}=o;
 const q=rough(p,seed,amt),b=rng(seed*7+(f>>1)*131);
 const k=bo*BOIL,jx=(b()-.5)*3*k,jy=(b()-.5)*3*k,jr=(b()-.5)*.012*k;
 g.save();g.translate(x+jx,y+jy);g.rotate(rot+jr);g.scale(sc,sc);
 g.beginPath();q.forEach(([a,c],i)=>i?g.lineTo(a,c):g.moveTo(a,c));g.closePath();
 if(sh){g.shadowColor='rgba(0,0,0,.38)';g.shadowBlur=6;g.shadowOffsetX=5;g.shadowOffsetY=8}
 g.fillStyle=fill;g.fill();g.shadowColor='transparent';
 g.lineWidth=2;g.strokeStyle='rgba(255,255,255,.42)';g.stroke();
 g.restore();
}
function txt(s,x,y,sz,col,o={}){
 const{fam='Cinzel',w=700,al='center',rot=0,f=0,seed=3,it=0}=o,b=rng(seed+(f>>1)*13);
 g.save();g.translate(x+(b()-.5)*2*BOIL,y+(b()-.5)*2*BOIL);g.rotate(rot);
 g.font=`${it?'italic ':''}${w} ${sz}px "${fam}",serif`;g.textAlign=al;g.textBaseline='middle';g.fillStyle=col;g.fillText(s,0,0);g.restore();
}
function tag(s,x,y,sz,bg,fg,o={}){
 const fam=o.fam||'Cinzel';g.font=`700 ${sz}px "${fam}",serif`;
 const w=g.measureText(s).width+sz*1.3,h=sz*1.9,sc=o.sc==null?1:o.sc,seed=o.seed||s.length*3;
 g.save();g.translate(x,y);g.rotate(o.rot||0);g.scale(sc,sc);
 cut(rect(-w/2,-h/2,w,h),bg,{seed,f:o.f||0,amt:2.2});
 txt(s,0,0,sz,fg,{fam,f:o.f||0,seed});
 g.restore();
}

/* ---------- Ep 03 kit ---------- */
/* in-place transform helper: draw fn inside translate/rotate/scale */
function at(x,y,sc,rot,fn){g.save();g.translate(x,y);if(rot)g.rotate(rot);if(sc!==1)g.scale(sc,sc);fn();g.restore()}
/* slam: scale 2 -> 1 over 4 frames from t0. Returns [scale, alpha] */
const slam=(f,t0,d=4)=>f<t0?[0,0]:[lerp(2,1,E.out(seg(f,t0,t0+d))),seg(f,t0,t0+1.5)];
/* frame shake after a slam: 6 px decaying over 6 frames */
function shakeAt(f,t0,amp=6){if(f<t0||f>t0+6)return[0,0];const k=amp*(1-(f-t0)/6),r=rng(t0*31+f);return[(r()-.5)*2*k,(r()-.5)*2*k]}
function withShake(f,beats,fn){let dx=0,dy=0;for(const b of beats){const[a,c]=shakeAt(f,b);dx+=a;dy+=c}g.save();g.translate(dx,dy);fn();g.restore()}
/* crimson date stamp on a cream tag, slammed in */
function dateStamp(s,f,t0,x=330,y=120,o={}){
 const[sc,al]=slam(f,t0);if(!al)return;
 g.save();g.globalAlpha=al;tag(s,x,y,o.sz||46,C.cream,C.red,{f,seed:o.seed||77,rot:o.rot==null?-.06:o.rot,sc});g.restore();
}
/* rubber stamp: crimson outline box with text */
function rstamp(s,x,y,sz,f,t0,o={}){
 const[sc,al]=slam(f,t0);if(!al)return;
 g.save();g.globalAlpha=al*(o.a||.92);g.translate(x,y);g.rotate(o.rot==null?-.09:o.rot);g.scale(sc,sc);
 g.font=`800 ${sz}px "Cinzel",serif`;const w=g.measureText(s).width+sz*.9,h=sz*1.5,col=o.col||C.red;
 g.strokeStyle=col;g.lineWidth=Math.max(4,sz*.09);g.strokeRect(-w/2,-h/2,w,h);
 g.lineWidth=Math.max(2,sz*.04);g.strokeRect(-w/2+sz*.14,-h/2+sz*.14,w-sz*.28,h-sz*.28);
 txt(s,0,2,sz,col,{f,seed:o.seed||5,w:800});g.restore();
}
/* full-frame type card */
function typeCard(s,f,o={}){
 fill(o.bg||C.navy);
 const t0=o.t0==null?2:o.t0,[sc,al]=slam(f,t0,o.d||4);
 withShake(f,[t0+(o.d||4)],()=>{g.save();g.globalAlpha=al;at(W/2,H/2,sc,o.rot||-.02,()=>{
  if(o.strip!==0){cut(rect(-(o.sw||760),-(o.sh||120),(o.sw||760)*2,(o.sh||120)*2),o.strip||C.cream,{seed:41,f,amt:4})}
  txt(s,0,4,o.sz||120,o.fg||C.red,{f,seed:9,w:800});
 });g.restore()});
}
/* hanging price tag: hole + string; text centred */
function priceTag(s,x,y,sz,f,o={}){
 const fam=o.fam||'Cinzel';g.font=`800 ${sz}px "${fam}",serif`;
 const w=g.measureText(s).width+sz*1.2,h=sz*1.7,seed=o.seed||11;
 at(x,y,o.sc==null?1:o.sc,o.rot||0,()=>{
  g.strokeStyle=C.ink;g.lineWidth=3;g.beginPath();g.moveTo(-w/2+h*.3,0);g.lineTo(-w/2-40,-60);g.stroke();
  cut([[-w/2,-h/2+h*.3],[-w/2+h*.3,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2+h*.3,h/2],[-w/2,h/2-h*.3]],o.bg||C.cream,{seed,f,amt:1.6});
  g.fillStyle=C.ink;g.beginPath();g.arc(-w/2+h*.32,0,sz*.12,0,6.2832);g.fill();
  txt(s,h*.12,2,sz,o.fg||C.navy,{f,seed:seed+1,w:800,fam});
 });
}
/* people: flat cutout figure, feet at (x,y). o: f,seed,sc,coat,hat,dress,armL,armR,face,flip,legs */
function person(x,y,o={}){
 const{f=0,seed=1,sc=1,coat=C.bnavy,hat='none',dress=0,armL=.25,armR=-.25,flip=1,skin=C.skin,legs=C.ink,bo=1,sh=1,apron=0,hatCol}=o;
 g.save();g.translate(x,y);g.scale(sc*flip,sc);
 const co={f,bo,sh,amt:1.5};
 if(!dress){cut(rect(-26,-90,20,90),legs,{...co,seed:seed+1});cut(rect(6,-90,20,90),legs,{...co,seed:seed+2})}
 else cut([[-50,0],[50,0],[30,-110],[-30,-110]],dress===1?coat:dress,{...co,seed:seed+1});
 cut([[-34,-80],[34,-80],[30,-190],[-30,-190]],coat,{...co,seed:seed+3});
 if(apron)cut([[-24,-150],[24,-150],[28,-60],[-28,-60]],apron,{...co,seed:seed+9,sh:0});
 at(-30,-180,1,armL,()=>cut(rect(-11,0,22,92),coat,{...co,seed:seed+4}));
 at(30,-180,1,armR,()=>cut(rect(-11,0,22,92),coat,{...co,seed:seed+5}));
 cut(rect(-10,-212,20,26),skin,{...co,seed:seed+6,sh:0});
 cut(circ(30,14,0,-238),skin,{...co,seed:seed+7});
 const hc=hatCol;
 if(hat==='bicorne')cut([[-58,-252],[0,-292],[58,-252],[0,-262]],hc||C.navy,{...co,seed:seed+8});
 else if(hat==='wig'){cut(circ(34,14,0,-246),'#f1eee6',{...co,seed:seed+8});cut(ell(12,22,10,-34,-226),'#f1eee6',{...co,seed:seed+10,sh:0});cut(ell(12,22,10,34,-226),'#f1eee6',{...co,seed:seed+11,sh:0})}
 else if(hat==='cap')cut([[-32,-250],[-28,-282],[6,-300],[30,-288],[22,-276],[32,-250]],hc||C.red,{...co,seed:seed+8});
 else if(hat==='bonnet')cut([[-36,-232],[-38,-262],[0,-282],[38,-262],[36,-232],[0,-246]],hc||'#f4efe2',{...co,seed:seed+8});
 else if(hat==='tophat'){cut(rect(-26,-320,52,62),hc||C.navy,{...co,seed:seed+8});cut(rect(-42,-262,84,10),hc||C.navy,{...co,seed:seed+12})}
 else if(hat==='tricorne')cut([[-50,-256],[-36,-280],[0,-272],[36,-280],[50,-256],[0,-262]],hc||C.navy,{...co,seed:seed+8});
 else if(hat==='crown')cut([[-26,-262],[-26,-290],[-14,-276],[0,-296],[14,-276],[26,-290],[26,-262]],hc||C.gold,{...co,seed:seed+8});
 g.restore();
}
/* hand position in world space for a person arm (for props held in hand) */
function handPos(x,y,o,side){const sc=(o.sc||1),fl=o.flip||1,a=side<0?(o.armL==null?.25:o.armL):(o.armR==null?-.25:o.armR),sx=side*30;
 return[x+(sx-Math.sin(a)*92)*sc*fl,y+(-180+Math.cos(a)*92)*sc]}
/* simple crowd of head-and-shoulder silhouettes in a band */
function crowdBand(x0,x1,y,n,f,o={}){
 const r=rng(o.seed||91),col=o.col||C.navy,s=o.sc||1;
 for(let i=0;i<n;i++){
  const x=lerp(x0,x1,(i+r())/n),yy=y+(r()-.5)*(o.jit||30),bob=Math.sin((f>>1)*.7+i*1.3)*(o.bob==null?3:o.bob),hs=(20+r()*8)*s;
  g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.ellipse(x+4,yy+8+bob,hs*1.6,hs*1.9,0,Math.PI,0);g.fill();
  g.fillStyle=col;g.beginPath();g.ellipse(x,yy+bob,hs*1.6,hs*1.9,0,Math.PI,0);g.fill();
  g.beginPath();g.arc(x,yy-hs*2.4+bob,hs,0,6.2832);g.fill();
  if(o.caps&&r()<o.caps){g.fillStyle=C.red;g.beginPath();g.arc(x,yy-hs*2.9+bob,hs*.85,Math.PI,0);g.fill();g.fillStyle=col}
  if(o.bonnets&&r()<o.bonnets){g.fillStyle='#efe9da';g.beginPath();g.arc(x,yy-hs*2.6+bob,hs*1.05,Math.PI*1.05,-.05);g.fill();g.fillStyle=col}
 }
}
/* the assignat: cream note, ornament border, crimson oval seal. o: f,seed,sc,rot,age(0..1),val,sh */
function note(x,y,w,o={}){
 const{f=0,seed=300,sc=1,rot=0,age=0,val='100 L',sh=1,bo=1}=o,h=w*.62;
 const base=age?`rgb(${Math.round(lerp(248,190,age))},${Math.round(lerp(245,176,age))},${Math.round(lerp(235,140,age))})`:C.cream;
 at(x,y,sc,rot,()=>{
  cut(rect(-w/2,-h/2,w,h),base,{f,seed,amt:1.8,sh,bo});
  g.strokeStyle=age>.5?'rgba(90,60,30,.5)':'rgba(15,20,31,.55)';g.lineWidth=Math.max(1.5,w*.008);
  g.strokeRect(-w/2+w*.05,-h/2+w*.05,w*.9,h-w*.1);g.strokeRect(-w/2+w*.07,-h/2+w*.07,w*.86,h-w*.14);
  g.fillStyle='rgba(15,20,31,.35)';for(let i=0;i<4;i++)g.fillRect(-w*.36,-h*.06+i*h*.1,w*.42,Math.max(1,w*.008));
  cut(ell(w*.11,w*.13,16,w*.26,0),age>.6?'#8a4b3a':C.red,{f,seed:seed+1,amt:1,sh:0,bo});
  if(w>120){txt(o.title||'ASSIGNAT',-w*.13,-h*.28,w*.075,C.navy,{f,seed:seed+2,w:800});txt(val,w*.26,h*.32,w*.07,C.navy,{f,seed:seed+3,w:800})}
 });
}
function coin(x,y,r,o={}){const{f=0,seed=500,col=C.gold,sh=1,rot=0,squash=1}=o;
 at(x,y,1,rot,()=>{g.save();g.scale(1,squash);cut(circ(r,18),col,{f,seed,amt:1,sh});
 g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=Math.max(1.5,r*.08);g.beginPath();g.arc(0,0,r*.72,0,6.2832);g.stroke();g.restore()})}
function loaf(x,y,s,o={}){const{f=0,seed=600}=o;at(x,y,s,o.rot||0,()=>{cut(ell(90,46,18),'#c98b45',{f,seed,amt:2});
 for(let i=-1;i<=1;i++)cut([[i*40-14,-30],[i*40+10,-40],[i*40+18,-34],[i*40-6,-24]],'#e8b77a',{f,seed:seed+i+5,amt:.8,sh:0})})}
function soap(x,y,s,o={}){cut(rect(-34,-20,68,40),o.col||'#e9e3cf',{x,y,sc:s,f:o.f||0,seed:o.seed||620,amt:1.5,rot:o.rot||0})}
function sugarCone(x,y,s,o={}){const{f=0,seed=640}=o;at(x,y,s,o.rot||0,()=>{cut([[-30,0],[30,0],[0,-110]],'#f6f3ea',{f,seed,amt:1.5});cut(rect(-32,-8,64,14),'#3c5a8a',{f,seed:seed+1,amt:1,sh:0})})}
function sack(x,y,s,o={}){const{f=0,seed=660,col='#c8b48a'}=o;at(x,y,s,o.rot||0,()=>{cut([[-60,0],[60,0],[66,-80],[40,-140],[20,-150],[30,-170],[-30,-170],[-20,-150],[-40,-140],[-66,-80]],col,{f,seed,amt:2.5});
 if(o.label)txt(o.label,0,-70,26,C.navy,{f,seed:seed+1,w:800})})}
/* wooden screw press. p = platen travel 0..1 */
function press(x,y,s,f,o={}){const p=o.p||0,seed=o.seed||700;at(x,y,s,0,()=>{
 cut(rect(-200,-20,400,40),C.dwood,{f,seed,amt:2});
 cut(rect(-180,-420,46,420),C.wood,{f,seed:seed+1,amt:2});cut(rect(134,-420,46,420),C.wood,{f,seed:seed+2,amt:2});
 cut(rect(-200,-460,400,56),C.dwood,{f,seed:seed+3,amt:2});
 cut(rect(-12,-404,24,100+p*90),C.ink,{f,seed:seed+4,amt:1,sh:0});
 cut(rect(-150,-306+p*90,300,34),C.dwood,{f,seed:seed+5,amt:2});
 at(0,-380,1,Math.sin(p*3.1416)*.8,()=>cut(rect(-130,-8,260,16),C.ink,{f,seed:seed+6,amt:1}));
 cut(rect(-160,-90,320,70),C.wood,{f,seed:seed+7,amt:2});
 if(o.label)txt(o.label,0,-440,30,C.cream,{f,seed:seed+8,w:800});
})}
/* France outline from rough lon/lat, centred on 0,0, about 520 px tall at s=1 */
const FR_LL=[[2.4,51.05],[3.2,50.75],[4.2,50.05],[4.9,49.8],[6.1,49.48],[7.0,49.15],[8.2,49.0],[7.6,48.1],[7.55,47.6],[7.0,47.4],[6.1,46.4],[6.9,46.05],[7.05,45.2],[6.65,44.6],[7.55,43.78],[6.2,43.1],[5.0,43.35],[4.0,43.5],[3.1,43.1],[3.05,42.45],[1.7,42.5],[0.7,42.8],[-0.6,42.9],[-1.75,43.35],[-1.25,44.6],[-1.15,46.15],[-2.15,47.05],[-3.4,47.65],[-4.7,47.85],[-4.75,48.45],[-3.0,48.8],[-1.55,48.65],[-1.9,49.7],[-1.15,49.35],[0.15,49.45],[1.55,50.35],[2.4,51.05]];
const FR=FR_LL.map(([lo,la])=>[(lo-2.4)*64*Math.cos(46.6*Math.PI/180)*1.0,-(la-46.6)*64]);
function france(x,y,s,colr,o={}){cut(FR,colr||C.tan,{x,y,sc:s,f:o.f||0,seed:o.seed||800,amt:o.amt||2.5,sh:o.sh==null?1:o.sh,bo:o.bo==null?.4:o.bo})}
/* lon/lat -> screen for points on the France map drawn at (x,y,s) */
const frPt=(lo,la,x,y,s)=>[x+(lo-2.4)*64*Math.cos(46.6*Math.PI/180)*s,y-(la-46.6)*64*s];
/* guillotine silhouette (no blade detail beyond a dark wedge), base at y */
function guillotine(x,y,s,f,o={}){const col=o.col||'#07090e',seed=o.seed||900,c={f,seed,amt:1.5,sh:o.sh==null?1:o.sh};at(x,y,s,0,()=>{
 cut(rect(-150,-40,300,40),col,{...c,seed});cut(rect(-110,-560,26,520),col,{...c,seed:seed+1});cut(rect(84,-560,26,520),col,{...c,seed:seed+2});
 cut(rect(-130,-590,260,34),col,{...c,seed:seed+3});const by=-520+(o.drop||0)*330;cut([[-84,by],[84,by+40],[84,by+80],[-84,by+80]],col,{...c,seed:seed+4});
 cut(rect(-60,-150,120,40),col,{...c,seed:seed+5})})}
/* row of Paris houses with roofs, base at y */
function houses(x0,x1,y,f,o={}){const r=rng(o.seed||950);let x=x0,i=0;
 while(x<x1){const w=110+r()*90,h=(o.h||220)+r()*120,col=o.cols?o.cols[i%o.cols.length]:(i%2?'#d9cfb6':'#cfc3a5');
  cut(rect(x,y-h,w,h),col,{f,seed:(o.seed||950)+i*3,amt:2,bo:.35,sh:o.sh==null?1:o.sh});
  cut([[x-8,y-h],[x+w+8,y-h],[x+w*.5,y-h-50-r()*30]],o.roof||'#6d6a73',{f,seed:(o.seed||950)+i*3+1,amt:2,bo:.35,sh:0});
  g.fillStyle=o.win||'rgba(15,20,31,.55)';for(let wy=y-h+30;wy<y-40;wy+=56)for(let wx=x+18;wx<x+w-30;wx+=40)g.fillRect(wx,wy,20,30);
  x+=w+4;i++}}
/* spotlight: darken everything outside a circle */
function spotlight(x,y,r,a=.7){g.save();g.fillStyle=`rgba(5,8,14,${a})`;g.beginPath();g.rect(0,0,W,H);g.moveTo(x+r,y);g.arc(x,y,r,0,6.2832,true);g.fill('evenodd');g.restore()}
/* paper confetti burst, deterministic */
function confetti(cx,cy,f,t0,n,o={}){if(f<t0)return;const r=rng(o.seed||990),t=(f-t0)/FPS;
 for(let i=0;i<n;i++){const a=r()*6.2832,v=(o.v||420)*(.4+r()),x=cx+Math.cos(a)*v*t,y=cy+Math.sin(a)*v*t*.7+380*t*t,s=8+r()*12;
  g.save();g.translate(x,y);g.rotate(r()*6+t*(r()*8-4));g.fillStyle=o.cols?o.cols[i%o.cols.length]:(i%3?C.cream:C.tan);g.fillRect(-s/2,-s/3,s,s*.66);g.restore()}}
/* counter text: eased integer with separators */
const fmt=n=>Math.round(n).toLocaleString('en-US');
/* simple bar: grows up from baseline */
function bar(x,base,w,h,col,f,seed,o={}){if(h<=1)return;cut(rect(-w/2,-h,w,h),col,{x,y:base,f,seed,amt:o.amt||2,bo:o.bo==null?.5:o.bo})}
/* paper line chart: pts in screen space, drawn up to progress p (0..1) as a thick cut ribbon */
function ribbon(pts,p,col,wid,f,seed){if(p<=0)return;const tot=pts.length-1,k=p*tot,i0=Math.floor(k),fr=k-i0,pp=pts.slice(0,i0+1);
 if(i0<tot)pp.push([lerp(pts[i0][0],pts[i0+1][0],fr),lerp(pts[i0][1],pts[i0+1][1],fr)]);
 g.save();g.lineJoin='round';g.lineCap='round';g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=5;g.shadowOffsetX=4;g.shadowOffsetY=6;
 g.strokeStyle=col;g.lineWidth=wid;g.beginPath();pp.forEach(([a,b],j)=>j?g.lineTo(a,b):g.moveTo(a,b));g.stroke();g.restore();return pp[pp.length-1]}
/* parchment background with faint ruled lines */
function parchment(f,o={}){fill(o.col||C.cream);if(o.rules!==0){g.strokeStyle='rgba(15,20,31,.06)';g.lineWidth=2;for(let y=60;y<H;y+=54){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}}}
/* night/navy background with a soft blueprint grid */
function navyGrid(){fill(C.navy);g.strokeStyle='rgba(248,245,235,.06)';g.lineWidth=1;for(let x=0;x<W;x+=60){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}for(let y=0;y<H;y+=60){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}}
/* slow camera push about a point */
function push(f,k,fn,cx=W/2,cy=H/2){const z=1+f*k;g.save();g.translate(cx,cy);g.scale(z,z);g.translate(-cx,-cy);fn();g.restore()}
/* fixed camera zoom about a point (frames a set closer without moving its layout) */
function cam(z,cx,cy,fn){g.save();g.translate(W/2,H/2);g.scale(z,z);g.translate(-cx,-cy);fn();g.restore()}
/* rough Europe of 1792 in the same projection as france(); x,y is where lon 2.4 / lat 46.6 lands */
const EU={
 BRITAIN:[[-5.7,50.0],[1.4,51.1],[1.7,52.7],[0.0,53.5],[-1.6,55.6],[-2.0,57.6],[-3.0,58.6],[-5.0,58.6],[-6.2,56.5],[-4.8,54.8],[-3.0,53.4],[-4.6,52.8],[-5.3,51.8],[-3.0,51.4]],
 SPAIN:[[-9.3,43.0],[-1.8,43.4],[3.2,42.4],[3.2,41.9],[0.0,40.0],[-0.5,38.5],[-2.2,36.7],[-5.6,36.0],[-7.4,37.2],[-8.9,37.0],[-8.7,40.0],[-8.9,42.0]],
 HOLLAND:[[3.4,51.4],[4.5,53.2],[7.2,53.3],[6.9,51.9],[5.9,51.0],[4.4,51.4]],
 AUSTRIA:[[9.5,47.5],[12.1,47.7],[12.1,50.3],[15.0,51.0],[18.9,49.5],[22.6,49.0],[22.9,47.8],[21.0,45.2],[16.5,45.3],[13.6,45.6],[10.5,46.8]],
 PRUSSIA:[[6.2,49.5],[6.0,51.9],[7.2,53.3],[8.5,53.9],[11,54.0],[14.2,53.9],[14.6,52.6],[15.0,51.0],[12.1,50.3],[12.1,47.7],[9.5,47.5],[7.6,47.6],[8.2,49.0]],
 ITALY:[[7.6,43.8],[7.0,45.9],[10.5,46.8],[13.6,45.6],[12.3,44.2],[13.6,43.5],[16.1,41.4],[18.5,40.1],[16.0,38.0],[15.6,40.0],[12.4,41.6],[10.2,43.9],[8.8,44.4]]};
const EU_LBL={BRITAIN:[-2.2,53.2],SPAIN:[-4,40],HOLLAND:[5.5,52.4],AUSTRIA:[16.5,47.8],PRUSSIA:[10.5,51.8],ITALY:[12.6,42.6]};
function llPoly(ll,x,y,s){return ll.map(([lo,la])=>[x+(lo-2.4)*64*Math.cos(46.6*Math.PI/180)*s-x,y-(la-46.6)*64*s-y])}
/* cols: {NAME:colour}; others get the neutral tone. labels: true to print names */
function europe(x,y,s,f,cols={},o={}){
 fill(o.sea||'#9fb8c8');
 Object.keys(EU).forEach((k,i)=>{cut(llPoly(EU[k],x,y,s),cols[k]||'#d9cfb6',{x,y,f,seed:820+i*7,amt:2.5,bo:.4,sh:1})});
 france(x,y,s,cols.FRANCE||C.tan,{f});
 if(o.labels!==0)Object.keys(EU_LBL).forEach((k,i)=>{const[lx,ly]=frPt(EU_LBL[k][0],EU_LBL[k][1],x,y,s);txt(k,lx,ly,24*Math.min(1.4,s),'rgba(15,20,31,.7)',{f,seed:870+i,w:800})});
}
/* horse-less paper carriage, moving right */
function carriage(x,y,s,f,o={}){const sd=o.seed||980;at(x,y,s,0,()=>{cut(rect(-140,-150,280,120),o.col||'#3a2a2a',{f,seed:sd});cut(rect(-100,-130,80,60),'#c9d6df',{f,seed:sd+1,sh:0});
 if(o.trunk)cut(rect(-120,-200,200,50),C.dwood,{f,seed:sd+2});const w=f*.3;for(const wx of[-90,90])at(wx,-20,1,w,()=>{cut(circ(44,12),C.dwood,{f,seed:sd+3+wx});g.strokeStyle=C.ink;g.lineWidth=5;g.beginPath();g.moveTo(-40,0);g.lineTo(40,0);g.moveTo(0,-40);g.lineTo(0,40);g.stroke()})})}
/* the shot registry */
const S={};
