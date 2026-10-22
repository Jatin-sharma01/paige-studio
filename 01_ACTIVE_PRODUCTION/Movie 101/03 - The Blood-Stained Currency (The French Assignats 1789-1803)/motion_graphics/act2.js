/* Ep 03 ACT 2: The Printing Press (1790 to 1792). Beats are fractions of n. Uses the act 1 kit. */

/* blocks of authorised paper, stacked from a baseline. list: [[label, millions, colour]] ; scale px per million */
function blocks(x,base,w,list,f,px,o={}){let y=base;list.forEach(([lb,m,col,t],i)=>{const h=m*px*(t==null?1:t);if(h<2)return;
 cut(rect(-w/2,-h,w,h),col,{x,y,f,seed:(o.seed||9300)+i,amt:2,bo:.5});if(h>50)txt(lb,x,y-h/2,Math.min(64,h*.5),C.cream,{f,seed:(o.seed||9300)+20+i,w:800});y-=h});return y}
function strongbox(x,y,s,f,lid=0){at(x,y,s,0,()=>{cut(rect(-200,-180,400,180),'#4b4f58',{f,seed:9400});g.save();g.translate(-200,-180);g.rotate(-lid*1.2);cut(rect(0,-60,400,60),'#5b5f68',{f,seed:9401});g.restore();
 for(const bx of[-150,150])cut(rect(bx-12,-180,24,180),'#2f3238',{f,seed:9402+bx,sh:0})})}
function bell(x,y,s,f,o={}){at(x,y,s,o.rot||0,()=>{cut([[-90,0],[-70,-40],[-60,-140],[-30,-180],[30,-180],[60,-140],[70,-40],[90,0]],o.col||'#a8823a',{f,seed:o.seed||9500});cut(circ(16,10,0,14),C.ink,{f,seed:(o.seed||9500)+1,sh:0})})}
function lineAxes(x0,y0,x1,y1,f,lbl){g.fillStyle=C.navy;g.fillRect(x0,y0,6,y1-y0);g.fillRect(x0,y1,x1-x0,6);if(lbl)lbl.forEach(([s,t])=>txt(s,lerp(x0,x1,t),y1+40,30,C.navy,{f,seed:9600+s.length,w:800}))}

/* 076 APRIL 1790: a note labelled INTEREST perched on a paper slide starts to slip */
S[76]=(f,n)=>{
 parchment(f);cut([[300,300],[1700,820],[1700,880],[300,360]],C.wood,{seed:9700,f,bo:.4});cut(rect(260,300,60,600),C.dwood,{seed:9701,f});
 const t=E.io(seg(f,n*.35,n))*.35,x=lerp(420,1600,t),y=lerp(250,690,t);note(x,y,300,{f,seed:9710,rot:.36});
 tag('INTEREST',x,y-140,36,C.gold,C.navy,{f,seed:9711});dateStamp('APRIL 1790',f,3,360,130,{seed:9712});
};

/* 077 interest on the note drops from 5% to 3%; the note passes from hand to hand across a market table */
S[77]=(f,n)=>{
 fill('#d6cbb0');const c1=Math.round(n*.45);
 if(f<c1){note(760,540,700,{f,seed:9800});const v=f<c1*.55?5:3,[sc]=f>=c1*.55?slam(f,Math.round(c1*.55)):[1];at(1340,360,sc,-.08,()=>{cut(circ(120,22),C.gold,{f,seed:9801});txt(v+'%',0,4,100,C.navy,{f,seed:9802,w:800})});tag('INTEREST',1340,540,38,C.navy,C.cream,{f,seed:9803});return}
 cut(rect(160,700,1600,40),C.dwood,{seed:9810,f});cut(rect(200,740,1520,300),C.wood,{seed:9811,f});
 for(let i=0;i<5;i++)person(280+i*340,1300,{f,seed:9820+i*20,sc:1.6,coat:['#5a3f2c','#3a4a6b','#6b2d2d','#4d5a3a','#2f3a4f'][i],hat:['bonnet','tricorne','cap','none','bonnet'][i],dress:i%4===0?'#2f3a4f':0,armL:1.2,armR:-1.2});
 const p=seg(f,c1+4,n-6)*4,k=Math.floor(p),fr=E.io(p-k),x=lerp(280+k*340,280+(k+1)*340,fr);note(x,560-Math.sin(fr*3.14)*90,220,{f,seed:9850});
 tag('PAYMENT',960,160,48,C.red,C.cream,{f,seed:9860});
};

/* 078 an investor locks a bond away in an iron strongbox */
S[78]=(f,n)=>{
 fill('#3b2f2a');person(560,1000,{f,seed:9900,sc:1.5,coat:'#2a2a33',hat:'tricorne',armR:-1.2});
 const lid=1-E.out(seg(f,n*.4,n*.6));strongbox(1160,900,1.4,f,lid);
 const t=E.io(seg(f,n*.1,n*.4));if(t<1)note(lerp(800,1160,t),lerp(560,700,t),260,{f,seed:9910});
 if(f>n*.62){const[sc,al]=slam(f,Math.round(n*.62));at(1160,720,sc,0,()=>{g.strokeStyle='#8d8a80';g.lineWidth=14;g.beginPath();g.arc(0,-26,36,Math.PI,0);g.stroke();cut(rect(-50,-26,100,80),C.gold,{f,seed:9920})})}
 tag('BOND',1160,320,48,C.gold,C.navy,{f,seed:9930,sc:E.back(seg(f,4,10))});
};

