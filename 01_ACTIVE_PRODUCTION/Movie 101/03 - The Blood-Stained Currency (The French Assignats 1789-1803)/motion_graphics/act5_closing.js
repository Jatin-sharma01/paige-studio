/* Ep 03 CLOSING: 1720 and 1790 side by side, the channel line and the end card. Beats are fractions of n. */

function crumpled(x,y,w,f,seed,title,o={}){note(x,y,w,{f,seed,title,val:o.val||'',age:o.age==null?.6:o.age,rot:o.rot||0});g.strokeStyle='rgba(42,33,24,.35)';g.lineWidth=3;const r=rng(seed+50);
 at(x,y,1,o.rot||0,()=>{for(let i=0;i<5;i++){g.beginPath();g.moveTo((r()-.5)*w,(r()-.5)*w*.6);g.lineTo((r()-.5)*w,(r()-.5)*w*.6);g.stroke()}})}
function ashPile(x,y,s,f,seed){at(x,y,s,0,()=>{cut([[-220,0],[-160,-60],[-60,-110],[40,-100],[140,-60],[220,0]],'#6d6a66',{f,seed,amt:3});const r=rng(seed+1);
 for(let i=0;i<14;i++){g.fillStyle=i%3?'#2a2826':'#a8a49c';g.fillRect(-160+r()*320,-80+r()*70,8,6)}
 for(let k=0;k<3;k++){const t=((f*.02+k/3)%1);g.strokeStyle=`rgba(120,116,110,${.5*(1-t)})`;g.lineWidth=6;g.beginPath();g.moveTo(-40+k*40,-100-t*200);g.quadraticCurveTo(-10+k*40+Math.sin(f*.1+k)*30,-160-t*240,-40+k*40,-220-t*260);g.stroke()}})}
function stickman(x,y,s,f,o={}){at(x,y,s,0,()=>{g.strokeStyle=C.ink;g.lineCap='round';g.lineWidth=12;const sw=Math.sin(f*.2)*.1;
 g.beginPath();g.moveTo(0,-120);g.lineTo(0,-260);g.moveTo(0,-120);g.lineTo(-50,0);g.moveTo(0,-120);g.lineTo(50,0);g.moveTo(0,-230);g.lineTo(-70,-160+sw*60);g.moveTo(0,-230);g.lineTo(o.armX||90,o.armY||-200);g.stroke();
 g.fillStyle='#fff';g.beginPath();g.arc(0,-310,50,0,6.2832);g.fill();g.stroke();g.fillStyle=C.ink;g.beginPath();g.arc(-16,-316,6,0,6.28);g.arc(18,-316,6,0,6.28);g.fill();g.lineWidth=5;g.beginPath();g.arc(0,-300,20,.3,2.8);g.stroke()})}

/* 222 two crumpled notes on a timeline: 1720 and 1790 */
S[222]=(f,n)=>{parchment(f);g.fillStyle=C.navy;g.fillRect(260,820,1400,6);
 [[600,'1720','BILLET',0],[1320,'1790','ASSIGNAT',1]].forEach(([x,y,t,i])=>{const s=E.back(seg(f,4+i*n*.25,10+i*n*.25));if(s<=0)return;
  at(x,520,s,0,()=>crumpled(0,0,440,f,22200+i*10,t,{rot:(i?.08:-.07)}));g.fillStyle=C.red;g.beginPath();g.arc(x,823,16,0,6.28);g.fill();txt(y,x,890,60,C.red,{f,seed:22220+i,w:800})});};

/* 223 John Law in paper with ships and Louisiana behind him; a giant note floats above */
S[223]=(f,n)=>{fill('#cfdbe3');waves(860,f,'#4f7aa6',22300,12);ship(lerp(1700,1300,seg(f,0,n)),820,.8,f,{});ship(lerp(1950,1600,seg(f,0,n)),860,.55,f,{});
 cut([[1050,200],[1350,180],[1420,320],[1380,560],[1240,700],[1100,640],[1020,420]],'#c9b98a',{f,seed:22310,bo:.4});g.strokeStyle='#4f7aa6';g.lineWidth=10;g.beginPath();g.moveTo(1230,190);g.quadraticCurveTo(1190,420,1250,690);g.stroke();
 txt('LOUISIANA',1220,300,34,C.navy,{f,seed:22311,w:800});person(560,1040,{f,seed:22320,sc:2,coat:'#8a2a2a',hat:'wig',armR:-2.4});tag('JOHN LAW',560,1040-560,40,C.navy,C.cream,{f,seed:22321});
 note(760,lerp(300,240,Math.sin(f*.08)*.5+.5),440,{f,seed:22330,title:'BILLET',val:'1720'});};

