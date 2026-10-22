/* Ep 03 ACT 4: Thermidor, the death of the assignat and the franc germinal (1794 to 1803). Beats are fractions of n. */

/* ---- act 4 kit ---- */
/* balance scale: post at x, base y; tilt > 0 drops the right pan. L/R draw on the pans (origin = pan centre) */
function scaleBal(x,y,s,tilt,f,seed,L,R){at(x,y,s,0,()=>{cut(rect(-120,-20,240,20),C.dwood,{f,seed});cut(rect(-12,-420,24,400),C.dwood,{f,seed:seed+1});
 at(0,-420,1,tilt,()=>cut(rect(-320,-10,640,20),C.wood,{f,seed:seed+2}));
 for(const sd of[-1,1]){const px=sd*310*Math.cos(tilt),py=-420+sd*310*Math.sin(tilt);g.strokeStyle=C.ink;g.lineWidth=3;g.beginPath();g.moveTo(px,py);g.lineTo(px-90,py+160);g.moveTo(px,py);g.lineTo(px+90,py+160);g.stroke();
  cut([[-110,0],[110,0],[80,26],[-80,26]],C.gold,{x:px,y:py+160,f,seed:seed+3+sd});at(px,py+160,1,0,sd<0?L:R)}})}
function mouth(x,y,sc,open){g.fillStyle=C.ink;g.beginPath();g.ellipse(x,y-238*sc+14*sc,9*sc,(3+open*9)*sc,0,0,6.2832);g.fill()}
function smile(x,y,sc){g.strokeStyle=C.ink;g.lineWidth=3.5*sc;g.beginPath();g.arc(x,y-238*sc+6*sc,10*sc,.3,2.8);g.stroke()}
function cobbles(y,f,col='#5a5048'){g.fillStyle=col;g.fillRect(0,y,W,H-y);const r=rng(18001);g.fillStyle='rgba(0,0,0,.22)';for(let yy=y+16;yy<H;yy+=34)for(let x=(yy/34%2)*30;x<W;x+=60){g.beginPath();g.ellipse(x+r()*6,yy,24,11,0,0,6.2832);g.fill()}}
function flames(x,y,s,f,k=1){const fl=(f>>1)%4;for(let i=0;i<7;i++){const h=(140+((i*37+fl*23)%60))*k,w=60;g.fillStyle=[C.red,C.amber,'#f2c14e'][i%3];g.beginPath();g.moveTo(x+(i-3)*40*s-w*s/2,y);g.quadraticCurveTo(x+(i-3)*40*s,y-h*s*1.2,x+(i-3)*40*s+w*s/2,y);g.fill()}}
function shrinkNote(f,n,a,b,date,o={}){parchment(f);const cx=o.x||960,cy=540,v=lerp(a,b,E.io(seg(f,n*.12,n*(o.end||.7)))),w=900*v/100;
 g.save();g.setLineDash([18,12]);g.strokeStyle='rgba(15,20,31,.35)';g.lineWidth=4;g.strokeRect(cx-450,cy-279,900,558);g.restore();
 if(w>4)note(cx,cy,w,{f,seed:o.seed||19000,age:(100-v)/100*.6});txt((v<10?v.toFixed(1):Math.round(v))+'%',cx,920,110,C.red,{f,seed:(o.seed||19000)+5,w:800});
 txt('OF FACE VALUE',cx,1010,32,C.navy,{f,seed:(o.seed||19000)+6,w:800});dateStamp(date,f,3,330,120,{seed:(o.seed||19000)+7})}
function director(x,y,i,f,o={}){person(x,y,{f,seed:20000+i*23,sc:o.sc||1.2,coat:['#1f2b47','#3a2a2a','#2c3b2c','#2f3a4f','#4a2a3a'][i%5],hat:'bicorne',hatCol:'#16161c',armL:o.armL==null?.2:o.armL,armR:o.armR==null?-.2:o.armR,flip:o.flip||1})}
function soldier(x,y,i,f,o={}){person(x,y,{f,seed:21000+i*23,sc:o.sc||1.2,coat:'#2a4a8a',hat:'bicorne',armL:o.armL==null?.2:o.armL,armR:o.armR==null?-.2:o.armR,flip:o.flip||1})}
function napoleon(x,y,f,o={}){person(x,y,{f,seed:21500,sc:o.sc||1.2,coat:o.col||'#0b0d12',skin:o.col||'#0b0d12',legs:o.col||'#0b0d12',hat:'bicorne',hatCol:o.col||'#0b0d12',armL:o.armL==null?-.5:o.armL,armR:o.armR==null?.5:o.armR,flip:o.flip||1,sh:o.sh==null?1:o.sh})}
function building(x,y,s,f,seed,col='#cfc6b0'){at(x,y,s,0,()=>{cut(rect(-260,-300,520,300),col,{f,seed,bo:.4});cut([[-290,-300],[290,-300],[0,-420]],'#a89f88',{f,seed:seed+1,bo:.4});
 for(let i=0;i<5;i++)cut(rect(-220+i*100,-270,36,250),'#efe9da',{f,seed:seed+2+i,sh:0,bo:.4})})}
function chest(x,y,s,f,seed){at(x,y,s,0,()=>{cut(rect(-60,-50,120,50),C.dwood,{f,seed});cut([[-60,-50],[60,-50],[50,-76],[-50,-76]],C.wood,{f,seed:seed+1});cut(rect(-8,-56,16,16),C.gold,{f,seed:seed+2,sh:0})})}

/* 163 deputies shout; sound waves converge; Robespierre shrinks at the podium */
S[163]=(f,n)=>{fill('#d6cbb0');const sh=lerp(1.4,.85,E.io(seg(f,n*.2,n)));
 cut(rect(820,700,280,380),C.wood,{f,seed:16300});person(960,720,{f,seed:16310,sc:sh,coat:'#4a6a9a',hat:'wig',armL:.1,armR:-.1});cut(rect(800,680,320,40),C.dwood,{f,seed:16301});
 tag('ROBESPIERRE',960,140,44,C.navy,C.cream,{f,seed:16302});
 for(const[x,i,fl]of[[260,0,1],[480,1,1],[1440,2,-1],[1660,3,-1]]){deputy(x,1040,i,f,{sc:1.3,flip:fl,armL:fl>0?.3:1.2+Math.sin(f*.6+i)*.2,armR:fl>0?-1.2-Math.sin(f*.6+i)*.2:-.3});mouth(x,1040,1.3,.6+.4*Math.abs(Math.sin(f*.5+i)))}
 g.strokeStyle='rgba(178,34,34,.8)';g.lineWidth=8;for(const sd of[-1,1])for(let k=0;k<4;k++){const t=((f*.04+k*.25)%1),r=lerp(700,120,t);g.globalAlpha=1-t*.6;g.beginPath();g.arc(960,560,r,sd<0?Math.PI*.85:-Math.PI*.15,sd<0?Math.PI*1.15:Math.PI*.15);g.stroke()}g.globalAlpha=1;};

