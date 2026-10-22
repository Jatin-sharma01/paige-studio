/* Ep 03 ACT 3: The Terror & The Maximum (1793 to 1794). Beats are fractions of n. Uses the act 1 and act 2 kits. */

/* ---- act 3 kit ---- */
function gear(x,y,r,teeth,rot,col,f,seed){const p=[];for(let i=0;i<teeth*2;i++){const a=i/(teeth*2)*6.2832,rr=i%2?r:r*1.16;p.push([Math.cos(a-.11)*rr,Math.sin(a-.11)*rr]);p.push([Math.cos(a+.11)*rr,Math.sin(a+.11)*rr])}
 at(x,y,1,rot,()=>{cut(p,col,{f,seed,amt:1.2,bo:.4});cut(circ(r*.62,20),'rgba(0,0,0,.18)',{f,seed:seed+1,sh:0,amt:1});cut(circ(r*.2,12),C.ink,{f,seed:seed+2,sh:0,amt:1});
  g.fillStyle=col;for(let k=0;k<4;k++){g.save();g.rotate(k*1.5708);g.fillRect(-r*.06,r*.2,r*.12,r*.42);g.restore()}})}
function boot(x,y,s,f,seed,rot=0){at(x,y,s,rot,()=>{cut([[-34,-110],[14,-110],[14,-28],[70,-18],[76,8],[-34,8]],C.dwood,{f,seed,amt:1.5});cut(rect(-34,-6,110,14),C.ink,{f,seed:seed+1,sh:0,amt:1})})}
function cow(x,y,s,f,seed){at(x,y,s,0,()=>{for(const lx of[-120,-80,90,124])cut(rect(lx-9,-120,18,120),'#8a7a66',{f,seed:seed+lx,amt:1});
 cut([[-150,-230],[150,-220],[150,-120],[-150,-125]],'#b9ab94',{f,seed,amt:2});g.strokeStyle='rgba(42,33,24,.45)';g.lineWidth=4;for(let i=0;i<5;i++){g.beginPath();g.moveTo(-60+i*28,-210);g.quadraticCurveTo(-50+i*28,-170,-60+i*28,-135);g.stroke()}
 cut([[150,-230],[230,-240],[250,-170],[205,-150],[160,-190]],'#b9ab94',{f,seed:seed+1,amt:1.5});cut([[176,-240],[160,-275],[190,-246]],'#efe9da',{f,seed:seed+2,sh:0,amt:1})})}
function handcart(x,y,dir,f,seed,load=1){g.save();g.translate(x,y);g.scale(dir,1);cut(rect(-120,-150,240,80),C.wood,{f,seed,amt:1.5});
 g.strokeStyle=C.dwood;g.lineWidth=10;g.beginPath();g.moveTo(-120,-100);g.lineTo(-230,-80);g.stroke();
 for(let i=0;i<load;i++)sack(-60+i*60,-150,.5,{f,seed:seed+5+i});at(0,-50,1,f*.25*dir,()=>{cut(circ(50,12),C.dwood,{f,seed:seed+2});g.strokeStyle=C.ink;g.lineWidth=5;g.beginPath();g.moveTo(-46,0);g.lineTo(46,0);g.moveTo(0,-46);g.lineTo(0,46);g.stroke()});g.restore()}
function eyes(x,y,s,f,dart,o={}){const bl=o.blink&&((f+(o.ph||0))%40<3);at(x,y,s,0,()=>{for(const ex of[-26,26]){g.fillStyle='#f4f1e8';g.beginPath();g.ellipse(ex,0,20,bl?2:13,0,0,6.2832);g.fill();
 if(!bl){g.fillStyle=C.ink;g.beginPath();g.arc(ex+dart*8,0,7,0,6.2832);g.fill()}}})}
function snow(f,x0,x1,seed,n=60){const r=rng(seed);g.fillStyle='rgba(255,255,255,.9)';for(let i=0;i<n;i++){const x=lerp(x0,x1,r())+Math.sin(f*.05+i)*14,y=(r()*H+f*(2+r()*2))%H,s=3+r()*4;g.beginPath();g.arc(x,y,s,0,6.2832);g.fill()}}
function pike(x,y,len,f,seed){g.strokeStyle=C.dwood;g.lineWidth=9;g.beginPath();g.moveTo(x,y);g.lineTo(x,y-len);g.stroke();cut([[-14,0],[0,-60],[14,0]],C.silver,{x,y:y-len,f,seed,amt:1})}
function dashed(x0,y0,x1,y1,col,w=6){g.save();g.setLineDash([22,14]);g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.restore()}

/* 117 cut to black on the blade; crowd silhouettes and raised hats rise in the dark. No detail. */
S[117]=(f,n)=>{fill('#06080c');if(f<5)return;const up=E.out(seg(f,5,n*.45));
 g.fillStyle='rgba(120,40,40,.18)';g.fillRect(0,0,W,H*.5);
 crowdBand(-40,W+40,lerp(1260,980,up),26,f,{col:'#262d3c',sc:1.7,seed:13101,bob:2});
 const r=rng(13110);for(let i=0;i<9;i++){const t=E.out(seg(f,n*.3+i*2,n*.6+i*2)),x=120+i*210+r()*40;if(t<=0)continue;
  const y=lerp(1000,520+r()*140,t);g.strokeStyle='#151a24';g.lineWidth=16;g.beginPath();g.moveTo(x-10,y+200);g.lineTo(x,y+20);g.stroke();
  cut([[-50,0],[-36,-26],[0,-18],[36,-26],[50,0],[0,-6]],'#1e2430',{x,y,f,seed:13120+i,amt:1.5})}
 crowdBand(-40,W+40,lerp(1340,1100,up),20,f,{col:'#0b0e14',sc:2.2,seed:13102,bob:2});};

/* 118 1793: Europe map; Britain, Holland, then Spain turn red */
S[118]=(f,n)=>{const t1=n*.25,t2=n*.42,t3=n*.72,cols={};if(f>t1)cols.BRITAIN=C.red;if(f>t2)cols.HOLLAND=C.red;if(f>t3)cols.SPAIN=C.red;
 withShake(f,[Math.round(t1),Math.round(t2),Math.round(t3)].map(t=>t+4),()=>europe(900,480,1,f,cols));
 [[t1,'WAR WITH BRITAIN',520,170],[t2,'WAR WITH HOLLAND',1300,170],[t3,'WAR WITH SPAIN',520,960]].forEach(([t,s,x,y],i)=>{if(f>t)tag(s,x,y,40,C.red,C.cream,{f,seed:13200+i,sc:E.back(seg(f,t,t+6))})});
 dateStamp('1793',f,3,1700,980,{seed:13210});};

