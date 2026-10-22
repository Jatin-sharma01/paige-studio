/* Ep 03 COLD HOOK shots. Beats are fractions of n (the storyboard frame count) so a re-time keeps them on the words. */

/* 001 TXT: typewriter date on a parchment card */
S[1]=(f,n)=>{
 fill('#05070b');
 const s='FEBRUARY 25, 1793',k=Math.floor(s.length*seg(f,3,n*.62)),cy=H/2;
 const z=1+f*.0012;at(W/2,cy,z,0,()=>{
  cut(rect(-640,-170,1280,340),C.cream,{seed:12,f,amt:3,bo:.4});
  g.strokeStyle='rgba(15,20,31,.12)';g.lineWidth=2;for(let y=-120;y<=120;y+=48){g.beginPath();g.moveTo(-600,y);g.lineTo(600,y);g.stroke()}
  g.font='800 104px "Cinzel",serif';const full=g.measureText(s).width;
  txt(s.slice(0,k),-full/2,0,104,C.navy,{f,seed:4,w:800,al:'left'});
  if(k<s.length&&(f>>2)%2===0){const cw=g.measureText(s.slice(0,k)).width;g.fillStyle=C.red;g.fillRect(-full/2+cw+6,-46,8,92)}
 });
 withShake(f,[Math.round(n*.66)],()=>{if(f>=n*.66)rstamp('PARIS',W/2+420,cy+150,44,f,Math.round(n*.62),{rot:-.08})});
};

/* 003 PC: rooftops, Seine ribbon slides across, red pin drops on a grocer's shop (39 f, short-shot timing) */
S[3]=(f,n)=>{
 fill('#cfdbe3');
 push(f,.0016,()=>{
  houses(-40,W+40,560,f,{seed:31,h:180,cols:['#d9cfb6','#cfc3a5','#e3d9c0'],roof:'#6d6a73'});
  const sx=-W+W*E.out(seg(f,1,12));
  cut([[sx,600],[sx+W*2,600],[sx+W*2,770],[sx,770]],C.seine,{seed:33,f,sh:0,amt:4,bo:.3});
  g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=4;for(let i=0;i<9;i++){const x=sx+i*260+((f>>1)*6)%60;g.beginPath();g.moveTo(x,650+i%3*30);g.lineTo(x+80,650+i%3*30);g.stroke()}
  houses(-60,W+60,1100,f,{seed:37,h:230,cols:['#bfb293','#d2c6a8'],roof:'#4f4c56'});
  /* the shop */
  cut(rect(860,820,200,280),'#e6dcc0',{seed:41,f});cut(rect(880,900,160,120),C.red,{seed:42,f,sh:0});
  txt('ÉPICERIE',960,860,26,C.navy,{f,seed:43,w:800});
 });
 const py=f<12?-120+890*E.io(seg(f,6,14)):770-24*Math.abs(Math.sin((f-14)*.5))*Math.exp(-(f-14)*.2);
 if(f>=6)cut([[0,0],[-30,-48],[-34,-70],[-20,-92],[0,-98],[20,-92],[34,-70],[30,-48]],C.red,{x:960,y:py,seed:44,f,amt:1.5});
 tag('RIVER SEINE',300+40*(1-E.out(seg(f,8,14))),700,34,C.navy,C.cream,{f,seed:45,rot:-.02,sc:E.back(seg(f,8,13))});
};