/* 164 dawn: a distant cart with one standing figure rolls past a paper crowd */
S[164]=(f,n)=>{const sk=g.createLinearGradient(0,0,0,800);sk.addColorStop(0,'#6a7a90');sk.addColorStop(1,'#e0b48a');g.fillStyle=sk;g.fillRect(0,0,W,H);
 houses(-40,W+40,780,f,{seed:16400,h:160,cols:['#5a5560','#4f4a56'],roof:'#3a3640',win:'rgba(15,20,31,.4)',sh:0});g.fillStyle='#3a3238';g.fillRect(0,780,W,300);
 const x=lerp(300,1500,seg(f,0,n));person(x,830,{f,seed:16410,sc:.6,coat:'#2a2a33',legs:'#2a2a33',skin:'#4a4038',sh:0});
 cut(rect(x-200,830,400,64),'#1a1618',{f,seed:16411,sh:0});for(const wx of[-130,130])at(x+wx,920,1,f*.08,()=>cut(circ(46,12),'#1a1618',{f,seed:16412+wx,sh:0}));
 crowdBand(-40,W+40,1060,20,f,{col:'#2a2228',sc:1.9,seed:16420,bob:1});crowdBand(-40,W+40,1140,16,f,{col:'#1a1518',sc:2.4,seed:16421,bob:1});};

/* 165 the blade shadow lifts away; behind it the MAXIMUM dam cracks and leaks */
S[165]=(f,n)=>{fill('#cfdbe3');const r=rng(16500);for(let row=0;row<6;row++)for(let c=0;c<9;c++)cut(rect(c*220-(row%2)*110,180+row*120,214,114),row%2?'#a49e90':'#b3ad9e',{f,seed:16501+row*9+c,sh:0,bo:.3});
 tag('MAXIMUM',960,120,52,C.navy,C.cream,{f,seed:16560});const cr=seg(f,n*.35,n*.75);
 if(cr>0){g.strokeStyle=C.ink;g.lineWidth=7;for(const[sx,sy]of[[700,180],[1240,180]]){g.beginPath();g.moveTo(sx,sy);let x=sx,y=sy;for(let k=0;k<8*cr;k++){x+=(k%2?1:-1)*(30+r()*20);y+=80;g.lineTo(x,y)}g.stroke()}}
 const w=seg(f,n*.6,n);if(w>0){g.fillStyle='rgba(79,122,166,.85)';for(const[x,y]of[[690,500],[1230,560],[760,760]]){g.fillRect(x-14*w,y,28*w+8,900-y)}waves(900+40*(1-w),f,'rgba(79,122,166,.9)',16570,10)}
 const up=E.io(seg(f,0,n*.4));g.save();g.globalAlpha=.6*(1-up*.3);g.fillStyle='#05070b';const by=lerp(100,-700,up);g.beginPath();g.moveTo(560,by);g.lineTo(1360,by);g.lineTo(1360,by+260);g.lineTo(560,by+380);g.closePath();g.fill();g.restore();};

/* 167 the ceiling lid flies off; price tags rocket upward */
S[167]=(f,n)=>{fill('#e3d6b8');cut(rect(0,860,W,220),'#c8b894',{f,seed:16700,sh:0});const off=E.io(seg(f,2,n*.35));
 at(960,lerp(560,-500,off),1,off*.4,()=>{cut(rect(-1100,-460,2200,460),C.navy,{f,seed:16701,bo:.4});txt('MAXIMUM',0,-70,64,C.gold,{f,seed:16702,w:800})});
 for(let i=0;i<8;i++){const t0=n*.25+i*n*.06,t=seg(f,t0,t0+n*.4),x=220+i*210,y=lerp(820,-200,t*t);if(t<=0){priceTag('PRICE',x,820,30,f,{seed:16710+i,sc:.9});continue}
  g.fillStyle='rgba(178,34,34,.35)';g.fillRect(x-6,y+30,12,Math.min(400,(820-y)));priceTag('PRICE',x,y,30,f,{seed:16710+i,sc:.9,bg:i%2?C.red:C.cream,fg:i%2?C.cream:C.navy})}};

/* 168 the line chart goes vertical; hard cut to black (35 f) */
S[168]=(f,n)=>{if(f>=n-5){fill('#000');return}parchment(f);lineAxes(260,180,1660,900,f);
 const pts=[];for(let i=0;i<=12;i++)pts.push([lerp(280,1300,i/12),820-Math.pow(i/12,2)*120]);pts.push([1320,60]);pts.push([1330,-200]);
 const e=ribbon(pts,E.io(seg(f,1,n-7)),C.red,16,f,16800);if(e)tag('PRICES',Math.min(1500,e[0]+120),Math.max(120,e[1]),40,C.red,C.cream,{f,seed:16801});};

/* 169 clerks at desks get paid in paper; a press thumps behind them */
S[169]=(f,n)=>{fill('#d6cbb0');press(1600,700,.9,f,{p:Math.abs(Math.sin(f*.35)),label:'PAY'});
 for(let i=0;i<4;i++){deputy(300+i*330,1000,i,f,{sc:1.2,armR:-.9});}deskRow(f,820,{seed:16900});
 for(let i=0;i<4;i++){const t=E.io(seg(f,n*.1+i*n*.15,n*.25+i*n*.15));if(t>0)note(lerp(1500,360+i*330,t),780-Math.sin(t*3.14)*140,150,{f,seed:16910+i,rot:.08})}
 tag('WAGES IN PAPER',700,140,44,C.navy,C.cream,{f,seed:16920});};

/* 170 counter: 14 BILLION LIVRES; the stack of notes grows behind */
S[170]=(f,n)=>{parchment(f);const p=E.io(seg(f,n*.08,n*.7)),k=Math.floor(p*28);for(let i=0;i<k;i++)note(1440+Math.sin(i*1.7)*16,980-i*26,360,{f,seed:17000+i%9,sh:i===k-1?1:0,rot:Math.sin(i*2.3)*.04});
 txt(Math.round(lerp(5,14,p))+' BILLION',700,480,130,C.red,{f,seed:17010,w:800});txt('LIVRES IN CIRCULATION',700,620,44,C.navy,{f,seed:17011,w:800});dateStamp('SUMMER 1795',f,3,360,120,{seed:17012});};

/* 171 bars to scale: 1792's 2.7B shrinks to a sliver beside about 45B by 1796 */
S[171]=(f,n)=>{parchment(f);const base=940,p=E.io(seg(f,n*.25,n*.7)),px=lerp(.18,820/45000,p);g.fillStyle=C.navy;g.fillRect(400,base,1120,6);
 bar(700,base,300,2700*px,C.navy,f,17100);bar(1220,base,300,E.out(seg(f,n*.25,n*.7))*45000*820/45000,C.red,f,17101);
 txt('2.7B',700,base-2700*px-40,48,C.navy,{f,seed:17102,w:800});txt('1792',700,base+44,34,C.navy,{f,seed:17103,w:800});
 if(p>.2)txt('ABOUT 45B',1220,base-E.out(seg(f,n*.25,n*.7))*820-40,48,C.red,{f,seed:17104,w:800});txt('1796',1220,base+44,34,C.navy,{f,seed:17105,w:800});};

