/* Ep 03 ACT 1: The Bankrupt Revolution & The Land Mirage. Beats are fractions of n. */

/* ---- act 1 kit ---- */
function cathedral(x,y,s,f,o={}){const col=o.col||'#cfc6b0',d=o.dcol||'#a89f88',sd=o.seed||4000;at(x,y,s,0,()=>{
 cut(rect(-260,-300,520,300),col,{f,seed:sd,bo:.4});
 cut(rect(-250,-560,140,260),col,{f,seed:sd+1,bo:.4});cut(rect(110,-560,140,260),col,{f,seed:sd+2,bo:.4});
 cut([[-260,-560],[-180,-680],[-100,-560]],d,{f,seed:sd+3,bo:.4});cut([[100,-560],[180,-680],[260,-560]],d,{f,seed:sd+4,bo:.4});
 cut([[-110,-300],[0,-420],[110,-300]],d,{f,seed:sd+5,bo:.4});
 cut(circ(46,16,0,-220),'#7a3a2a',{f,seed:sd+6,sh:0});cut([[-60,0],[-60,-120],[0,-170],[60,-120],[60,0]],C.navy,{f,seed:sd+7,sh:0});
 for(const wx of[-180,180])cut([[wx-26,-360],[wx-26,-460],[wx,-490],[wx+26,-460],[wx+26,-360]],C.navy,{f,seed:sd+8+wx,sh:0});
})}
function deputy(x,y,i,f,o={}){person(x,y,{f,seed:4100+i*23,sc:o.sc||1.2,coat:['#1f2b47','#2f3a4f','#3a2a2a','#2c3b2c'][i%4],hat:o.hat||(i%2?'wig':'none'),armL:o.armL==null?.2:o.armL,armR:o.armR==null?-.2:o.armR,flip:o.flip||1})}
function banker(x,y,i,f,o={}){person(x,y,{f,seed:4200+i*23,sc:o.sc||1.2,coat:['#2a2a33','#3b2f2a','#1f2b47'][i%3],hat:'tricorne',hatCol:'#16161c',armL:o.armL==null?.5:o.armL,armR:o.armR==null?-.5:o.armR,flip:o.flip||1})}
function iou(x,y,w,f,seed,o={}){const h=w*.6;at(x,y,1,o.rot||0,()=>{cut(rect(-w/2,-h/2,w,h),o.col||'#f3ead4',{f,seed,amt:1.5,sh:o.sh==null?1:o.sh});
 txt(o.t||'IOU',0,-h*.12,w*.2,C.red,{f,seed:seed+1,w:800});g.fillStyle='rgba(15,20,31,.4)';g.fillRect(-w*.32,h*.18,w*.64,3)})}
function deskRow(f,y=820,o={}){cut(rect(100,y,1720,36),C.dwood,{seed:o.seed||4300,f,bo:.4});cut(rect(140,y+36,1640,240),C.wood,{seed:(o.seed||4300)+1,f,bo:.4})}
function bigNum(s,x,y,sz,col,f,o={}){txt(s,x,y,sz,col,{f,seed:o.seed||7,w:800,al:o.al||'center'})}
function flag(x,y,kind,f,o={}){const s=o.s||1,sd=o.seed||4400;at(x,y,s,0,()=>{cut(rect(-6,0,12,420),C.dwood,{f,seed:sd,sh:1});
 const wv=Math.sin(f*.3)*.03;at(6,10,1,wv,()=>{
  if(kind==='king'){cut(rect(0,0,300,190),'#f4f1e8',{f,seed:sd+1});for(let i=0;i<3;i++)cut(star(10,22,3),C.gold,{x:70+i*80,y:95,f,seed:sd+2+i,sh:0,rot:-1.57})}
  else if(kind==='rep'){cut(rect(0,0,100,190),'#2a4a8a',{f,seed:sd+1});cut(rect(100,0,100,190),'#f4f1e8',{f,seed:sd+2,sh:0});cut(rect(200,0,100,190),C.red,{f,seed:sd+3,sh:0})}
  else{cut(rect(0,0,300,190),'#2a4a8a',{f,seed:sd+1});cut(star(30,60,5),C.gold,{x:150,y:95,f,seed:sd+2,sh:0})}})})}
function pie(cx,cy,r,p,f,o={}){cut(circ(r+14,28),o.plate||'#f4f1e8',{x:cx,y:cy,f,seed:o.seed||4500});
 cut(circ(r,28),o.base||C.tan,{x:cx,y:cy,f,seed:(o.seed||4500)+1,sh:0});
 if(p>0){g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=6;g.shadowOffsetX=5;g.shadowOffsetY=8;g.fillStyle=o.col||C.red;g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+p*6.2832);g.closePath();g.fill();g.restore()}}
function ship(x,y,s,f,o={}){at(x,y,s,o.rot||0,()=>{cut([[-200,0],[200,0],[150,70],[-150,70]],C.dwood,{f,seed:4600});cut(rect(-8,-260,16,260),C.dwood,{f,seed:4601,sh:0});
 cut([[0,-250],[150,-90],[0,-90]],'#f4f1e8',{f,seed:4602});cut([[0,-240],[-120,-100],[0,-100]],'#ece6d6',{f,seed:4603})})}
function farmhouse(x,y,s,f){at(x,y,s,0,()=>{cut(rect(-150,-160,300,160),'#e8dcc0',{f,seed:4610});cut([[-170,-160],[170,-160],[0,-280]],'#8a3a2a',{f,seed:4611});
 cut(rect(-30,-90,60,90),C.dwood,{f,seed:4612,sh:0});cut(rect(70,-120,44,40),'#c9d6df',{f,seed:4613,sh:0})})}
function waves(y,f,col,sd,amp=14){const r=rng(sd);g.fillStyle=col;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=40)g.lineTo(x,y+Math.sin(x*.012+f*.18+r())*amp);g.lineTo(W,H);g.closePath();g.fill()}
function moth(x,y,f,s=1){const fl=Math.abs(Math.sin(f*.9));at(x,y,s,0,()=>{g.fillStyle='#d9d1bd';g.beginPath();g.ellipse(-18,0,22,12*fl+3,-.4,0,6.2832);g.ellipse(18,0,22,12*fl+3,.4,0,6.2832);g.fill();g.fillStyle=C.ink;g.fillRect(-3,-12,6,24)})}
function hand(x,y,s,rot,f,col,sd){at(x,y,s,rot,()=>{cut([[-60,0],[-60,-120],[-40,-150],[40,-150],[60,-120],[60,0]],col||C.skin,{f,seed:sd});for(let i=0;i<4;i++)cut(rect(-52+i*28,-210,22,70),col||C.skin,{f,seed:sd+1+i,sh:0})})}
function deed(x,y,w,f,seed,o={}){const h=w*1.25;at(x,y,o.sc||1,o.rot||0,()=>{cut(rect(-w/2,-h/2,w,h),'#f3ead4',{f,seed,amt:1.8});txt(o.t||'DEED',0,-h*.36,w*.13,C.navy,{f,seed:seed+1,w:800});
 g.fillStyle='rgba(15,20,31,.35)';for(let i=0;i<6;i++)g.fillRect(-w*.36,-h*.2+i*h*.1,w*.72,3);cut(circ(w*.1,12,w*.25,h*.33),C.red,{f,seed:seed+2,sh:0,amt:1})})}