/* 079 a note flies out of a pocket and bounces from counter to counter */
S[79]=(f,n)=>{
 fill('#e3d6b8');for(let i=0;i<4;i++){cut(rect(160+i*440,700,340,40),C.dwood,{seed:10000+i,f});cut(rect(180+i*440,740,300,340),C.wood,{seed:10010+i,f})}
 const p=seg(f,2,n-6)*4,k=Math.min(3,Math.floor(p)),fr=p-k,x=lerp(330+k*440,330+(k+1)*440,fr),y=680-Math.abs(Math.sin(fr*3.14))*300;
 note(x,y,200,{f,seed:10020,rot:f*.2});tag('SPENT',960,160,52,C.red,C.cream,{f,seed:10030,sc:E.back(seg(f,n*.5,n*.5+6))});
};

/* 081 Necker at a desk with a balance of credit, shaking his head at a press */
S[81]=(f,n)=>{
 fill('#d9cba8');press(1460,960,.9,f,{p:Math.abs(Math.sin(f*.2))});
 const sh=Math.sin(f*.6)*.08*seg(f,n*.5,n*.6);at(620,1000,1,sh,()=>person(0,0,{f,seed:6010,sc:1.4,coat:'#3b2f2a',hat:'wig',armL:.9,armR:-.9}));
 cut(rect(360,800,560,40),C.dwood,{seed:10100,f});cut(rect(400,840,480,240),C.wood,{seed:10101,f});
 at(840,780,1,0,()=>{cut(rect(-6,-140,12,140),C.ink,{f,seed:10102,sh:0});cut(rect(-90,-150,180,10),C.ink,{f,seed:10103,sh:0});cut(ell(40,8,10,-90,-110),C.gold,{f,seed:10104});cut(ell(40,8,10,90,-110),C.gold,{f,seed:10105})});
 tag('CREDIT',840,560,36,C.navy,C.cream,{f,seed:10110});
 if(f>n*.55)tag('NO PAPER MONEY',1460,220,48,C.red,C.cream,{f,seed:10120,sc:E.back(seg(f,n*.55,n*.55+6))});
 tag('NECKER',620,140,44,C.cream,C.navy,{f,seed:10130});
};

/* 083 a carriage leaves Paris; Alpine peaks slide in from the right */
S[83]=(f,n)=>{
 fill('#cfdbe3');const p=E.io(seg(f,0,n));
 houses(-40-p*1400,1200-p*1400,760,f,{seed:10200,h:240});
 for(let i=0;i<4;i++){const x=lerp(2200,900,p)+i*320;cut([[x-260,760],[x,330+i%2*90],[x+260,760]],i%2?'#8b97a6':'#a7b2bf',{seed:10210+i,f,bo:.4});cut([[x-70,450+i%2*90],[x,330+i%2*90],[x+70,450+i%2*90]],'#f4f1e8',{seed:10220+i,f,sh:0})}
 cut([[0,760],[W,760],[W,H],[0,H]],'#8fa06a',{seed:10230,f,sh:0,bo:.2});carriage(820,900,1.3,f,{trunk:1});
 tag('PARIS',300-p*600,200,44,C.navy,C.cream,{f,seed:10240});if(p>.5)tag('SWITZERLAND',1500,200,44,C.red,C.cream,{f,seed:10241,sc:E.back(seg(f,n*.5,n*.5+6))});
};

/* 084 deputies rub their hands around a printing press and a ring of keys */
S[84]=(f,n)=>{
 fill('#3b2a3a');const lg=g.createRadialGradient(960,600,50,960,600,700);lg.addColorStop(0,'rgba(232,163,23,.35)');lg.addColorStop(1,'rgba(232,163,23,0)');g.fillStyle=lg;g.fillRect(0,0,W,H);
 press(960,900,1,f,{p:.3});
 [[420,0],[700,1],[1220,2],[1500,3]].forEach(([x,i])=>{const rub=Math.sin(f*.9+i)*.25;deputy(x,1060,i,f,{sc:1.35,armL:.9+rub,armR:-.9-rub,flip:x<960?1:-1})});
 const s=E.back(seg(f,n*.4,n*.5));at(960,360,s,Math.sin(f*.2)*.1,()=>{g.strokeStyle=C.gold;g.lineWidth=10;g.beginPath();g.arc(0,0,50,0,6.2832);g.stroke();for(let k=0;k<3;k++){const a=1.2+k*.5;cut(rect(0,-8,110,16),C.gold,{x:Math.cos(a)*50,y:Math.sin(a)*50,rot:a,f,seed:10300+k})}});
 tag('THE TREASURY',960,160,46,C.gold,C.navy,{f,seed:10310,sc:E.back(seg(f,n*.5,n*.5+6))});
};