/* 119 army blocks close in on France; the treasury chest opens empty */
S[119]=(f,n)=>{fill('#9fb8c8');france(620,560,.95,C.tan,{f});const p=E.io(seg(f,0,n*.6));
 [[-160,300],[620,-120],[1300,420],[620,1200]].forEach(([sx,sy],k)=>{const[tx,ty]=[lerp(sx,620+(sx-620)*.42,p),lerp(sy,560+(sy-560)*.42,p)];
  for(let i=0;i<6;i++)cut(rect(-26,-18,52,36),[C.red,'#f4f1e8',C.navy,'#3a4a2a'][k],{x:tx+(i%3-1)*62,y:ty+Math.floor(i/3)*46+Math.sin(f*.6+i)*3,f,seed:13300+k*10+i,amt:1})});
 const lid=E.out(seg(f,n*.45,n*.7));strongbox(1500,860,1,f,lid);
 if(lid>.5)rstamp('EMPTY',1500,560,80,f,Math.round(n*.68));tag('THE TREASURY',1500,960,36,C.navy,C.cream,{f,seed:13340});};

/* 120 callback: the hook's grocery riot replayed in a cooler grade, FEB 25, 1793 */
S[120]=(f,n)=>{const a=n*.62;if(f<a)S[7](Math.min(73,Math.floor(f/a*74)),74);else S[8](Math.min(49,Math.floor((f-a)/(n-a)*50)),50);
 g.save();g.globalCompositeOperation='multiply';g.fillStyle='#a3b6cf';g.fillRect(0,0,W,H);g.restore();
 dateStamp('FEB 25, 1793',f,4,360,120,{seed:13400});};

/* 121 the note's value gauge falls from 100 to 40; the lost part glows crimson */
S[121]=(f,n)=>{parchment(f);note(600,540,620,{f,seed:13500,age:E.io(seg(f,n*.15,n*.75))*.4});
 const v=lerp(100,40,E.io(seg(f,n*.15,n*.75))),x=1300,top=200,bot=880,hh=bot-top;
 cut(rect(x-110,top-20,220,hh+40),C.cream,{f,seed:13501,bo:.4});
 g.fillStyle=C.navy;g.fillRect(x-80,bot-hh*v/100,160,hh*v/100);g.fillStyle=C.red;g.fillRect(x-80,top,160,hh*(1-v/100));
 txt(Math.round(v)+'',x+260,bot-hh*v/100,90,C.navy,{f,seed:13502,w:800});
 if(f>n*.78)tag('ABOUT 60% LOST',x,120,44,C.red,C.cream,{f,seed:13503,sc:E.back(seg(f,n*.78,n*.78+6))});dateStamp('1793',f,3,300,120,{seed:13504});};

/* 122 counter climbs to 5 BILLION; last year's 2.7B bar sits beneath as a ghost */
S[122]=(f,n)=>{parchment(f);const base=920,px=.15,p=E.io(seg(f,n*.1,n*.75));g.fillStyle=C.navy;g.fillRect(560,base,800,6);
 bar(960,base,360,lerp(2700,5000,p)*px,C.red,f,13600);
 g.save();g.setLineDash([18,12]);g.strokeStyle=C.navy;g.lineWidth=5;g.strokeRect(780,base-2700*px,360,2700*px);g.restore();
 txt('1792: 2.7B',600,base-2700*px,34,C.navy,{f,seed:13601,w:800});
 txt((lerp(2.7,5,p)).toFixed(1)+' BILLION',1480,base-lerp(2700,5000,p)*px,72,C.red,{f,seed:13602,w:800,al:'left'});
 txt('LIVRES IN CIRCULATION',960,base+60,36,C.navy,{f,seed:13603,w:800});dateStamp('AUG 1793',f,3,330,120,{seed:13604});};

/* 123 a fork in the road: ADMIT IT or BLAME PEOPLE; the deputies walk past the first sign */
S[123]=(f,n)=>{fill('#8fa06a');g.fillStyle='#cfdbe3';g.fillRect(0,0,W,180);
 cut([[820,1100],[1100,1100],[1000,620],[940,620]],'#d9c9a2',{f,seed:13700,sh:0,bo:.3});
 cut([[940,640],[1000,600],[420,180],[300,200]],'#d9c9a2',{f,seed:13701,sh:0,bo:.3});cut([[940,600],[1000,640],[1640,210],[1540,180]],'#d9c9a2',{f,seed:13702,sh:0,bo:.3});
 cut(rect(948,340,24,300),C.dwood,{f,seed:13703});
 at(960,400,1,0,()=>{cut([[-330,-40],[-20,-40],[-20,40],[-330,40],[-370,0]],'#efe9da',{f,seed:13704});txt('ADMIT IT',-185,2,36,C.navy,{f,seed:13705,w:800})});
 at(960,500,1,0,()=>{cut([[20,-40],[400,-40],[440,0],[400,40],[20,40]],C.red,{f,seed:13706});txt('BLAME PEOPLE',220,2,36,C.cream,{f,seed:13707,w:800})});
 for(let i=0;i<3;i++){const p=E.io(seg(f,n*.05+i*8,n*.95+i*4)),x=p<.5?960:lerp(960,1500,(p-.5)*2),y=p<.5?lerp(1180,660,p*2):lerp(660,280,(p-.5)*2),sc=lerp(1.1,.45,p);
  deputy(x+(i-1)*30*sc,y,i,f,{sc})}};

/* 125 the note with a halo and a CLEAN stamp; shopkeepers in the dock */
S[125]=(f,n)=>{fill('#e3d6b8');note(520,560,560,{f,seed:13800});g.strokeStyle=C.gold;g.lineWidth=14;g.beginPath();g.ellipse(520,300+Math.sin(f*.2)*6,180,36,0,0,6.2832);g.stroke();
 rstamp('CLEAN',520,620,96,f,Math.round(n*.25),{col:C.navy});
 for(let i=0;i<3;i++)grocer(1150+i*250,790,f,{sc:1.4,mood:-1});
 cut(rect(980,700,840,40),C.dwood,{f,seed:13801,bo:.4});cut(rect(1000,740,800,340),C.wood,{f,seed:13802,bo:.4});
 if(f>n*.5)tag('THE ACCUSED',1400,170,46,C.red,C.cream,{f,seed:13803,sc:E.back(seg(f,n*.5,n*.5+6))});};