/* 224 deputies hold up a banner: THIS TIME IS DIFFERENT */
S[224]=(f,n)=>{fill('#e3d6b8');for(let i=0;i<4;i++)deputy(420+i*360,1040,i,f,{sc:1.3,armL:i%2?2.8:.2,armR:i%2?-.2:-2.8});
 const u=E.back(seg(f,4,14));at(960,lerp(700,360,u),1,Math.sin(f*.1)*.02,()=>{for(const px of[-640,640]){g.fillStyle=C.dwood;g.fillRect(px-6,-40,12,400)}cut(rect(-700,-100,1400,200),C.cream,{f,seed:22400});txt('THIS TIME IS DIFFERENT',0,4,78,C.red,{f,seed:22401,w:800})});};

/* 225 under the same note, the ship icon swaps for a field */
S[225]=(f,n)=>{parchment(f);note(960,300,520,{f,seed:22500,title:'PAPER',val:''});const p=E.io(seg(f,n*.3,n*.6));
 g.save();g.beginPath();g.rect(360,560,1200,460);g.clip();ship(lerp(960,-400,p),900,.9,f,{});
 at(lerp(2300,960,p),780,1,0,()=>{cut(rect(-360,0,720,200),C.green,{f,seed:22510});for(let i=0;i<5;i++){g.fillStyle='rgba(42,60,30,.5)';g.fillRect(-340,20+i*36,680,6)}farmhouse(160,0,.6,f)});g.restore();
 tag(p<.5?'BACKED BY TRADE':'BACKED BY LAND',960,1020,44,p<.5?C.navy:C.green,C.cream,{f,seed:22520});};

/* 226 two ash piles, the same shape (41 f) */
S[226]=(f,n)=>{parchment(f);ashPile(600,780,1.3,f,22600);ashPile(1320,780,1.3,f,22600);txt('1720',600,880,56,C.red,{f,seed:22610,w:800});txt('1790',1320,880,56,C.red,{f,seed:22611,w:800});};

/* 227 both notes glow golden for a moment, then dim */
S[227]=(f,n)=>{parchment(f);const gl=Math.sin(Math.PI*seg(f,n*.1,n*.6)),dim=seg(f,n*.6,n);
 [[600,'BILLET','1720'],[1320,'ASSIGNAT','1790']].forEach(([x,t,y],i)=>{if(gl>0){const r=g.createRadialGradient(x,520,20,x,520,420);r.addColorStop(0,`rgba(242,193,78,${.75*gl})`);r.addColorStop(1,'rgba(242,193,78,0)');g.fillStyle=r;g.fillRect(x-450,100,900,840)}
  note(x,520,440,{f,seed:22700+i*10,title:t,val:y,age:dim*.8})});};

/* 228 a wigged politician and a red-cap politician grab the same press lever */
S[228]=(f,n)=>{fill('#d6cbb0');const p=Math.abs(Math.sin(f*.12))*E.io(seg(f,n*.3,n*.5));press(960,1000,1.5,f,{p});
 person(lerp(300,620,E.io(seg(f,0,n*.3))),1040,{f,seed:22800,sc:1.4,coat:'#3a2a2a',hat:'wig',armR:-2.5});person(lerp(1620,1300,E.io(seg(f,0,n*.3))),1040,{f,seed:22820,sc:1.4,coat:'#1f2b47',hat:'cap',flip:-1,armR:-2.5});
 tag('1720',420,160,44,C.navy,C.cream,{f,seed:22830});tag('1790',1500,160,44,C.red,C.cream,{f,seed:22831});};

/* 229 a family holds the bill; their savings jar crumbles to ash */
S[229]=(f,n)=>{fill('#e3d6b8');woman(560,1000,1,f,{sc:1.3});person(800,1000,{f,seed:22900,sc:1.4,coat:'#5a3f2c',hat:'tricorne',armR:-1.6});person(680,1000,{f,seed:22920,sc:.8,coat:'#6b2d2d'});
 iou(1010,690,200,f,22930,{t:'BILL'});cut(rect(1160,820,560,30),C.dwood,{f,seed:22940});const c=seg(f,n*.35,n*.85);
 if(c<.2){g.strokeStyle='rgba(15,20,31,.5)';g.lineWidth=6;g.strokeRect(1360,560,160,260);for(let i=0;i<4;i++)note(1440,780-i*50,130,{f,seed:22950+i,sh:0,rot:(i-1.5)*.1})}
 else{const r=rng(22960);for(let i=0;i<80;i++){const t=Math.min(1,c*1.4-r()*.3),x=1360+r()*160,y=lerp(560+r()*260,815,Math.max(0,t));g.fillStyle=i%3?'#6d6a66':'#a8a49c';g.fillRect(x,y,8,6)}ashPile(1440,820,.5*c,f,22970)}};