/* 085 a heavy chain on a lever snaps; the lever goes limp */
S[85]=(f,n)=>{
 fill('#cbbf9f');const t0=Math.round(n*.45);
 withShake(f,[t0],()=>{cut(rect(820,860,280,60),C.dwood,{seed:10400,f});const lim=f<t0?0:E.out(seg(f,t0,t0+10))*.9;
  at(960,860,1,-.5+lim,()=>cut(rect(-14,-420,28,420),C.wood,{f,seed:10401}));
  for(let i=0;i<8;i++){const broken=f>=t0&&i===4;const fallen=f>=t0?(i<4?-1:1)*E.out(seg(f,t0,t0+12)):0;
   const x=300+i*80+fallen*60,y=500+fallen*fallen*300+(f>=t0&&i>=4?E.out(seg(f,t0,t0+10))*200:0);if(broken)continue;
   g.strokeStyle='#5d5a52';g.lineWidth=14;g.beginPath();g.ellipse(x,y,36,22,i%2?0:1.57,0,6.2832);g.stroke()}});
 if(f>t0)tag('NO RESTRAINT',1400,200,52,C.red,C.cream,{f,seed:10410,sc:E.back(seg(f,t0,t0+6))});
};

/* 086 SEPT 1790: the 3% sticker peels off the note and floats away */
S[86]=(f,n)=>{
 parchment(f);note(900,560,900,{f,seed:10500});const t=E.io(seg(f,n*.35,n*.8));
 at(lerp(1300,1700,t),lerp(300,-160,t),1,t*1.5,()=>{cut(circ(110,22),C.gold,{f,seed:10501});txt('3%',0,4,90,C.navy,{f,seed:10502,w:800})});
 if(f>n*.82)tag('0% INTEREST',900,920,56,C.red,C.cream,{f,seed:10503,sc:E.back(seg(f,n*.82,n*.82+6))});
 dateStamp('SEPT 1790',f,3,340,130,{seed:10504});
};

/* 087 LEGAL TENDER slams on the note; a creditor reluctantly accepts notes at the counter */
S[87]=(f,n)=>{
 const c1=Math.round(n*.45);
 if(f<c1){parchment(f);withShake(f,[Math.round(c1*.3)+4],()=>{note(960,540,900,{f,seed:10500});rstamp('LEGAL TENDER',960,540,96,f,Math.round(c1*.3))});return}
 fill('#d6cbb0');cut(rect(160,760,1600,40),C.dwood,{seed:10600,f});cut(rect(200,800,1520,280),C.wood,{seed:10601,f});
 person(560,1060,{f,seed:10610,sc:1.4,coat:'#3a4a6b',hat:'cap',armR:-1.3});
 const sh=Math.sin(f*.5)*.06;at(1360,1060,1,sh,()=>person(0,0,{f,seed:10630,sc:1.45,coat:'#2a2a33',hat:'tricorne',armL:1.2,flip:-1}));
 for(let i=0;i<4;i++){const t=E.out(seg(f,c1+4+i*4,c1+12+i*4));if(t>0)note(lerp(760,1150,t),lerp(620,700-i*14,t),200,{f,seed:10640+i,rot:(i%2-.5)*.1})}
 tag('AT FACE VALUE',960,160,48,C.red,C.cream,{f,seed:10660,sc:E.back(seg(f,c1+6,c1+12))});
};

/* 088 a 400M block, then an 800M block drops on top */
S[88]=(f,n)=>{parchment(f);g.fillStyle=C.navy;g.fillRect(560,940,800,6);
 const d=E.out(seg(f,n*.3,n*.45)),top=blocks(960,940,420,[['400M',400,C.navy],['800M',800,C.red]].map((b,i)=>i?[...b,d]:b),f,.5);
 if(f>n*.5)tag('NEW PAPER',1450,top+120,44,C.red,C.cream,{f,seed:10700,sc:E.back(seg(f,n*.5,n*.5+6))});withShake(f,[Math.round(n*.45)],()=>{});};

/* 089 a dashed fence at 1.2 BILLION with a sign: NEVER */
S[89]=(f,n)=>{parchment(f);g.fillStyle=C.navy;g.fillRect(560,940,800,6);blocks(960,940,420,[['400M',400,C.navy],['800M',800,C.red]],f,.5);
 const y=940-1200*.5-4,p=E.out(seg(f,n*.15,n*.45));g.strokeStyle=C.gold;g.lineWidth=8;g.setLineDash([30,18]);g.beginPath();g.moveTo(300,y);g.lineTo(300+1320*p,y);g.stroke();g.setLineDash([]);
 txt('1.2 BILLION',380,y-40,40,C.navy,{f,seed:10800,w:800,al:'left'});
 if(f>n*.55){const[sc,al]=slam(f,Math.round(n*.55));at(1500,y-120,sc,-.06,()=>{cut(rect(-150,-60,300,120),C.cream,{f,seed:10801});txt('NEVER',0,4,64,C.red,{f,seed:10802,w:800})});cut(rect(1494,y-60,12,60),C.dwood,{seed:10803,f,sh:0})}};