/* 025 Bastille towers peel away; JULY 14, 1789 */
S[25]=(f,n)=>{
 fill('#c9bfa6');cut([[0,860],[W,860],[W,H],[0,H]],'#8d8270',{seed:5000,f,sh:0,bo:.2});
 const r=rng(5001);
 for(let i=0;i<5;i++){const x=360+i*300,h=500+(i%2)*80,t0=n*.18+i*n*.09,p=E.io(seg(f,t0,t0+n*.25));
  const piece=(k,col)=>{const py=860-h+k*(h/4),fall=p*(k%2?1:-1);cut(rect(-110,0,220,h/4+2),col,{x:x+fall*(60+k*20),y:py+p*p*(420-k*40),rot:fall*(.4+k*.1),seed:5010+i*10+k,f,bo:.4})};
  for(let k=3;k>=0;k--)piece(k,k%2?C.stone:'#9b978c');
  if(p<.2)for(let c=0;c<4;c++)cut(rect(-110+c*60,-30,36,30),'#9b978c',{x,y:860-h,seed:5100+i*5+c,f,sh:0,bo:.4})}
 confetti(960,600,f,Math.round(n*.3),40,{seed:5200,cols:[C.stone,'#9b978c',C.dstone],v:300});
 dateStamp('JULY 14, 1789',f,4,380,130,{sz:52,seed:5201});
};

/* 026 small king on a big throne, crown tilted */
S[26]=(f,n)=>{
 fill('#3b2a3a');g.fillStyle='rgba(201,162,39,.08)';for(let i=0;i<12;i++){g.beginPath();g.arc(960,200,120+i*80,0,6.2832);g.fill()}
 cut([[700,980],[700,260],[780,160],[960,110],[1140,160],[1220,260],[1220,980]],'#7a2430',{seed:5300,f,bo:.4});
 cut(rect(640,700,640,120),C.gold,{seed:5301,f,bo:.4});cut(rect(680,820,60,180),C.gold,{seed:5302,f});cut(rect(1180,820,60,180),C.gold,{seed:5303,f});
 person(960,780,{f,seed:5310,sc:.9,coat:'#2a4a8a',hat:'crown',armL:.6,armR:-.6});
 const dx=-f*4;for(let i=0;i<4;i++)cut([[0,0],[260,-40],[300,320],[20,360]],i%2?'rgba(15,20,31,.75)':'rgba(122,36,48,.8)',{x:((i*620+dx)%(W+600)+W+600)%(W+600)-300,y:780,seed:5320+i,f,bo:.3});
 tag('KING LOUIS XVI',960,1010,40,C.cream,C.navy,{f,seed:5330,sc:E.back(seg(f,4,10))});
};

/* 028 street crowd cheering, tricolour confetti, hats thrown */
S[28]=(f,n)=>{
 fill('#d6dde2');houses(-40,W+40,640,f,{seed:5400,h:240});
 crowdBand(-40,W+40,860,22,f,{seed:5401,col:'#2f3a4f',sc:1.6,caps:.4,bob:10});
 crowdBand(-40,W+40,1080,16,f,{seed:5402,col:'#1f2b47',sc:2,caps:.35,bob:12});
 confetti(960,200,f,2,120,{seed:5410,cols:['#2a4a8a','#f4f1e8',C.red],v:600});
 for(let i=0;i<5;i++){const t=seg(f,n*.15+i*6,n*.15+i*6+30);if(t<=0||t>=1)continue;const x=300+i*330,y=820-Math.sin(t*3.14)*560;
  at(x,y,1,t*8,()=>{cut([[-50,0],[-36,-24],[0,-16],[36,-24],[50,0],[0,-6]],C.navy,{f,seed:5420+i});cut(circ(10,8,0,-18),C.red,{f,seed:5430+i,sh:0})})}
 tag('LIBERTÉ!',960,140,70,C.red,C.cream,{f,seed:5440,rot:-.03,sc:E.back(seg(f,n*.4,n*.4+6))});
};

/* 029 clerks at desks; the vault swings open: empty, a moth flutters out */
S[29]=(f,n)=>{
 fill('#cbbf9f');
 const open=E.io(seg(f,n*.45,n*.65));
 cut(rect(1180,220,560,640),'#3a3d44',{seed:5500,f,bo:.4});cut(rect(1220,260,480,560),'#15171c',{seed:5501,f,sh:0});
 if(open<1){g.save();g.translate(1220,260);g.scale(1-open*.85,1);cut(rect(0,0,480,560),'#6b6f78',{seed:5502,f});cut(circ(80,20,240,280),'#4b4f58',{seed:5503,f});
  for(let k=0;k<6;k++){const a=k/6*6.28+open*4;g.fillStyle=C.ink;g.fillRect(240+Math.cos(a)*60-6,280+Math.sin(a)*60-6,12,12)}g.restore()}
 if(f>n*.66)moth(lerp(1460,980,seg(f,n*.66,n))+Math.sin(f*.3)*40,lerp(560,180,seg(f,n*.66,n)),f,1.4);
 for(let i=0;i<3;i++){const x=260+i*290;person(x,960,{f,seed:5510+i*20,sc:1.1,coat:'#2f3a4f',hat:'wig',armL:.9,armR:-.9,flip:1});cut(rect(x-120,800,240,26),C.dwood,{seed:5560+i,f});cut(rect(x-100,826,200,140),C.wood,{seed:5570+i,f});iou(x,780,110,f,5580+i,{t:'£',sh:0})}
 if(f>n*.7)tag('EMPTY',1460,920,50,C.red,C.cream,{f,seed:5590,rot:-.04,sc:E.back(seg(f,n*.7,n*.7+6))});
};

/* 031 invoices pile up, then a budget pie: debt interest slice grows */
S[31]=(f,n)=>{
 parchment(f);const c1=Math.round(n*.45);
 if(f<c1){deskRow(f,820);for(let i=0;i<14;i++){const t0=2+i*2.4,t=E.out(seg(f,t0,t0+6));if(t<=0)continue;iou(900+((i*137)%300-150),lerp(-200,790-i*14,t),300,f,5600+i*3,{t:'BILL',rot:(i%5-2)*.06})}
  dateStamp('LATE 1780s',f,3,360,140,{sz:48,seed:5650});return}
 const p=E.io(seg(f,c1+4,n-6))*.5;pie(760,560,330,p,f,{seed:5660});
 tag('ROYAL SPENDING',760,140,44,C.navy,C.cream,{f,seed:5661});
 if(f>c1+8)tag('DEBT INTEREST',1380,470,46,C.red,C.cream,{f,seed:5662,sc:E.back(seg(f,c1+8,c1+14))});
};