/* 126 posters of a fat monopolist and a top-hatted spy; fingers point, GUILTY stamps */
S[126]=(f,n)=>{fill('#d9cba8');[[560,'MONOPOLIST'],[1360,'BRITISH SPY']].forEach(([x,s],i)=>{
  cut(rect(x-280,120,560,720),'#efe6cc',{f,seed:13900+i*5,bo:.5});
  g.save();g.translate(x,720);if(i===0)g.scale(1.45,1);person(0,0,{f,seed:13910+i*20,sc:1.6,coat:i?'#20242e':'#5a3f2c',hat:i?'tophat':'wig',hatCol:'#16161c',armL:.15,armR:-.15});g.restore();
  tag(s,x,780,40,C.navy,C.cream,{f,seed:13930+i});
  const hp=E.out(seg(f,n*.2+i*6,n*.4+i*6));hand(x+(i?160:-160),lerp(1300,1000,hp),.9,i?-.35:.35,f,C.skin,13940+i*10);
  rstamp('GUILTY',x,420,90,f,Math.round(n*(.5+i*.12)))})};

/* 127 TXT: HIGH PRICES = CRIME, gavel strike (45 f) */
S[127]=(f,n)=>{typeCard('HIGH PRICES = CRIME',f,{t0:2,sz:92,sw:830});
 const sw=f<10?-.9+E.io(seg(f,2,8))*.9:0;at(1640,860,1,sw,()=>{cut(rect(-14,-260,28,260),C.dwood,{f,seed:14001});cut(rect(-90,-320,180,70),C.wood,{f,seed:14002})});};

/* 129 a loaf, a flour sack, firewood and shoes crouch under a lowering ceiling */
S[129]=(f,n)=>{fill('#e3d6b8');const cy=lerp(140,680,E.out(seg(f,2,n*.55)));
 cut(rect(0,860,W,220),'#c8b894',{f,seed:14100,sh:0});
 loaf(420,820,1.4,{f,seed:14101});sack(820,860,1.2,{f,seed:14102,label:'FLOUR'});
 for(let i=0;i<3;i++)at(1230,840-i*44,1,(i-1)*.06,()=>{cut(rect(-150,-20,300,40),'#7a5a3a',{f,seed:14110+i});cut(circ(20,10,150,0),'#c9a06a',{f,seed:14114+i,sh:0})});
 boot(1560,860,1.1,f,14120);boot(1660,860,1.1,f,14122);
 withShake(f,[Math.round(n*.55)],()=>{cut(rect(-40,-400,W+80,cy+400),C.navy,{f,seed:14130,bo:.4});txt('MAXIMUM',960,cy-70,64,C.gold,{f,seed:14131,w:800})});
 ['GRAIN','FLOUR','FIREWOOD','SHOES'].forEach((s,i)=>tag(s,[420,820,1230,1610][i],960,30,C.cream,C.navy,{f,seed:14140+i}));};

/* 130 formula card 1790 PRICE + 1/3; a ceiling line locks onto the chart */
S[130]=(f,n)=>{parchment(f);const[sc,al]=slam(f,3);g.save();g.globalAlpha=al;at(520,520,sc,-.03,()=>{cut(rect(-360,-110,720,220),C.navy,{f,seed:14200});txt('1790 PRICE + 1/3',0,4,60,C.cream,{f,seed:14201,w:800})});g.restore();
 lineAxes(1000,200,1720,900,f);bar(1220,900,200,300,C.navy,f,14202);txt('1790',1220,940,30,C.navy,{f,seed:14203,w:800});
 const up=E.out(seg(f,n*.25,n*.45));if(up>0)cut(rect(-100,-100*up,200,100*up),C.amber,{x:1220,y:600,f,seed:14204,amt:1.5});
 const cl=lerp(80,500,E.out(seg(f,n*.5,n*.6)));withShake(f,[Math.round(n*.6)],()=>{if(f>n*.5){dashed(1010,cl,1720,cl,C.red,8);tag('CEILING',1560,cl-50,34,C.red,C.cream,{f,seed:14205})}});};

/* 131 wages capped at 1790 + 1/2 while prices sit at + 1/3; the sum gets a crimson X */
S[131]=(f,n)=>{parchment(f);g.fillStyle=C.navy;g.fillRect(260,900,560,6);
 bar(420,900,200,300,C.navy,f,14300);const up=E.out(seg(f,4,n*.3));if(up>0)cut(rect(-100,-150*up,200,150*up),C.amber,{x:420,y:600,f,seed:14301,amt:1.5});
 txt('WAGES',420,940,30,C.navy,{f,seed:14302,w:800});bar(680,900,200,300,C.navy,f,14303);const u2=E.out(seg(f,n*.15,n*.4));if(u2>0)cut(rect(-100,-100*u2,200,100*u2),C.red,{x:680,y:600,f,seed:14304,amt:1.5});
 txt('PRICES',680,940,30,C.navy,{f,seed:14305,w:800});if(f>n*.3){txt('+1/2',420,400,44,C.navy,{f,seed:14306,w:800});txt('+1/3',680,450,44,C.red,{f,seed:14307,w:800})}
 if(f>n*.35){txt('WAGES  + 1/2',1330,420,70,C.navy,{f,seed:14308,w:800});txt('PRICES + 1/3',1330,560,70,C.navy,{f,seed:14309,w:800})}
 const x=E.out(seg(f,n*.65,n*.8));if(x>0){g.strokeStyle=C.red;g.lineWidth=26;g.lineCap='round';g.beginPath();g.moveTo(1040,330);g.lineTo(lerp(1040,1620,x),lerp(330,650,x));
  if(x>.5){const y=(x-.5)*2;g.moveTo(1620,330);g.lineTo(lerp(1620,1040,y),lerp(330,650,y))}g.stroke()}};

/* 132 chart: real prices climb far above the legal ceiling */
S[132]=(f,n)=>{parchment(f);lineAxes(260,180,1660,900,f,[['1790',0],['1793',1]]);dashed(280,620,1640,620,C.navy,8);tag('LEGAL CEILING',1450,580,32,C.navy,C.cream,{f,seed:14400});
 const p=E.io(seg(f,3,n*.85)),N=20,pts=[];for(let i=0;i<=N;i++)pts.push([lerp(280,1640,i/N),720-Math.pow(i/N,1.5)*520]);const e=ribbon(pts,p,C.red,14,f,14401);
 if(e)tag('REAL PRICES',Math.min(1500,e[0]+20),e[1]-60,34,C.red,C.cream,{f,seed:14402});};