/* 090 the stack has tripled (400M to 1.2B); a calendar runs Sept 1790 to May 1791; the fence cracks */
S[90]=(f,n)=>{parchment(f);g.fillStyle=C.navy;g.fillRect(560,940,800,6);blocks(960,940,420,[['400M',400,C.navy],['800M',800,C.red]],f,.5);
 const y=940-604;g.strokeStyle=C.gold;g.lineWidth=8;g.setLineDash([30,18]);g.beginPath();g.moveTo(300,y);g.lineTo(1620,y);g.stroke();g.setLineDash([]);
 if(f<n*.4)tag('x3',1400,620,90,C.red,C.cream,{f,seed:10900,sc:E.back(seg(f,3,9))});
 const mo=['SEPT 1790','OCT','NOV','DEC','JAN 1791','FEB','MAR','APR','MAY 1791'],k=Math.min(8,Math.floor(seg(f,n*.35,n*.85)*9));
 if(f>n*.35)at(1550,240,1,0,()=>{cut(rect(-190,-110,380,220),C.cream,{f,seed:10901});cut(rect(-190,-110,380,54),C.red,{f,seed:10902,sh:0});txt(mo[k],0,30,52,C.navy,{f,seed:10903,w:800})});
 if(f>n*.86){g.strokeStyle=C.red;g.lineWidth=6;g.beginPath();g.moveTo(940,y-40);g.lineTo(970,y);g.lineTo(950,y+30);g.lineTo(985,y+70);g.stroke();tag('8 MONTHS',600,200,52,C.red,C.cream,{f,seed:10904})}};

/* 091 MAY 1791: a 600M block smashes through the fence and keeps climbing */
S[91]=(f,n)=>{parchment(f);g.fillStyle=C.navy;g.fillRect(560,940,800,6);const t0=Math.round(n*.3),d=E.out(seg(f,t0,t0+8));
 withShake(f,[t0+8],()=>{const top=blocks(960,940,420,[['400M',400,C.navy],['800M',800,C.red],['600M',600,C.amber,d]],f,.42);
  const y=940-1200*.42;g.strokeStyle=C.gold;g.lineWidth=8;g.setLineDash([30,18]);g.beginPath();g.moveTo(300,y);g.lineTo(740,y);g.moveTo(1180,y);g.lineTo(1620,y);g.stroke();g.setLineDash([]);
  if(d>.9)for(let i=0;i<6;i++){const t=seg(f,t0+8,t0+30),r=rng(10950+i);cut(rect(-30,-6,60,12),C.gold,{x:960+(r()-.5)*400*t,y:y-200*t+600*t*t,rot:t*6,seed:10960+i,f,sh:0})}});
 dateStamp('MAY 1791',f,3,340,130,{seed:10970});};

/* 092 the press cranks out speech bubbles: DEFICIT, WAR, EMERGENCY */
S[92]=(f,n)=>{fill('#d9cba8');press(560,960,1.1,f,{p:Math.abs(Math.sin(f*.3))});
 ['DEFICIT','WAR','EMERGENCY'].forEach((s,i)=>{const t0=n*.15+i*n*.22,t=E.out(seg(f,t0,t0+14));if(t<=0)return;const x=lerp(760,1300+i*80,t),y=lerp(500,240+i*240,t);
  at(x,y,t,(i-1)*.05,()=>{cut(ell(240,90,24),C.cream,{f,seed:11000+i});cut([[-40,70],[-90,140],[10,80]],C.cream,{f,seed:11010+i,sh:0});txt(s,0,4,54,i===1?C.red:C.navy,{f,seed:11020+i,w:800})})});};

/* 093 three scenes each pull the press lever: a ledger hole, a rebel crowd, a soldier's contract */
S[93]=(f,n)=>{fill('#d9cba8');const k=Math.min(2,Math.floor(f/(n/3))),lf=f-k*n/3,pull=E.io(seg(lf,n/3*.5,n/3*.75));
 press(1400,960,1,f,{p:pull});
 if(k===0){cut(rect(240,300,620,520),C.paper,{seed:11100,f});cut(ell(150,80,18,550,560),'#1b140f',{seed:11101,f,sh:0});tag('BUDGET GAP',550,240,44,C.navy,C.cream,{f,seed:11102})}
 else if(k===1){crowdBand(160,940,880,10,f,{seed:11110,col:'#2f3a4f',sc:1.6,caps:.7,bob:10});tag('PROVINCIAL REVOLT',550,240,44,C.red,C.cream,{f,seed:11111})}
 else{person(500,1000,{f,seed:11120,sc:1.4,coat:'#2a4a8a',hat:'bicorne',armR:-1.2});cut(rect(640,520,220,280),C.paper,{seed:11121,f,rot:.05});txt('CONTRACT',750,560,30,C.navy,{f,seed:11122,w:800});tag('ARMY CONTRACT',550,240,44,C.navy,C.cream,{f,seed:11123})}
 g.strokeStyle=C.red;g.lineWidth=6;g.setLineDash([20,14]);g.beginPath();g.moveTo(900,600);g.lineTo(1230,560);g.stroke();g.setLineDash([]);
 if(pull>.5)tag('PRINT!',1400,300,52,C.red,C.cream,{f,seed:11130+k,sc:E.back(seg(lf,n/3*.6,n/3*.6+5))});};