/* 032 pie holds at about half; bankers turn their backs one by one */
S[32]=(f,n)=>{
 parchment(f);pie(560,520,300,.5,f,{seed:5660});
 txt('ABOUT HALF',560,900,56,C.red,{f,seed:5700,w:800});
 for(let i=0;i<4;i++){const t=seg(f,n*.4+i*n*.1,n*.4+i*n*.1+6);banker(1100+i*190,980,i,f,{flip:t>.5?-1:1,armL:.3,armR:-.3})}
 if(f>n*.85)tag('WARY',1380,200,52,C.navy,C.cream,{f,seed:5701,sc:E.back(seg(f,n*.85,n*.85+5))});
};

/* 033 ledger page, counter rolls to 4 TO 5 BILLION LIVRES */
S[33]=(f,n)=>{
 fill(C.navy);cut(rect(260,120,1400,840),C.paper,{seed:5800,f,bo:.3});
 g.strokeStyle='rgba(178,34,34,.35)';g.lineWidth=3;g.beginPath();g.moveTo(420,120);g.lineTo(420,960);g.stroke();
 g.strokeStyle='rgba(15,20,31,.15)';g.lineWidth=2;for(let y=200;y<950;y+=56){g.beginPath();g.moveTo(260,y);g.lineTo(1660,y);g.stroke()}
 txt('ROYAL DEBT, 1789',960,210,52,C.navy,{f,seed:5801,w:800});
 const a=Math.min(4,Math.floor(E.out(seg(f,4,n*.35))*4.999));bigNum(String(a),760,500,220,C.red,f,{seed:5802});
 if(f>n*.4){g.save();g.globalAlpha=seg(f,n*.4,n*.4+4);bigNum('TO',960,500,90,C.navy,f,{seed:5803});bigNum('5',1160,500,220,C.red,f,{seed:5804});g.restore()}
 if(f>n*.55)tag('BILLION LIVRES',960,760,64,C.navy,C.cream,{f,seed:5805,sc:E.back(seg(f,n*.55,n*.55+6))});
 txt('estimates',960,880,34,C.navy,{fam:'EB Garamond',w:500,it:1,f,seed:5806});
};

/* 035 a crowd with raised fists; unpaid loans dump onto the Assembly's table */
S[35]=(f,n)=>{
 fill('#d9cba8');const c1=Math.round(n*.45);
 crowdBand(-40,W+40,620,20,f,{seed:5900,col:'#2f3a4f',sc:1.5,caps:.5,bob:8});
 for(let i=0;i<9;i++){const x=120+i*210,up=E.back(seg(f,3+i*2,9+i*2));at(x,560-up*40,1,(i%2-.5)*.2,()=>{cut(rect(-14,0,28,120),'#2f3a4f',{f,seed:5910+i,sh:0});cut(circ(22,10,0,-6),C.skin,{f,seed:5920+i})})}
 deskRow(f,860,{seed:5930});tag('NATIONAL ASSEMBLY',960,960,40,C.cream,C.navy,{f,seed:5931});
 for(let i=0;i<16;i++){const t0=c1+i*1.8,t=E.out(seg(f,t0,t0+6));if(t<=0)continue;iou(560+(i*211)%800,lerp(-150,830-Math.floor(i/4)*24,t),220,f,5940+i*3,{t:'LOAN',rot:(i%5-2)*.1})}
 if(f>n*.8)tag('UNPAID',1500,220,56,C.red,C.cream,{f,seed:5990,sc:E.back(seg(f,n*.8,n*.8+6))});
};

/* 036 AUGUST 1789: Necker at a podium with a poster LOAN 30,000,000 LIVRES */
S[36]=(f,n)=>{
 fill('#d6cbb0');houses(-40,W+40,820,f,{seed:6000,h:280});
 cut(rect(600,700,260,300),C.dwood,{seed:6001,f});person(730,720,{f,seed:6010,sc:1.25,coat:'#3b2f2a',hat:'wig',armR:-2.4,armL:.3});
 tag('JACQUES NECKER',730,1030,38,C.cream,C.navy,{f,seed:6011,sc:E.back(seg(f,n*.25,n*.25+6))});
 const up=E.back(seg(f,n*.42,n*.52));at(1300,440,up,.03,()=>{cut(rect(-360,-260,720,520),C.cream,{seed:6020,f});txt('LOAN',0,-140,72,C.navy,{f,seed:6021,w:800});
  txt('30,000,000',0,0,96,C.red,{f,seed:6022,w:800});txt('LIVRES',0,120,60,C.navy,{f,seed:6023,w:800})});
 dateStamp('AUGUST 1789',f,3,340,120,{seed:6030});
};

/* 037 investors clutch their purses and shake their heads */
S[37]=(f,n)=>{
 fill('#cbbf9f');
 for(let i=0;i<5;i++){const x=260+i*350,sh=Math.sin(f*.5+i)*.08*seg(f,n*.2,n*.4);at(x,980,1,sh,()=>banker(0,0,i,f,{sc:1.35,armL:1.2,armR:-1.2}));
  cut([[-40,0],[-50,-60],[0,-80],[50,-60],[40,0]],'#7a5a3a',{x,y:820,seed:6100+i,f})}
 tag('NO, THANK YOU',960,160,60,C.navy,C.cream,{f,seed:6110,rot:-.03,sc:E.back(seg(f,n*.5,n*.5+6))});
};

/* 038 bars: LOAN REQUESTED climbs to 80 MILLION, LOAN RAISED is a sliver */
S[38]=(f,n)=>{
 parchment(f);const base=900;g.fillStyle=C.navy;g.fillRect(300,base,1320,6);
 const h=E.out(seg(f,4,n*.45))*600;bar(700,base,280,h,C.navy,f,6200);bar(1220,base,280,E.out(seg(f,n*.5,n*.6))*26,C.red,f,6201);
 txt('LOAN REQUESTED',700,base+50,40,C.navy,{f,seed:6202,w:800});txt('LOAN RAISED',1220,base+50,40,C.red,{f,seed:6203,w:800});
 if(f>n*.4){g.save();g.globalAlpha=seg(f,n*.4,n*.45);txt('80 MILLION',700,base-650,56,C.navy,{f,seed:6204,w:800});g.restore()}
 if(f>n*.62)tag('HIGHER INTEREST',1220,420,40,C.gold,C.navy,{f,seed:6205,sc:E.back(seg(f,n*.62,n*.62+6))});
 if(f>n*.8)rstamp('SAME ANSWER',1220,640,52,f,Math.round(n*.8));
};

/* 039 purse padlocked; the tax collector knocks, villagers shut their shutters */
S[39]=(f,n)=>{
 const c1=Math.round(n*.3);
 if(f<c1){fill('#3a2a2a');const k=E.back(seg(f,c1*.4,c1*.4+6));
  cut([[-200,0],[-240,-200],[0,-280],[240,-200],[200,0]],'#7a5a3a',{x:960,y:820,seed:6300,f});
  at(960,640,k,0,()=>{g.strokeStyle='#8d8a80';g.lineWidth=22;g.beginPath();g.arc(0,-40,70,Math.PI,0);g.stroke();cut(rect(-100,-40,200,170),'#c9a227',{f,seed:6301});cut(circ(16,10,0,40),C.ink,{f,seed:6302,sh:0})});return}
 fill('#d6cbb0');houses(-40,W+40,860,f,{seed:6310,h:360});
 person(400,1020,{f,seed:6320,sc:1.3,coat:'#2a2a33',hat:'tricorne',armR:-1.4});
 tag('TAX COLLECTOR',400,140,40,C.navy,C.cream,{f,seed:6321});
 for(let i=0;i<5;i++){const t=E.io(seg(f,c1+8+i*7,c1+14+i*7)),x=800+i*220,y=520;cut(rect(x,y,80,110),'#c9d6df',{seed:6330+i,f,sh:0});
  cut(rect(x,y,40*t,110),'#4d5a3a',{seed:6340+i,f});cut(rect(x+80-40*t,y,40*t,110),'#4d5a3a',{seed:6350+i,f})}
 if(f>n*.75)tag('HATED',1400,220,56,C.red,C.cream,{f,seed:6360,sc:E.back(seg(f,n*.75,n*.75+6))});
};