/* 172 TXT: HYPERINFLATION with scorched corners (59 f) */
S[172]=(f,n)=>{typeCard('HYPERINFLATION',f,{t0:2,sz:112,sw:720});const b=E.out(seg(f,8,n));
 for(const[x,y]of[[0,0],[W,0],[0,H],[W,H]]){const gr2=g.createRadialGradient(x,y,10,x,y,520*b+1);gr2.addColorStop(0,'rgba(20,10,4,.95)');gr2.addColorStop(.7,'rgba(120,50,10,.5)');gr2.addColorStop(1,'rgba(232,163,23,0)');g.fillStyle=gr2;g.fillRect(0,0,W,H)}};

/* 173-175 the same note shrinks to its value */
S[173]=(f,n)=>shrinkNote(f,n,100,30,'AUG 1794',{seed:17300});
S[174]=(f,n)=>shrinkNote(f,n,30,17,'FEB 1795',{seed:17300});
S[175]=(f,n)=>{shrinkNote(f,n,17,8,'APRIL 1795',{seed:17300,x:620,end:.45});cut(rect(1180,200,600,560),C.bnavy,{f,seed:17500});txt("TODAY'S PRICE",1480,270,40,C.cream,{f,seed:17501,w:800});
 const step=Math.floor(Math.max(0,f-n*.4)/7),fl=Math.max(0,f-n*.4)%7;at(1480,520,1,0,()=>{g.save();g.scale(1,fl<2?.3+fl*.35:1);cut(rect(-200,-130,400,260),C.cream,{f,seed:17502+step});
  g.fillStyle=C.red;g.fillRect(-160,60,lerp(60,320,Math.min(1,step/8)),40);txt(['MON','TUE','WED','THU','FRI','SAT','SUN','MON','TUE','WED'][step%10],0,-40,70,C.navy,{f,seed:17510,w:800});g.restore()})};

/* 176 a worker sprints to the bakery as the clock spins and the notes shrink in his hand */
S[176]=(f,n)=>{const t=seg(f,0,n),sk=t<.5?C.cream:'#2a3048';fill('#cfdbe3');g.fillStyle=`rgba(42,48,72,${t*.75})`;g.fillRect(0,0,W,H);
 cut(rect(0,860,W,220),'#8a7a5a',{f,seed:17600,sh:0});cut(rect(1400,380,420,480),'#c9a06a',{f,seed:17601,bo:.4});tag('BAKERY',1610,330,40,C.red,C.cream,{f,seed:17602});cut(rect(1540,600,140,260),C.dwood,{f,seed:17603});
 const x=lerp(200,1360,E.io(t)),bob=Math.abs(Math.sin(f*.7))*16,o={sc:1.3,armR:-1.2+Math.sin(f*.7)*.5,armL:.6-Math.sin(f*.7)*.5};person(x,900-bob,{f,seed:17610,coat:'#5a3f2c',hat:'cap',...o});
 const[hx,hy]=handPos(x,900-bob,o,1);note(hx+20,hy,lerp(160,40,t),{f,seed:17620,age:t*.7,rot:.2});
 at(260,240,1,0,()=>{cut(circ(130,24),'#f4f1e8',{f,seed:17630});g.strokeStyle=C.ink;g.lineCap='round';g.lineWidth=12;g.beginPath();g.moveTo(0,0);g.lineTo(Math.sin(t*6.28*1.5)*70,-Math.cos(t*6.28*1.5)*70);g.stroke();g.lineWidth=7;g.beginPath();g.moveTo(0,0);g.lineTo(Math.sin(t*6.28*18)*105,-Math.cos(t*6.28*18)*105);g.stroke()});
 txt(t<.5?'MORNING':'EVENING',260,420,36,t<.5?C.navy:C.cream,{f,seed:17640,w:800});};

/* 177 the note shrinks to a speck, LESS THAN 0.5%, and the speck drops and bounces */
S[177]=(f,n)=>{parchment(f);g.save();g.setLineDash([18,12]);g.strokeStyle='rgba(15,20,31,.35)';g.lineWidth=4;g.strokeRect(510,141,900,558);g.restore();
 const s=E.io(seg(f,n*.05,n*.45)),w=lerp(72,8,s),d=seg(f,n*.5,n*.85);let y=420;if(d>0){const b=Math.abs(Math.cos(d*9))*Math.exp(-d*3);y=lerp(420,900,Math.min(1,d*3))-(d>.33?b*160:0)}
 g.fillStyle=C.navy;g.fillRect(400,906,1120,6);if(w>20)note(960,y,w,{f,seed:17300,age:.8});else{g.fillStyle='#bfae8a';g.fillRect(960-w/2,y-w*.31,w,w*.62)}
 if(f>n*.4)tag('LESS THAN 0.5%',960,900+80,56,C.red,C.cream,{f,seed:17701,sc:E.back(seg(f,n*.4,n*.4+6))});dateStamp('FEB 1796',f,3,330,120,{seed:17702});};

/* 179 soldiers with bayonets march in; the crowd retreats; an empty bread basket is left */
S[179]=(f,n)=>{fill('#d6cbb0');cut(rect(0,880,W,200),'#b9a88a',{f,seed:17900,sh:0});const p=E.io(seg(f,0,n*.8));
 crowdBand(lerp(200,-600,p),lerp(1100,300,p),900,14,f,{col:'#3a3238',sc:2,seed:17901,bob:5,bonnets:.4});
 cut([[880,960],[1040,960],[1020,1010],[900,1010]],'#a87a4a',{f,seed:17902});g.strokeStyle='#7a5a3a';g.lineWidth=6;g.beginPath();g.ellipse(960,960,80,18,0,0,6.2832);g.stroke();
 for(let i=0;i<4;i++){const x=lerp(2200,1300,p)+i*170;soldier(x,1040,i,f,{sc:1.25,flip:-1,armR:-1.3,armL:.2});g.strokeStyle=C.dwood;g.lineWidth=10;g.beginPath();g.moveTo(x-30,1040-150);g.lineTo(x-200,1040-260);g.stroke();cut([[-6,0],[0,-50],[6,0]],C.silver,{x:x-200,y:1040-260,rot:-1.0,f,seed:17910+i})}};

/* 180 one smiling man in a top hat under a spotlight (58 f) */
S[180]=(f,n)=>{fill('#d6cbb0');person(960,980,{f,seed:18000,sc:1.9,coat:'#2a2a33',hat:'tophat',hatCol:'#16161c',armL:.2,armR:-.2});smile(960,980,1.9);spotlight(960,620,lerp(900,420,E.out(seg(f,0,n*.5))),.75);};