/* 094 1791: a large note beside a small 5-livre note; a worker is paid in small notes */
S[94]=(f,n)=>{parchment(f);const c1=Math.round(n*.4);
 if(f<c1){note(700,520,720,{f,seed:11200,val:'500 L'});note(1400,600,260*E.back(seg(f,8,16)),{f,seed:11201,val:'5 L'});
  if(f>16)tag('DOWN TO 5 LIVRES',1400,860,44,C.red,C.cream,{f,seed:11202,sc:E.back(seg(f,16,22))});dateStamp('1791',f,3,330,130,{seed:11203});return}
 fill('#d6cbb0');person(620,1020,{f,seed:11210,sc:1.5,coat:'#2a2a33',hat:'tricorne',armR:-1.2});person(1300,1020,{f,seed:11230,sc:1.5,coat:'#5a3f2c',hat:'cap',armL:1.2,flip:-1});
 for(let i=0;i<6;i++){const t=E.out(seg(f,c1+6+i*6,c1+14+i*6));if(t>0)note(lerp(800,1120,t),lerp(620,640-i*14,t),140,{f,seed:11240+i,val:'5 L',rot:(i%3-1)*.1})}
 tag('WAGES IN PAPER',960,160,48,C.navy,C.cream,{f,seed:11260,sc:E.back(seg(f,c1+6,c1+12))});};

/* 095 dated bars: 400M AUTHORIZED (DEC 1789), 1.2B CEILING (SEPT 1790), 2.7B IN CIRCULATION (SEPT 1792) */
S[95]=(f,n)=>{parchment(f);const base=940,px=.28;g.fillStyle=C.navy;g.fillRect(240,base,1440,6);
 [[400,'400M','AUTHORIZED','DEC 1789',C.navy],[1200,'1.2B','CEILING','SEPT 1790',C.amber],[2700,'2.7B','IN CIRCULATION','SEPT 1792',C.red]].forEach(([m,lb,a,d,col],i)=>{
  const t0=4+i*n*.22,h=E.out(seg(f,t0,t0+n*.2))*m*px,x=520+i*440;bar(x,base,300,h,col,f,11300+i);
  if(h>40)txt(lb,x,Math.max(80,base-h-46),60,col,{f,seed:11310+i,w:800});txt(a,x,base+40,30,C.navy,{f,seed:11320+i,w:800});txt(d,x,base+80,28,C.red,{f,seed:11330+i,w:800})});};

/* 097 a tiny furnace burns a few notes while a church plot gets a SOLD sign */
S[97]=(f,n)=>{fill('#d6cbb0');cut(rect(300,620,320,360),'#4a3a32',{seed:11400,f});cut(rect(360,720,200,180),'#120d0b',{seed:11401,f,sh:0});
 for(let i=0;i<3;i++){const t=seg(f,n*.1+i*12,n*.1+i*12+14);if(t>0&&t<1){g.save();g.globalAlpha=1-t;note(460,lerp(500,820,t),120,{f,seed:11410+i,age:t});g.restore()}}
 const fl=(f>>1)%3;for(let i=0;i<4;i++){g.fillStyle=i%2?C.amber:C.red;g.beginPath();g.moveTo(380+i*45,900);g.quadraticCurveTo(400+i*45,800-fl*10,420+i*45,900);g.fill()}
 cut([[900,980],[1800,980],[1800,700],[900,700]],C.green,{seed:11420,f,bo:.4});cathedral(1350,760,.5,f);
 if(f>n*.55){const[sc]=slam(f,Math.round(n*.55));at(1600,620,sc,.05,()=>{cut(rect(-6,0,12,140),C.dwood,{f,seed:11430});cut(rect(-90,-60,180,80),C.red,{f,seed:11431});txt('SOLD',0,-20,40,C.cream,{f,seed:11432,w:800})})}
 tag('SOME',460,520,40,C.navy,C.cream,{f,seed:11440});};

/* 098 a giant press floods the room with notes, covering the furnace */
S[98]=(f,n)=>{fill('#d6cbb0');cut(rect(300,620,320,360),'#4a3a32',{seed:11400,f});press(1300,980,1.3,f,{p:Math.abs(Math.sin(f*.5))});
 const m=Math.floor(E.in?0:seg(f,2,n-8)*120),r=rng(11500);
 for(let i=0;i<m;i++){const x=1000-r()*900,y=1080-(i/120)*640-r()*120;note(x,y,170,{f,seed:11510+i%40,rot:r()*2,sh:i>m-6?1:0})}
 tag('FASTER THAN RETIRED',960,140,48,C.red,C.cream,{f,seed:11590,sc:E.back(seg(f,n*.5,n*.5+6))});};

/* 099 GRESHAM'S LAW: a bad coin shoves the good coin out of the door */
S[99]=(f,n)=>{fill('#d9cba8');cut(rect(1300,260,420,720),'#3a2a1a',{seed:11600,f});cut(rect(1340,300,340,680),'#15100b',{seed:11601,f,sh:0});
 const p=E.io(seg(f,n*.45,n*.85));const gx=lerp(1150,1510,p),gs=lerp(1,.35,p);
 g.save();g.globalAlpha=1-Math.max(0,p-.6)/.4;at(gx,lerp(820,700,p),gs,0,()=>{coin(0,0,120,{f,seed:11610,col:C.gold});txt('GOOD',0,0,34,C.navy,{f,seed:11611,w:800})});g.restore();
 at(lerp(820,1050,p),820,1,0,()=>{note(0,0,260,{f,seed:11620,rot:-.1,age:.5});txt('BAD',0,-110,34,C.red,{f,seed:11621,w:800})});
 const[sc,al]=slam(f,3);g.save();g.globalAlpha=al;at(700,220,sc,-.03,()=>{cut(rect(-460,-80,920,160),C.cream,{f,seed:11630});txt("GRESHAM'S LAW",0,4,80,C.red,{f,seed:11631,w:800})});g.restore();};