/* 040 villagers tear up the tax roll and throw the pieces like confetti */
S[40]=(f,n)=>{
 fill('#cfdbe3');cut([[0,820],[W,820],[W,H],[0,H]],'#8fa06a',{seed:6400,f,sh:0,bo:.2});
 const t0=Math.round(n*.35);
 for(let i=0;i<4;i++)person(420+i*360,1020,{f,seed:6410+i*20,sc:1.3,coat:['#5a3f2c','#4d5a3a','#6b2d2d','#3a4a6b'][i],hat:i%2?'cap':'none',dress:i===2?'#2f3a4f':0,armL:f<t0?.9:2.6,armR:f<t0?-.9:-2.6});
 if(f<t0)at(960,700,1,Math.sin(f*.6)*.04,()=>{cut(rect(-260,-160,520,320),'#f3ead4',{f,seed:6420});txt('TAX ROLL',0,-100,48,C.navy,{f,seed:6421,w:800});g.fillStyle='rgba(15,20,31,.35)';for(let i=0;i<5;i++)g.fillRect(-200,-40+i*36,400,4)});
 confetti(960,640,f,t0,90,{seed:6430,cols:['#f3ead4','#e6dcc0'],v:500});
};

/* 041 banker doors slam shut one after another, CLOSED signs flip */
S[41]=(f,n)=>{
 fill('#cbbf9f');
 for(let i=0;i<5;i++){const x=200+i*330,t0=n*.12+i*n*.13,t=E.out(seg(f,t0,t0+5));
  cut(rect(x,200,280,700),'#d9cfb6',{seed:6500+i,f,bo:.4});cut(rect(x+40,380,200,520),'#15171c',{seed:6510+i,f,sh:0});
  if(t>0){g.save();g.translate(x+40,380);g.scale(t,1);cut(rect(0,0,200,520),'#5c3b1a',{seed:6520+i,f});g.restore()}
  txt('BANK',x+140,290,40,C.navy,{f,seed:6530+i,w:800});
  if(t>=1){const fl=E.back(seg(f,t0+5,t0+10));at(x+140,560,1,0,()=>{g.scale(1,fl);cut(rect(-90,-34,180,68),C.red,{f,seed:6540+i});txt('CLOSED',0,2,32,C.cream,{f,seed:6550+i,w:800})})}
  if(f>=t0+5&&f<t0+11){g.save();const[a,b]=shakeAt(f,t0+5,4);g.translate(a,b);g.restore()}}
};

/* 042 dark corridor, one small door; a translucent paper ghost of John Law drifts forward */
S[42]=(f,n)=>{
 fill('#0a0d14');
 for(let k=0;k<6;k++){const s=1-k*.14;g.strokeStyle=`rgba(248,245,235,${.08+k*.02})`;g.lineWidth=4;g.strokeRect(W/2-760*s,H/2-440*s,1520*s,880*s)}
 cut(rect(900,470,120,180),'#e8a317',{seed:6600,f,sh:0});cut(rect(910,480,100,170),'#3a2a1a',{seed:6601,f,sh:0});
 const t=E.io(seg(f,n*.4,n)),sc=lerp(.25,1.25,t);
 g.save();g.globalAlpha=.55*seg(f,n*.4,n*.5);at(960,lerp(640,900,t),sc,Math.sin(f*.1)*.04,()=>{
  person(0,0,{f,seed:6610,sc:1.4,coat:'#d9e3ea',hat:'wig',legs:'#d9e3ea',skin:'#eef3f6',armL:.4,armR:-.4,sh:0});});g.restore();
 if(t>.5)tag('JOHN LAW, 1720',1500,160,40,C.cream,C.navy,{f,seed:6620,sc:E.back(seg(f,n*.7,n*.7+6))});
};

