import json,re
b=json.load(open('beats.json',encoding='utf8'))
W=json.load(open('audio/voice.nopause.clean.words.json',encoding='utf8'))
S=[b['shots'][186]]
def sh(frm,**kw):
    d={"from":frm}; d.update(kw); S.append(d)
def spot(at,to): return {"at":at,"to":to}

sh("Monday morning,",template="scene",set="lehman_night",spotlight=spot("@Monday morning","15 Sep 2008"),
   labels=[{"at":"@Monday morning","text":"1:45, Monday morning","tone":"yellow"},{"at":"@Lehman Brothers","text":"Lehman Brothers","caps":True}],
   stamps=[{"text":"Chapter 11","at":"@Chapter 11"}],props=[{"prop":"falling_paper","x":960,"y":560,"scale":0.5,"at":"@bankruptcy protection"}])
sh("Lehman was a",template="card",kind="photo",file="assets/fit/lehman_brothers_sign_sept2008_1920.jpg",caption="a 158-year-old investment firm",at="@158")
sh("It held",template="studio",exhibits=[{"kind":"chart","title":"Lehman Brothers","unit":"billion dollars","at":"@639","bars":[{"label":"assets","value":639,"colour":"#3f8f5a"},{"label":"debt","value":613,"colour":"#c8372b"}]}],
   pills=[{"text":"$639 billion in assets","at":"@639"},{"text":"$613 billion in debt","at":"@613"}])
sh("It was the largest",template="studio",exhibits=[{"kind":"word","text":"the largest bankruptcy filing","sub":"in American history","tone":"red","at":"@largest"}],poses=[{"at":"@largest","pose":"up"}],brows=[{"at":"@American history","brows":"up"}])
sh("Over the preceding",template="map",terrain="us",host=True,view={"from":{"center":[-76,40.5],"width":18},"to":{"center":[-74.3,40.7],"width":14}},
   labels=[{"at":"@preceding weekend","place":[-76,43.2],"text":"the preceding weekend","tone":"yellow"},{"at":"@Henry Paulson","place":[-77.6,41.6],"text":"Treasury Secretary Henry Paulson"}],
   markers=[{"at":"@Wall Street's","kind":"bank","place":[-74,40.7],"label":"Wall Street's top chief executives","side":"right"}])
sh("the Federal Reserve Bank",template="card",kind="photo",file="assets/fit/henry_paulson_wall_street_ceos_fed_ny_2008_1920.jpg",caption="the Federal Reserve Bank of New York, Liberty Street",at="@Liberty Street")
sh("Paulson had spent",template="studio",exhibits=[{"kind":"image","file":"assets/fit/henry_paulson_portrait_2008_1920.jpg","caption":"Henry Paulson","at":"@Paulson had"}],
   pills=[{"text":"thirty-two years at Goldman Sachs","at":"@thirty-two"},{"text":"chairman and chief executive","at":"@chairman"}])
sh("He insisted",template="studio",exhibits=[{"kind":"word","text":"no government money","sub":"to bail out Lehman","tone":"red","at":"@no government"}],poses=[{"at":"@insisted","pose":"point"}],brows=[{"at":"@bail out","brows":"worried"}])
sh("When Barclays",template="studio",exhibits=[{"kind":"compare","at":"@Barclays","panels":[{"title":"Barclays","lines":["explored acquiring the firm"],"colour":"#2f7bb9"},{"title":"Bank of America","lines":["explored acquiring the firm"],"colour":"#c8372b"}]}],
   poses=[{"at":"@acquiring","pose":"present"}])
sh("they demanded federal",template="studio",exhibits=[{"kind":"word","text":"federal loan guarantees","sub":"to cover Lehman's bad assets","tone":"red","at":"@guarantees"}],poses=[{"at":"@demanded","pose":"point"}])
sh("Across the Atlantic",template="scene",set="london",labels=[{"at":"@Across the Atlantic","text":"across the Atlantic","tone":"yellow"},{"at":"@Alistair Darling","text":"Chancellor Alistair Darling"}],
   stamps=[{"text":"intervened","at":"@intervened"}])