/* 100 chart: paper value falls month by month while gold and silver stay flat */
S[100]=(f,n)=>{parchment(f);lineAxes(260,180,1660,900,f,[['1790',0],['1791',.5],['1792',1]]);
 txt('BAD MONEY DRIVES OUT GOOD',960,110,52,C.red,{f,seed:11700,w:800});
 const p=E.io(seg(f,n*.25,n*.85)),N=24,gold=[],pap=[];for(let i=0;i<=N;i++){const x=lerp(280,1640,i/N);gold.push([x,300]);pap.push([x,300+Math.pow(i/N,1.3)*420+Math.sin(i*1.7)*10])}
 const e1=ribbon(gold,p,C.gold,14,f,11701),e2=ribbon(pap,p,C.red,14,f,11702);
 if(e1)tag('GOLD & SILVER',Math.min(1450,e1[0]+120),e1[1]-60,32,C.gold,C.navy,{f,seed:11703});if(e2&&p>.2)tag('PAPER',Math.min(1500,e2[0]+90),e2[1]+60,32,C.red,C.cream,{f,seed:11704});};

/* 101 a shopkeeper slides écus under a floorboard; a farmer buries a jar of gold in a barn */
S[101]=(f,n)=>{fill('#d6cbb0');g.fillStyle=C.dwood;g.fillRect(W/2-4,0,8,H);
 cut(rect(0,860,W/2,220),C.wood,{seed:11800,f,sh:0});const b=E.io(seg(f,n*.15,n*.5));g.save();g.translate(440,860);g.rotate(-b*.4+E.io(seg(f,n*.5,n*.6))*b*.4);cut(rect(0,-10,300,24),C.dwood,{f,seed:11801});g.restore();
 for(let i=0;i<5;i++)coin(520+i*40,lerp(700,900,seg(f,n*.25+i*4,n*.25+i*4+8)),24,{f,seed:11810+i,col:C.silver});
 person(300,880,{f,seed:11820,sc:1.2,coat:'#efe9da',apron:'#d6cbb0',armR:-1.2});tag('ÉCUS',480,180,46,C.silver,C.navy,{f,seed:11830});
 cut(rect(W/2,0,W/2,H),'#7a5a3a',{seed:11840,f,sh:0});cut([[W/2,860],[W,860],[W,H],[W/2,H]],'#5a3f2c',{seed:11841,f,sh:0});
 const dig=E.io(seg(f,n*.45,n*.85));cut(ell(140,40,16,1400,880),'#2a1e14',{seed:11842,f,sh:0});
 at(1400,lerp(760,900,dig),1,0,()=>{cut([[-50,0],[-60,-80],[-30,-110],[30,-110],[60,-80],[50,0]],'#a87a4a',{f,seed:11843});coin(0,-60,22,{f,seed:11844})});
 cut([[1240,880],[1560,880],[1560,960],[1240,960]],'#5a3f2c',{seed:11845,f,sh:0});
 person(1680,880,{f,seed:11850,sc:1.2,coat:'#4d5a3a',hat:'none',armL:1.2+Math.sin(f*.5)*.3});tag("LOUIS D'OR",1440,180,46,C.gold,C.navy,{f,seed:11860});};

/* 102 carriages leave the city gate with heavy trunks; a trunk bursts open with coin */
S[102]=(f,n)=>{fill('#cfdbe3');cut([[0,820],[W,820],[W,H],[0,H]],'#8a7a5a',{seed:11900,f,sh:0});
 cut([[200,820],[200,260],[620,260],[620,820],[520,820],[520,480],[300,480],[300,820]],'#bcb29a',{seed:11901,f,bo:.4});
 const p=seg(f,0,n);for(let i=0;i<3;i++)carriage(lerp(420,1900,p)-i*460,940,1.1,f,{trunk:1,seed:11910+i*10,col:['#3a2a2a','#2a3a4a','#4a3a2a'][i]});
 confetti(lerp(420,1900,p)-460,760,f,Math.round(n*.5),24,{seed:11950,cols:[C.gold,C.silver],v:360});
 tag('ÉMIGRÉS',960,160,48,C.navy,C.cream,{f,seed:11960,sc:E.back(seg(f,4,10))});};

/* 103 a market stall with coin trays; the remaining coins wink out one by one */
S[103]=(f,n)=>{fill('#e3d6b8');cut([[300,300],[1620,300],[1700,440],[220,440]],C.red,{seed:12000,f});for(let i=0;i<7;i++)cut([[300+i*190,440],[395+i*190,440],[347+i*190,500]],i%2?C.red:C.cream,{seed:12001+i,f,sh:0});
 cut(rect(300,700,1320,40),C.dwood,{seed:12010,f});cut(rect(340,740,1240,300),C.wood,{seed:12011,f});
 for(let t=0;t<3;t++){cut(rect(420+t*400,600,320,100),'#5c3b1a',{seed:12020+t,f});for(let i=0;i<8;i++){const k=t*8+i,gone=f>n*.1+k*(n*.7/24);if(!gone)coin(460+t*400+(i%4)*70,630+Math.floor(i/4)*40,22,{f,seed:12030+k,col:i%2?C.gold:C.silver,sh:0})}}
 if(f>n*.82)tag('NO COIN',960,200,60,C.red,C.cream,{f,seed:12090,sc:E.back(seg(f,n*.82,n*.82+6))});dateStamp('BY 1792',f,3,320,130,{seed:12091});};