/* 043 a trapdoor swings open as an escape hatch; OCT 10, 1789 */
S[43]=(f,n)=>{
 fill('#d6c7a4');g.strokeStyle='rgba(92,59,26,.35)';g.lineWidth=3;for(let y=0;y<H;y+=70){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
 cut(rect(710,440,500,320),'#0a0d14',{seed:6700,f,sh:0});
 const o=E.io(seg(f,n*.15,n*.45));g.save();g.translate(710,440);g.scale(1,1-o*1.6);cut(rect(0,0,500,320),C.wood,{seed:6701,f});
 g.fillStyle=C.dwood;for(let x=0;x<500;x+=100)g.fillRect(x,0,8,320);g.restore();
 if(o>.6){const lg=g.createRadialGradient(960,600,20,960,600,400);lg.addColorStop(0,'rgba(232,163,23,.55)');lg.addColorStop(1,'rgba(232,163,23,0)');g.fillStyle=lg;g.fillRect(560,240,800,720)}
 if(f>n*.3)tag('ESCAPE HATCH',960,880,48,C.navy,C.cream,{f,seed:6702,sc:E.back(seg(f,n*.3,n*.3+6))});
 dateStamp('OCT 10, 1789',f,Math.round(n*.6),360,130,{seed:6703});
};

/* 045 a giant paper hand labelled STATE reaches for the cathedral */
S[45]=(f,n)=>{
 fill('#cfdbe3');cut([[0,900],[W,900],[W,H],[0,H]],'#8fa06a',{seed:6800,f,sh:0,bo:.2});
 cathedral(780,900,1.1,f);
 const r=E.io(seg(f,n*.2,n*.75));hand(lerp(2300,1400,r),620,1.6,-1.57,f,'#e8c9a1',6810);
 at(lerp(2300,1400,r)+180,520,1,0,()=>tag('STATE',0,0,52,C.navy,C.cream,{f,seed:6820}));
 tag('CATHOLIC CHURCH',780,1000,40,C.cream,C.navy,{f,seed:6821});
};

/* 046 the bishop hands the cathedral's keys to the state, push in on the keys */
S[46]=(f,n)=>{
 fill('#d9cba8');push(f,.0018,()=>{
  person(620,1000,{f,seed:6900,sc:1.5,coat:'#6b1f3a',hat:'none',armR:-1.3,armL:.2});
  cut([[-40,0],[-30,-70],[0,-100],[30,-70],[40,0]],'#f4f1e8',{x:620,y:1000-238*1.5-20,seed:6901,f});
  hand(1500,640,1.3,-1.4,f,'#e8c9a1',6910);tag('STATE',1660,520,44,C.navy,C.cream,{f,seed:6911});
  const t=E.io(seg(f,n*.3,n*.7)),kx=lerp(860,1220,t),ky=lerp(620,600,t)-Math.sin(t*3.14)*60;
  at(kx,ky,1.4,t*.5,()=>{g.strokeStyle=C.gold;g.lineWidth=10;g.beginPath();g.arc(0,0,34,0,6.2832);g.stroke();cut(rect(30,-8,110,16),C.gold,{f,seed:6920});cut(rect(110,8,14,24),C.gold,{f,seed:6921,sh:0});cut(rect(80,8,14,18),C.gold,{f,seed:6922,sh:0})});
 });
 tag('BISHOP OF AUTUN',620,140,40,C.cream,C.navy,{f,seed:6930});
};

/* 047 Talleyrand stays put while the flags behind him swap: king, republic, empire */
S[47]=(f,n)=>{
 fill('#e3d6b8');const st=f<n*.33?0:f<n*.66?1:2,kinds=['king','rep','emp'],coats=['#6b1f3a','#1f2b47','#2a4a8a'];
 const sw=E.back(seg(f,st*n*.33,st*n*.33+6));at(960,620,1,0,()=>{g.save();g.scale(1,st?sw:1);g.translate(0,0);flag(-150,-420,kinds[st],f,{s:1.3,seed:7000+st*10});g.restore()});
 person(960,1040,{f,seed:7050,sc:1.6,coat:coats[st],hat:'wig',armL:.2,armR:-.2});
 tag(['KING','REPUBLIC','EMPIRE'][st],1500,200,48,C.navy,C.cream,{f,seed:7060+st,sc:sw});
 tag('TALLEYRAND',960,1040,40,C.cream,C.navy,{f,seed:7070});
};

/* 048 map of France; about one tenth lifts off in gold */
S[48]=(f,n)=>{
 parchment(f);france(860,560,1.05,C.tan,{f});
 const r=rng(7100),lift=E.out(seg(f,n*.4,n*.7));
 for(let i=0;i<11;i++){const lo=-3+r()*9.5,la=43+r()*7.5,[x,y]=frPt(lo,la,860,560,1.05);
  cut(rect(-22,-16,44,32),C.gold,{x,y:y-lift*30,seed:7110+i,f,sc:1+lift*.15,amt:1.5})}
 if(f>n*.5)tag('ABOUT 1/10 OF FRANCE',1480,300,44,C.gold,C.navy,{f,seed:7130,sc:E.back(seg(f,n*.5,n*.5+6))});
 tag('CHURCH LAND',1480,400,36,C.navy,C.cream,{f,seed:7131,sc:E.back(seg(f,n*.6,n*.6+6))});
};

/* 049 icons pop onto the map: wheat, grapes, trees, abbey, city blocks */
S[49]=(f,n)=>{
 parchment(f);france(860,560,1.05,C.tan,{f});
 const icons=[[0.5,48.6,'wheat'],[4.6,45.3,'grapes'],[6.5,48.4,'tree'],[-1.0,47.2,'abbey'],[2.35,48.85,'city'],[0.6,44.8,'grapes'],[3.8,49.3,'wheat']];
 icons.forEach(([lo,la,k],i)=>{const t0=n*.06+i*n*.11,s=E.back(seg(f,t0,t0+5));if(s<=0)return;const[x,y]=frPt(lo,la,860,560,1.05);at(x,y,s,0,()=>{
  if(k==='wheat')for(let j=-1;j<=1;j++)cut([[j*18-4,0],[j*18+4,0],[j*18+6,-70],[j*18-6,-70]],C.gold,{f,seed:7200+i*5+j});
  else if(k==='grapes')for(let j=0;j<6;j++)cut(circ(12,8,(j%3-1)*20+(j>2?10:0),-50+Math.floor(j/3)*22),'#5a2a5a',{f,seed:7210+i*7+j,sh:0});
  else if(k==='tree'){cut(rect(-8,-30,16,30),C.dwood,{f,seed:7220+i});cut(circ(40,12,0,-60),C.dgreen,{f,seed:7221+i})}
  else if(k==='abbey')cathedral(0,0,.18,f,{seed:7230+i});
  else for(let j=0;j<3;j++)cut(rect(-50+j*34,-60-j*14,30,60+j*14),C.bnavy,{f,seed:7240+j})})});
 const labels=['WHEAT FIELDS','VINEYARDS','FORESTS','ABBEYS','CITY BUILDINGS'];
 labels.forEach((s,i)=>{const t0=n*.06+i*n*.11;if(f>t0)tag(s,1560,220+i*110,34,i%2?C.navy:C.cream,i%2?C.cream:C.navy,{f,seed:7250+i,sc:E.back(seg(f,t0,t0+5))})});
};

/* 050 counter 2 TO 3 BILLION LIVRES; deeds and wills stack up inside a church */
S[50]=(f,n)=>{
 parchment(f);cathedral(1300,980,.9,f,{col:'#ddd3bb'});
 const a=Math.min(2,Math.floor(E.out(seg(f,4,n*.18))*2.999));bigNum(String(a),440,360,200,C.red,f);
 if(f>n*.2){bigNum('TO',620,360,80,C.navy,f,{seed:8});bigNum('3',800,360,200,C.red,f,{seed:9})}
 if(f>n*.26)tag('BILLION LIVRES',620,560,56,C.navy,C.cream,{f,seed:7300,sc:E.back(seg(f,n*.26,n*.26+6))});
 for(let i=0;i<12;i++){const t0=n*.45+i*n*.035,t=E.out(seg(f,t0,t0+6));if(t<=0)continue;deed(1180+(i%3)*120,lerp(-100,880-Math.floor(i/3)*60,t),110,f,7310+i*3,{t:i%2?'WILL':'GIFT',rot:(i%3-1)*.15})}
};

/* 051 tax bills to farmers and merchants; a priest steps around the queue with EXEMPT */
S[51]=(f,n)=>{
 fill('#d6cbb0');person(260,1000,{f,seed:7400,sc:1.3,coat:'#2a2a33',hat:'tricorne',armR:-1.5});
 for(let i=0;i<4;i++){const x=560+i*240;person(x,1000,{f,seed:7410+i*20,sc:1.2,coat:['#5a3f2c','#4d5a3a','#3a4a6b','#6b2d2d'][i],hat:i%2?'cap':'none',armL:.9});
  const t=E.out(seg(f,4+i*6,10+i*6));if(t>0)iou(lerp(320,x-50,t),lerp(800,800,t),110,f,7450+i*3,{t:'TAX',sh:0})}
 const p=E.io(seg(f,n*.4,n*.9));person(lerp(1900,1000,p),1000-Math.sin(p*3.14)*60,{f,seed:7480,sc:1.25,coat:C.ink,hat:'tricorne',armL:.2,armR:-.2});
 rstamp('EXEMPT',lerp(1900,1000,p),560,48,f,Math.round(n*.6));
};

/* 052 NOV 2, 1789: deputies' hands rise in a vote, a paper wave */
S[52]=(f,n)=>{
 fill('#d9cba8');for(let row=0;row<3;row++)for(let i=0;i<9;i++){const x=120+i*210+row*60,y=760+row*150,t0=n*.25+i*2+row*3,up=E.back(seg(f,t0,t0+6));
  deputy(x,y+200,i+row*9,f,{sc:.95+row*.1,armR:lerp(-.2,-2.9,up)})}
 dateStamp('NOV 2, 1789',f,3,360,120,{seed:7500});
 if(f>n*.75)rstamp('PASSED',1500,180,64,f,Math.round(n*.75));
};

/* 054 NATIONAL PROPERTY stamp slams on a cathedral; auctioneer's gavel strikes */
S[54]=(f,n)=>{
 fill('#cfdbe3');cut([[0,900],[W,900],[W,H],[0,H]],'#8fa06a',{seed:7600,f,sh:0,bo:.2});
 const t0=Math.round(n*.3),g0=Math.round(n*.7);
 withShake(f,[t0+4,g0+3],()=>{
  cathedral(700,900,1.05,f);
  rstamp('NATIONAL PROPERTY',700,520,64,f,t0,{a:.95});
  cut(rect(1300,760,420,40),C.dwood,{seed:7610,f});cut(rect(1340,800,340,180),C.wood,{seed:7611,f});
  const sw=f<g0?-.9*seg(f,g0-10,g0):lerp(.1,0,seg(f,g0,g0+6));at(1560,640,1,sw,()=>{cut(rect(-12,0,24,180),C.dwood,{f,seed:7620});cut(rect(-60,-30,120,60),C.dwood,{f,seed:7621})});
  if(f>g0)tag('AUCTIONS FROM 1790',1500,240,44,C.navy,C.cream,{f,seed:7630,sc:E.back(seg(f,g0,g0+6))});
 });
};

/* 055 buyers queue at a notary's office; politicians scratch their heads */
S[55]=(f,n)=>{
 fill('#d6cbb0');cut(rect(1300,280,520,620),'#e3d9c0',{seed:7700,f,bo:.4});txt('NOTARY',1560,350,46,C.navy,{f,seed:7701,w:800});cut(rect(1500,600,120,300),C.dwood,{seed:7702,f,sh:0});
 for(let i=0;i<6;i++){const x=lerp(-100,1380-i*150,E.out(seg(f,i*4,i*4+20)));person(x,900,{f,seed:7710+i*20,sc:.95,coat:['#3b2f2a','#2f3a4f','#4d5a3a'][i%3],hat:'tricorne',armR:-.4})}
 const c1=n*.5;if(f>c1)for(let i=0;i<3;i++){const x=320+i*330,s=Math.sin(f*.7+i)*.3;deputy(x,1160,i,f,{sc:1.5,armR:-2.6+s,hat:i%2?'wig':'none'})}
 if(f>c1+6)tag('A NEW PROBLEM',700,160,52,C.red,C.cream,{f,seed:7790,sc:E.back(seg(f,c1+6,c1+12))});
};

/* 056 land plots with price tags; a cannon regiment waits with open hands; TUESDAY 9 AM */
S[56]=(f,n)=>{
 parchment(f);const r=rng(7800);
 for(let i=0;i<6;i++){const x=200+(i%3)*260,y=520+Math.floor(i/3)*260;cut(rect(-110,-90,220,180),i%2?C.green:C.dgreen,{x,y,seed:7801+i,f,bo:.4});priceTag('LAND',x+40,y-20,26,f,{seed:7820+i,sc:E.back(seg(f,3+i*3,9+i*3))})}
 const c1=n*.45;if(f>c1){for(let i=0;i<4;i++)person(1180+i*150,1000,{f,seed:7840+i*20,sc:1,coat:'#2a4a8a',hat:'bicorne',armL:1.1,armR:-1.1});
  at(1380,1000,1,0,()=>{cut(rect(-180,-60,300,40),C.ink,{f,seed:7860,rot:-.15});cut(circ(50,14,-120,-10),C.dwood,{f,seed:7861});cut(circ(50,14,100,-10),C.dwood,{f,seed:7862})});
  tag('ARTILLERY PAY',1420,560,40,C.red,C.cream,{f,seed:7870,sc:E.back(seg(f,c1,c1+6))})}
 if(f>n*.75){at(1540,260,E.back(seg(f,n*.75,n*.75+6)),0,()=>{cut(circ(110,24),C.cream,{f,seed:7880});g.strokeStyle=C.navy;g.lineWidth=8;g.beginPath();g.moveTo(0,0);g.lineTo(0,-70);g.moveTo(0,0);g.lineTo(-60,0);g.stroke()});
  tag('TUESDAY 9 AM',1540,420,36,C.navy,C.cream,{f,seed:7890})}
};

/* 057 surveyors drag a chain across a field; calendar pages flip; a lone buyer arrives late */
S[57]=(f,n)=>{
 fill('#cfdbe3');cut([[0,700],[W,700],[W,H],[0,H]],'#8fa06a',{seed:7900,f,sh:0,bo:.2});
 const p=seg(f,0,n*.6);person(300+p*500,1000,{f,seed:7910,sc:1.1,coat:'#5a3f2c',hat:'tricorne',armR:-1.4});person(700+p*500,1000,{f,seed:7930,sc:1.1,coat:'#4d5a3a',hat:'none',armL:1.4});
 g.strokeStyle='#5d5a52';g.setLineDash([10,8]);g.lineWidth=6;g.beginPath();g.moveTo(300+p*500+40,840);g.lineTo(700+p*500-40,840);g.stroke();g.setLineDash([]);
 const mo=['JAN','FEB','MAR','APR','MAY','JUN'],k=Math.min(5,Math.floor(seg(f,n*.1,n*.8)*6));
 at(1560,300,1,0,()=>{cut(rect(-150,-160,300,320),C.cream,{f,seed:7950});cut(rect(-150,-160,300,70),C.red,{f,seed:7951,sh:0});txt(mo[k],0,30,90,C.navy,{f,seed:7952,w:800})});
 if(f>n*.75)person(lerp(2000,1600,E.out(seg(f,n*.75,n))),1000,{f,seed:7970,sc:1.1,coat:'#3b2f2a',hat:'tricorne',armR:-.6});
 if(f>n*.3)tag('MONTHS',1560,520,44,C.navy,C.cream,{f,seed:7990,sc:E.back(seg(f,n*.3,n*.3+6))});
};

/* 058 bills tagged DUE NOW pile on the desk; a cannon points at the pile (60 f) */
S[58]=(f,n)=>{
 parchment(f);deskRow(f,820);
 for(let i=0;i<10;i++){const t=E.out(seg(f,i*2,i*2+5));if(t>0)iou(760+((i*97)%220-110),lerp(-150,790-i*16,t),280,f,8000+i*3,{t:'BILL',rot:(i%5-2)*.06})}
 rstamp('DUE NOW',780,420,64,f,Math.round(n*.45));
 at(1450,760,1,0,()=>{cut(rect(-160,-40,300,70),C.ink,{f,seed:8050,rot:.12});cut(circ(56,14,-60,40),C.dwood,{f,seed:8051});cut(circ(56,14,90,40),C.dwood,{f,seed:8052})});
};

/* 060 counter 400 MILLION LIVRES; a folded paper unfolds into an assignat; ASSIGNAT */
S[60]=(f,n)=>{
 fill(C.navy);const v=E.out(seg(f,4,n*.35))*400;
 bigNum(fmt(v),960,200,150,C.gold,f);if(f>n*.3)tag('MILLION LIVRES',960,330,48,C.cream,C.navy,{f,seed:8100,sc:E.back(seg(f,n*.3,n*.3+6))});
 const u=E.io(seg(f,n*.45,n*.75));g.save();g.translate(960,640);g.scale(lerp(.15,1,u),1);note(0,0,720,{f,seed:8110});g.restore();
 if(f>n*.82){const[sc,al]=slam(f,Math.round(n*.82));g.save();g.globalAlpha=al;at(960,1000,sc,-.02,()=>txt('THE ASSIGNAT',0,0,86,C.cream,{f,seed:8120,w:800}));g.restore()}
};

/* 062 a string ties the assignat to a parcel of land on the map */
S[62]=(f,n)=>{
 parchment(f);france(1240,560,1.0,C.tan,{f});const[px,py]=frPt(1.2,47.4,1240,560,1);cut(rect(-60,-40,120,80),C.green,{x:px,y:py,seed:8200,f});
 note(420,520,560,{f,seed:8210});const t=E.io(seg(f,n*.15,n*.7));
 if(t>0){g.strokeStyle=C.red;g.lineWidth=7;g.beginPath();g.moveTo(640,520);const ex=lerp(640,px,t),ey=lerp(520,py,t);g.quadraticCurveTo((640+ex)/2,Math.min(520,ey)-160*t,ex,ey);g.stroke()}
 if(f>n*.72)tag('SECURED BY CHURCH LAND',960,960,44,C.red,C.cream,{f,seed:8220,sc:E.back(seg(f,n*.72,n*.72+6))});
};

/* 063 a buyer hands the clerk an assignat and receives a land deed */
S[63]=(f,n)=>{
 fill('#d6cbb0');deskRow(f,820,{seed:8300});
 person(560,1000,{f,seed:8310,sc:1.35,coat:'#3b2f2a',hat:'tricorne',armR:-1.3});person(1360,1000,{f,seed:8330,sc:1.35,coat:'#2f3a4f',hat:'wig',armL:1.3,flip:-1});
 const a=E.io(seg(f,n*.15,n*.45)),b=E.io(seg(f,n*.5,n*.8));
 note(lerp(760,1150,a),lerp(640,600,a)-Math.sin(a*3.14)*80,240,{f,seed:8340});
 if(f>n*.5)deed(lerp(1160,760,b),lerp(620,620,b)-Math.sin(b*3.14)*80,150,f,8350,{t:'LAND'});
};

/* 064 notes dropped into a furnace dissolve into ash; DESIGNED TO DISAPPEAR */
S[64]=(f,n)=>{
 fill('#2a1e1a');cut(rect(660,380,600,640),'#4a3a32',{seed:8400,f});cut([[760,560],[1160,560],[1160,900],[760,900]],'#120d0b',{seed:8401,f,sh:0});
 const fl=(f>>1)%3;for(let i=0;i<7;i++){const x=790+i*55,h=120+((i*37+fl*23)%70);g.fillStyle=i%2?'#e8a317':'#b22222';g.beginPath();g.moveTo(x-24,900);g.quadraticCurveTo(x,900-h*1.4,x+24,900);g.fill()}
 for(let i=0;i<5;i++){const t0=n*.08+i*n*.1,t=seg(f,t0,t0+n*.14);if(t<=0||t>=1)continue;g.save();g.globalAlpha=1-seg(t,.6,1);note(960+(i%2?60:-60),lerp(120,760,t*t),300*(1-t*.4),{f,seed:8410+i,rot:t*1.5*(i%2?1:-1),age:t});g.restore()}
 confetti(960,560,f,Math.round(n*.3),40,{seed:8450,cols:['#3a3a3a','#5a5a5a','#8a8070'],v:240});
 if(f>n*.6)tag('DESIGNED TO DISAPPEAR',960,180,52,C.cream,C.navy,{f,seed:8460,sc:E.back(seg(f,n*.6,n*.6+6))});
};

/* 065 LAND REMAINING and NOTES OUTSTANDING shrink together to zero (65 f) */
S[65]=(f,n)=>{
 parchment(f);const base=880,p=1-E.io(seg(f,4,n-10));g.fillStyle=C.navy;g.fillRect(400,base,1120,6);
 bar(720,base,300,560*p,C.green,f,8500);bar(1200,base,300,560*p,C.red,f,8501);
 txt('LAND REMAINING',720,base+50,38,C.navy,{f,seed:8502,w:800});txt('NOTES OUTSTANDING',1200,base+50,38,C.navy,{f,seed:8503,w:800});
 if(f>n*.75)tag('THE PLAN',960,180,52,C.navy,C.cream,{f,seed:8504,sc:E.back(seg(f,n*.75,n*.75+5))});
};

/* 066 backers push a large Mirabeau cutout toward the tribune */
S[66]=(f,n)=>{
 fill('#d9cba8');cut(rect(1320,600,360,400),C.dwood,{seed:8600,f});txt('TRIBUNE',1500,700,40,C.cream,{f,seed:8601,w:800});
 const p=E.io(seg(f,n*.15,n*.85)),mx=lerp(500,1280,p);
 person(mx,1000,{f,seed:8610,sc:2,coat:'#5a2a2a',hat:'wig',armL:.3,armR:-.3});
 for(let i=0;i<3;i++)person(mx-300-i*150,1000,{f,seed:8640+i*20,sc:1,coat:'#2f3a4f',hat:i%2?'wig':'none',armR:-1.4});
 tag('MIRABEAU',mx,200,52,C.red,C.cream,{f,seed:8670,sc:E.back(seg(f,n*.4,n*.4+6))});
};

/* 068 Mirabeau's pockets overflow with IOUs; ghostly 1720 notes float behind him */
S[68]=(f,n)=>{
 fill('#2f2a36');
 for(let i=0;i<7;i++){const t=(f*.004+i/7)%1;g.save();g.globalAlpha=.25*Math.sin(t*3.14);note(200+i*260,lerp(1000,100,t),260,{f,seed:8700+i,rot:Math.sin(t*6+i)*.3,val:'1720',sh:0});g.restore()}
 person(960,1040,{f,seed:8610,sc:2,coat:'#5a2a2a',hat:'wig',armL:.3,armR:-.3});
 for(let i=0;i<6;i++){const s=E.back(seg(f,n*.05+i*3,n*.05+i*3+6));if(s>0)iou(880+(i%2?160:-160)+(i%3)*14,700-Math.floor(i/2)*40,120*s,f,8750+i*3,{rot:(i%3-1)*.3})}
 tag('HEAVY DEBTS',960,140,52,C.red,C.cream,{f,seed:8790,sc:E.back(seg(f,n*.2,n*.2+6))});
 if(f>n*.6)dateStamp('1720',f,Math.round(n*.6),1560,300,{sz:80,seed:8791});
};

/* 069 Mirabeau faces the Law ghost across a split screen */
S[69]=(f,n)=>{
 fill('#d9cba8');cut(rect(0,0,W/2,H),'#1f2533',{seed:8800,f,sh:0,bo:.2});
 g.fillStyle=C.red;g.fillRect(W/2-4,0,8,H);
 const s=E.out(seg(f,2,14));g.save();g.globalAlpha=.6;person(560,1020-(1-s)*200,{f,seed:6610,sc:1.6,coat:'#d9e3ea',hat:'wig',legs:'#d9e3ea',skin:'#eef3f6',sh:0,flip:-1});g.restore();
 person(1360,1020+(1-s)*200,{f,seed:8610,sc:1.8,coat:'#5a2a2a',hat:'wig',armR:-1.6,flip:-1});
 tag('JOHN LAW, 1720',560,140,44,C.cream,C.navy,{f,seed:8810});tag('MIRABEAU, 1790',1360,140,44,C.navy,C.cream,{f,seed:8811});
 if(f>n*.55)tag('VS',W/2,540,70,C.red,C.cream,{f,seed:8812,sc:E.back(seg(f,n*.55,n*.55+6))});
};

/* 070 split screen: ship and swampy Louisiana coast vs a solid field with a farmhouse */
S[70]=(f,n)=>{
 fill('#9fb8c8');waves(700,f,'#4f7aa6',8900);cut([[0,640],[400,620],[700,660],[960,650],[960,720],[0,740]],'#5d6b3a',{seed:8901,f,sh:0,bo:.3});
 ship(600,700,.9,f,{rot:Math.sin(f*.12)*.05});
 cut(rect(W/2,0,W/2,H),'#cfdbe3',{seed:8902,f,sh:0,bo:.2});cut([[W/2,700],[W,700],[W,H],[W/2,H]],'#8fa06a',{seed:8903,f,sh:0,bo:.2});
 g.strokeStyle='rgba(70,96,58,.6)';g.lineWidth=5;for(let i=0;i<8;i++){g.beginPath();g.moveTo(W/2,760+i*40);g.lineTo(W,740+i*44);g.stroke()}
 farmhouse(1440,720,1,f);g.fillStyle=C.red;g.fillRect(W/2-4,0,8,H);
 tag('DISTANT COLONIES',480,140,44,C.cream,C.navy,{f,seed:8910,sc:E.back(seg(f,4,10))});
 if(f>n*.55)tag('SOLID GROUND',1440,140,44,C.navy,C.cream,{f,seed:8911,sc:E.back(seg(f,n*.55,n*.55+6))});
};

/* 071 the ship tips and sinks; the farm stays put under a calm sun */
S[71]=(f,n)=>{
 fill('#7f98a8');const t=E.io(seg(f,n*.1,n*.6));
 g.save();g.beginPath();g.rect(0,0,W/2,H);g.clip();ship(600,700+t*380,.9,f,{rot:t*.7});waves(700,f,'#4f7aa6',8900,20);g.restore();
 cut(rect(W/2,0,W/2,H),'#cfdbe3',{seed:8902,f,sh:0,bo:.2});cut([[W/2,700],[W,700],[W,H],[W/2,H]],'#8fa06a',{seed:8903,f,sh:0,bo:.2});
 cut(circ(70,18),C.amber,{x:1700,y:200,seed:8920,f});farmhouse(1440,720,1,f);g.fillStyle=C.red;g.fillRect(W/2-4,0,8,H);
 if(f>n*.3)tag('COULD FAIL',480,140,44,C.red,C.cream,{f,seed:8930,sc:E.back(seg(f,n*.3,n*.3+6))});
 if(f>n*.65)tag('NORMANDY FARM',1440,140,44,C.navy,C.cream,{f,seed:8931,sc:E.back(seg(f,n*.65,n*.65+6))});
};

/* 072 deputies nod eagerly; one in the back raises a hand */
S[72]=(f,n)=>{
 fill('#d9cba8');
 for(let i=0;i<6;i++){const nod=Math.sin(f*.5)*.06;at(260+i*280,1080,1,nod,()=>deputy(0,0,i,f,{sc:1.3}))}
 const up=E.back(seg(f,n*.55,n*.65));at(960,760,.75,0,()=>deputy(0,0,7,f,{sc:1.2,armR:lerp(-.2,-2.9,up),hat:'none'}));
 if(f>n*.68)tag('A WARNING',960,170,52,C.red,C.cream,{f,seed:9000,sc:E.back(seg(f,n*.68,n*.68+6))});
};

/* 074 a hole labelled DEFICIT; a sheet of paper is laid over it */
S[74]=(f,n)=>{
 fill('#cfdbe3');cut([[0,560],[W,560],[W,H],[0,H]],'#8a7a5a',{seed:9100,f,sh:0,bo:.2});
 cut(ell(380,110,24,960,760),'#1b140f',{seed:9101,f,sh:0});txt('DEFICIT',960,770,64,C.red,{f,seed:9102,w:800});
 const t=E.io(seg(f,n*.45,n*.8));if(t>0){g.save();g.globalAlpha=Math.min(1,t*2);at(960,lerp(260,760,t),1,0,()=>{g.scale(1,lerp(1,.3,t));note(0,0,820,{f,seed:9110})});g.restore()}
 if(f>n*.85)tag('NOT REMOVED',960,180,52,C.navy,C.cream,{f,seed:9120,sc:E.back(seg(f,n*.85,n*.85+5))});
};

/* 075 price tags sprout under the paper and push it up; Du Pont is voted down and exits */
S[75]=(f,n)=>{
 fill('#cfdbe3');cut([[0,560],[W,560],[W,H],[0,H]],'#8a7a5a',{seed:9100,f,sh:0,bo:.2});
 const c1=Math.round(n*.45),up=E.out(seg(f,4,c1));
 for(let i=0;i<5;i++)priceTag('PRICE',700+i*130,760-up*(120+i%2*60),30,f,{seed:9200+i,rot:(i%3-1)*.2,sc:E.back(seg(f,4+i*3,10+i*3))});
 at(960,760-up*220,1,(up*.08),()=>{g.scale(1,.3);note(0,0,820,{f,seed:9110})});
 tag('HIDDEN IN HIGHER PRICES',960,170,48,C.red,C.cream,{f,seed:9210,sc:E.back(seg(f,c1-10,c1-4))});
 if(f>c1){g.fillStyle='rgba(217,203,168,.96)';g.fillRect(0,0,W,H);
  const ex=E.io(seg(f,n*.7,n-6));person(lerp(960,-200,ex),1040,{f,seed:9250,sc:1.6,coat:'#3b2f2a',hat:'wig',flip:-1});
  tag('DU PONT DE NEMOURS',960,160,44,C.navy,C.cream,{f,seed:9260});
  for(let i=0;i<8;i++){const x=200+i*220;if(Math.abs(x-lerp(960,-200,ex))<160)continue;const s=Math.sin(f*.8+i)*.3;deputy(x,1300,i,f,{sc:1.4,armR:-2.8+s})}
  if(f>n*.62)rstamp('VOTED DOWN',1400,420,60,f,Math.round(n*.62))}
};