/* shared grocer interior: back wall, shelves with stock. items: 0..1 how much is still on the shelves */
function grocerSet(f,dx,items=1,o={}){
 fill('#e3d6b8');
 g.fillStyle='rgba(92,59,26,.12)';for(let x=0;x<W;x+=90)g.fillRect(x+dx*.3,0,4,H);
 const r=rng(51);
 for(let s=0;s<3;s++){
  const y=250+s*190;cut(rect(140+dx*.5,y,1640,26),C.dwood,{seed:60+s,f,bo:.4});
  for(let i=0;i<14;i++){
   const gone=r()>items,kind=(i+s)%3,x=200+dx*.5+i*112+r()*10;
   if(gone||o.skip&&o.skip(s,i))continue;
   if(kind===2)sugarCone(x,y,.8,{f,seed:70+s*20+i});else soap(x,y-20,1,{f,seed:70+s*20+i,col:kind?'#e9e3cf':'#d8e4d0'});
  }
 }
}
function counter(f,dx,x=360,y=780,o={}){cut(rect(x+dx,y,o.w||1200,300),C.wood,{seed:80,f,rot:o.rot||0,bo:.5});cut(rect(x+dx-20,y-20,(o.w||1200)+40,34),C.dwood,{seed:81,f,rot:o.rot||0,bo:.5})}
const WOMEN=[{coat:'#3a4a6b',dress:'#5a3f2c'},{coat:'#6b2d2d',dress:'#2f3a4f'},{coat:'#4d5a3a',dress:'#6e5a42'},{coat:'#2f3a4f',dress:'#7a3a2a'},{coat:'#5a3f2c',dress:'#3a4a6b'}];
function woman(x,y,i,f,o={}){const w=WOMEN[i%WOMEN.length];person(x,y,{f,seed:1100+i*20,sc:o.sc||1.1,coat:w.coat,dress:w.dress,hat:'bonnet',apron:o.apron==null?'#efe9da':o.apron,armL:o.armL==null?.2:o.armL,armR:o.armR==null?-.2:o.armR,flip:o.flip||1})}
function grocer(x,y,f,o={}){person(x,y,{f,seed:1300,sc:o.sc||1.15,coat:'#efe9da',hat:'none',apron:'#d6cbb0',legs:C.ink,armL:o.armL==null?.2:o.armL,armR:o.armR==null?-.2:o.armR,flip:o.flip||1});
 if(o.mood!=null){const k=o.sc||1.15,hx=x,hy=y-238*k;g.strokeStyle=C.ink;g.lineWidth=3.5*k;g.beginPath();g.arc(hx,hy+16*k,9*k,o.mood>0?.2:3.4,o.mood>0?2.9:6.0);g.stroke()}}

/* 004 PC: grocer's interior, women at the counter, SOAP and SUGAR tags */
S[4]=(f,n)=>{
 cam(1.45,960,640,()=>{
 const dx=-f*.6;grocerSet(f,dx);
 grocer(960+dx*.7,770,f);
 counter(f,dx*.8);
 [[420,0],[700,1],[1240,2],[1520,3]].forEach(([x,i])=>woman(x+dx*1.3,1150,i,f,{sc:1.35,armR:i%2?-.6:-.2}));
 tag('SOAP',560,150,46,C.cream,C.navy,{f,seed:91,rot:-.04,sc:E.back(seg(f,n*.25,n*.25+6))});
 tag('SUGAR',1360,150,46,C.cream,C.navy,{f,seed:92,rot:.03,sc:E.back(seg(f,n*.42,n*.42+6))});
 if(f>n*.72)tag('CHEAP',960,110,64,C.red,C.cream,{f,seed:93,rot:-.03,sc:E.back(seg(f,n*.72,n*.72+6))});
 });
};

/* 005 PC: shopkeeper holds up a high price tag (39 f) */
S[5]=(f,n)=>{
 cam(1.45,960,640,()=>{
 grocerSet(f,0);grocer(960,770,f,{armR:-2.6,mood:-1});counter(f,0);
 const k=E.back(seg(f,2,8)),[hx,hy]=handPos(960,770,{sc:1.15,armR:-2.6},1);
 priceTag("SHOP'S PRICE",hx+160,hy-30,64,f,{sc:k*1.05,rot:.04,bg:C.cream,fg:C.navy,seed:95});
 g.fillStyle=C.red;const ay=hy-170-8*Math.sin(f*.5);g.beginPath();g.moveTo(hx+400,ay);g.lineTo(hx+440,ay+50);g.lineTo(hx+360,ay+50);g.fill();
 });
};