/* 230 the Noesis stickman with a magnifier over a pile of notes; NOESIS tag */
S[230]=(f,n)=>{parchment(f);for(let i=0;i<14;i++)note(900+((i*97)%420)-210,980-Math.floor(i/4)*50,180,{f,seed:23000+i,rot:Math.sin(i*1.7)*.4,sh:1});
 const mx=lerp(820,1100,Math.sin(f*.05)*.5+.5);stickman(520,1000,1.4,f,{armX:mx/1.4-520/1.4,armY:-180});
 g.strokeStyle=C.ink;g.lineWidth=14;g.fillStyle='rgba(248,245,235,.3)';g.beginPath();g.arc(mx,800,90,0,6.28);g.fill();g.stroke();
 tag('NOESIS',1500,240,72,C.navy,C.cream,{f,seed:23010,sc:E.back(seg(f,n*.2,n*.2+6))});};

/* 231 people build a ladder against a wall marked ARITHMETIC; the wall keeps growing */
S[231]=(f,n)=>{fill('#cfdbe3');cut(rect(0,960,W,120),'#8fa06a',{f,seed:23100,sh:0});const p=seg(f,0,n),top=lerp(560,-200,E.io(p)),lt=top+lerp(160,120,p);
 for(let y=960;y>top;y-=80)for(let c=0;c<4;c++)cut(rect(1100+c*120-((960-y)/80%2)*60,y-78,116,76),'#b3ad9e',{f,seed:23110+c+Math.round(y),sh:0,bo:.3});
 tag('ARITHMETIC',1340,Math.max(120,top+60),48,C.red,C.cream,{f,seed:23150});
 g.strokeStyle=C.dwood;g.lineWidth=12;const lx0=800,lx1=1090,ly1=Math.max(lt,200);g.beginPath();g.moveTo(lx0,960);g.lineTo(lx1,ly1);g.moveTo(lx0+60,960);g.lineTo(lx1+30,ly1+20);g.stroke();
 for(let i=0;i<12;i++){const t=i/12,y=lerp(960,ly1,t);g.lineWidth=6;g.beginPath();g.moveTo(lerp(lx0,lx1,t),y);g.lineTo(lerp(lx0+60,lx1+30,t),lerp(960,ly1+20,t));g.stroke()}
 for(let i=0;i<3;i++){const t=Math.min(.9,(p*1.2+i*.25)%1);person(lerp(lx0+20,lx1,t),lerp(960,ly1,t),{f,seed:23160+i*20,sc:.7,coat:['#2f3a4f','#6b2d2d','#4d5a3a'][i],hat:i===1?'cap':'tricorne',armL:2.6,armR:-2.6})}
 person(560,1000,{f,seed:23190,sc:.9,coat:'#3a2a2a',hat:'wig',armR:-2.4});cut(rect(420,940,140,40),C.dwood,{f,seed:23191,rot:-.1});};

/* 232 series card: THE INVISIBLE CARTEL, timeline 1694 - 1720 - 1790s with episode chips */
S[232]=(f,n)=>{navyGrid();const[sc,al]=slam(f,3);g.save();g.globalAlpha=al;at(960,260,sc,-.02,()=>{cut(rect(-620,-90,1240,180),C.cream,{f,seed:23200,amt:4});txt('THE INVISIBLE CARTEL',0,6,84,C.red,{f,seed:23201,w:800})});g.restore();
 const p=E.io(seg(f,n*.2,n*.7));g.fillStyle=C.cream;g.fillRect(300,660,1320*p,6);
 [['1694','EP 01',0],['1720','EP 02',.5],['1790s','EP 03',1]].forEach(([y,e,t],i)=>{if(p<t)return;const x=300+1320*t,s=E.back(seg(f,n*.2+t*n*.5,n*.2+t*n*.5+6));g.fillStyle=C.gold;g.beginPath();g.arc(x,663,18,0,6.28);g.fill();
  txt(y,x,600,48,C.cream,{f,seed:23210+i,w:800});tag(e,x,760,40,i===2?C.red:C.cream,i===2?C.cream:C.navy,{f,seed:23220+i,sc:s})});};