/* 181 auction: a thin stack of near-worthless notes buys a giant deed with a farm on it */
S[181]=(f,n)=>{fill('#d9cba8');cut(rect(180,640,300,440),C.wood,{f,seed:18100});person(330,660,{f,seed:18101,sc:1.2,coat:'#3a2a2a',hat:'wig',armR:-2.2+(f>n*.35&&f<n*.42?1.2:0)});
 cut(rect(470,560,140,30),C.dwood,{f,seed:18102});person(1500,1000,{f,seed:18110,sc:1.3,coat:'#2f3a4f',hat:'tricorne',armL:1.3});
 const a=E.io(seg(f,n*.1,n*.35));for(let i=0;i<3;i++)note(lerp(1320,560,a),lerp(700,600,a)-i*8,140,{f,seed:18120+i,age:.8});
 const b=E.io(seg(f,n*.45,n*.85));deed(lerp(500,1180,b),lerp(560,520,b),lerp(140,420,b),f,18130,{t:'CHURCH LAND'});
 if(b>.3)at(lerp(500,1180,b),lerp(560,560,b),lerp(.3,1,b),0,()=>farmhouse(0,40,.6,f));tag('AUCTION',960,120,48,C.navy,C.cream,{f,seed:18140});};

/* 182 two buyers shake hands: one with a purse of coin, one with a letter of introduction */
S[182]=(f,n)=>{fill('#e3d6b8');const sh=Math.sin(f*.6)*.08;person(760,1000,{f,seed:18200,sc:1.4,coat:'#2a2a33',hat:'tophat',hatCol:'#16161c',armR:-1.57+sh,armL:.6});person(1160,1000,{f,seed:18220,sc:1.4,coat:'#3a2a2a',hat:'wig',armL:1.57-sh,armR:-.6});
 sack(560,820,.6,{f,seed:18230,col:C.gold});cut(rect(1300,700,110,80),'#efe9da',{f,seed:18240});cut(circ(14,10,1355,760),C.red,{f,seed:18241,sh:0});
 tag('COIN',560,580,40,C.gold,C.navy,{f,seed:18250});tag('CONNECTIONS',1380,580,40,C.navy,C.cream,{f,seed:18251});};

/* 183 a peasant turns out his pocket: grey faded notes fall out, nothing else (59 f) */
S[183]=(f,n)=>{fill('#d6cbb0');person(960,1000,{f,seed:18300,sc:1.8,coat:'#6e5a42',hat:'cap',hatCol:'#7a3a2a',armL:.5,armR:-.5});
 const o=E.out(seg(f,4,16));cut([[1000,740],[1060,740],[1060+o*30,740+o*70],[990,740+o*70]],'#efe9da',{f,seed:18301});
 for(let i=0;i<4;i++){const t=seg(f,14+i*5,36+i*5);if(t>0)note(1030+i*30+Math.sin(t*6+i)*30,lerp(800,980,t),110,{f,seed:18310+i,age:.9,rot:t*2+i})}};

/* 184 five directors at a table with a tombstone note: ASSIGNAT 1790-1796 */
S[184]=(f,n)=>{fill('#cfc6b0');for(let i=0;i<5;i++)director(360+i*300,980,i,f,{sc:1.2});deskRow(f,840,{seed:18400});
 const up=E.out(seg(f,n*.15,n*.4));at(960,840,1,0,()=>{cut([[-200,0],[-200,-380*up],[-140,-460*up],[0,-500*up],[140,-460*up],[200,-380*up],[200,0]],'#8d8a80',{f,seed:18401});
  if(up>.8){txt('ASSIGNAT',0,-330,50,C.cream,{f,seed:18402,w:800});txt('1790-1796',0,-250,44,C.cream,{f,seed:18403,w:800});cut(circ(30,14,0,-140),C.red,{f,seed:18404,sh:0})}});
 tag('THE DIRECTORY',960,120,48,C.navy,C.cream,{f,seed:18405});};

/* 186 carts haul copper plates, presses and paper bales into a cobbled square */
S[186]=(f,n)=>{fill('#b9c4cc');houses(-40,W+40,640,f,{seed:18600,h:240});cobbles(640,f);const p=E.io(seg(f,0,n*.85));
 [['plates',0],['press',1],['bales',2]].forEach(([k,i])=>{const x=lerp(-500,1500,p)-i*560,y=930;cut(rect(x-180,y-110,360,90),C.wood,{f,seed:18610+i*5});for(const wx of[-110,110])cut(circ(44,12,x+wx,y-10),C.dwood,{f,seed:18611+i*5+wx});
  if(k==='plates')for(let j=0;j<3;j++)cut(rect(x-140+j*90,y-200,80,90),'#b87333',{f,seed:18620+j,rot:.1});else if(k==='press')press(x,y-110,.35,f,{});else for(let j=0;j<3;j++)cut(rect(x-150+j*100,y-200,90,90),'#efe6cc',{f,seed:18630+j})});
 tag('COPPER PLATES',1500,140,36,'#b87333',C.cream,{f,seed:18640});};

/* 187 hammers smash in sync, the pile grows, a match drops and the paper ignites */
S[187]=(f,n)=>{fill('#b9c4cc');houses(-40,W+40,640,f,{seed:18600,h:240});cobbles(640,f);const k=Math.floor(seg(f,0,n*.6)*14),r=rng(18700);
 for(let i=0;i<k;i++)cut(rect(-70,-24,140,48),[C.dwood,'#b87333','#efe6cc',C.wood][i%4],{x:960+(r()-.5)*360*(1-i/20),y:960-i*14-r()*20,rot:(r()-.5)*.8,f,seed:18710+i});
 const sw=Math.abs(Math.sin(f*.35));for(const[x,fl,i]of[[520,1,0],[1400,-1,1],[760,1,2]]){const o={sc:1.2,armR:-2.6+sw*1.6,flip:fl};person(x,1040,{f,seed:18750+i*20,coat:'#4d5a3a',hat:'cap',...o});const[hx,hy]=handPos(x,1040,o,1);
  g.strokeStyle=C.dwood;g.lineWidth=12;g.beginPath();g.moveTo(hx,hy);g.lineTo(hx+fl*Math.cos(-2.6+sw*1.6+1.57)*110,hy+Math.sin(-2.6+sw*1.6+1.57)*110);g.stroke()}
 const m=seg(f,n*.62,n*.75);if(m>0&&m<1){g.strokeStyle='#e8dcc0';g.lineWidth=6;g.beginPath();g.moveTo(960,lerp(100,700,m));g.lineTo(960,lerp(140,740,m));g.stroke();g.fillStyle=C.red;g.beginPath();g.arc(960,lerp(100,700,m),8,0,6.28);g.fill()}
 if(f>n*.75)flames(960,980,1.6,f,E.out(seg(f,n*.75,n)));};

