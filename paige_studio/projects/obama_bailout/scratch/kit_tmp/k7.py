import json
SRC='projects/obama_bailout/scratch/kit_tmp/ch7_orig.json'
DST='projects/obama_bailout/scratch/v2/ch7.json'
d=json.load(open(SRC,encoding='utf8'))
sh=d['shots']
ix={s['from']:i for i,s in enumerate(sh)}
def A(look,x,f=1,face='neutral',**k):
    a={"look":look,"x":x,"face":face}
    if f==-1:a["facing"]=-1
    a.update(k);return a
def R(frm,new):
    i=ix[frm];n=dict(new);n["from"]=frm
    if "out" in sh[i] and "out" not in n:n["out"]=sh[i]["out"]
    sh[i]=n
def S(frm,**k):
    sh[ix[frm]].update(k)
def prop(frm,p,label,at,**k):
    R(frm,{"template":"studio","exhibits":[{"kind":"prop","prop":p,"label":label,"at":at}],**k})
CG='pack:congressman';CW='pack:congresswoman';AIDE='pack:aide_with_folder';WK='pack:worker_blue_collar'
def sh_(frm):return sh[ix[frm]]
sh[1]["out"]="whip"
R("Inside the Denver",{"template":"scene","set":"denver_museum","actors":[A("obama",960),A(AIDE,620),A(CW,1300,-1)],"labels":[{"at":"@Museum","text":"Denver Museum of Nature and Science","caps":True},{"at":"@solar","text":"solar panels and green technology","tone":"yellow"}],"focus":{"at":"@Inside","actor":0,"label":"Barack Obama","until":"@solar"},"push":0.015})
S("Obama sat at",push=0.015)
R("The funds began",{"template":"scene","set":"main_street","actors":[A(WK,780,face="happy"),A("pack:retiree",1160,-1,face="happy",variant="female")],"holds":[{"prop":"envelope_cash","actor":0,"at":"@funds","give":[{"at":"@flowing","to":1}]}],"labels":[{"at":"@weeks","text":"within weeks","tone":"green"}],"out":"whip"})
S("In April, federal",pan="right")
prop("adding roughly","pay_slip","roughly $8 a week more, Making Work Pay credit","@8")
R("Fifty-three billion went",{"template":"scene","set":"main_street","actors":[A("pack:teacher",780),A("pack:police_officer",1160,-1)],"labels":[{"at":"@Fifty-three","text":"$53 billion to state governments","tone":"green"},{"at":"@teachers","text":"public school teachers and police officers"}]})
R("Over $100 billion",{"template":"studio","exhibits":[{"kind":"icons","at":"@highways","items":[{"prop":"hard_hat","label":"highways and bridges"},{"prop":"wifi_sign","label":"broadband"},{"prop":"lightning","label":"the electrical grid"}]}],"pills":[{"text":"over $100 billion","at":"@Over"}]})
prop("Unemployment insurance benefits","banknote_stack","unemployment benefits: $25 more a week","@25")
R("The nonpartisan Congressional",{"template":"explain","kind":"chart","chart":{"type":"hbar","labels":["low estimate","high estimate"],"series":[{"name":"jobs saved or created at peak","values":[1.6,3.3]}],"highlight":1,"xLabel":"million jobs","start":0.3}})
R("Yet politically, the",{"template":"scene","set":"oval","actors":[A("obama",1250,-1,keys=[{"at":"@disaster","pose":"shrug","face":"sad"}]),A(AIDE,760,face="sad")],"labels":[{"at":"@disaster","text":"a disaster for the White House","tone":"red"}]})
S("Bush had sent",pan="left")
R("People opened the",{"template":"scene","set":"kitchen","actors":[A(WK,780,face="happy",keys=[{"at":"@cash","pose":"cheer"}]),A("pack:retiree",1160,-1,face="happy",variant="female")],"holds":[{"prop":"envelope_cash","actor":0,"at":"@opened"}],"labels":[{"at":"@envelope","text":"the envelope"},{"at":"@cash","text":"the cash","tone":"green"}]})
R("Obama's economic advisers",{"template":"scene","set":"oval","actors":[A(AIDE,700,keys=[{"at":"@different","pose":"point"}]),A(AIDE,1000,variant="female"),A(AIDE,1300,-1,variant="alternate")],"labels":[{"at":"@different","text":"a different approach","tone":"yellow"}],"push":0.015})
R("To force consumers",{"template":"studio","exhibits":[{"kind":"document","at":"@withholding","look":"paper","heading":"payroll withholding tables","lines":["roughly $8 a week"]}],"camera":{"move":"push"}})
R("Single workers took",{"template":"explain","kind":"chart","chart":{"type":"hbar","labels":["single workers","couples"],"series":[{"name":"extra per week","values":[8,16]}],"highlight":1,"xLabel":"dollars a week","start":0.3}})
R("The strategy worked",{"template":"scene","set":"kitchen","actors":[A(WK,780,face="sad",holds=None) if False else A(WK,780,face="sad"),A("pack:retiree",1160,-1,face="sad",variant="female")],"holds":[{"prop":"pay_slip","actor":0,"at":"@strategy"}],"labels":[{"at":"@invisible","text":"politically, invisible","tone":"red"}]})
R("The projection was",{"template":"studio","exhibits":[{"kind":"prop","prop":"ledger","label":"flawed early data","at":"@flawed"}],"pills":[{"text":"underestimated the collapse","at":"@underestimated"}]})
prop("By October 2009","graph_arrow_up","national unemployment rate: ten percent","@ten",spotlight={"at":"@October","to":"Oct 2009"})
S("Over fifteen million",duotone="sepia",push=0.015)
R("Republicans seized on",{"template":"scene","set":"house_floor","actors":[A(CG,700,keys=[{"at":"@relentless","pose":"point"}]),A(CW,1000),A("pack:congressman",1300,-1,variant="alternate")],"holds":[{"prop":"graph_arrow_up","actor":0,"at":"@seized"}],"labels":[{"at":"@chart","text":"the Romer-Bernstein chart","tone":"yellow"},{"at":"@relentless","text":"relentless discipline"}]})
R("Democrats argued that",{"template":"scene","set":"house_floor","actors":[A(CW,780,actions=[{"at":"@argued","do":"point_at"}]),A(CG,1160,-1,variant="alternate")],"labels":[{"at":"@twelve","text":"unemployment at twelve or 13%","tone":"yellow"}]})
R("But in politics",{"template":"scene","set":"oval","actors":[A("obama",1250,-1,face="sad",keys=[{"at":"@losing","pose":"shrug"}]),A(AIDE,760,face="sad")],"labels":[{"at":"@losing","text":"a losing argument","tone":"red"}],"push":0.015})
R("They cited grants",{"template":"studio","exhibits":[{"kind":"icons","at":"@swine","items":[{"prop":"pot","label":"swine odor"},{"prop":"film_reel","label":"theater renovations"}]}]})
S("Meanwhile, the Department",push=0.015)
R("In struggling industrial",{"template":"scene","set":"factory","labels":[{"at":"@industrial","text":"plants were closing"}],"actors":[A(WK,700,face="sad"),A("pack:unemployed",960,face="sad"),A("pack:retiree",1220,-1,face="sad",variant="female")]})
prop("those orange government","exclamation","orange government signs: public anger","@orange")
R("Most Americans never",{"template":"scene","set":"main_street","actors":[A(WK,780),A("pack:retiree",1160,-1,variant="female")],"holds":[{"prop":"pay_slip","actor":0,"at":"@Most"}],"labels":[{"at":"@8","text":"$8 a week, unnoticed","tone":"green"}]})
R("era was dead before",{"template":"scene","set":"oval","actors":[A("obama",960,face="sad"),A(AIDE,620,face="sad"),A(AIDE,1300,-1,face="sad",variant="female")],"labels":[{"at":"@dead","text":"The post-partisan era was dead","tone":"red"}],"stamps":[{"text":"dead","at":"@dead"}]})
sh_("Then, forty-eight hours")["out"]="whip"
R("Surrounded by shouting",{"template":"scene","set":"cme_floor","actors":[A("pack:trader_with_phones",600,face="shocked"),A("pack:field_reporter",960),A("pack:trader_with_phones",1320,-1,variant="alternate",face="happy")],"labels":[{"at":"@shouting","text":"shouting traders in colored jackets"}],"focus":{"at":"@Surrounded","actor":1,"label":"Rick Santelli, CNBC","until":"@shouting"}})
R("Santelli shouted",{"template":"scene","set":"cme_floor","actors":[A("pack:field_reporter",960,face="shocked",actions=[{"at":"@shouted","do":"shout"}]),A("pack:trader_with_phones",1320,-1,variant="alternate")],"says":[{"at":"@promoting","actor":0,"text":"\"The government is promoting bad behavior!\""}]})
R("Do we really",{"template":"scene","set":"cme_floor","actors":[A("pack:field_reporter",960,face="shocked",keys=[{"at":"@subsidize","pose":"point"}]),A("pack:trader_with_phones",640,variant="alternate"),A("pack:trader_with_phones",1320,-1)],"says":[{"at":"@subsidize","actor":0,"text":"\"Do we really want to subsidize the losers' mortgages?\""}],"push":0.015})
R("Behind him, floor",{"template":"scene","set":"cme_floor","actors":[A("pack:trader_with_phones",640,face="happy",keys=[{"at":"@erupted","pose":"cheer"}]),A("pack:field_reporter",960),A("pack:trader_with_phones",1280,-1,variant="alternate",face="happy",keys=[{"at":"@cheers","pose":"cheer"}])],"labels":[{"at":"@cheers","text":"loud cheers","tone":"yellow"}]})
R("We're thinking of",{"template":"scene","set":"cme_floor","actors":[A("pack:field_reporter",960,face="happy",actions=[{"at":"@Tea","do":"shout"}]),A("pack:cameraman",1400,-1)],"says":[{"at":"@Tea","actor":0,"text":"\"We're thinking of having a Chicago Tea Party in July!\""}]})
R("Across the country",{"template":"explain","kind":"lineup","people":[{"look":"pack:activist","label":"Jenny Beth Martin"},{"look":"pack:activist","label":"Mark Meckler"},{"look":"pack:activist","label":"Keli Carender"}]})
S("mobilizing grassroots",duotone="ink",push=0.015,out="whip")
R("The spark had",{"template":"scene","gag":True,"set":"trail","actors":[A("pack:activist",780,face="shocked"),A("pack:protester",1160,-1,face="shocked")],"props":[{"prop":"fire_small","x":960,"y":800,"scale":0.9,"at":"@spark"}],"labels":[{"at":"@tinder","text":"the spark had caught the tinder","tone":"red"}]})
prop("In our next","envelope_cash","AIG bonuses: $165 million in taxpayer money","@165",pills=[{"text":"In our next episode","at":"@next"}])
R("enraged voters swarm",{"template":"scene","set":"town_hall_gym","actors":[A("pack:retiree",640,face="angry",variant="female",actions=[{"at":"@pitchforks","do":"shout"}]),A("pack:activist",960,face="angry"),A("pack:worker_blue_collar",1280,-1,face="angry")],"labels":[{"at":"@swarm","text":"congressional town halls"},{"at":"@pitchforks","text":"pitchforks and homemade signs","tone":"yellow"}]})
open(DST,'w',encoding='utf8').write(json.dumps(d,ensure_ascii=False,indent=1))
