import json
SRC='projects/obama_bailout/scratch/kit_tmp/ch6_orig.json'
DST='projects/obama_bailout/scratch/v2/ch6.json'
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
CG='pack:congressman';CW='pack:congresswoman';SEN='pack:senator'
R("It was his",{"template":"scene","set":"gop_conference","actors":[A("obama",1300,-1),A(CG,780),A(CW,520)],"labels":[{"at":"@seventh","text":"seventh day in office","tone":"yellow"},{"at":"@room","text":"room HC-5, Capitol basement","caps":True}],"push":0.015})
R("The economic data",{"template":"scene","set":"oval","actors":[A("obama",1250,-1,actions=[{"at":"@terrifying","do":"read_paper"}]),A("pack:aide_with_folder",760)],"holds":[{"prop":"red_folder","actor":1,"at":"@economic","give":[{"at":"@terrifying","to":0}]}],"labels":[{"at":"@terrifying","text":"terrifying economic data","tone":"red"}]})
R("The country was",{"template":"scene","set":"main_street","actors":[A("pack:unemployed",640,face="sad"),A("pack:worker_blue_collar",960,face="sad"),A("pack:retiree",1280,-1,face="sad")],"labels":[{"at":"@800","text":"nearly 800,000 jobs lost a month","tone":"red"}]})
S("Foreclosures had jumped",duotone="sepia",push=0.015)
prop("carrying a price","bill_pile","price tag, near $820 billion","@820")
R("Obama wanted Republican",{"template":"scene","set":"leaders_meeting","actors":[A("obama",1300,-1,face="happy",actions=[{"at":"@buy-in","do":"handshake","with":1}]),A(CG,760,face="happy")],"labels":[{"at":"@buy-in","text":"Republican buy-in","tone":"yellow"}]})
R("To win GOP",{"template":"explain","kind":"chart","chart":{"type":"hbar","labels":["whole package","tax cuts"],"series":[{"name":"billion dollars","values":[820,288]}],"highlight":1,"xLabel":"billion dollars","start":0.3}})
R("Obama sat in",{"template":"scene","set":"gop_conference","actors":[A("obama",1300,-1,keys=[{"at":"@made","pose":"point"}]),A(CG,780),A("pack:congressman",540,variant="alternate"),A(CW,300)],"labels":[{"at":"@Republican","text":"Republican lawmakers"}],"focus":{"at":"@Obama","actor":0,"label":"Barack Obama","until":"@made"}})
R("He told them",{"template":"studio","exhibits":[{"kind":"document","at":"@deliberately","look":"paper","heading":"their ideas on tax cuts","lines":["open to modifications"]}],"poses":[{"at":"@open","pose":"wave"}]})
R("House Republicans were",{"template":"scene","set":"gop_conference","actors":[A("obama",1300,-1),A(CG,780,actions=[{"at":"@not","do":"cross_arms"}]),A("pack:congressman",540,variant="alternate",actions=[{"at":"@interested","do":"shake_head"}]),A(CW,300,actions=[{"at":"@interested","do":"cross_arms"}])],"labels":[{"at":"@not","text":"not interested","tone":"red"}],"push":0.015})
R("Eric Cantor, the",{"template":"scene","set":"gop_conference","actors":[A("obama",1300,-1),A(CG,800)],"holds":[{"prop":"red_folder","actor":1,"at":"@Eric","give":[{"at":"@alternative","to":0}]}],"labels":[{"at":"@alternative","text":"tax cuts only, zero infrastructure spending","tone":"yellow"}],"focus":{"at":"@Eric","actor":1,"label":"Eric Cantor, House Republican Whip","until":"@alternative"}})
R("Obama pushed back",{"template":"studio","exhibits":[{"kind":"icons","at":"@roads","items":[{"prop":"hard_hat","label":"roads"},{"prop":"wind_turbine","label":"energy"},{"prop":"piggy_bank","label":"state aid"}]}],"poses":[{"at":"@pushed","pose":"point"}]})
prop("Four days earlier","calendar_page","four days earlier, GOP leadership at the White House","@Four")
R("When Cantor pressed",{"template":"scene","set":"leaders_meeting","actors":[A(CG,760,actions=[{"at":"@pressed","do":"argue","with":1}]),A("obama",1300,-1,keys=[{"at":"@replied","pose":"point"}])],"says":[{"at":"@I won","actor":1,"text":"\"I won\""}],"labels":[{"at":"@tax cuts","text":"tax cuts","tone":"yellow"}],"focus":{"at":"@Cantor","actor":0,"label":"Eric Cantor","until":"@pressed"}})
prop("The Capitol meeting","clock","the Capitol meeting: one hour","@hour",pills=[{"text":"It solved nothing.","at":"@solved"}])
S("Moments after Obama",duotone="ink",push=0.015)
R("He announced that",{"template":"studio","exhibits":[{"kind":"prop","prop":"ballot_paper","label":"vote NO","at":"@He"}],"camera":{"move":"push"}})
R("The line was",{"template":"studio","exhibits":[{"kind":"word","text":"The line was drawn","tone":"blue","at":"@drawn"}],"out":"whip"})
R("The following afternoon",{"template":"scene","set":"house_chamber","spotlight":{"at":"@January","to":"28 Jan 2009"},"actors":[A(CG,700),A(CW,1100,-1),A("pack:congressman",1400,-1,variant="alternate")],"labels":[{"at":"@Roll Call","text":"Roll Call Number 46","caps":True}]})
prop("During floor debate","lectern_with_mics","the well of the House","@well",pills=[{"text":"a printout of the 1,100-page bill","at":"@printout"}],poses=[{"at":"@printout","pose":"present"}])
R("He slammed the",{"template":"scene","set":"house_chamber","actors":[A(CG,960,actions=[{"at":"@slammed","do":"slam_table"}])],"holds":[{"prop":"bill_pile","actor":0,"at":"@He"}],"stamps":[{"text":"slammed","at":"@lectern"}],"focus":{"at":"@He","actor":0,"label":"John Boehner","until":"@lectern"},"push":0.015})
R("He shouted into",{"template":"scene","set":"house_chamber","actors":[A(CG,960,face="shocked",actions=[{"at":"@shouted","do":"shout"}])],"says":[{"at":"@Can","actor":0,"text":"\"Can anyone tell me what this bill will do for the economy?\""}]})
R("On the Democratic",{"template":"explain","kind":"chart","chart":{"type":"hbar","labels":["YES","NO (Blue Dog Democrats)"],"series":[{"name":"Democrats, House vote","values":[244,11]}],"highlight":0,"xLabel":"members","start":0.3}})
R("On the Republican",{"template":"scene","set":"house_chamber","actors":[A(CG,640,actions=[{"at":"@177","do":"cross_arms"}]),A("pack:congressman",960,variant="alternate",actions=[{"at":"@177","do":"cross_arms"}]),A(CW,1280,-1,actions=[{"at":"@discipline","do":"cross_arms"}])],"labels":[{"at":"@177","text":"177 House Republicans: NO","tone":"red"},{"at":"@discipline","text":"total discipline"}]})
prop("Exactly zero Republicans","ballot_tally_board","Republicans voting YES: zero","@zero")
R("Just eight days",{"template":"studio","exhibits":[{"kind":"compare","at":"@eight","panels":[{"title":"Caucus Room dinner","lines":["eight days earlier"],"colour":"#2f7bb9"},{"title":"Roll Call 46","lines":["absolute unity"],"colour":"#c8372b"}]}]})
S("The fight moved",duotone="sepia",push=0.015)
R("In the Senate",{"template":"explain","kind":"chart","chart":{"type":"hbar","labels":["Democratic seats held","needed to break a filibuster"],"series":[{"name":"Senate","values":[58,60]}],"highlight":0,"xLabel":"seats","start":0.3}})
prop("Senator Ted Kennedy","hospital_bed","Ted Kennedy: absent, treatment for terminal brain cancer","@Kennedy")
S("Senate Republican Leader",duotone="ink",push=0.015)
R("enforced strict party",{"template":"scene","set":"senate_chamber","actors":[A(SEN,960,actions=[{"at":"@strict","do":"point_at"}]),A("pack:senator",620,variant="alternate",actions=[{"at":"@discipline","do":"cross_arms"}]),A(SEN,1300,-1,variant="alternate",actions=[{"at":"@discipline","do":"cross_arms"}])],"labels":[{"at":"@forty-one","text":"41 members","tone":"red"}],"focus":{"at":"@enforced","actor":0,"label":"Mitch McConnell","until":"@forty-one"}})
R("For two grueling",{"template":"scene","set":"negotiation","actors":[A("pack:aide_with_folder",700,actions=[{"at":"@clock","do":"phone_call"}]),A("pack:aide_with_folder",1000,variant="female",actions=[{"at":"@negotiated","do":"read_paper"}]),A("pack:aide_with_folder",1300,-1,variant="alternate")],"labels":[{"at":"@White House","text":"White House aides"},{"at":"@weeks","text":"two weeks, around the clock","tone":"yellow"}]})
R("Arlen Specter of",{"template":"explain","kind":"lineup","people":[{"look":SEN,"label":"Arlen Specter, Pennsylvania"},{"look":CW,"label":"Susan Collins, Maine"},{"look":"pack:senator","label":"Olympia Snowe, Maine"}]})
R("The three moderates",{"template":"scene","set":"hill_office","actors":[A(SEN,640,actions=[{"at":"@deep","do":"point_at"}]),A(CW,960),A("pack:senator",1280,-1,variant="female"),A("pack:aide_with_folder",1560,-1)],"labels":[{"at":"@deep","text":"deep spending cuts","tone":"red"},{"at":"@price","text":"the price of their votes"}]})
R("They forced the",{"template":"explain","kind":"chart","chart":{"type":"hbar","labels":["state relief","school modernization"],"series":[{"name":"stripped out","values":[40,16]}],"highlight":0,"xLabel":"billion dollars","start":0.3}})
R("House liberals were",{"template":"scene","set":"house_chamber","actors":[A(CW,760,face="angry",actions=[{"at":"@furious","do":"shout"}]),A(CG,1180,-1,face="angry",actions=[{"at":"@furious","do":"facepalm"}])],"labels":[{"at":"@liberals","text":"House liberals","tone":"red"},{"at":"@furious","text":"furious","tone":"red"}]})
R("The trimmed package",{"template":"explain","kind":"chart","chart":{"type":"hbar","labels":["near","trimmed package"],"series":[{"name":"billion dollars","values":[820,787]}],"highlight":1,"xLabel":"billion dollars","start":0.3}})
R("On February 13",{"template":"scene","set":"senate_chamber","spotlight":{"at":"@February","to":"13 Feb 2009"},"actors":[A(SEN,700,face="happy",actions=[{"at":"@pass","do":"raise_hand"}]),A(CW,1000,face="happy"),A("pack:senator",1300,-1,variant="alternate",face="happy")],"labels":[{"at":"@60","text":"60","tone":"green"},{"at":"@38","text":"38","tone":"red"}],"stamps":[{"text":"passed","at":"@pass"}]})
R("Back home, conservative",{"template":"scene","set":"trail","actors":[A("pack:activist",700,actions=[{"at":"@traitors","do":"shout"}]),A("pack:protester",1000,face="angry"),A("pack:retiree",1300,-1,face="angry",variant="female")],"labels":[{"at":"@activists","text":"conservative activists"},{"at":"@traitors","text":"traitors","tone":"red"}],"out":"whip"})
sh[1]["out"]="whip"
open(DST,'w',encoding='utf8').write(json.dumps(d,ensure_ascii=False,indent=1))