/* 189 hands hold notes before the fire; then a drawer slides open on grey notes */
S[189]=(f,n)=>{if(f<n*.45){fill('#140c08');const gl=g.createRadialGradient(960,1100,50,960,1100,900);gl.addColorStop(0,'rgba(232,120,23,.8)');gl.addColorStop(1,'rgba(20,12,8,0)');g.fillStyle=gl;g.fillRect(0,0,W,H);flames(960,1100,2.6,f,1.2);
  for(const[x,r]of[[640,.25],[1280,-.25]]){hand(x,900,1.1,r,f,'#1a120c',18900+x);note(x+r*120,640,260,{f,seed:18910,age:.7,rot:r})}return}
 fill('#3a2e25');cut(rect(400,160,1120,900),'#7a5a3a',{f,seed:18920,bo:.4});const o=E.io(seg(f,n*.5,n*.8));
 cut(rect(500,260,920,220),'#6a4a2a',{f,seed:18921,bo:.4});cut(rect(500,600-o*0,920,40+o*260),'#2a1e14',{f,seed:18922,sh:0,bo:.4});
 for(let i=0;i<5;i++)if(o>.3)note(640+i*170,640+o*150,200,{f,seed:18930+i,age:.9,rot:(i-2)*.1,sh:0});
 cut(rect(480,560+o*300,960,180),'#8a6a4a',{f,seed:18923,bo:.4});cut(rect(900,620+o*300,120,30),C.gold,{f,seed:18924,sh:0,bo:.4});};

/* 190 directors huddle over a new plan; a paper lightbulb flickers on (56 f) */
S[190]=(f,n)=>{fill('#2a3048');for(let i=0;i<3;i++)director(640+i*320,960,i,f,{sc:1.3,armL:.8,armR:-.8});deskRow(f,800,{seed:19000});
 cut(rect(760,720,400,90),'#efe6cc',{f,seed:19001,rot:-.02});g.strokeStyle='rgba(15,20,31,.6)';g.lineWidth=4;g.beginPath();g.moveTo(800,770);g.lineTo(900,740);g.lineTo(1000,780);g.lineTo(1120,745);g.stroke();
 const on=f>n*.35&&!(f>n*.42&&f<n*.48);if(on){const gl=g.createRadialGradient(960,260,10,960,260,260);gl.addColorStop(0,'rgba(242,193,78,.7)');gl.addColorStop(1,'rgba(242,193,78,0)');g.fillStyle=gl;g.fillRect(0,0,W,H)}
 cut(circ(70,18,960,240),on?'#f2c14e':'#8a8578',{f,seed:19002});cut(rect(935,300,50,40),C.silver,{f,seed:19003});tag('NEW PLAN',960,890,36,C.navy,C.cream,{f,seed:19004});};

/* 192 the crowd crosses its arms and turns its back in unison (55 f) */
S[192]=(f,n)=>{fill('#e3d6b8');const cr=E.io(seg(f,3,n*.3)),back=f>n*.55;
 for(let i=0;i<7;i++){const w=WOMEN[i%5],x=240+i*240;person(x,1000,{f,seed:19200+i*20,sc:1.3,coat:w.coat,dress:i%2?w.dress:0,hat:back?'none':(i%2?'bonnet':'cap'),hatCol:i%2?undefined:C.red,armL:lerp(.2,-.7,cr),armR:lerp(-.2,.7,cr),skin:C.skin});
  if(back)cut(circ(32,14,x,1000-238*1.3),'#4a3a2a',{f,seed:19300+i,sh:0})}
 if(f>n*.6)tag('NOT AGAIN',960,140,52,C.red,C.cream,{f,seed:19310,sc:E.back(seg(f,n*.6,n*.6+5))});};

/* 193 the Mandat melts as the calendar runs from March 1796 to February 1797; CANCELLED */
S[193]=(f,n)=>{parchment(f);const m=E.io(seg(f,n*.1,n*.8)),M=['MAR 1796','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC','JAN 1797','FEB 1797'];
 at(640,480,1,0,()=>{g.save();g.scale(1,1-m*.35);note(0,0,620,{f,seed:19400,title:'MANDAT',val:'',age:m*.7});g.restore();for(let i=0;i<6;i++){const h=m*(40+(i*53)%90);if(h>2)cut(rect(-280+i*110,180*(1-m*.35)-10,40,h),'#efe6d0',{f,seed:19410+i,sh:0,amt:1})}});
 const idx=Math.min(11,Math.floor(m*12)),fl=(m*12)%1;cut(rect(1200,260,480,460),'#f4f1e8',{f,seed:19420});cut(rect(1200,260,480,90),C.red,{f,seed:19421,sh:0});
 at(1440,540,1,0,()=>{g.save();g.scale(1,fl<.15&&idx<11?fl/.15:1);txt(M[idx],0,0,M[idx].length>4?60:90,C.navy,{f,seed:19430,w:800});g.restore()});
 tag('MANDAT TERRITORIAL',640,120,40,C.navy,C.cream,{f,seed:19440});rstamp('CANCELLED',900,560,110,f,Math.round(n*.82));};

/* 194 an empty wallet opens: dust and a single moth */
S[194]=(f,n)=>{fill('#d9cba8');const o=E.io(seg(f,3,n*.35));cut(rect(660,560,600,300),'#6a4a2a',{f,seed:19500});
 at(660,560,1,0,()=>{g.save();g.scale(1,Math.cos(o*2.6));cut(rect(0,-300,600,300),'#7a5a3a',{f,seed:19501});g.restore()});cut(rect(700,600,520,240),'#3a2a1a',{f,seed:19502,sh:0});
 if(o>.6){const r=rng(19510),t=(f-n*.35)/24;for(let i=0;i<40;i++){g.fillStyle=`rgba(140,130,110,${Math.max(0,.7-t*.3)})`;g.beginPath();g.arc(960+(r()-.5)*400*t,600-r()*300*t,3+r()*4,0,6.28);g.fill()}
  moth(960+Math.sin(f*.2)*200*seg(f,n*.4,n),lerp(600,200,seg(f,n*.4,n)),f,1.6)}};

/* 195 coin and barter: a chicken is traded for a purse of coin */
S[195]=(f,n)=>{fill('#e3d6b8');cut(rect(200,700,1520,50),C.dwood,{f,seed:19600});cut(rect(240,750,1440,330),C.wood,{f,seed:19601});const p=E.io(seg(f,n*.2,n*.75)),arc=Math.sin(p*3.14)*180;
 at(lerp(560,1360,p),640-arc,1,0,()=>{cut(ell(90,64,18),'#f4f1e8',{f,seed:19610});cut(circ(36,12,80,-60),'#f4f1e8',{f,seed:19611});cut([[70,-100],[84,-120],[96,-100]],C.red,{f,seed:19612,sh:0});cut([[112,-62],[136,-56],[112,-50]],C.amber,{f,seed:19613,sh:0});
  for(const lx of[-20,20]){g.strokeStyle=C.amber;g.lineWidth=6;g.beginPath();g.moveTo(lx,56);g.lineTo(lx,100);g.stroke()}});
 sack(lerp(1360,560,p),700+arc*0-arc,.7,{f,seed:19620,col:C.gold});for(let i=0;i<3;i++)coin(400+i*60,690,26,{f,seed:19630+i,col:C.silver});loaf(1580,670,.8,{f,seed:19640});
 tag('COIN AND BARTER',960,140,46,C.navy,C.cream,{f,seed:19650});};