/* 133 a flour sack: cost bar towers over the legal price bar; LOSS stamp */
S[133]=(f,n)=>{fill('#e3d6b8');sack(620,920,2.4,{f,seed:14500,label:'FLOUR'});g.fillStyle=C.navy;g.fillRect(1100,920,700,6);
 bar(1300,920,220,E.out(seg(f,4,n*.35))*560,C.red,f,14501);bar(1600,920,220,E.out(seg(f,n*.2,n*.5))*300,C.navy,f,14502);
 txt('COST',1300,970,32,C.red,{f,seed:14503,w:800});txt('LEGAL PRICE',1600,970,32,C.navy,{f,seed:14504,w:800});
 rstamp('LOSS',1450,220,90,f,Math.round(n*.6));};

/* 134 split: a baker with a cold oven and empty sack; a farmer with a thin cow and an empty feed bag */
S[134]=(f,n)=>{fill('#d9cba8');cut(rect(W/2,0,W/2,H),'#c9d6b6',{f,seed:14600,sh:0,bo:.3});g.fillStyle=C.dwood;g.fillRect(W/2-4,0,8,H);
 cut(rect(140,360,480,560),C.stone,{f,seed:14601,bo:.4});cut([[240,920],[240,640],[380,540],[520,640],[520,920]],'#141110',{f,seed:14602,sh:0,bo:.4});
 person(760,960,{f,seed:14610,sc:1.3,coat:'#efe9da',apron:'#d6cbb0',armL:.1,armR:-.1});cut([[540,960],[700,960],[690,935],[560,930]],'#c8b48a',{f,seed:14611});
 cow(1380,960,1.1,f,14620);person(1720,960,{f,seed:14630,sc:1.2,coat:'#4d5a3a',hat:'tricorne',armL:.2,armR:-.2});
 cut([[1560,960],[1650,960],[1640,920],[1580,915]],'#a8956a',{f,seed:14640});
 if(f>n*.12)tag('NO FLOUR',480,170,44,C.red,C.cream,{f,seed:14650,sc:E.back(seg(f,n*.12,n*.12+6))});
 if(f>n*.55)tag('NO FEED',1440,170,44,C.red,C.cream,{f,seed:14651,sc:E.back(seg(f,n*.55,n*.55+6))});};

/* 135 a guillotine silhouette slides in through deep shadow (no blade detail) */
S[135]=(f,n)=>{fill('#11141b');const gl=g.createLinearGradient(0,600,0,H);gl.addColorStop(0,'rgba(90,30,30,0)');gl.addColorStop(1,'rgba(90,30,30,.35)');g.fillStyle=gl;g.fillRect(0,0,W,H);
 cut(rect(0,1000,W,80),'#07090e',{f,seed:14700,sh:0});guillotine(lerp(2300,1250,E.out(seg(f,2,n*.6))),1000,1.3,f,{col:'#05070b'});spotlight(1250,600,620,.45);};

/* 137 a committee ticks names off a list; then a lantern-lit door shakes with a knock and a figure hides behind a curtain */
S[137]=(f,n)=>{if(f<n*.48){fill('#2a3048');for(let i=0;i<3;i++)deputy(560+i*400,900,i,f,{sc:1.5,hat:i===1?'wig':'none'});deskRow(f,820,{seed:14800});
  at(960,760,1,-.03,()=>{cut(rect(-220,-120,440,240),'#f3ead4',{f,seed:14801});for(let k=0;k<5;k++){g.fillStyle='rgba(15,20,31,.5)';g.fillRect(-170,-90+k*40,240,6);
   if(f>n*.08+k*n*.07){g.strokeStyle=C.red;g.lineWidth=7;g.beginPath();g.moveTo(110,-92+k*40);g.lineTo(125,-80+k*40);g.lineTo(150,-106+k*40);g.stroke()}}});
  tag('COMMITTEE',960,140,42,C.cream,C.navy,{f,seed:14802});return}
 fill('#121726');const k=[.58,.64,.7].map(t=>Math.round(n*t));
 withShake(f,k,()=>{cut(rect(500,300,420,700),'#4a3524',{f,seed:14810,bo:.4});cut(circ(14,10,860,660),C.gold,{f,seed:14811,sh:0})});
 const lg=g.createRadialGradient(1000,560,10,1000,560,300);lg.addColorStop(0,'rgba(232,163,23,.55)');lg.addColorStop(1,'rgba(232,163,23,0)');g.fillStyle=lg;g.fillRect(600,200,800,800);
 cut(rect(980,500,40,70),C.gold,{f,seed:14812});g.strokeStyle=C.ink;g.lineWidth=4;g.beginPath();g.moveTo(1000,420);g.lineTo(1000,500);g.stroke();
 cut(rect(1300,300,420,360),'#e8c46a',{f,seed:14813,bo:.4,sh:0});if(f>n*.74)at(1510,660,1,0,()=>{g.globalAlpha=E.out(seg(f,n*.74,n*.85));person(0,0,{f,seed:14820,sc:1.2,coat:'#3a2a1a',skin:'#3a2a1a',legs:'#3a2a1a',sh:0});g.globalAlpha=1});
 for(let i=0;i<5;i++)g.fillStyle='rgba(120,70,20,.35)',g.fillRect(1300+i*84,300,6,360);
 cut(rect(1270,660,480,30),C.dwood,{f,seed:14814});};

/* 138 a gear machine labelled ARRESTS; the PRICE LAWS cog clicks in and turns with it */
S[138]=(f,n)=>{navyGrid();const eng=Math.round(n*.55),cx=lerp(2150,1222,E.out(seg(f,n*.15,n*.55))),on=f>=eng;
 withShake(f,[eng],()=>{gear(800,540,260,12,f*.02,C.wood,f,14900);tag('ARRESTS',800,540,46,C.red,C.cream,{f,seed:14901});
  gear(cx,540,130,7,on?-(f-eng)*.04+.2:.2,C.gold,f,14902);tag('PRICE LAWS',cx,740,36,C.gold,C.navy,{f,seed:14903})});
 if(on)confetti(1080,540,f,eng,10,{seed:14904,cols:[C.cream,C.gold],v:300});};

/* 139 a gold coin wrapped in shackles; 6 YEARS IN IRONS */
S[139]=(f,n)=>{fill('#d9cba8');coin(960,520,230,{f,seed:15000});const p=E.io(seg(f,n*.1,n*.6));
 [[[520,180],[1400,860]],[[1400,180],[520,860]]].forEach(([[x0,y0],[x1,y1]],c)=>{const N=12;for(let i=0;i<N*p;i++){const t=i/(N-1),x=lerp(x0,x1,t),y=lerp(y0,y1,t),a=Math.atan2(y1-y0,x1-x0);
  g.save();g.translate(x,y);g.rotate(a);g.strokeStyle='#4a4d55';g.lineWidth=16;g.beginPath();i%2?g.ellipse(0,0,46,24,0,0,6.2832):g.ellipse(0,0,46,6,0,0,6.2832);g.stroke();g.restore()}});
 if(f>n*.55){const sw=Math.sin((f-n*.55)*.25)*.12*Math.exp(-(f-n*.55)*.05);at(960,890,1,sw,()=>tag('6 YEARS IN IRONS',0,0,54,C.red,C.cream,{f,seed:15001}))}};