/* 006 PC: the crowd raises a smaller crimson tag; the big one jitters and shrinks */
S[6]=(f,n)=>{
 cam(1.45,960,640,()=>{
 grocerSet(f,0);grocer(960,770,f,{armR:-2.6,mood:-1});counter(f,0);
 const[hx,hy]=handPos(960,770,{sc:1.15,armR:-2.6},1),shrink=lerp(1.05,.72,E.io(seg(f,n*.3,n*.85)));
 priceTag("SHOP'S PRICE",hx+160+Math.sin(f*1.7)*4,hy-30,64,f,{sc:shrink,rot:.04+Math.sin(f*.9)*.02,seed:95});
 [[360,0],[640,1],[1320,2],[1600,3]].forEach(([x,i])=>woman(x,1160,i,f,{sc:1.35,armR:i===1?-2.7:-.3}));
 const[wx,wy]=handPos(640,1160,{sc:1.35,armR:-2.7},1);
 priceTag("OUR PRICE",wx+110,wy-30,46,f,{bg:C.red,fg:C.cream,seed:96,rot:-.05+Math.sin(f*1.3)*.02,sc:E.back(seg(f,3,10))});
 });
};

/* 007 PC: crowd surges forward, counter slides aside, shopkeeper rocks back */
S[7]=(f,n)=>{
 cam(1.45,960,640,()=>{
 const p=E.io(seg(f,n*.25,n*.75)),sh=f>n*.45&&f<n*.6?shakeAt(f,Math.round(n*.45),8):[0,0];
 g.save();g.translate(sh[0],sh[1]);
 grocerSet(f,0);
 grocer(960+p*120,770,f,{armL:.2+p*1.2,armR:-.2-p*1.4,mood:-1,flip:1});
 counter(f,p*-520,360,780,{rot:-p*.06});
 for(let row=0;row<2;row++)[[300,0],[620,1],[940,2],[1260,3],[1580,4]].forEach(([x,i])=>{
  const j=i+row*5,y=lerp(1260,1080,p)+row*90-row*p*40;woman(x+row*140-70+Math.sin(f*.4+j)*6,y,j,f,{sc:1.3+row*.15,armL:.9,armR:-.9-p*.6})});
 g.restore();
 });
};

/* 008 PC: shelves emptied item by item into sacks; the last bar of soap drops and bounces */
S[8]=(f,n)=>{
 cam(1.45,960,640,()=>{
 const p=seg(f,2,n*.7);grocerSet(f,0,1,{skip:(s,i)=>(s*14+i)/42<p*1.05});
 const r=rng(81);
 for(let k=0;k<10;k++){const t0=2+k*(n*.065),t=seg(f,t0,t0+9);if(t<=0||t>=1)continue;
  const x0=220+r()*1500,y0=250+Math.floor(r()*3)*190,x1=520+(k%3)*440,y1=930;
  const x=lerp(x0,x1,t),y=lerp(y0,y1,t)-Math.sin(t*3.14)*160;if(k%3===2)sugarCone(x,y,.8,{f,seed:2000+k,rot:t*5});else soap(x,y,1,{f,seed:2000+k,rot:t*6})}
 [520,960,1400].forEach((x,i)=>sack(x,1090,1.5,{f,seed:2100+i,col:'#c8b48a'}));
 const t=seg(f,n*.62,n*.62+8),bx=1600,by=t<1?lerp(440,1000,t*t):1000-40*Math.abs(Math.sin((f-n*.62-8)*.55))*Math.exp(-(f-n*.62-8)*.2);
 if(f>=n*.62)soap(bx,by,1.3,{f,seed:2200,rot:.2});
 });
};

/* 009 PC: apron pocket stuffed with paper notes, spilling over */
S[9]=(f,n)=>{
 fill('#5a3f2c');
 push(f,.0009,()=>{
  cut(rect(260,-80,1400,1300),'#3a4a6b',{seed:2300,f,bo:.3});
  cut([[420,60],[1500,60],[1560,1160],[360,1160]],'#efe9da',{seed:2301,f,bo:.35});
  g.strokeStyle='rgba(92,59,26,.35)';g.lineWidth=3;for(let y=120;y<1160;y+=70){g.beginPath();g.moveTo(400,y);g.lineTo(1540,y);g.stroke()}
  const r=rng(2310),m=Math.floor(lerp(4,16,seg(f,0,n*.7)));
  for(let i=0;i<m;i++){const a=-.5+r()*1,x=820+r()*300,up=lerp(0,1,seg(f,i*4,i*4+10));
   note(x,690-up*(120+r()*90),360,{f,seed:2400+i*3,rot:a,val:['100 L','50 L','25 L','5 L'][i%4]})}
  /* pocket front covers the bottom of the notes */
  cut([[640,560],[1290,560],[1250,900],[680,900]],'#e2dccb',{seed:2302,f});
  g.strokeStyle='rgba(92,59,26,.45)';g.setLineDash([14,10]);g.lineWidth=4;g.strokeRect(668,580,594,300);g.setLineDash([]);
  for(let i=0;i<3;i++){const t0=n*.55+i*9,t=seg(f,t0,t0+18);if(t>0)note(1100+i*120+t*160,600+t*560,300,{f,seed:2500+i,rot:.6+t*2+i})}
 });
};