/* 196 a doorway at sunrise; a small figure in a bicorne stands in the light */
S[196]=(f,n)=>{fill('#140f0c');const o=E.io(seg(f,2,n*.5));const gl=g.createLinearGradient(760,0,1160,0);gl.addColorStop(0,'#f2c14e');gl.addColorStop(1,'#e88a3a');g.fillStyle=gl;g.fillRect(760,200,400*o,760);
 g.fillStyle=`rgba(242,193,78,${.25*o})`;g.beginPath();g.moveTo(760,960);g.lineTo(760+400*o,960);g.lineTo(1400+400*o,1080);g.lineTo(500,1080);g.fill();
 cut(rect(760+400*o,200,(1-o)*400+8,760),'#3a2a1a',{f,seed:19700,sh:0});cut(rect(720,170,480,30),'#2a1e14',{f,seed:19701});
 if(o>.4){g.globalAlpha=seg(f,n*.35,n*.6);napoleon(960,960,f,{sc:1.3,sh:0});g.globalAlpha=1}};

/* 198 cannon fire down a street; paper smoke; the royalist crowd scatters */
S[198]=(f,n)=>{fill('#cfdbe3');houses(-40,W+40,700,f,{seed:19800,h:300});cobbles(700,f);const shots=[n*.15,n*.5].map(Math.round);
 const sc=shots.reduce((a,t)=>a+(f>=t?1:0),0),rec=shots.reduce((a,t)=>a+(f>=t&&f<t+6?(1-(f-t)/6)*30:0),0);
 at(360-rec,900,1,0,()=>{cut(rect(-40,-110,300,60),'#3a3a3a',{f,seed:19801,rot:-.05});cut(circ(70,14,0,-40),C.dwood,{f,seed:19802})});
 shots.forEach((t,i)=>{if(f<t)return;const k=(f-t)/n;for(let j=0;j<6;j++){const r=40+k*400+j*30;g.fillStyle=`rgba(244,241,232,${Math.max(0,.9-k*1.2)})`;g.beginPath();g.arc(680+j*60+k*500,790-j*12-k*80,r*.4,0,6.28);g.fill()}});
 const sp=E.out(seg(f,shots[0]+3,n));crowdBand(1200+sp*300,1900+sp*500,900,12,f,{col:'#3a3a48',sc:1.8,seed:19810,bob:6,bonnets:.5});
 tag('OCT 1795',300,120,44,C.cream,C.red,{f,seed:19820});};

/* 199 a balance scale tips from ASSEMBLY to ARMY */
S[199]=(f,n)=>{fill('#e3d6b8');const t=lerp(-.12,.32,E.back(seg(f,n*.25,n*.65)));
 scaleBal(960,1000,1.2,t,f,19900,()=>{building(0,0,.22,f,19910);txt('ASSEMBLY',0,60,32,C.navy,{f,seed:19911,w:800})},()=>{for(let i=0;i<3;i++)soldier(-60+i*60,0,i,f,{sc:.45});txt('ARMY',0,60,32,C.red,{f,seed:19912,w:800})});};

/* 201 a paymaster hands out notes to a line of soldiers */
S[201]=(f,n)=>{fill('#d6cbb0');cut(rect(160,760,420,40),C.dwood,{f,seed:20100});cut(rect(180,800,380,280),C.wood,{f,seed:20101});person(370,760,{f,seed:20102,sc:1.1,coat:'#3a2a2a',hat:'tricorne',armR:-1.4});
 for(let i=0;i<5;i++)soldier(800+i*230,1040,i,f,{sc:1.2,flip:-1,armR:i===0?-1.2:-.2});
 for(let i=0;i<4;i++){const t=E.io(seg(f,n*.1+i*n*.2,n*.25+i*n*.2));if(t>0&&t<1)note(lerp(520,780,t),lerp(720,700,t)-Math.sin(t*3.14)*80,120,{f,seed:20110+i})}
 tag('PAID IN ASSIGNATS',1260,140,44,C.navy,C.cream,{f,seed:20120});};

/* 202 a contractor pushes the notes back and holds out a hand for coin; a soldier's boot sole flaps */
S[202]=(f,n)=>{fill('#d9cba8');g.fillStyle=C.dwood;g.fillRect(W*.6-4,0,8,H);cut(rect(80,720,1000,40),C.dwood,{f,seed:20200});
 person(260,720,{f,seed:20210,sc:1.2,coat:'#2a4a8a',hat:'bicorne',armR:-1.4});person(900,720,{f,seed:20220,sc:1.2,coat:'#5a3f2c',hat:'tricorne',flip:-1,armR:-1.5+Math.sin(f*.3)*.1});
 const b=E.io(seg(f,n*.15,n*.45));note(lerp(560,380,b),690,160,{f,seed:20230});tag('COIN ONLY',580,200,40,C.gold,C.navy,{f,seed:20231,sc:E.back(seg(f,n*.4,n*.4+6))});
 at(1500,820,1.6,0,()=>{boot(0,0,2,f,20240);at(30,16,1,Math.abs(Math.sin(f*.4))*.35,()=>cut(rect(-80,-8,230,16),C.ink,{f,seed:20245}))});};

/* 203 a dark Napoleon silhouette with crossed arms kicks a note into a paper sea */
S[203]=(f,n)=>{fill('#cfdbe3');waves(820,f,'#4f7aa6',20300,16);cut([[0,700],[700,700],[820,1080],[0,1080]],'#8a7a5a',{f,seed:20301,sh:0});
 const k=seg(f,n*.25,n*.35);at(520,700,1,-Math.sin(k*3.14)*.12,()=>napoleon(0,0,f,{sc:1.4}));
 const t=seg(f,n*.3,n*.75);if(t<=0)note(620,680,140,{f,seed:20310});else if(t<1)note(lerp(620,1400,t),680-Math.sin(t*3.14)*360+t*140,140,{f,seed:20310,rot:t*8});
 if(f>n*.74)confetti(1400,820,f,Math.round(n*.74),20,{seed:20320,cols:['#cfdbe3','#f4f1e8','#4f7aa6'],v:300});};

/* 205 split: the crumbling Royal Bank of 1720; shareholders pool coin into the new bank */
S[205]=(f,n)=>{fill('#d9cba8');cut(rect(W/2,0,W/2,H),'#e3d6b8',{f,seed:20500,sh:0});g.fillStyle=C.dwood;g.fillRect(W/2-4,0,8,H);
 const c=seg(f,n*.1,n);building(480,840,1,f,20510,'#b9b09a');g.strokeStyle=C.ink;g.lineWidth=6;g.beginPath();g.moveTo(420,420);g.lineTo(460,560);g.lineTo(430,700);g.lineTo(470,840);g.stroke();
 for(let i=0;i<4;i++){const t=seg(f,n*.2+i*12,n*.2+i*12+20);if(t>0)cut(rect(-30,-20,60,40),'#a89f88',{x:300+i*110,y:lerp(500,900,t*t),rot:t*2,f,seed:20520+i})}
 tag('ROYAL BANK 1720',480,140,40,C.red,C.cream,{f,seed:20530});building(1440,700,.9,f,20540);tag('BANQUE DE FRANCE',1440,140,40,C.navy,C.cream,{f,seed:20541});chest(1440,960,1.4,f,20550);
 for(let i=0;i<3;i++){person(1100+i*340*(i===1?0:1)+(i===1?600:0),1040,{f,seed:20560+i*20,sc:1,coat:'#2a2a33',hat:'tophat',hatCol:'#16161c',flip:i?-1:1,armR:-1.2,armL:1.2})}
 for(let i=0;i<6;i++){const t=seg(f,n*.15+i*n*.11,n*.28+i*n*.11);if(t>0&&t<1)coin(lerp(i%2?1640:1240,1440,t),lerp(820,880,t)-Math.sin(t*3.14)*120,22,{f,seed:20570+i})}};