/* 140 a grain sack stamped CAPITAL CRIME */
S[140]=(f,n)=>{fill('#e3d6b8');withShake(f,[Math.round(n*.35)+4],()=>{sack(960,960,2.8,{f,seed:15100,label:'GRAIN'});rstamp('CAPITAL CRIME',960,560,100,f,Math.round(n*.35))});};

/* 141 the shop counter with two price tags; a blade-shaped shadow slides down over the shopkeeper */
S[141]=(f,n)=>{grocerSet(f,0,.5);grocer(960,770,f,{mood:-1});counter(f,0);
 priceTag('IN COIN',620,700,40,f,{seed:15200,bg:C.gold,fg:C.navy});priceTag('IN PAPER',1360,700,40,f,{seed:15201,bg:C.red,fg:C.cream});
 const d=E.io(seg(f,n*.35,n*.85));g.fillStyle=`rgba(5,7,11,${.35*d})`;g.fillRect(0,0,W,H);
 g.save();g.globalAlpha=.7*d;g.fillStyle='#05070b';const y=lerp(-200,430,d);g.beginPath();g.moveTo(700,y);g.lineTo(1220,y);g.lineTo(1220,y+170);g.lineTo(700,y+280);g.closePath();g.fill();g.restore();};

/* 143 a sweating shopkeeper holds up two tags, eyes darting */
S[143]=(f,n)=>{cam(1.15,960,600,()=>{grocerSet(f,0,.5);const o={sc:1.4,armL:2.5,armR:-2.5};grocer(960,1000,f,{...o,mood:-1});
 const[lx,ly]=handPos(960,1000,o,-1),[rx,ry]=handPos(960,1000,o,1);priceTag('COIN',lx-60,ly-30,34,f,{seed:15400,bg:C.gold,fg:C.navy});priceTag('PAPER',rx+60,ry-30,34,f,{seed:15401,bg:C.red,fg:C.cream});
 const hy=1000-238*1.4,dart=[-1,1,0,1,-1,0][(f>>2)%6];eyes(960,hy-6,.55,f,dart);
 for(let k=0;k<3;k++){const ph=((f+k*8)%24)/24;g.fillStyle='rgba(79,122,166,.85)';g.beginPath();g.ellipse(1010+k*8,hy-20+ph*90,6,9,0,0,6.2832);g.fill()}});};

/* 144 eyes in the windows; a neighbour with a notebook whispers to an official; a letter slides under a door */
S[144]=(f,n)=>{fill('#2a3048');[[120,'#4a4a5a'],[700,'#544a4a'],[1280,'#4a5048']].forEach(([x,c],b)=>{cut(rect(x,120,540,600),c,{f,seed:15500+b,bo:.4});
  for(let r=0;r<2;r++)for(let k=0;k<3;k++){const wx=x+60+k*160,wy=180+r*230;cut(rect(wx,wy,110,160),'#141826',{f,seed:15510+b*10+r*3+k,sh:0});const i=b*6+r*3+k;
   if([1,4,7,9,14,16].includes(i)&&f>i*2)eyes(wx+55,wy+80,.8,f,Math.sin(f*.1+i),{blink:1,ph:i*7})}});
 cut(rect(0,720,W,360),'#5a5048',{f,seed:15560,sh:0});cut(rect(1500,420,220,300),'#3a2a1a',{f,seed:15561});
 const lt=E.io(seg(f,n*.5,n*.9));note(lerp(1720,1610,lt),712,90,{f,seed:15562,sh:0});
 person(640,1040,{f,seed:15570,sc:1.25,coat:'#6b2d2d',dress:'#5a3f2c',hat:'bonnet',armR:-1.2});cut(rect(-26,-34,52,68),'#efe9da',{x:handPos(640,1040,{sc:1.25,armR:-1.2},1)[0],y:handPos(640,1040,{sc:1.25,armR:-1.2},1)[1],f,seed:15571});
 person(1040,1040,{f,seed:15580,sc:1.3,coat:'#1f2b47',hat:'bicorne',flip:-1});
 if(f>n*.2){cut(ell(90,50,16,820,640),'#f4f1e8',{f,seed:15590});txt('psst...',820,640,34,C.navy,{f,seed:15591,w:700,it:1,fam:'EB Garamond'})}};

/* 145 a butcher's cellar door cracks open; empty meat hooks swing in the dark */
S[145]=(f,n)=>{fill('#2a221c');cut(rect(700,260,520,760),'#3a2e25',{f,seed:15600,bo:.4});cut(rect(740,300,440,720),'#07080a',{f,seed:15601,sh:0});
 g.fillStyle='#4a4d55';g.fillRect(760,340,400,10);for(let i=0;i<4;i++)at(820+i*95,350,1,Math.sin(f*.18+i*1.3)*.25,()=>{g.strokeStyle='#6b6f78';g.lineWidth=7;g.beginPath();g.moveTo(0,0);g.lineTo(0,120);g.arc(-16,120,16,0,Math.PI*.9);g.stroke()});
 const o=E.io(seg(f,2,n*.6)),w=440*(1-o*.8);cut(rect(740,300,w,720),'#5c3b1a',{f,seed:15602,bo:.4});if(w>80)cut(circ(12,10,740+w-36,660),C.gold,{f,seed:15603,sh:0});
 const lg=g.createLinearGradient(0,0,700,0);lg.addColorStop(0,'rgba(232,163,23,.22)');lg.addColorStop(1,'rgba(232,163,23,0)');g.fillStyle=lg;g.fillRect(0,0,W,H);};