/* 012 MG: balance scale, one loaf against a growing stack of notes; the scale slams down (43 f) */
S[12]=(f,n)=>{
 parchment(f);
 const k=E.out(seg(f,2,n*.75)),tilt=lerp(-.16,.22,E.back(seg(f,n*.55,n*.75))),cx=W/2,cy=330;
 cut(rect(cx-16,cy,32,560),C.dwood,{seed:2600,f});cut(rect(cx-180,880,360,40),C.dwood,{seed:2601,f});
 at(cx,cy,1,tilt,()=>{
  cut(rect(-560,-12,1120,24),C.wood,{seed:2602,f});
  [-1,1].forEach((s,i)=>{g.strokeStyle=C.ink;g.lineWidth=3;g.beginPath();g.moveTo(s*520,0);g.lineTo(s*520-130,230);g.moveTo(s*520,0);g.lineTo(s*520+130,230);g.stroke();
   at(s*520,230,1,-tilt,()=>{cut(ell(170,26,18),C.gold,{seed:2603+i,f});
    if(s<0)loaf(0,-60,1,{f,seed:2610});
    else{const m=Math.floor(k*18);for(let j=0;j<m;j++)note((j%2?8:-8),-20-j*16,250,{f,seed:2620+j,rot:(j%3-1)*.04,sh:j===m-1?1:0})}})});
 });
 tag('1 LOAF',cx-520,980,40,C.navy,C.cream,{f,seed:2690,sc:E.back(seg(f,2,7))});
 tag('NOTES',cx+520,980,40,C.red,C.cream,{f,seed:2691,sc:E.back(seg(f,5,10))});
};

/* 013 PC: three grim grocers, then a note in a hand wilts, yellows and crumbles to confetti */
S[13]=(f,n)=>{
 const cut1=Math.round(n*.42);
 if(f<cut1){
  fill('#d9cba8');
  [440,960,1480].forEach((x,i)=>{grocer(x,1214,f,{sc:3,mood:-1,armL:.1,armR:-.1});
   const hy=1214-238*3;g.fillStyle=C.ink;g.save();g.translate(x,hy);g.rotate(.15);g.fillRect(-26,-12,18,7);g.restore();g.save();g.translate(x,hy);g.rotate(-.15);g.fillRect(8,-12,18,7);g.restore()});
  return;
 }
 fill(C.navy);
 const t=seg(f,cut1+4,n-14),age=E.io(t),wilt=E.io(seg(f,cut1+8,n-24));
 cut([[700,1080],[760,760],[860,700],[990,720],[1060,820],[1100,1080]],C.skin,{seed:2700,f});
 if(f<n-16){at(940,560,1,wilt*.5,()=>{g.save();g.transform(1,0,wilt*.35,1-wilt*.25,0,wilt*40);note(0,0,520,{f,seed:2710,age});g.restore()})}
 confetti(980,560,f,n-18,70,{seed:2720,cols:['#cdbb8c','#b9a476','#e3d6b8',C.red],v:520});
};

/* 014 PC: pull back over the crowd, a spotlight finds an elderly couple, 1720 slams in */
S[14]=(f,n)=>{
 fill('#bdb39a');
 const z=lerp(1.35,1,E.io(seg(f,0,n*.5)));
 at(W/2,H*.62,z,0,()=>{g.translate(-W/2,-H*.62);
  houses(-80,W+80,520,f,{seed:2800,h:200});
  crowdBand(-40,W+40,700,26,f,{seed:2801,col:'#2f3a4f',sc:1.3,bonnets:.6});
  person(860,1040,{f,seed:2810,sc:1.25,coat:'#6e6a62',hat:'bonnet',hatCol:'#d9d4c8',dress:'#4f4a44',armR:-.5});
  person(1060,1040,{f,seed:2830,sc:1.25,coat:'#5c5a55',hat:'tricorne',hatCol:'#3a3833',armL:.6});
  cut(rect(1094,800,10,240),C.dwood,{seed:2850,f,sh:0});
  crowdBand(-40,W+40,1020,20,f,{seed:2802,col:'#1f2b47',sc:1.6,bonnets:.5});
 });
 const sp=seg(f,n*.45,n*.6);if(sp>0)spotlight(960,720,lerp(1400,360,E.out(sp)),.62*sp);
 const t0=Math.round(n*.8);withShake(f,[t0+4],()=>dateStamp('1720',f,t0,1460,240,{sz:110,seed:2860}));
};