sh("Darling called Paulson",template="scene",set="darling_office",props=[{"prop":"desk_phone","x":960,"y":690,"scale":0.8,"at":"@called"}],
   labels=[{"at":"@called","text":"Darling called Paulson"},{"at":"@regulators","text":"British financial regulators","tone":"yellow"}])
sh("Barclays to take on",template="studio",exhibits=[{"kind":"word","text":"Lehman's toxic balance sheet","sub":"a full United States government indemnity","tone":"red","at":"@toxic"}],poses=[{"at":"@without","pose":"arms_crossed"}])
sh("Barclays walked away",template="scene",set="lehman_night",labels=[{"at":"@walked away","text":"Barclays walked away","tone":"yellow"}],stamps=[{"text":"left to fail","at":"@fail"}])
sh("The collapse froze",template="map",terrain="us",host=True,view={"from":{"center":[-94,38],"width":52}},
   markers=[{"at":"@collapse","kind":"bank","place":[-74,40.7]},{"at":"@collapse","kind":"bank","place":[-87.6,41.9]},{"at":"@collapse","kind":"bank","place":[-122.4,37.8]},{"at":"@collapse","kind":"bank","place":[-80.8,35.2]}],
   flows=[{"at":"@collapse","dur":1.5,"points":[[-122.4,37.8],[-100,41],[-87.6,41.9]],"kind":"money"},{"at":"@collapse","dur":1.5,"points":[[-87.6,41.9],[-80,42],[-74,40.7]],"kind":"money"},{"at":"@collapse","dur":1.5,"points":[[-74,40.7],[-78,37],[-80.8,35.2]],"kind":"money"}],
   grey={"at":"@froze"},labels=[{"at":"@plumbing","place":[-94,47.5],"text":"the global financial plumbing","tone":"yellow"},{"at":"@stopped lending","place":[-94,29],"text":"stopped lending to each other overnight"}])
sh("The next morning",template="studio",spotlight=spot("@September","16 Sep 2008"),exhibits=[{"kind":"word","text":"Reserve Primary Fund","sub":"the oldest money market fund in the nation","tone":"blue","at":"@Reserve Primary"}],poses=[{"at":0,"pose":"present"}],brows=[{"at":"@oldest","brows":"up"}])
sh("wrote off",template="studio",exhibits=[{"kind":"document","look":"paper","heading":"Lehman commercial paper","lines":["$785 million","worthless"],"highlight":0,"at":"@wrote off"}],stamps=[{"text":"wrote off","at":"@785"}])
sh("The fund \"broke",template="card",kind="photo",file="assets/documents/reserve_primary_fund_broke_buck_2008.jpg",caption="broke the buck",at="@broke")
sh("meaning its share",template="studio",exhibits=[{"kind":"prop","prop":"banknote","label":"below $1","at":"@below"}],stamps=[{"text":"broke the buck","at":"@dropped"}],poses=[{"at":"@dropped","pose":"shrug"}])
sh("Money market funds were",template="explain",kind="flow",sources=[{"prop":"briefcase","label":"payroll cash","at":"@payroll cash"},{"prop":"banknote","label":"liquid savings","at":"@liquid savings"}],into={"label":"money market funds","at":"@Money market funds"})
sh("In forty-eight hours",template="studio",exhibits=[{"kind":"count","value":100,"prefix":"$","suffix":" billion","label":"pulled out in forty-eight hours","tone":"red","at":"@100"}],
   pills=[{"text":"prime money market funds","at":"@prime"}],poses=[{"at":"@pulled","pose":"up"}])