/* 146 a cart rolls through dusk with aprons beside powdered wigs; distant and dark */
S[146]=(f,n)=>{const gr2=g.createLinearGradient(0,0,0,800);gr2.addColorStop(0,'#141a28');gr2.addColorStop(1,'#5a2e2e');g.fillStyle=gr2;g.fillRect(0,0,W,H);
 g.fillStyle='#0b0d12';g.fillRect(0,780,W,300);houses(-40,W+40,780,f,{seed:15700,h:120,cols:['#10131a','#0e1117'],roof:'#0c0e14',win:'rgba(232,163,23,.25)',sh:0});
 const x=lerp(200,1500,seg(f,0,n));for(let i=0;i<5;i++)person(x-180+i*90,830,{f,seed:15710+i*20,sc:.55,coat:'#1b1f2a',skin:'#3b342c',legs:'#1b1f2a',hat:i%2?'wig':'none',hatCol:'#8a877e',apron:i%2?0:'#7a756a',sh:0});
 cut(rect(x-260,830,520,70),'#0a0b10',{f,seed:15720,sh:0});for(const wx of[-170,170])at(x+wx,920,1,f*.08,()=>{cut(circ(50,12),'#0a0b10',{f,seed:15721+wx,sh:0})});
 crowdBand(-40,W+40,1120,22,f,{col:'#06070a',sc:2,seed:15730,bob:1});};

/* 147 a real note and a fake under a magnifier: identical */
S[147]=(f,n)=>{parchment(f);const draw=()=>{note(560,520,600,{f,seed:15800});note(1360,520,600,{f,seed:15800})};draw();
 tag('REAL',560,860,44,C.navy,C.cream,{f,seed:15801});tag('FAKE',1360,860,44,C.red,C.cream,{f,seed:15802});
 const mx=lerp(560,1360,E.io(seg(f,n*.15,n*.75))),my=520;g.save();g.beginPath();g.arc(mx,my,170,0,6.2832);g.clip();g.translate(mx,my);g.scale(1.7,1.7);g.translate(-mx,-my);parchment(f);draw();g.restore();
 g.strokeStyle=C.ink;g.lineWidth=18;g.beginPath();g.arc(mx,my,170,0,6.2832);g.stroke();g.lineWidth=30;g.beginPath();g.moveTo(mx+120,my+120);g.lineTo(mx+300,my+300);g.stroke();
 if(f>n*.8)tag('IDENTICAL',960,150,52,C.red,C.cream,{f,seed:15803,sc:E.back(seg(f,n*.8,n*.8+5))});};

/* 148 map: an arrow from Paris to Britain; a magnifier hovers over the Channel */
S[148]=(f,n)=>{europe(1000,700,1.3,f,f>n*.45?{BRITAIN:'#c9a6a0'}:{});const[ax,ay]=frPt(2.35,48.85,1000,700,1.3),[bx,by]=frPt(-.1,51.5,1000,700,1.3);
 const p=E.out(seg(f,n*.1,n*.45));if(p>0){const ex=lerp(ax,bx,p),ey=lerp(ay,by,p)-Math.sin(p*3.14)*60;g.strokeStyle=C.red;g.lineWidth=14;g.lineCap='round';g.beginPath();g.moveTo(ax,ay);g.quadraticCurveTo((ax+bx)/2+60,(ay+by)/2-60*p,ex,ey);g.stroke();g.fillStyle=C.red;g.beginPath();g.arc(ex,ey,20,0,6.2832);g.fill()}
 g.fillStyle=C.navy;g.beginPath();g.arc(ax,ay,12,0,6.2832);g.fill();txt('PARIS',ax+70,ay+10,28,C.navy,{f,seed:15901,w:800});
 if(f>n*.45){const[cx,cy]=frPt(-1,50.2,1000,700,1.3),hx=cx+Math.sin(f*.15)*30,hy=cy+Math.cos(f*.12)*20;g.fillStyle='rgba(248,245,235,.25)';g.beginPath();g.arc(hx,hy,110,0,6.2832);g.fill();
  g.strokeStyle=C.ink;g.lineWidth=14;g.beginPath();g.arc(hx,hy,110,0,6.2832);g.stroke();g.lineWidth=24;g.beginPath();g.moveTo(hx+80,hy+80);g.lineTo(hx+200,hy+200);g.stroke();
  tag('FORGERY?',1560,200,46,C.red,C.cream,{f,seed:15902,sc:E.back(seg(f,n*.5,n*.5+6))})}};

/* 149 two historians argue; question marks in their bubbles; a big question mark grows */
S[149]=(f,n)=>{fill('#e3d6b8');person(420,980,{f,seed:16000,sc:1.4,coat:'#3a2a2a',hat:'wig',armR:-1.1});person(1500,980,{f,seed:16020,sc:1.4,coat:'#2f3a4f',hat:'none',armL:1.1});
 const b=Math.floor(f/(n/5))%2;[[620,380],[1300,380]].forEach(([x,y],i)=>{if(b!==i)return;cut(ell(130,80,18,x,y),'#f4f1e8',{f,seed:16040+i});txt('?',x,y+6,90,C.navy,{f,seed:16042+i,w:800})});
 txt('?',960,480,lerp(60,460,E.io(seg(f,n*.3,n))),C.red,{f,seed:16050,w:800});};

/* 150 two streams of notes, OVERPRINTING and SABOTAGE, merge into one */
S[150]=(f,n)=>{parchment(f);const q=(a,c,b,t)=>[(1-t)*(1-t)*a[0]+2*(1-t)*t*c[0]+t*t*b[0],(1-t)*(1-t)*a[1]+2*(1-t)*t*c[1]+t*t*b[1]],M=[1000,540];
 const P=[[[-150,240],[560,240]],[[-150,840],[560,840]]];for(let s=0;s<2;s++)for(let i=0;i<12;i++){const u=((f*1.1+i*100/12+s*4)%100)/100;
  const[x,y]=u<.5?q(P[s][0],P[s][1],M,u*2):[lerp(M[0],2100,(u-.5)*2),M[1]+Math.sin(u*20+i)*30];note(x,y,150,{f,seed:16100+(i%5),rot:Math.sin(i*2.1+f*.05)*.2,sh:1})}
 tag('OVERPRINTING',300,150,40,C.navy,C.cream,{f,seed:16110});tag('SABOTAGE',300,950,40,C.red,C.cream,{f,seed:16111});
 if(f>n*.55)tag('WHICH IS WHICH?',1500,300,46,C.navy,C.cream,{f,seed:16112,sc:E.back(seg(f,n*.55,n*.55+6))});};

