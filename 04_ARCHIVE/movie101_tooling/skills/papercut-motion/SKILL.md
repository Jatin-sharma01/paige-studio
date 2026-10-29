---
name: papercut-motion
description: Builds Vox-style paper-cut motion graphics as one self-contained HTML canvas file (1920x1080, 24 fps), one storyboard shot at a time, for any Movie 101 episode. Use when asked to build, fix or extend a numbered PC or MG shot from an episode storyboard.
---

# Paper-cut motion graphics skill

> Written for Episode 02 (John Law, 1720), which stays the worked example: the shot numbers, palette notes and rules about shots 006 and 013 below refer to Ep 02. For another episode, take frame counts, strings and palette from that episode's storyboard and look bible, and keep the engine and technique the same.

## 1. What you produce
- One HTML file per shot batch. Plain HTML, one canvas, plain JavaScript, no frameworks, no build step.
- Canvas is 1920 x 1080. Playback is 24 fps. Each shot has an exact frame count taken from the storyboard (seconds x 24, rounded). Never change a frame count.
- Every shot is a function `sNN(f)` where `f` is the integer frame number from 0 to n-1. It draws the whole frame from scratch every call.
- The result must be deterministic. The same `f` always gives the same picture. Do not use `Math.random()`, `Date.now()` or any state that persists between frames. Use the seeded `rng(seed)` from the engine.
- Register the shot in the `SH` array with its id, name, frame count and draw function. Do not touch the other shots.

## 2. Reuse the engine, do not rewrite it
The engine code is at the bottom of this file. Copy it verbatim into every new file. It contains `rng`, `E` (easings), `seg`, `cut`, `txt`, `tag`, `rect`, `circ`, `star`, `grain`, the shot table and the player with the WebM recorder. Only add new shot functions and new helpers. If a helper is missing, add it next to the others and keep the same style.

## 3. The paper look (exact numbers)
Everything on screen is a flat cutout made with `cut(points, fill, options)`.
- Edge: every polygon edge is subdivided every 40 px and each point is nudged by up to 2.5 px (`amt`, default 2.5) using a fixed seed per piece. The seed must stay the same on every frame so the edge shape never changes while the piece is on screen. Give every piece its own seed.
- Rim: 2 px stroke in `rgba(255,255,255,.42)` so each piece reads as thick paper.
- Shadow: `rgba(0,0,0,.38)`, blur 6, offset x 5, y 8. Turn shadows off (`sh:0`) for flat background pieces such as map blocks and the alley floor.
- Stop-motion boil: position, rotation and text re-jitter only when `f>>1` changes, so the look updates at 12 fps inside the 24 fps timeline. Position jitter is up to 1.5 px each way, rotation up to 0.006 rad. Background pieces use `bo:.35` to `bo:.4` so the set stays calm and foreground pieces stay lively.
- Text is also jittered 1 px per boil step. Text sits on a paper strip made by `tag()` or directly on a large cutout.
- Grain: a 300 x 300 noise tile (alpha up to 34 of 255) is tiled over the whole frame and shifted every 2 frames. Then a radial vignette from 45% to 95% of the frame height darkens the corners up to alpha 0.28. `grain(f)` runs last in every frame.
- Optional slow camera push on map-like shots: scale `1 + f*0.0016` about the frame centre.
- No gradients on pieces, no blur, no glow, no 3D. Gradients are allowed only for lighting washes (dusk wipe, spotlight).

## 4. Palette and type
- Parchment `#f8f5eb`, navy `#0f141f`, crimson `#b22222`, gold `#c9a227`, amber `#e8a317`, tan `#e6dcc0`.
- Supporting tones: wood `#9a6b3a`, dark wood `#5c3b1a`, building navy `#1f2b47`, blueprint paper `#efe6cc`, emerald (shot 006 only) `#1f7a4d`.
- Cinzel (700 or 800) for headlines, numbers, stamps and labels. EB Garamond (500 or 700, italic allowed) for small captions and body text. Both load from Google Fonts. Always wait for the fonts before the first draw, as the engine does.
- Use the exact on-screen strings from the storyboard, including capitals and the bullet character. Do not paraphrase them.
- Sizes: headline 64 to 78 px, secondary label 38 to 46 px, caption 28 to 34 px. One headline per shot at most.