sh("By Tuesday night",template="map",terrain="us",host=True,view={"from":{"center":[-76,40],"width":16}},
   labels=[{"at":"@Tuesday night","place":[-76,43.2],"text":"Tuesday night","tone":"yellow"}],
   markers=[{"at":"@Federal Reserve","kind":"bank","place":[-77.04,38.9],"label":"the Federal Reserve","side":"left"},{"at":"@American International","kind":"tower","place":[-74,40.7],"label":"American International Group","side":"right","pulse":True}],
   flows=[{"at":"@to save","dur":1.5,"points":[[-77.04,38.9],[-75.8,40.1],[-74,40.7]],"kind":"money"}])
sh("the world's largest insurance",template="card",kind="photo",file="assets/fit/aig_headquarters_2008_1920.jpg",caption="the world's largest insurance company",at="@largest insurance")
sh("AIG had written",template="studio",exhibits=[{"kind":"icons","at":"@insuring","items":[{"prop":"mortgage_papers","label":"mortgage bonds"},{"prop":"safe","label":"collateral","crossed":True}]}],
   pills=[{"text":"trillions in credit default swaps","at":"@trillions"}],poses=[{"at":"@without holding","pose":"shrug"}])
sh("The Fed stepped",template="studio",exhibits=[{"kind":"count","value":85,"prefix":"$","suffix":" billion","label":"emergency credit line","tone":"green","at":"@eighty-five"}],
   pills=[{"text":"to prevent a total shutdown of the banking system","at":"@total shutdown"}],poses=[{"at":"@emergency","pose":"up"}])
sh("Federal Reserve Chairman Ben",template="card",kind="photo",file="assets/fit/ben_bernanke_portrait_2008_1920.jpg",caption="Federal Reserve Chairman Ben Bernanke",at="@Ben Bernanke")
sh("economic historian studying",template="scene",set="depression_street",labels=[{"at":"@bank runs","text":"the bank runs","tone":"yellow"},{"at":"@Great Depression","text":"of the Great Depression"}])
sh("He believed the modern",template="studio",exhibits=[{"kind":"prop","prop":"stopwatch","label":"hours away","at":"@hours away"}],pills=[{"text":"complete paralysis","at":"@complete paralysis"}],brows=[{"at":"@hours away","brows":"worried"}],poses=[{"at":0,"pose":"think"}])
sh("On Thursday evening",template="scene",set="capitol_evening",spotlight=spot("@September","18 Sep 2008"),labels=[{"at":"@Thursday evening","text":"Thursday evening","tone":"yellow"},{"at":"@Paulson and Bernanke","text":"Paulson and Bernanke"}])
sh("Speaker Nancy Pelosi's",template="card",kind="photo",file="assets/fit/henry_paulson_ben_bernanke_capitol_1920.jpg",caption="Speaker Nancy Pelosi's office, the United States Capitol",at="@Pelosi's")
sh("Congressional leaders from",template="scene",set="pelosi_office",
   actors=[{"look":"staffer","x":700,"face":"neutral"},{"look":"staffer_f","x":960,"face":"neutral"},{"look":"businessman","x":1220,"facing":-1,"face":"worried"}],
   labels=[{"at":"@Congressional leaders","text":"congressional leaders"},{"at":"@both parties","text":"both parties","tone":"yellow"}])
sh("Bernanke delivered a",template="studio",exhibits=[{"kind":"word","text":"\"If we don't do this, we may not have an economy on Monday\"","sub":"Ben Bernanke","tone":"red","at":"@If we"}],brows=[{"at":"@economy","brows":"worried"}],poses=[{"at":"@chilling","pose":"think"}])
sh("Paulson handed lawmakers",template="card",kind="photo",file="assets/documents/treasury_draft_20080920_page_1.png",caption="a draft proposal, only three pages long",at="@three pages")
sh("It asked Congress",template="studio",exhibits=[{"kind":"count","value":700,"prefix":"$","suffix":" billion","label":"taxpayer money","tone":"red","at":"@700"}],
   poses=[{"at":"@700","pose":"up"}])