/* 151 guards with pikes lower an official price board; prices read low */
S[151]=(f,n)=>{fill('#d6cbb0');const y=lerp(-760,160,E.out(seg(f,0,n*.45)));g.strokeStyle=C.ink;g.lineWidth=5;g.beginPath();g.moveTo(640,0);g.lineTo(640,y);g.moveTo(1280,0);g.lineTo(1280,y);g.stroke();
 cut(rect(510,y,900,600),'#1f2b47',{f,seed:16200});txt('MAXIMUM',960,y+70,56,C.gold,{f,seed:16201,w:800});
 ['BREAD','MEAT','SOAP','CANDLES'].forEach((s,i)=>{txt(s,620,y+170+i*105,40,C.cream,{f,seed:16210+i,w:700,al:'left'});g.fillStyle='#7fbf6a';const ax=1260,ay=y+150+i*105;g.beginPath();g.moveTo(ax-24,ay);g.lineTo(ax+24,ay);g.lineTo(ax,ay+38);g.fill()});
 for(const[x,fl]of[[300,1],[1620,-1]]){person(x,1020,{f,seed:16230+x,sc:1.4,coat:'#2a4a8a',hat:'bicorne',flip:fl,armR:-.5,armL:.5});pike(x+fl*70,1000,620,f,16240+x)}};

/* 152 an ILLEGAL stamp on a price tag; behind it a workshop and a field stand still */
S[152]=(f,n)=>{fill('#cfdbe3');for(let i=0;i<4;i++)cut(rect(0,700+i*95,W,95),i%2?'#8fa06a':'#c8b48a',{f,seed:16300+i,sh:0,bo:.3});
 cut(rect(140,420,420,300),'#a89f88',{f,seed:16310,bo:.4});cut(rect(440,240,70,190),C.dstone,{f,seed:16311,bo:.4});
 cut(rect(1500,360,90,360),'#cfc6b0',{f,seed:16320,bo:.4});for(let k=0;k<4;k++)at(1545,380,1,k*1.5708+.3,()=>cut(rect(-14,0,28,220),'#e9e3cf',{f,seed:16321+k}));
 g.fillStyle='rgba(248,245,235,.35)';g.fillRect(0,0,W,H);priceTag('PRICE',940,540,96,f,{seed:16330,bg:C.cream,fg:C.navy});rstamp('ILLEGAL',980,560,120,f,Math.round(n*.3));};

/* 153 soldiers load sacks from a farm onto a cart while the farmer pleads */
S[153]=(f,n)=>{fill('#cfdbe3');cut(rect(0,800,W,280),'#8fa06a',{f,seed:16400,sh:0});farmhouse(480,820,1.3,f);
 const k=Math.floor(seg(f,n*.1,n*.95)*6);cut(rect(1300,760,480,110),C.wood,{f,seed:16401});for(const wx of[1380,1700])cut(circ(56,12,wx,900),C.dwood,{f,seed:16402+wx});
 for(let i=0;i<k;i++)sack(1360+(i%3)*130,770-Math.floor(i/3)*80,.55,{f,seed:16410+i});
 for(let s=0;s<2;s++){const ph=((f/n)*3+s*.5)%1,x=lerp(760,1260,ph<.6?ph/.6:1-(ph-.6)/.4),carry=ph<.6;
  person(x,1000,{f,seed:16430+s*20,sc:1.15,coat:'#2a4a8a',hat:'bicorne',flip:carry?1:-1,armL:carry?2.6:.2,armR:carry?-2.6:-.2});if(carry)sack(x,1000-310*1.15,.5,{f,seed:16450+s})}
 const pl=Math.sin(f*.4)*.2;person(260,1040,{f,seed:16460,sc:1.25,coat:'#4d5a3a',hat:'tricorne',armL:2.2+pl,armR:-2.2-pl});};

/* 154 an empty road to Paris; a farmer turns his cart around */
S[154]=(f,n)=>{fill('#cfdbe3');cut(rect(0,760,W,320),'#8fa06a',{f,seed:16500,sh:0});cut(rect(0,860,W,110),'#d9c9a2',{f,seed:16501,sh:0,bo:.3});
 cut(rect(1660,560,22,330),C.dwood,{f,seed:16502});at(1680,600,1,0,()=>{cut([[0,-40],[220,-40],[260,0],[220,40],[0,40]],'#efe9da',{f,seed:16503});txt('PARIS',115,2,40,C.navy,{f,seed:16504,w:800})});
 const t=n*.42,dir=f<t?1:-1,x=f<t?lerp(300,900,E.io(seg(f,0,t-6))):lerp(900,-400,E.io(seg(f,t+6,n)));
 handcart(x,950,dir,f,16510,3);person(x-dir*290,950,{f,seed:16520,sc:1.1,coat:'#4d5a3a',hat:'tricorne',flip:dir,armR:-1.2,armL:-.4});
 if(f>t)tag('NOT WORTH THE RISK',960,180,46,C.navy,C.cream,{f,seed:16530,sc:E.back(seg(f,t,t+6))});};

/* 155 a mill's water wheel slows and stops; the water stops falling (55 f) */
S[155]=(f,n)=>{fill('#cfdbe3');cut(rect(1100,200,700,760),C.stone,{f,seed:16600,bo:.4});waves(930,f,'#4f7aa6',16601,14*(1-seg(f,0,n*.8)));
 const T=n*.8,tt=Math.min(f,T),ang=.12*(tt-tt*tt/(2*T)),flow=1-seg(f,0,T);
 at(820,620,1,ang,()=>{cut(circ(300,24),'#7a5a3a',{f,seed:16602,bo:.4});cut(circ(240,24),'#cfdbe3',{f,seed:16603,sh:0,bo:.4});for(let k=0;k<12;k++){g.save();g.rotate(k*.5236);cut(rect(-12,-300,24,300),C.dwood,{f,seed:16604+k,sh:0,bo:.4});cut(rect(-40,-330,80,60),C.wood,{f,seed:16620+k,bo:.4});g.restore()}});
 cut(rect(300,200,420,40),C.dwood,{f,seed:16640});if(flow>0){g.fillStyle=`rgba(79,122,166,${.85*flow})`;g.fillRect(660,240,60*flow,120);const r=rng(16650);for(let i=0;i<14;i++){const y=240+((f*14+r()*200)%160);g.beginPath();g.arc(690+r()*40,y+80,6*flow,0,6.2832);g.fill()}}};