/* 017 PC: family at a table; the savings jar empties into a purse; the father warns the child */
S[17]=(f,n)=>{
 cam(1.5,960,760,()=>{
 fill('#e3d6b8');
 cut(rect(1250,140,420,320),'#c9d6df',{seed:2900,f,bo:.3});g.fillStyle=C.dwood;g.fillRect(1452,140,14,320);g.fillRect(1250,292,420,14);
 const lean=E.io(seg(f,n*.5,n*.7));
 person(460,980,{f,seed:2910,sc:1.4,coat:'#6b2d2d',dress:'#2f3a4f',hat:'bonnet',apron:'#efe9da',armR:-1.2});
 person(1380,980,{f,seed:2930,sc:1.45,coat:'#3a4a6b',hat:'tricorne',armL:lerp(.2,1.6,lean),armR:-.2});
 person(1080,1000,{f,seed:2950,sc:.95,coat:'#4d5a3a',hat:'none',armL:.3,armR:-.3});
 cut(rect(300,760,1300,40),C.dwood,{seed:2960,f});cut(rect(360,800,40,280),C.dwood,{seed:2961,f});cut(rect(1500,800,40,280),C.dwood,{seed:2962,f});
 /* jar and purse */
 const empty=seg(f,n*.08,n*.42),r=rng(2970);
 cut([[620,760],[600,640],[640,600],[740,600],[780,640],[760,760]],'rgba(200,220,230,.85)',{seed:2971,f});
 for(let i=0;i<14;i++){const left=i/14>empty;if(left)coin(640+(i%5)*28,740-Math.floor(i/5)*26,14,{f,seed:2980+i,sh:0})}
 cut([[860,760],[830,700],[880,680],[930,700],[900,760]],'#7a5a3a',{seed:2972,f});
 for(let k=0;k<6;k++){const t=seg(f,n*.08+k*5,n*.08+k*5+8);if(t>0&&t<1)coin(lerp(700,880,t),lerp(640,700,t)-Math.sin(t*3.14)*60,14,{f,seed:2990+k})}
 if(f>n*.38)tag('EMPTY',880,620,32,C.red,C.cream,{f,seed:2999,sc:E.back(seg(f,n*.38,n*.38+6))});
 if(lean>.5){const[hx,hy]=handPos(1380,980,{sc:1.45,armL:lerp(.2,1.6,lean)},-1);cut(rect(-5,-38,10,38),C.skin,{x:hx,y:hy,seed:3000,f,sh:0})}
 });
};

/* 018 TXT: PAPER MONEY LIES. */
S[18]=(f,n)=>typeCard('PAPER MONEY LIES.',f,{t0:1,sz:124,sw:780,sh:120,strip:C.cream,fg:C.red});