sh("to buy toxic",template="studio",exhibits=[{"kind":"word","text":"toxic mortgage assets","sub":"from private financial institutions","tone":"red","at":"@toxic"}],poses=[{"at":"@private","pose":"point"}])
sh("Section eight of",template="card",kind="photo",file="assets/documents/paulson_draft_section8_doc.jpg",caption="Section 8 of Paulson's draft",at="@Section eight")
sh("Decisions by the",template="studio",exhibits=[{"kind":"document","look":"paper","heading":"Section 8","at":"@Decisions","lines":["Decisions by the Secretary pursuant to","the authority of this Act are","non-reviewable and committed to","agency discretion"],"highlight":2}],stamps=[{"text":"non-reviewable","at":"@non reviewable"}])
sh("and may not be",template="studio",exhibits=[{"kind":"icons","at":"@any court","items":[{"prop":"gavel","label":"any court of law","crossed":True},{"prop":"seal_stamp","label":"any administrative agency","crossed":True}]}],pills=[{"text":"may not be reviewed","at":"@reviewed"}])
sh("Paulson was asking",template="studio",exhibits=[{"kind":"word","text":"zero judicial oversight","sub":"$700 billion","tone":"red","at":"@zero judicial"}],poses=[{"at":0,"pose":"present"},{"at":"@zero judicial","pose":"arms_crossed"}],brows=[{"at":"@zero judicial","brows":"up"}])
sh("When the details",template="scene",set="hill_office",props=[{"prop":"desk_phone","x":620,"y":660,"scale":0.7,"at":"@phone switches"},{"prop":"desk_phone","x":960,"y":620,"scale":0.7,"at":"@phone switches+0.4"},{"prop":"desk_phone","x":1300,"y":660,"scale":0.7,"at":"@jammed"}],
   labels=[{"at":"@leaked","text":"the details leaked"},{"at":"@Capitol Hill","text":"Capitol Hill","caps":True}],stamps=[{"text":"jammed","at":"@jammed"}])
sh("Calls from constituents",template="studio",exhibits=[{"kind":"chart","title":"calls from constituents","unit":"to one","at":"@constituents","bars":[{"label":"against","value":50,"colour":"#c8372b"},{"label":"for","value":1,"colour":"#2f7bb9"}]}],pills=[{"text":"more than fifty to one against","at":"@fifty to one"}])
sh("Working Americans who",template="scene",set="kitchen",
   actors=[{"look":"townsman","x":760,"face":"worried","keys":[{"at":"@tax dollars","face":"angry","pose":"hips"}]},{"look":"townswoman","x":1160,"facing":-1,"face":"worried","keys":[{"at":"@tax dollars","face":"angry","pose":"shrug"}]}],
   labels=[{"at":"@paid their mortgages","text":"paid their mortgages every month"},{"at":"@rescue","text":"rescue Wall Street executives","tone":"yellow"}])
sh("Wall Street executives who",template="scene",set="exec_vault",gag=True,
   actors=[{"look":"businessman","x":720,"face":"smug","actions":[{"at":"@pocketed","do":"count_cash"}]},{"look":"gentleman","x":1200,"facing":-1,"face":"smug"}],
   labels=[{"at":"@figure","text":"nine-figure bonuses","tone":"yellow"},{"at":"@bad bets","text":"on bad bets"}],note="Figure of speech: executives pocketing bonuses. Unnamed stand-in bankers.")