/* 206 a note walks up to the counter and is handed coin; a padlock clicks shut on a ledger */
S[206]=(f,n)=>{fill('#e3d6b8');cut(rect(1200,640,620,40),C.dwood,{f,seed:20600});cut(rect(1220,680,580,400),C.wood,{f,seed:20601});tag('BANQUE DE FRANCE',1510,560,36,C.navy,C.cream,{f,seed:20602});
 const w=E.io(seg(f,0,n*.4)),x=lerp(200,1040,w),hop=Math.abs(Math.sin(f*.5))*30*(w<1?1:0);note(x,760-hop,220,{f,seed:20610});
 g.strokeStyle=C.ink;g.lineWidth=6;g.beginPath();g.moveTo(x-30,820-hop);g.lineTo(x-40+Math.sin(f*.5)*14,900);g.moveTo(x+30,820-hop);g.lineTo(x+40-Math.sin(f*.5)*14,900);g.stroke();
 const c=E.io(seg(f,n*.42,n*.6));for(let i=0;i<3;i++)if(c>0)coin(lerp(1400,1110+i*40,c),640-i*6,30,{f,seed:20620+i,col:i%2?C.silver:C.gold});
 if(f>n*.6){const l=E.out(seg(f,n*.65,n*.8));cut(rect(240,360,500,300),C.bnavy,{f,seed:20630});txt('LEDGER',490,420,40,C.gold,{f,seed:20631,w:800});
  at(490,lerp(100,520,l),1,0,()=>{g.strokeStyle='#8a8578';g.lineWidth=14;g.beginPath();g.arc(0,-40,44,Math.PI,0);g.stroke();cut(rect(-60,-40,120,100),C.gold,{f,seed:20632})});if(l>=1)tag('TIGHT CONTROL',490,760,36,C.navy,C.cream,{f,seed:20633})}};

/* 208 a timeline bar from 1799 to 1814 fills; tax offices pop up along it */
S[208]=(f,n)=>{parchment(f);const p=E.io(seg(f,n*.05,n*.85));cut(rect(240,760,1440,40),C.tan,{f,seed:20800});cut(rect(240,760,1440*p,40),C.navy,{f,seed:20801,sh:0});
 [['1799',0],['1804',1/3],['1809',2/3],['1814',1]].forEach(([s,t],i)=>txt(s,240+1440*t,850,34,C.navy,{f,seed:20810+i,w:800}));
 for(let i=0;i<6;i++){const t=i/5;if(p>=t)at(300+t*1320,740,E.back(seg(f,n*.05+t*n*.8,n*.05+t*n*.8+6)),0,()=>{cut(rect(-60,-110,120,110),'#cfc6b0',{f,seed:20820+i});cut([[-70,-110],[70,-110],[0,-160]],C.red,{f,seed:20830+i,sh:0})})}
 tag('GAUDIN: TAX OFFICES',960,200,44,C.navy,C.cream,{f,seed:20840});};

/* 209 a pyramid of ranked salaried tax officials; barrels and salt sacks drop beside it with tags */
S[209]=(f,n)=>{fill('#e3d6b8');[1,3,5].forEach((k,r)=>{const y=360+r*260,t=seg(f,n*.05+r*n*.15,n*.15+r*n*.15);if(t<=0)return;cut(rect(960-k*110-20,y,k*220+40,24),C.dwood,{f,seed:20900+r});
  for(let i=0;i<k;i++)person(960-(k-1)*110+i*220,y,{f,seed:20910+r*20+i,sc:.8,coat:['#1f2b47','#2f3a4f','#3a4a6b'][r],hat:r===0?'bicorne':'none'})});
 for(let i=0;i<3;i++){const t=E.out(seg(f,n*.5+i*8,n*.6+i*8));if(t>0){const x=1560+i*120*(i===2?0:1)-(i===2?120:0)+(i===2?60:0);
  if(i<2)at(x,lerp(-200,960,t),1,0,()=>{cut(ell(60,80,16),'#7a5a3a',{f,seed:20950+i});g.fillStyle=C.ink;g.fillRect(-60,-40,120,8);g.fillRect(-60,32,120,8)});else sack(1620,lerp(-200,1040,t),.7,{f,seed:20960,col:'#efe9da',label:'SALT'})}}
 if(f>n*.75)priceTag('TAX',1620,700,40,f,{seed:20970,bg:C.red,fg:C.cream});tag('SALARIED, RANKED OFFICIALS',700,180,40,C.navy,C.cream,{f,seed:20980});};

/* 210 ledger totals fill line by line; coins drop into a chest */
S[210]=(f,n)=>{fill('#d9cba8');cut(rect(200,220,760,640),'#f3ead4',{f,seed:21000});g.fillStyle=C.dwood;g.fillRect(576,220,8,640);
 for(let i=0;i<7;i++){if(f<n*.08+i*n*.1)continue;g.fillStyle='rgba(15,20,31,.5)';g.fillRect(260,290+i*76,260,6);g.fillRect(620,290+i*76,lerp(0,280,seg(f,n*.08+i*n*.1,n*.14+i*n*.1)),6)}
 strongbox(1420,900,1,f,.9);for(let i=0;i<8;i++){const t=seg(f,n*.1+i*n*.1,n*.2+i*n*.1);if(t>0&&t<1)coin(1420+Math.sin(i*2)*60,lerp(200,760,t*t),34,{f,seed:21010+i})}};

/* 211 a dust sheet falls over the printing press; a padlock clicks shut */
S[211]=(f,n)=>{fill('#d6cbb0');const d=E.out(seg(f,3,n*.4));press(960,960,1.4,f,{p:0});
 if(d>0){const top=lerp(-400,250,d);cut([[640,top+lerp(0,0,d)],[1280,top],[1300,lerp(top+200,960,d)],[1200,lerp(top+220,980,d)],[960,lerp(top+260,990,d)],[720,lerp(top+220,980,d)],[620,lerp(top+200,960,d)]],'#e9e3cf',{f,seed:21100,amt:4})}
 const l=E.out(seg(f,n*.55,n*.75));if(l>0)at(960,lerp(400,760,l),1.2,0,()=>{g.strokeStyle='#8a8578';g.lineWidth=14;g.beginPath();g.arc(0,-40,44,Math.PI,0);g.stroke();cut(rect(-60,-40,120,100),C.gold,{f,seed:21101})});};