## 5. Timing and motion rules
- The first element must start moving by frame 2 to 4. Nothing sits on an empty screen at frame 0.
- Entrances take 6 to 12 frames. Pops use `E.back` over 6 frames. Slides use `E.out`. Bigger moves use `E.io`.
- Slam beats (stamps, deeds, ledger): the piece starts at scale 1.6 to 2.2 and lands in 3 to 4 frames, then the whole frame shakes 6 px decaying to 0 over 6 frames. Add a rotation between -0.12 and -0.04 rad so the stamp looks hand placed.
- Place beats at the moments the narration says the matching words. Split the narration into phrases, estimate each phrase start as a share of the shot's frames, and use those frames as the beat times. Example from shot 003: 5,000 at frame 14, 7,500 at 48, 9,000 at 84, small tags from 100.
- Hold the finished composition for at least 8 frames at the end. Exception: very short shots (under 40 frames) hold 4 frames and use 3 to 4 frame entrances.
- Loops (ripples, arrows, wobble, spinning gears) must be periodic in `f` so they never snap.
- Counters and meters are driven by an eased progress value, not by a timer.

## 6. Composition rules
- Build in layers, back to front: background fill, set pieces (map, blueprint, barrels), crowd or detail, hero element, text tags, then effects (shake, flash).
- One hero element per shot. Everything else supports it and sits quieter in tone or size.
- Keep 60 px of margin from every frame edge for text. Tags must not overlap the hero.
- Overlap pieces with real depth: later pieces in the draw order sit on top and cast their shadow on earlier ones.
- Dark shots (navy) use cream text. Light shots (parchment) use navy text with crimson for emphasis.
- Day shots use parchment and gold. Night shots use navy and keep one warm accent.

## 7. What you cannot draw
- Do not try to draw photographic or engraved portraits, caricatures or archival scans (John Law, the hunchback engraving, the Mississippi Company certificate, Plan de Turgot map detail).
- For the hunchback use a navy silhouette built from polygons. For documents use cream paper cutouts with ruled lines and a title.
- For portraits and scans leave an image slot: a gold oval or rectangle frame cutout and a function `slot(id)` that draws a user-supplied PNG if `assets[id]` exists, and otherwise draws a labelled placeholder. The editor drops the real PNG in later.

## 8. Performance
- Target under 8 ms per frame. Canvas shadows are slow, so do not give more than about 150 cutouts a shadow in one frame.
- Crowds, confetti and debris (hundreds of small circles) are drawn with plain `arc` calls: one dark offset circle for a fake shadow, then the colored circle. See the crowd in shot 002.
- Build point arrays once outside the draw function when possible.

## 9. Workflow for each shot
1. Read the storyboard entry: frame count, narration, visual direction, key graphic elements, on-screen strings.
2. Write the beat table: frame ranges for each element (see the example below).
3. Write `sNN(f)` using the engine helpers. Keep it under about 90 lines.
4. Check that frame 0, the middle frame and the last frame all look intentional. Check that nothing uses randomness outside `rng`.
5. Register it in `SH`, set the frame count, and confirm the number matches the storyboard.
6. Do not edit shots that are already built or already rendered (006 and 013).

Example beat table (shot 002, 113 frames):
| Frames | Element |
|---|---|
| 0 to 10 | "15 FT WIDE" tag pops in on the left dimension line |
| 4 to 26 | Two carriages slide in from opposite sides |
| 30 to 100 | Crowd dots fill the alley, color lerps amber to deep red, counter climbs to 10,000 |
| 50 to 113 | Red pressure arrows pulse in from top and bottom |
| 100 to 113 | Hold |

## 10. Export
- Fastest: render frame-exact MP4 headlessly with the `asset-download-and-render` skill: `node render.mjs <page>.html --shot 4 --out shot_004.mp4`. No real-time wait, no WebM conversion.
- The page has a "Record this shot as WebM" button. It captures the canvas in real time at 24 fps.
- Browser WebM is variable frame rate. Convert to constant 24 fps before editing:
  `ffmpeg -i shot_004.webm -r 24 -c:v libx264 -pix_fmt yuv420p -crf 14 shot_004.mp4`
- Name outputs `shot_001.webm`, `shot_002.webm` and so on, matching the storyboard ids.