sh("Inside the House",template="studio",exhibits=[{"kind":"word","text":"House Republican conference","sub":"conservative lawmakers rebelled","tone":"red","at":"@Inside"}],poses=[{"at":"@rebelled","pose":"hand_on_hip"}])
sh("Led by Representative",template="card",kind="photo",file="assets/images/pence_hensarling_house_rebellion_2008.jpg",caption="Mike Pence of Indiana and Jeb Hensarling of Texas",at="@Pence")
sh("members declared that",template="studio",exhibits=[{"kind":"word","text":"an attack on free enterprise","sub":"taxpayer funds to rescue private banks","tone":"red","at":"@attack on free enterprise"}],pills=[{"text":"taxpayer funds","at":"@taxpayer funds"}])
sh("They refused to",template="card",kind="photo",file="assets/fit/bush_cabinet_room_summit_2008_1920.jpg",caption="their own Republican president, George W. Bush",at="@Republican president")
sh("Desperate to hold",template="map",terrain="us",host=True,view={"from":{"center":[-77,38.9],"width":10}},
   markers=[{"at":"@Paulson attended","kind":"tower","place":[-77.01,38.89],"label":"congressional leaders","side":"right","pulse":True}],
   labels=[{"at":"@days before","place":[-77,41],"text":"days before the vote","tone":"yellow"}])
sh("Sensing that House",template="studio",exhibits=[{"kind":"compare","at":"@House Democrats","panels":[{"title":"House Democrats","lines":["might walk away"],"colour":"#2f7bb9"},{"title":"Republicans","lines":["wouldn't provide votes"],"colour":"#c8372b"}]}],poses=[{"at":"@walk away","pose":"think"}])
sh("Paulson dropped to",template="studio",exhibits=[{"kind":"word","text":"one knee before Pelosi","sub":"begging her not to pull her caucus","tone":"red","at":"@one knee"}],brows=[{"at":"@begging","brows":"worried"}],poses=[{"at":"@dropped","pose":"up"}])
sh("Pelosi looked down",template="studio",exhibits=[{"kind":"word","text":"\"I didn't know you were Catholic, Hank\"","sub":"Nancy Pelosi","tone":"blue","at":"@know"}],brows=[{"at":"@Catholic","brows":"up"}],poses=[{"at":"@looked","pose":"arms_crossed"}])
sh("On Monday, September",template="scene",set="capitol_day",spotlight=spot("@Monday","29 Sep 2008"),
   labels=[{"at":"@Monday","text":"Monday","tone":"yellow"},{"at":"@House called","text":"the House","caps":True}],props=[{"prop":"flag_pole","x":1560,"y":800,"scale":0.7,"at":"@House called"}])
sh("the Emergency Economic",template="studio",exhibits=[{"kind":"document","look":"paper","heading":"Emergency Economic Stabilization Act","lines":["known as TARP"],"at":"@Emergency Economic"}],stamps=[{"text":"TARP","at":"@TARP"}])
sh("The vote was broadcast",template="scene",set="house_floor",props=[{"prop":"tv_camera","x":1600,"y":700,"scale":0.7,"at":"@broadcast live"}],
   labels=[{"at":"@broadcast live","text":"broadcast live on television"},{"at":"@voting clock","text":"the fifteen-minute voting clock","tone":"yellow"}])
sh("Across the bottom",template="studio",dress="screen",exhibits=[{"kind":"tv","caption":"the red NO votes piled up","label":"NO","tone":"red","at":"@Across the bottom"}],stamps=[{"text":"NO","at":"@piled up"}])
sh("95 Democrats broke",template="studio",exhibits=[{"kind":"count","value":95,"suffix":" Democrats","label":"broke ranks to vote against the bill","tone":"blue","at":"@95"}],poses=[{"at":"@broke","pose":"up"}])
sh("But the decisive",template="studio",exhibits=[{"kind":"count","value":133,"suffix":" House Republicans","label":"voted NO","tone":"red","at":"@133"}],pills=[{"text":"the decisive blow","at":"@decisive"}],poses=[{"at":"@133","pose":"up"}])
sh("Two-thirds of Bush's",template="studio",exhibits=[{"kind":"word","text":"Two-thirds","sub":"of Bush's own party rejected his plan","tone":"red","at":"@Two-thirds"}],poses=[{"at":"@rejected","pose":"count_2"}])
sh("The bill failed",template="explain",kind="chart",heading="The bill failed",chart={"type":"seats","start":0.3,"parts":[{"label":"NO","value":228,"colour":"#c8372b","at":"@228"},{"label":"YES","value":205,"colour":"#2f7bb9","at":"@205"}]},stamps=[{"text":"failed","at":"@205"}])
sh("On the trading floor",template="scene",set="nyse_floor",
   actors=[{"look":"businessman","x":760,"face":"shocked"},{"look":"staffer","x":1160,"facing":-1,"face":"shocked"}],
   labels=[{"at":"@trading floor","text":"the trading floor, New York"},{"at":"@horror","text":"in horror","tone":"yellow"}])