/* 104 a church bell is lowered from its tower by ropes */
S[104]=(f,n)=>{fill('#cfdbe3');cut([[0,940],[W,940],[W,H],[0,H]],'#8fa06a',{seed:12100,f,sh:0});
 cut(rect(760,240,400,700),'#cfc6b0',{seed:12101,f,bo:.4});cut([[740,240],[960,40],[1180,240]],'#a89f88',{seed:12102,f,bo:.4});cut(rect(860,300,200,260),'#15171c',{seed:12103,f,sh:0});
 const d=E.io(seg(f,n*.15,n*.95)),by=lerp(520,880,d);g.strokeStyle='#8a7a5a';g.lineWidth=6;g.beginPath();g.moveTo(940,300);g.lineTo(940,by-180);g.moveTo(980,300);g.lineTo(980,by-180);g.stroke();
 bell(960,by,1,f,{rot:Math.sin(f*.2)*.06});tag('SMALL CHANGE RUNS SHORT',960,1010,40,C.navy,C.cream,{f,seed:12110,sc:E.back(seg(f,4,10))});};

/* 106 a leaning tower of paper notes propped up by stacks of bell-metal coins */
S[106]=(f,n)=>{parchment(f);const lean=.12+Math.sin(f*.15)*.02;
 at(960,920,1,lean,()=>{for(let i=0;i<14;i++)note(Math.sin(i*1.3)*10,-40-i*44,360,{f,seed:12200+i,sh:i===13?1:0})});
 for(let s=0;s<2;s++)for(let i=0;i<Math.floor(E.out(seg(f,4+s*8,n*.6))*8);i++)coin(1200+s*120,920-i*26,40,{f,seed:12240+s*10+i,col:'#a8823a',squash:.35});
 bell(1500,920,.6,f);tag('PROPPED UP BY BELLS',960,140,48,C.navy,C.cream,{f,seed:12260,sc:E.back(seg(f,n*.4,n*.4+6))});};

/* 107 the same loaf with two tags: a small price in coin, a big one in paper; a discount gauge dips */
S[107]=(f,n)=>{parchment(f);loaf(560,620,2,{f,seed:12300});
 priceTag('IN COIN',300,320,40,f,{seed:12301,bg:C.gold,fg:C.navy,sc:E.back(seg(f,4,10))});
 priceTag('IN PAPER',760,300,40*lerp(1,1.6,E.out(seg(f,n*.3,n*.6))),f,{seed:12302,bg:C.red,fg:C.cream,sc:E.back(seg(f,10,16))});
 const v=E.io(seg(f,n*.45,n*.9));at(1400,700,1,0,()=>{cut(circ(280,32),C.cream,{f,seed:12310});g.lineWidth=40;g.strokeStyle=C.tan;g.beginPath();g.arc(0,0,210,Math.PI,0);g.stroke();
  g.strokeStyle=C.red;g.beginPath();g.arc(0,0,210,Math.PI,Math.PI+Math.PI*(1-v*.45));g.stroke();g.save();g.rotate(-Math.PI/2+(Math.PI/2)*(1-v*.45*2)*1);g.restore();
  const a=Math.PI+Math.PI*(1-v*.45);g.strokeStyle=C.navy;g.lineWidth=10;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*190,Math.sin(a)*190);g.stroke();txt('PAPER VS COIN',0,90,34,C.navy,{f,seed:12311,w:800})});
 if(f>n*.9)tag('STEEP DISCOUNT',1400,300,44,C.red,C.cream,{f,seed:12320,sc:E.back(seg(f,n*.9,n*.9+4))});};

/* 108 a shop price board split into METAL and PAPER columns */
S[108]=(f,n)=>{fill('#e3d6b8');cut(rect(460,140,1000,800),'#1f2b47',{seed:12400,f});g.fillStyle=C.cream;g.fillRect(956,240,8,640);
 txt('METAL',710,220,56,C.gold,{f,seed:12401,w:800});txt('PAPER',1210,220,56,C.red,{f,seed:12402,w:800});
 ['BREAD','SOAP','SUGAR','CANDLES','WINE'].forEach((s,i)=>{const t0=n*.1+i*n*.12;if(f<t0)return;const s1=E.back(seg(f,t0,t0+5));
  txt(s,560,330+i*120,34,C.cream,{f,seed:12410+i,w:700,al:'left'});at(860,330+i*120,s1,0,()=>cut(circ(20,12),C.gold,{f,seed:12420+i}));
  at(1300,330+i*120,s1,0,()=>{for(let k=0;k<3;k++)cut(rect(-30+k*22,-16,40,32),C.cream,{f,seed:12430+i*3+k,sh:0,rot:.1})})});};