/* 233 a paper SUBSCRIBE button is clicked; the bell swings */
S[233]=(f,n)=>{parchment(f);const ck=Math.round(n*.4),on=f>=ck;at(860,540,f>=ck&&f<ck+4?.94:1,0,()=>{cut(rect(-360,-90,720,180),on?'#8d8a80':C.red,{f,seed:23300,amt:2});txt(on?'SUBSCRIBED':'SUBSCRIBE',0,4,72,C.cream,{f,seed:23301,w:800})});
 const bs=on?Math.sin((f-ck)*.5)*.4*Math.exp(-(f-ck)*.03):0;at(1380,480,1,bs,()=>bell(0,0,.9,f,{col:C.gold}));
 const mx=lerp(1500,880,E.io(seg(f,n*.1,n*.38))),my=lerp(900,560,E.io(seg(f,n*.1,n*.38)));cut([[0,0],[0,70],[18,54],[32,86],[44,80],[30,50],[54,50]],'#f4f1e8',{x:mx,y:my,f,seed:23310,sc:1.4})};

/* 234 a Republican calendar page (1 VENDEMIAIRE, AN I) and a crown on a pedestal that topples */
S[234]=(f,n)=>{fill('#e3d6b8');cut(rect(300,220,560,660),'#f4f1e8',{f,seed:23400});cut(rect(300,220,560,120),C.red,{f,seed:23401,sh:0});txt('AN I',580,280,60,C.cream,{f,seed:23402,w:800});
 txt('1',580,560,220,C.navy,{f,seed:23403,w:800});txt('VENDÉMIAIRE',580,760,50,C.navy,{f,seed:23404,w:800});
 cut(rect(1240,640,360,360),'#cfc6b0',{f,seed:23410,bo:.4});cut(rect(1200,610,440,40),'#a89f88',{f,seed:23411,bo:.4});const t=seg(f,n*.55,n*.85);
 at(lerp(1420,1700,t),lerp(560,960,t*t),1.6,t*2.2,()=>cut([[-70,40],[-70,-30],[-40,0],[0,-50],[40,0],[70,-30],[70,40]],C.gold,{f,seed:23420}));};

/* 235 dusk square: the guillotine silhouette with a banknote pinned to its frame */
S[235]=(f,n)=>{const sk=g.createLinearGradient(0,0,0,H);sk.addColorStop(0,'#2b2236');sk.addColorStop(.6,'#7a4a3a');sk.addColorStop(1,'#c27a4a');g.fillStyle=sk;g.fillRect(0,0,W,H);
 houses(-60,W+60,760,f,{seed:3400,h:260,cols:['#2a2230','#30263a'],roof:'#1a1520',win:'rgba(232,163,23,.35)',sh:0});cut([[0,760],[W,760],[W,H],[0,H]],'#3a2e2a',{seed:3401,f,sh:0,bo:.2});
 push(f,.0006,()=>{guillotine(960,900,1.05,f,{});note(960+97*1.05+30,900-330*1.05,170,{f,seed:23500,rot:.12,age:.4});g.fillStyle=C.red;g.beginPath();g.arc(960+97*1.05+30-60,900-330*1.05-30,9,0,6.28);g.fill()},960,600);};

/* 236 a blade shadow sweeps over 2 + 2 = 4; the sum is untouched; fade to the end card */
S[236]=(f,n)=>{parchment(f);txt('2 + 2 = 4',960,540,240,C.navy,{f,seed:23600,w:800});const s=E.io(seg(f,n*.05,n*.4));
 if(s>0&&s<1){g.save();g.globalAlpha=.6;g.fillStyle='#05070b';const y=lerp(-400,1300,s);g.beginPath();g.moveTo(0,y);g.lineTo(W,y-200);g.lineTo(W,y);g.lineTo(0,y+200);g.closePath();g.fill();g.restore()}
 const e=seg(f,n*.5,n*.6);if(e>0){g.fillStyle=`rgba(248,245,235,${e})`;g.fillRect(0,0,W,H);if(e>=1){const[sc,al]=slam(f,Math.round(n*.6));withShake(f,[Math.round(n*.6)+4],()=>{g.save();g.globalAlpha=al;
  at(W/2,H/2-40,sc,-.02,()=>{cut(rect(-640,-100,1280,200),C.navy,{f,seed:23610,amt:4});txt('THE INVISIBLE CARTEL',0,6,84,C.cream,{f,seed:23611,w:800})});tag('EPISODE 03',W/2,H/2+130,40,C.red,C.cream,{f,seed:23612});g.restore()})}}};