sh("The Dow Jones",template="studio",exhibits=[{"kind":"count","value":777.68,"suffix":" points","label":"Dow Jones Industrial Average","tone":"red","at":"@777"}],pills=[{"text":"biggest single-day point loss in history","at":"@biggest"}],poses=[{"at":"@plunged","pose":"point"}])
sh("1 2 trillion",template="studio",exhibits=[{"kind":"count","value":1.2,"prefix":"$","suffix":" trillion","label":"market wealth vanished in a single afternoon","tone":"red","at":"@trillion"}],poses=[{"at":"@vanished","pose":"up"}])
sh("Terrified by the",template="scene",set="hill_office",
   actors=[{"look":"staffer","x":780,"face":"scared","keys":[{"at":"@scrambled","pose":"panic"}]},{"look":"staffer_f","x":1140,"facing":-1,"face":"scared","keys":[{"at":"@scrambled","pose":"panic"}]}],
   labels=[{"at":"@market crash","text":"the market crash","tone":"yellow"},{"at":"@second package","text":"a second package"}])
sh("To buy off",template="studio",exhibits=[{"kind":"count","value":150,"prefix":"$","suffix":" billion","label":"targeted tax breaks","tone":"green","at":"@150"}],pills=[{"text":"to buy off reluctant senators","at":"@buy off"}],poses=[{"at":"@targeted","pose":"point"}])
sh("They added subsidies",template="studio",exhibits=[{"kind":"icons","at":"@auto racing","items":[{"prop":"car","label":"auto racing tracks"}]}],pills=[{"text":"subsidies","at":"@subsidies"}],poses=[{"at":"@auto racing","pose":"count_1"}])
sh("tax credits for wooden",template="studio",exhibits=[{"kind":"word","text":"wooden arrows used by children","sub":"tax exemptions for Puerto Rican rum producers","tone":"yellow","at":"@wooden arrows"}],poses=[{"at":"@Puerto Rican","pose":"count_2"}])
sh("On October 1,",template="studio",spotlight=spot("@October","1 Oct 2008"),exhibits=[{"kind":"chart","title":"Senate vote","unit":"senators","at":"@74","bars":[{"label":"YES","value":74,"colour":"#2f7bb9"},{"label":"NO","value":25,"colour":"#c8372b"}]}],pills=[{"text":"the Senate passed the revised package","at":"@Senate"}])
sh("Both Barack Obama",template="scene",set="senate",
   actors=[{"look":"obama","x":960,"keys":[{"at":"@voted","face":"happy"}]}],
   focus={"at":"@Barack","actor":0,"label":"Barack Obama","until":"@flew"},
   labels=[{"at":"@John McCain","text":"John McCain: YES","tone":"yellow"},{"at":"@Joe Biden","text":"Joe Biden: YES","tone":"yellow"}])