/* 110 a crown icon cracks; carriages file out of Paris in the background */
S[110]=(f,n)=>{fill('#cfdbe3');houses(-40,W+40,700,f,{seed:12500,h:200});cut([[0,700],[W,700],[W,H],[0,H]],'#8a7a5a',{seed:12501,f,sh:0});
 for(let i=0;i<4;i++)carriage((lerp(-200,2200,seg(f,0,n))+i*520)%2400-200,820,.6,f,{trunk:1,seed:12510+i*10});
 const c=seg(f,n*.3,n*.5),sp=E.out(seg(f,n*.5,n*.8))*40;
 at(960-sp,520,1,-sp*.004,()=>cut([[-200,80],[-200,-80],[-120,0],[-40,-120],[0,-20],[0,80]],C.gold,{f,seed:12520}));
 at(960+sp,520,1,sp*.004,()=>cut([[0,80],[0,-20],[40,-120],[120,0],[200,-80],[200,80]],C.gold,{f,seed:12521}));
 if(c>0){g.strokeStyle=C.ink;g.lineWidth=6;g.beginPath();g.moveTo(960,400);g.lineTo(950,470);g.lineTo(975,520);g.lineTo(955,600);g.stroke()}
 if(f>n*.6)tag('TRUST BROKEN',960,140,52,C.red,C.cream,{f,seed:12530,sc:E.back(seg(f,n*.6,n*.6+6))});};

/* 111 TXT: red paper rips across the screen: WAR (33 f) */
S[111]=(f,n)=>{fill(C.navy);const p=E.out(seg(f,1,7)),r=rng(12600);g.fillStyle=C.red;g.beginPath();g.moveTo(-50,0);for(let x=0;x<=W*p;x+=40)g.lineTo(x,300+r()*40);for(let x=W*p;x>=0;x-=40)g.lineTo(x,780+r()*40);g.closePath();g.fill();
 const[sc,al]=slam(f,6,3);withShake(f,[9],()=>{g.save();g.globalAlpha=al;at(W/2,H/2,sc,-.02,()=>txt('WAR',0,10,260,C.cream,{f,seed:12601,w:800}));g.restore()});};

/* 112 APRIL 1792: paper Europe, red arrow from France to Austria */
S[112]=(f,n)=>{europe(700,640,1.15,f,{AUSTRIA:'#c9a6a0'});const[ax,ay]=frPt(2.4,47.5,700,640,1.15),[bx,by]=frPt(15.5,48.2,700,640,1.15);
 const p=E.out(seg(f,n*.2,n*.6));if(p>0){const ex=lerp(ax,bx,p),ey=lerp(ay,by,p)-Math.sin(p*3.14)*120;g.strokeStyle=C.red;g.lineWidth=16;g.lineCap='round';g.beginPath();g.moveTo(ax,ay);g.quadraticCurveTo((ax+bx)/2,Math.min(ay,by)-120*p,ex,ey);g.stroke();
  g.fillStyle=C.red;g.beginPath();g.arc(ex,ey,22,0,6.2832);g.fill()}
 dateStamp('APRIL 1792',f,3,340,130,{seed:12700});if(f>n*.65)tag('WAR ON AUSTRIA',1500,900,46,C.red,C.cream,{f,seed:12701,sc:E.back(seg(f,n*.65,n*.65+6))});};

/* 113 boots, bread and powder kegs feed into a press labelled NEW NOTES */
S[113]=(f,n)=>{fill('#d9cba8');press(1300,980,1.2,f,{p:Math.abs(Math.sin(f*.4)),label:'NEW NOTES'});
 for(let i=0;i<9;i++){const t0=i*n*.09,t=seg(f,t0,t0+n*.25);if(t<=0||t>=1)continue;const x=lerp(-100,1120,t),y=820-Math.sin(t*3.14)*80,k=i%3;
  if(k===0)loaf(x,y,.7,{f,seed:12800+i});else if(k===1)at(x,y,1,0,()=>{cut([[-40,-80],[0,-80],[0,0],[60,0],[60,30],[-40,30]],C.ink,{f,seed:12810+i})});else at(x,y,1,0,()=>{cut(ell(50,64,14),C.dwood,{f,seed:12820+i});cut(rect(-50,-10,100,12),C.ink,{f,seed:12830+i,sh:0})})}
 const m=Math.floor(seg(f,n*.3,n)*10);for(let i=0;i<m;i++)note(1500+i*14,900-i*26,180,{f,seed:12840+i,rot:(i%3-1)*.1,sh:i===m-1?1:0});
 tag('FOOD',300,180,40,C.navy,C.cream,{f,seed:12850});tag('BOOTS',560,180,40,C.navy,C.cream,{f,seed:12851});tag('POWDER',820,180,40,C.navy,C.cream,{f,seed:12852});};

/* 114 two lines: prices climb steeply, wages flat (67 f) */
S[114]=(f,n)=>{parchment(f);lineAxes(300,200,1620,900,f);const p=E.io(seg(f,3,n-8)),N=20,pr=[],wg=[];for(let i=0;i<=N;i++){const x=lerp(320,1600,i/N);pr.push([x,800-Math.pow(i/N,1.8)*560]);wg.push([x,800])}
 const a=ribbon(pr,p,C.red,14,f,12900),b=ribbon(wg,p,C.navy,14,f,12901);if(a)tag('PRICES',Math.min(1480,a[0]+40),a[1]-60,36,C.red,C.cream,{f,seed:12902});if(b)tag('WAGES',Math.min(1480,b[0]+40),b[1]+60,36,C.navy,C.cream,{f,seed:12903});};