/* 213 a coin on a balance scale (50 f) */
S[213]=(f,n)=>{parchment(f);scaleBal(960,1000,1.3,lerp(.15,0,E.back(seg(f,3,n*.5))),f,21300,()=>coin(0,-40,60,{f,seed:21310,col:C.silver}),()=>{cut(rect(-50,-60,100,60),'#5d5a52',{f,seed:21311});txt('5 g',0,-30,30,C.cream,{f,seed:21312,w:800})});
 tag('1 FRANC',960,140,52,C.navy,C.cream,{f,seed:21320});};

/* 214 two scales: 5 g of silver nine-tenths pure, or 290.32 mg of pure gold; equal value */
S[214]=(f,n)=>{parchment(f);const t1=lerp(.15,0,E.back(seg(f,4,n*.35))),t2=lerp(.15,0,E.back(seg(f,n*.35,n*.6)));
 scaleBal(520,940,.95,t1,f,21400,()=>coin(0,-40,62,{f,seed:21410,col:C.silver}),()=>{cut(rect(-50,-60,100,60),'#5d5a52',{f,seed:21411});txt('5 g',0,-30,30,C.cream,{f,seed:21412,w:800})});
 tag('SILVER, 9/10 PURE',520,180,36,C.silver,C.navy,{f,seed:21413});
 if(f>n*.3){scaleBal(1400,940,.95,t2,f,21420,()=>coin(0,-24,26,{f,seed:21430}),()=>{cut(rect(-50,-60,100,60),'#5d5a52',{f,seed:21431});txt('290.32 mg',0,-90,28,C.navy,{f,seed:21432,w:800})});tag('PURE GOLD',1400,180,36,C.gold,C.navy,{f,seed:21433})}
 if(f>n*.65)tag('=',960,560,90,C.red,C.cream,{f,seed:21440,sc:E.back(seg(f,n*.65,n*.65+6))});};

/* 215 ratio card 15.5 : 1 with two coin stacks */
S[215]=(f,n)=>{parchment(f);const k=E.out(seg(f,2,n*.5))*15.5;for(let i=0;i<Math.floor(k);i++)coin(560,960-i*36,90,{f,seed:21500+i,col:C.silver,squash:.32,sh:i===Math.floor(k)-1?1:0});
 if(k>=15.5)cut([[-90,0],[0,-28],[0,28]],C.silver,{x:560,y:960-15*36,f,seed:21520});coin(1360,960,90,{f,seed:21530,squash:.32});
 const[sc,al]=slam(f,Math.round(n*.45));g.save();g.globalAlpha=al;at(960,300,sc,-.02,()=>{cut(rect(-300,-90,600,180),C.navy,{f,seed:21540});txt('15.5 : 1',0,4,96,C.cream,{f,seed:21541,w:800})});g.restore();
 txt('SILVER',560,1030,34,C.navy,{f,seed:21542,w:800});txt('GOLD',1360,1030,34,C.navy,{f,seed:21543,w:800});};

/* 216/217 timeline 1803 to 1914: a flat line with two gaps (1848-1850 and 1870-1878) */
function francLine(f,p,hl,lbl){parchment(f);const X=y=>200+(y-1803)*1520/111;g.fillStyle=C.navy;g.fillRect(200,760,1520,6);
 [1803,1848,1870,1914].forEach((y,i)=>txt(y+'',X(y),810,30,C.navy,{f,seed:21600+i,w:800}));const end=1803+111*p;
 for(const[a,b]of[[1803,1848],[1850,1870],[1878,1914]])if(end>a)cut(rect(X(a),480,X(Math.min(b,end))-X(a),20),C.gold,{f,seed:21610+a,sh:1,amt:1.2});
 if(hl>0)for(const[a,b]of[[1848,1850],[1870,1878]]){g.strokeStyle=`rgba(178,34,34,${hl})`;g.lineWidth=6;g.strokeRect(X(a)-12,440,X(b)-X(a)+24,100)}
 if(lbl>0){tag('1848-1850',X(1849),360,44*lbl,C.red,C.cream,{f,seed:21620});tag('1870-1878',X(1874),280,44*lbl,C.red,C.cream,{f,seed:21621})}
 tag('THE FRANC GERMINAL',960,140,48,C.navy,C.cream,{f,seed:21630})}
S[216]=(f,n)=>francLine(f,E.io(seg(f,3,n*.65)),seg(f,n*.7,n*.85),0);
S[217]=(f,n)=>francLine(f,1,1,E.back(seg(f,3,n*.25)));

/* 218 a parade of regimes passes (emperor, king, republic, emperor, republic); the coin stays put */
S[218]=(f,n)=>{fill('#e3d6b8');cut(rect(0,900,W,180),'#c8b894',{f,seed:21800,sh:0});const R=[['EMPEROR','crown','#2c3b2c'],['KING','crown','#2a4a8a'],['REPUBLIC','cap','#6b2d2d'],['EMPEROR','crown','#2c3b2c'],['REPUBLIC','cap','#6b2d2d']];
 const p=seg(f,0,n);R.forEach(([s,h,c],i)=>{const x=lerp(2100,-1300,p)+i*380;person(x,940,{f,seed:21810+i*20,sc:1.1,coat:c,hat:h,flip:-1});tag(s,x,1000,28,C.navy,C.cream,{f,seed:21830+i})});
 coin(960,480,200,{f,seed:21840,col:C.silver});txt('1 FRANC',960,480,58,C.navy,{f,seed:21841,w:800});};

/* 220 tax carts and chests from conquered cities flow into Paris */
S[220]=(f,n)=>{europe(900,600,1,f,{});const[px,py]=frPt(2.35,48.85,900,600,1);g.fillStyle=C.red;g.beginPath();g.arc(px,py,16,0,6.28);g.fill();txt('PARIS',px,py+44,30,C.navy,{f,seed:22000,w:800});
 [[16.37,48.2],[13.4,52.5],[9.19,45.46],[4.9,52.37]].forEach(([lo,la],i)=>{const[sx,sy]=frPt(lo,la,900,600,1);for(let k=0;k<3;k++){const t=((f/n)*1.6+k/3+i*.13)%1;chest(lerp(sx,px,t),lerp(sy,py,t),.7,f,22010+i*5+k)}});
 tag('INDEMNITIES AND TAXES',1400,980,40,C.navy,C.cream,{f,seed:22050});};

/* 221 the covered press; Napoleon walks past without a glance (51 f) */
S[221]=(f,n)=>{fill('#d6cbb0');cut([[640,250],[1280,250],[1300,960],[1200,980],[960,990],[720,980],[620,960]],'#e9e3cf',{f,seed:22100,amt:4});
 napoleon(lerp(1700,200,seg(f,0,n)),1040,f,{sc:1.4,flip:-1,armL:-.4,armR:.4});};