sh("Two days later,",template="scene",set="house_floor",spotlight=spot("@October","3 Oct 2008"),labels=[{"at":"@Friday","text":"Friday"},{"at":"@reversed course","text":"the House reversed course","tone":"yellow"}])
sh("The revised $700",template="explain",kind="chart",heading="the revised 700 billion dollar bailout",chart={"type":"seats","start":0.3,"parts":[{"label":"YES","value":263,"colour":"#2f7bb9","at":"@263"},{"label":"NO","value":171,"colour":"#c8372b","at":"@171"}]},stamps=[{"text":"passed","at":"@171"}])
sh("President Bush signed",template="scene",set="oval",labels=[{"at":"@President Bush","text":"President Bush"},{"at":"@within hours","text":"signed into law within hours","tone":"yellow"}])
sh("The immediate financial",template="studio",exhibits=[{"kind":"word","text":"averted","sub":"the immediate financial collapse","tone":"blue","at":"@averted"}],poses=[{"at":"@averted","pose":"present"}])
sh("But Main Street",template="scene",set="main_street",
   actors=[{"look":"townsman","x":780,"face":"angry","keys":[{"at":"@fury","pose":"hips"}]},{"look":"townswoman","x":1140,"facing":-1,"face":"angry","keys":[{"at":"@fury","pose":"hips"}]}],
   labels=[{"at":"@Main Street","text":"Main Street"},{"at":"@fury","text":"fury","tone":"yellow"}])
sh("To millions of",template="scene",set="foreclosure_street",
   actors=[{"look":"worker","x":760,"keys":[{"at":"@couldn't","face":"worried"},{"at":"@foreclosed","face":"sad","pose":"weep"}]}],
   props=[{"prop":"sale_sign","x":1260,"y":720,"scale":0.7,"at":"@foreclosed"}],
   labels=[{"at":"@couldn't","text":"couldn't pay their mortgage","tone":"yellow"}],stamps=[{"text":"foreclosed","at":"@foreclosed"}])
sh("If a giant",template="scene",set="wall_street_day",gag=True,
   actors=[{"look":"businessman","x":700,"face":"smug","keys":[{"at":"@blank check","pose":"cheer","face":"happy"}]},{"look":"staffer","x":1240,"facing":-1,"face":"neutral"}],
   labels=[{"at":"@giant bank","text":"a giant bank"},{"at":"@federal government","text":"the federal government"}],stamps=[{"text":"a blank check","at":"@blank check"}])
sh("That resentment set",template="studio",exhibits=[{"kind":"word","text":"resentment","sub":"the coming decade","tone":"red","at":"@resentment"}],poses=[{"at":"@resentment","pose":"arms_crossed"}])

out=dict((k,b[k]) for k in ['audio','words','levels','terrains','sets'])
out['shots']=S
out['until']="By October 2008, the credit freeze"
def n(s): return re.sub(r'[^a-z0-9]','',s.lower())
toks=[n(w['word']) for w in W]
def find(ph,start,lim=None):
    p=[n(x) for x in ph.split() if n(x)]
    for i in range(start,min(len(toks),lim or len(toks))):
        if toks[i:i+len(p)]==p: return i
    return None
def anchors(o,acc):
    if isinstance(o,dict):
        for k,v in o.items():
            if k in('at','until') and isinstance(v,str) and v.startswith('@'): acc.append(v[1:])
            else: anchors(v,acc)
    elif isinstance(o,list):
        for v in o: anchors(v,acc)
pos=2125; froms=[]
for s in S:
    i=find(s['from'],pos)
    if i is None: print("FROM NOT FOUND",s['from'],pos); i=pos
    froms.append(i); pos=i
froms.append(find("By October 2008",3000))
for k,s in enumerate(S):
    a=[]; anchors(s,a)
    for x in a:
        x=re.sub(r'\+[0-9.]+$','',x)
        if find(x,froms[k],froms[k+1]+2) is None: print("ANCHOR",k,s['from'],'->',x)
    d=W[froms[k+1]]['start']-W[froms[k]]['start']
    if d>9 or d<3: print("len",k,s['from'],round(d,1))
json.dump(out,open('scratch/ch3.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
print(len(S))