/* 156 the butcher's door hangs a BARE sign; the bakery window: low price tag, empty shelves */
S[156]=(f,n)=>{fill('#b9a88a');cut(rect(W/2,0,W/2,H),'#c9b994',{f,seed:16700,sh:0,bo:.3});g.fillStyle=C.dwood;g.fillRect(W/2-4,0,8,H);
 cut(rect(240,300,480,700),'#5c3b1a',{f,seed:16701,bo:.4});tag('BUTCHER',480,200,48,C.red,C.cream,{f,seed:16702});
 at(480,520,1,Math.sin(f*.12)*.06,()=>{g.strokeStyle=C.ink;g.lineWidth=4;g.beginPath();g.moveTo(-60,-80);g.lineTo(0,-130);g.lineTo(60,-80);g.stroke();cut(rect(-150,-80,300,140),'#efe9da',{f,seed:16703});txt('BARE',0,-8,66,C.red,{f,seed:16704,w:800})});
 cut(rect(1100,240,700,600),C.dwood,{f,seed:16710,bo:.4});cut(rect(1140,280,620,520),'#dfe8ee',{f,seed:16711,sh:0,bo:.4});for(let i=0;i<3;i++)cut(rect(1160,420+i*130,580,18),C.wood,{f,seed:16712+i,sh:0});
 tag('BAKERY',1450,170,48,C.navy,C.cream,{f,seed:16720});priceTag('LOW PRICE',1450,360,40,f,{seed:16721,bg:C.cream,fg:C.navy});
 rstamp('NO BREAD',1450,640,80,f,Math.round(n*.6));};

/* 157 night: a cellar hatch opens to lantern light; a loaf passes from hand to hand */
S[157]=(f,n)=>{fill('#10141f');houses(-40,W+40,760,f,{seed:16800,h:280,cols:['#1a2030','#161b28'],roof:'#121722',win:'rgba(0,0,0,.35)',sh:0});cut(rect(0,760,W,320),'#1b1e26',{f,seed:16801,sh:0});
 const o=E.io(seg(f,2,n*.3)),lg=g.createRadialGradient(960,880,10,960,880,420*o+1);lg.addColorStop(0,'rgba(232,163,23,.7)');lg.addColorStop(1,'rgba(232,163,23,0)');g.fillStyle=lg;g.fillRect(0,400,W,H);
 cut(rect(800,860,320,60),'#2a1a0a',{f,seed:16802,sh:0});at(800,860,1,-o*1.1,()=>cut(rect(0,-12,320,24),'#5c3b1a',{f,seed:16803}));
 const p=E.io(seg(f,n*.3,n*.9)),lx=p<.5?960:lerp(960,1500,(p-.5)*2),ly=p<.5?lerp(900,640,p*2):lerp(640,600,(p-.5)*2);
 if(p<.55)hand(960,lerp(1080,840,E.io(seg(f,n*.2,n*.5))),.7,0,f,C.skin,16810);if(p>.45)hand(lx+40,ly+150,.7,-.3,f,'#d8b58a',16820);loaf(lx,ly,.9,{f,seed:16830});};

/* 158 a note is pushed back across the table; a silver coin is accepted */
S[158]=(f,n)=>{fill('#5c3b1a');cut(rect(160,140,1600,800),'#7a5a3a',{f,seed:16900,sh:0,bo:.3});
 const a=E.io(seg(f,n*.05,n*.25)),b=E.io(seg(f,n*.3,n*.45)),nx=lerp(lerp(300,900,a),420,b);note(nx,520,300,{f,seed:16901,rot:.05});
 hand(nx-240,520,.8,1.57,f,C.skin,16910);const rh=lerp(1700,1150,b*(1-E.io(seg(f,n*.45,n*.55))));hand(rh,560,.8,-1.57,f,'#d8b58a',16920);
 if(f>n*.38&&f<n*.6)tag('REFUSED',960,200,48,C.red,C.cream,{f,seed:16930});
 const c=E.io(seg(f,n*.55,n*.7)),d=E.io(seg(f,n*.75,n*.92)),cx=lerp(lerp(300,960,c),1700,d);if(f>n*.55){coin(cx,760,60,{f,seed:16940,col:C.silver});hand(d>0?cx+200:lerp(1900,1160,c),780,.8,-1.57,f,'#d8b58a',16950)}
 if(f>n*.8)tag('ACCEPTED',960,200,48,C.green,C.cream,{f,seed:16960,sc:E.back(seg(f,n*.8,n*.8+5))});};

/* 159 barter: a flour sack and a pair of boots swap places (59 f) */
S[159]=(f,n)=>{parchment(f);const p=E.io(seg(f,n*.15,n*.75)),arc=Math.sin(p*3.1416)*220;
 sack(lerp(520,1400,p),880-arc,1.6,{f,seed:17000,label:'FLOUR'});boot(lerp(1340,460,p),880-arc*.6,1.3,f,17010);boot(lerp(1460,580,p),880-arc*.6,1.3,f,17012);
 tag('BARTER',960,180,56,C.navy,C.cream,{f,seed:17020,sc:E.back(seg(f,4,10))});};

/* 160 split: a bread line in the snow; a government room stacked to the ceiling with note bales */
S[160]=(f,n)=>{fill('#c9d3dc');cut(rect(0,780,W/2,300),'#eef1f4',{f,seed:17100,sh:0});cut(rect(40,380,200,420),'#5c3b1a',{f,seed:17101});
 for(let i=0;i<6;i++){const w=WOMEN[i%5];person(330+i*100,860,{f,seed:17110+i*20,sc:.9,coat:w.coat,dress:w.dress,hat:i%2?'bonnet':'tricorne',flip:-1})}
 snow(f,0,W/2,17150);tag('BREAD LINE',480,140,44,C.navy,C.cream,{f,seed:17160});
 g.save();g.beginPath();g.rect(W/2,0,W/2,H);g.clip();fill('#3a2e25');const k=Math.floor(E.out(seg(f,0,n*.7))*36);
 for(let i=0;i<k;i++){const c=i%6,r=Math.floor(i/6),x=1020+c*145,y=1000-r*150;cut(rect(x,y-130,135,130),'#efe6cc',{f,seed:17200+i,bo:.3});g.fillStyle=C.red;g.fillRect(x+62,y-130,10,130);g.fillStyle='rgba(15,20,31,.25)';for(let l=1;l<6;l++)g.fillRect(x,y-130+l*22,135,2)}
 g.restore();g.fillStyle=C.dwood;g.fillRect(W/2-4,0,8,H);tag('NEW CASH',1440,140,44,C.red,C.cream,{f,seed:17260});};

/* 161 the press gears turn; a cog catches a deputy's sleeve and slowly pulls him in */
S[161]=(f,n)=>{fill('#2a2420');const r1=f*.025;gear(1420,500,320,14,r1,C.wood,f,17300);gear(993,812,170,8,-r1*1.9+.2,C.dwood,f,17301);
 const p=seg(f,n*.1,n),x=lerp(420,860,p*p),lean=lerp(.05,.28,p);
 at(x,1000,1,lean,()=>deputy(0,0,0,f,{sc:1.3,armR:-1.75,armL:.6+Math.sin(f*.5)*.2}));
 spotlight(lerp(700,900,p),600,lerp(900,520,p),.55);};