## 11. Known limits
- Shots 001 to 003 were written without visual review in a browser. If something looks wrong, fix it inside that shot's function and keep the engine untouched.
- Everything is flat shapes and text. Illustration quality is closer to MS Paint cutouts than to a hand-drawn engraving.
- The recorder runs in real time, so a shot of 9 seconds takes 9 seconds to record. Keep the tab in the foreground while recording.

## 12. Engine and reference shots (copy verbatim)
Shots 001 to 003 below are working examples of a map shot, a data and crowd shot, and a kinetic text shot. Match their structure.

```javascript
const W=1920,H=1080,FPS=24;
const C={cream:'#f8f5eb',navy:'#0f141f',red:'#b22222',gold:'#c9a227',amber:'#e8a317',tan:'#e6dcc0'};
const cv=document.getElementById('c'),g=cv.getContext('2d');
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const seg=(f,a,b)=>cl((f-a)/(b-a));
const E={out:t=>1-Math.pow(1-t,3),back:t=>1+2.7*Math.pow(t-1,3)+1.7*Math.pow(t-1,2),io:t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2};
const fill=c=>{g.fillStyle=c;g.fillRect(0,0,W,H)};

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
const star=(r1,r2,n)=>Array.from({length:n*2},(_,i)=>{const r=i%2?r1:r2,a=i*Math.PI/n;return[Math.cos(a)*r,Math.sin(a)*r]});
function rough(p,seed,a=3,step=40){
 const r=rng(seed),o=[];
 for(let i=0;i<p.length;i++){
  const[x1,y1]=p[i],[x2,y2]=p[(i+1)%p.length],n=Math.max(1,Math.round(Math.hypot(x2-x1,y2-y1)/step));
  for(let k=0;k<n;k++){const t=k/n;o.push([x1+(x2-x1)*t+(r()-.5)*a*2,y1+(y2-y1)*t+(r()-.5)*a*2])}
 }
 return o;
}
/* one paper cutout: torn edge, light rim, drop shadow, stop-motion boil every 2 frames */
function cut(p,fill,o={}){
 const{x=0,y=0,rot=0,sc=1,seed=1,f=0,sh=1,amt=2.5,bo=1}=o;
 const q=rough(p,seed,amt),b=rng(seed*7+(f>>1)*131);
 const jx=(b()-.5)*3*bo,jy=(b()-.5)*3*bo,jr=(b()-.5)*.012*bo;
 g.save();g.translate(x+jx,y+jy);g.rotate(rot+jr);g.scale(sc,sc);
 g.beginPath();q.forEach(([a,c],i)=>i?g.lineTo(a,c):g.moveTo(a,c));g.closePath();
 if(sh){g.shadowColor='rgba(0,0,0,.38)';g.shadowBlur=6;g.shadowOffsetX=5;g.shadowOffsetY=8}
 g.fillStyle=fill;g.fill();g.shadowColor='transparent';
 g.lineWidth=2;g.strokeStyle='rgba(255,255,255,.42)';g.stroke();
 g.restore();
}
function txt(s,x,y,sz,col,o={}){
 const{fam='Cinzel',w=700,al='center',rot=0,f=0,seed=3}=o,b=rng(seed+(f>>1)*13);
 g.save();g.translate(x+(b()-.5)*2,y+(b()-.5)*2);g.rotate(rot);
 g.font=`${w} ${sz}px "${fam}",serif`;g.textAlign=al;g.textBaseline='middle';g.fillStyle=col;g.fillText(s,0,0);g.restore();
}
function tag(s,x,y,sz,bg,fg,o={}){
 const fam=o.fam||'Cinzel';g.font=`700 ${sz}px "${fam}",serif`;
 const w=g.measureText(s).width+sz*1.3,h=sz*1.9,sc=o.sc==null?1:o.sc,seed=o.seed||s.length*3;
 g.save();g.translate(x,y);g.rotate(o.rot||0);g.scale(sc,sc);
 cut(rect(-w/2,-h/2,w,h),bg,{seed,f:o.f||0,amt:2.2});
 txt(s,0,0,sz,fg,{fam,f:o.f||0,seed});
 g.restore();
}

/* SHOT 001: Paris street pin, 40 frames */
function pinY(f){
 if(f<14){const t=seg(f,2,14);return-150+825*t*t}
 return 675-28*Math.abs(Math.sin((f-14)*.45))*Math.exp(-(f-14)*.18);
}
function s1(f){
 fill(C.cream);
 const z=1+f*.0016;g.save();g.translate(960,540);g.scale(z,z);g.translate(-960,-540);
 const r=rng(11);
 for(let rr=0;rr<7;rr++)for(let c=0;c<10;c++){
  const w=130+r()*26,h=90+r()*30;if(r()<.12)continue;
  cut(rect(-w/2,-h/2,w,h),rr%2?C.tan:'#eadfc5',{x:150+c*186,y:150+rr*150,seed:rr*20+c,f,sh:0,amt:3,bo:.35});
 }
 g.globalAlpha=.55*E.out(seg(f,8,20));g.fillStyle=C.red;g.fillRect(0,666,W,18);g.globalAlpha=1;
 if(f>=14){const k=(f-14)%12;g.strokeStyle=`rgba(178,34,34,${.7-k*.055})`;g.lineWidth=6;g.beginPath();g.arc(960,675,12+k*9,0,6.2832);g.stroke()}
 const py=pinY(f);
 cut([[0,0],[-30,-48],[-34,-70],[-20,-92],[0,-98],[20,-92],[34,-70],[30,-48]],C.red,{x:960,y:py,seed:41,f,amt:1.5});
 cut(circ(11,12,0,-68),C.cream,{x:960,y:py,seed:42,f,sh:0,amt:1});
 const ny=775+60*(1-E.out(seg(f,10,18)));
 g.globalAlpha=seg(f,10,16);tag('RUE QUINCAMPOIX',960,ny,38,C.navy,C.cream,{rot:-.02,f,seed:7});g.globalAlpha=1;
 g.restore();
 const hx=-900+1860*E.out(seg(f,16,28));
 tag('PARIS \u2022 NOVEMBER 1719',hx,190,64,C.red,C.cream,{rot:-.015,f,seed:9});
}

/* SHOT 002: alley crush meter, 113 frames */
const lc=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
function carriage(x,y,col,f,sd){
 cut(rect(-130,-55,260,110),col,{x,y,seed:sd,f,amt:2});
 for(const[wx,wy]of[[-95,-62],[75,-62],[-95,52],[75,52]])cut(rect(wx,wy,40,12),'#2a2118',{x,y,seed:sd+wx,f,sh:0,amt:1});
 cut(rect(-60,-30,120,60),'rgba(255,255,255,.25)',{x,y,seed:sd+3,f,sh:0,amt:2});
}
function arrow(x,y,rot,f,sd){cut([[-14,0],[14,0],[14,40],[34,40],[0,80],[-34,40],[-14,40]],C.red,{x,y,rot,seed:sd,f,amt:1.5})}
function s2(f){
 fill(C.navy);
 g.strokeStyle='rgba(248,245,235,.07)';g.lineWidth=1;
 for(let x=0;x<W;x+=60){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}
 for(let y=0;y<H;y+=60){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
 for(let i=0;i<7;i++){
  cut(rect(-110,-100,220,200),'#1f2b47',{x:260+i*250,y:250,seed:100+i,f,sh:1,amt:3,bo:.4});
  cut(rect(-110,-100,220,200),'#1f2b47',{x:260+i*250,y:830,seed:200+i,f,sh:1,amt:3,bo:.4});
 }
 cut([[0,360],[W,360],[W,720],[0,720]],'#efe6cc',{seed:300,f,sh:0,amt:2,bo:.2});
 const p=E.io(seg(f,30,100)),n=Math.floor(p*820),col=lc([232,163,23],[139,0,0],p),r=rng(99);
 carriage(-300+1060*E.out(seg(f,4,24)),470,'#7a3e1d',f,310);
 carriage(2300-1200*E.out(seg(f,6,26)),610,C.red,f,320);
 for(let i=0;i<n;i++){
  const x=40+r()*1840+Math.sin(i+(f>>1))*1.5,y=372+r()*336+Math.cos(i*2+(f>>1))*1.5,rad=9+r()*4;
  g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.arc(x+2,y+3,rad,0,6.2832);g.fill();
  g.fillStyle=`rgb(${col})`;g.beginPath();g.arc(x,y,rad,0,6.2832);g.fill();
 }
 g.fillStyle=`rgba(178,34,34,${p*.3})`;g.fillRect(0,360,W,360);
 if(f>=50){const o=12*Math.sin(f*.5);for(let x=300;x<1700;x+=280){arrow(x,290+o,0,f,400+x);arrow(x+140,790-o,Math.PI,f,500+x)}}
 g.strokeStyle=C.cream;g.lineWidth=3;g.beginPath();g.moveTo(70,364);g.lineTo(70,716);g.stroke();
 tag('15 FT WIDE',70,540,40,C.cream,C.navy,{rot:-Math.PI/2,f,seed:12,sc:E.out(seg(f,0,10))});
 tag('RUE QUINCAMPOIX, TOP VIEW',470,85,30,C.cream,C.navy,{f,seed:13,fam:'EB Garamond'});
 const cnt=Math.round(E.out(seg(f,30,100))*10000);
 cut(rect(-250,-60,500,120),C.cream,{x:1540,y:92,seed:14,f,amt:2});
 txt(cnt.toLocaleString('en-US'),1440,92,66,C.navy,{f,seed:15,fam:'Cinzel',w:800});
 txt('PEOPLE',1700,92,30,C.red,{f,seed:16});
}

/* SHOT 003: shouting over the barrels, 137 frames */
const BX=[300,640,960,1290,1630];
function figure(x,y,rot,f,i){
 const s=i%2?-1:1,o={x,y,rot,f,seed:600+i,amt:1.5};
 cut([[-26,0],[26,0],[22,-95],[-22,-95]],C.navy,o);
 cut(circ(20,12,0,-122),C.navy,{...o,seed:700+i});
 const sw=Math.sin(f*.6+i)*.25;
 cut([[18*s,-90],[30*s,-100],[58*s,-165],[46*s,-172]],C.navy,{...o,rot:rot+sw*s,seed:800+i});
}
function s3(f){
 fill(C.cream);
 for(let k=0;k<5;k++){const rr=(f*9+k*140)%700;g.strokeStyle=`rgba(178,34,34,${(1-rr/700)*.35})`;g.lineWidth=6;g.beginPath();g.arc(960,520,rr,0,6.2832);g.stroke()}
 const r=rng(21);
 for(let i=0;i<18;i++)cut(circ(62,14),C.navy,{x:i*115+r()*30,y:1020+r()*30,seed:900+i,f,amt:2});
 BX.forEach((x,i)=>{
  const rot=Math.sin(f*.35+i*1.7)*.05,o={x,y:900,rot,f,seed:500+i,amt:2};
  cut([[-80,-110],[-95,-50],[-100,0],[-95,50],[-80,110],[80,110],[95,50],[100,0],[95,-50],[80,-110]],'#9a6b3a',o);
  for(const hy of[-62,56])cut(rect(-98,hy,196,12),'#5c3b1a',{...o,seed:520+i+hy,sh:0,amt:1});
  const c=Math.cos(rot),s=Math.sin(rot);
  figure(x+(-110*s),900-110*c,rot,f,i);
 });
 [[14,'5,000 LIVRES!',520,330,46,210,C.gold,C.navy],[48,'7,500!',1370,300,56,240,C.navy,C.cream],[84,'9,000!',960,400,78,310,C.red,C.cream]].forEach(([t,s,x,y,sz,rad,bg,fg],i)=>{
  if(f<t)return;
  const k=E.back(seg(f,t,t+6))*(1+.03*Math.sin(f*.6)),rot=(f>>1)*.05;
  g.save();g.translate(x,y);g.scale(k,k);
  cut(star(rad*.82,rad,14),bg,{rot,seed:1000+i,f,amt:3});
  txt(s,0,0,sz,fg,{f,seed:30+i,fam:'Cinzel',w:800});
  g.restore();
 });
 [[100,'BID',300,590,-.15],[108,'ASK',1620,620,.12],[116,'SELL',1100,585,-.06]].forEach(([t,s,x,y,rot],i)=>{
  if(f>=t)tag(s,x,y,34,C.cream,C.red,{rot,f,seed:50+i,sc:E.back(seg(f,t,t+5))});
 });
}

/* timeline: all 14 shots at the storyboard frame counts */
const SH=[
[1,'The Paris Street Pin',40,s1],[2,'The Alley Crush Meter',113,s2],[3,'Shouting Over the Barrels',137,s3],
[4,'The Hunchback\u2019s Discovery',129],[5,'The Human Desk Contract',226],[6,'Wage Disparity Ledger',105,null,1],
[7,'The Footman\u2019s Errand',153],[8,'The Market Frenzy Whirlpool',145],[9,'Nightfall Inversion',89],
[10,'The Servant Buys the Master',32],[11,'The Historic Certificate Verification',56],[12,'The Architect',250],
[13,'The Unholy Trifecta',218,null,1],[14,'The Gateway Title Drop',40]
].map(([id,name,n,draw,done])=>({id,name,n,draw,done}));
function ph(f,s){
 fill(C.navy);
 tag('Shot 0'+String(s.id).padStart(2,'0'),960,430,70,C.cream,C.navy,{f,seed:2});
 txt(s.name,960,570,46,C.cream,{fam:'EB Garamond',f});
 txt(s.done?'Already rendered':'Not built yet',960,650,32,C.gold,{fam:'EB Garamond',f});
}

/* player */
const sel=document.getElementById('sel'),pl=document.getElementById('pl'),sc=document.getElementById('sc'),lb=document.getElementById('lb'),rc=document.getElementById('rc'),st=document.getElementById('st');
SH.forEach((s,i)=>{const o=document.createElement('option');o.value=i;o.textContent=`${String(s.id).padStart(3,'0')} ${s.name} (${s.n} frames)`;sel.appendChild(o)});
let cur=0,frame=0,playing=false,t0=0,rec=null;
function show(){
 const s=SH[cur];g.save();g.clearRect(0,0,W,H);(s.draw||ph)(frame,s);grain(frame);g.restore();
 sc.value=frame;lb.textContent=`Frame ${frame+1} of ${s.n}, ${(frame/FPS).toFixed(2)} s of ${(s.n/FPS).toFixed(2)} s`;
}
function pick(i,fr){cur=i;sc.max=SH[i].n-1;frame=fr==null?Math.floor(SH[i].n*.8):fr;show()}
function loop(now){
 if(!playing)return;
 const fr=Math.floor((now-t0)/(1000/FPS)),n=SH[cur].n;
 if(fr>=n){playing=false;pl.textContent='Play';if(rec){rec.stop()}return}
 if(fr!==frame){frame=fr;show()}
 requestAnimationFrame(loop);
}
function play(){
 if(frame>=SH[cur].n-1)frame=0;
 t0=performance.now()-frame*1000/FPS;playing=true;pl.textContent='Pause';requestAnimationFrame(loop);
}
pl.onclick=()=>{if(playing){playing=false;pl.textContent='Play'}else play()};
sel.onchange=()=>{playing=false;pl.textContent='Play';pick(+sel.value)};
sc.oninput=()=>{playing=false;pl.textContent='Play';frame=+sc.value;show()};
rc.onclick=async()=>{
 const s=SH[cur];
 if(!s.draw){st.textContent='This shot is not built yet.';return}
 const mime=['video/webm;codecs=vp9','video/webm'].find(m=>window.MediaRecorder&&MediaRecorder.isTypeSupported(m));
 if(!mime){st.textContent='This browser cannot record canvas video. Try Chrome or Edge.';return}
 let dl=null;try{dl=window.claude&&await claude.use('downloads')}catch(e){}
 const chunks=[];rec=new MediaRecorder(cv.captureStream(FPS),{mimeType:mime,videoBitsPerSecond:12e6});
 rec.ondataavailable=e=>e.data.size&&chunks.push(e.data);
 rec.onstop=async()=>{
  rec=null;rc.disabled=false;
  const blob=new Blob(chunks,{type:'video/webm'}),name='shot_'+String(s.id).padStart(3,'0')+'.webm';
  try{
   if(dl){await dl.save({filename:name,data:blob});st.textContent='Saved '+name}
   else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();st.textContent='Saved '+name}
  }catch(e){st.textContent='Save was cancelled or failed.'}
 };
 rc.disabled=true;st.textContent='Recording '+(s.n/FPS).toFixed(2)+' s in real time';
 frame=0;show();rec.start();play();
};
const ready=Promise.race([Promise.all([document.fonts.load('700 40px Cinzel'),document.fonts.load('800 40px Cinzel'),document.fonts.load('500 30px "EB Garamond"')]),new Promise(r=>setTimeout(r,2500))]);
ready.catch(()=>{}).then(()=>pick(0));
```