/* 020 PC: deputies hold up the LAW 1720 book and raise their hands in a pledge */
S[20]=(f,n)=>{
 cam(1.5,960,820,()=>{
 fill('#d9cba8');
 g.fillStyle='rgba(92,59,26,.18)';for(let x=60;x<W;x+=240)g.fillRect(x,0,90,H*.62);
 const hold=E.back(seg(f,n*.18,n*.28)),pledge=E.io(seg(f,n*.62,n*.74));
 const deps=[[300,'wig'],[560,'none'],[820,'wig'],[1100,'none'],[1360,'wig'],[1620,'none']];
 deps.forEach(([x,h],i)=>{const nod=Math.sin(f*.35+i)*.03*seg(f,n*.3,n*.6);
  at(x,1000,1,nod,()=>person(0,0,{f,seed:3100+i*20,sc:1.25,coat:['#1f2b47','#2f3a4f','#3a2a2a'][i%3],hat:h,armR:i===2?lerp(-.2,-2.9,hold):lerp(-.2,-2.9,pledge),armL:.2}))});
 cut(rect(160,860,1600,40),C.dwood,{seed:3200,f});cut(rect(200,900,1520,200),C.wood,{seed:3201,f});
 for(let i=0;i<5;i++)cut(rect(-90,-22,180,44),['#6b2d2d','#2f3a4f','#4d5a3a'][i%3],{x:520+i*16,y:840-i*40,seed:3210+i,f,rot:(i%2-.5)*.08});
 const[bx,by]=handPos(820,1000,{sc:1.25,armR:lerp(-.2,-2.9,hold)},1);
 if(hold>0)at(bx,by-70,hold,-.05,()=>{cut(rect(-110,-70,220,140),'#6b2d2d',{seed:3220,f});txt('LAW',0,-22,40,C.gold,{f,seed:3221,w:800});txt('1720',0,28,40,C.gold,{f,seed:3222,w:800})});
 if(f>n*.76)tag('NEVER AGAIN',960,140,64,C.red,C.cream,{f,seed:3230,rot:-.03,sc:E.back(seg(f,n*.76,n*.76+6))});
 });
};

/* 022 PC: a press feeds out a note that unfolds into a map of France; BACKED BY LAND seal */
S[22]=(f,n)=>{
 parchment(f);
 const fe=E.out(seg(f,2,n*.3)),un=E.io(seg(f,n*.3,n*.6));
 press(380,940,.95,f,{p:Math.abs(Math.sin(f*.25))*(1-un)});
 const nx=lerp(560,960,fe),ny=lerp(880,540,un);
 if(un<.98){g.save();g.globalAlpha=1-un;note(nx,ny,lerp(300,700,un),{f,seed:3300,rot:lerp(-.05,0,un)});g.restore()}
 if(un>0){g.save();g.globalAlpha=un;france(1040,560,lerp(.4,1.05,un),C.tan,{f,seed:3310});g.restore()}
 const t0=Math.round(n*.62);
 if(f>=t0){const[sc,al]=slam(f,t0);g.save();g.globalAlpha=al;at(1240,760,sc,-.08,()=>{cut(star(100,120,18),C.gold,{seed:3320,f,amt:2});txt('BACKED',0,-20,34,C.navy,{f,seed:3321,w:800});txt('BY LAND',0,24,34,C.navy,{f,seed:3322,w:800})});g.restore()}
};

/* 024 PC: dusk square, a guillotine silhouette rises; title card slams in, then 0.3 s of black */
S[24]=(f,n)=>{
 const blk=n-7;if(f>=blk){fill('#000');return}
 const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#2b2236');sky.addColorStop(.6,'#7a4a3a');sky.addColorStop(1,'#c27a4a');g.fillStyle=sky;g.fillRect(0,0,W,H);
 houses(-60,W+60,760,f,{seed:3400,h:260,cols:['#2a2230','#30263a'],roof:'#1a1520',win:'rgba(232,163,23,.35)',sh:0});
 cut([[0,760],[W,760],[W,H],[0,H]],'#3a2e2a',{seed:3401,f,sh:0,bo:.2});
 g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=3;for(let y=790;y<H;y+=40){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
 const rise=E.io(seg(f,n*.06,n*.55));
 g.save();g.beginPath();g.rect(0,0,W,900);g.clip();guillotine(960,900+(1-rise)*640,1.05,f,{});g.restore();
 const t0=Math.round(n*.66);
 if(f>=t0){g.fillStyle=`rgba(5,7,11,${.55*seg(f,t0,t0+4)})`;g.fillRect(0,0,W,H);
  const[sc,al]=slam(f,t0);withShake(f,[t0+4],()=>{g.save();g.globalAlpha=al;at(W/2,H/2-30,sc,-.02,()=>{
   cut(rect(-800,-110,1600,220),C.cream,{seed:3410,f,amt:4});txt('THE BLOOD-STAINED CURRENCY',0,6,84,C.red,{f,seed:3411,w:800})});
   tag('EPISODE 03',W/2,H/2+150,38,C.navy,C.cream,{f,seed:3412});g.restore()})}
};
