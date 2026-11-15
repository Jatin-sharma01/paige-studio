import json
P='projects/obama_bailout/scratch/v2/ch4.json'
d=json.load(open(P,encoding='utf8'))
S=d['shots']
lib=json.load(open('engine/src/history/standinExamples.json',encoding='utf8'))
d['standins']={k:lib[k] for k in ('george_w__bush','henry_paulson','ben_bernanke','barack_obama')}
def sc(i,**kw):
    old=S[i]; new={'from':old['from'],'template':'scene'}; new.update(kw)
    for k in ('spotlight','date'):
        if k in old and k not in new: new[k]=old[k]
    S[i]=new
def A(look,x,face='neutral',facing=None,**kw):
    a={'look':look,'x':x,'face':face}
    if facing: a['facing']=facing
    a.update(kw); return a
BUSH=lambda **k:A('standin:george_w__bush',420,**k)
PAUL=lambda **k:A('standin:henry_paulson',720,**k)
MCC=lambda **k:A('pack:senator',1020,**k)
BOEH=lambda **k:A('pack:congressman',1320,facing=-1,**k)
OBA=lambda **k:A('obama',1620,facing=-1,**k)

sc(2,set='factory',actors=[A('pack:worker_blue_collar',700,'worried',keys=[{'at':'@collapsed','pose':'shrug'}]),A('pack:worker_blue_collar',1150,'worried',facing=-1)],labels=[{'at':'@Factory','text':'factory orders collapsed'},{'at':'@Commercial','text':'commercial paper dried up','tone':'red'}],props=[{'prop':'hard_hat','x':960,'y':700,'scale':0.7,'at':'@Factory'}])
S[4]=dict(S[4],duotone='ink',vignette=True)
S[5]={'from':S[5]['from'],'template':'studio','exhibits':[{'kind':'chart','title':'jobs lost each month','unit':'thousand','at':'@accelerated','bars':[{'label':'October','value':500,'colour':'#c8372b'},{'label':'November','value':700},{'label':'December','value':680}]}]}
S[6]=dict(S[6],duotone='sepia',grain=True,vignette=True)
sc(8,set='senate',actors=[A('pack:senator',620,'angry',keys=[{'at':'@Bob','pose':'point'}]),A('pack:senator',950,'angry',facing=-1),A('pack:senator',1300,'neutral',facing=-1)],labels=[{'at':'@Bob','text':'Bob Corker of Tennessee','actor':0},{'at':'@But','text':'conservative Senate Republicans','tone':'red'}])
sc(10,set='senate_chamber',actors=[A('pack:senator',700,'angry'),A('pack:union_leader',1200,'worried',facing=-1,keys=[{'at':'@refused','pose':'hips'}])],labels=[{'at':'@52','text':'52 to 35','tone':'red'},{'at':'@union','text':'the union refused','actor':1}],stamps=[{'text':'filibustered','at':'@filibustered'}])
S[11]=dict(S[11],duotone='none',grain=True)
sc(12,set='main_street',actors=[A('pack:worker_blue_collar',640,'worried',keys=[{'at':'@workers','pose':'shrug'}]),A('pack:unemployed',960,'worried',facing=-1),A('pack:retiree',1300,'worried',facing=-1)],labels=[{'at':'@workers','text':'a million workers','caps':True},{'at':'@street','text':'onto the street','tone':'yellow'}],camera={'move':'push','amount':0.05})
sc(13,set='oval',actors=[A('standin:george_w__bush',900,'worried',keys=[{'at':'@stepped','pose':'point'}]),A('pack:aide_with_folder',1400,facing=-1)],labels=[{'at':'@President','text':'President Bush'}],out='whip')
sc(19,set='mccain_hq',actors=[A('pack:senator',800,'worried',keys=[{'at':'@desperately','pose':'shrug'}]),A('pack:aide_with_folder',1200,'worried',facing=-1)],labels=[{'at':'@McCain','text':'John McCain','actor':0},{'at':'@desperately','text':'the economic disaster','tone':'red'}])
sc(22,set='mccain_hq',actors=[A('pack:senator',800,'worried',keys=[{'at':'@backfired','pose':'shrug'}]),A('pack:aide_with_folder',1200,'angry',facing=-1,actions=[{'at':'@move','do':'facepalm'}])],labels=[{'at':'@backfired','text':'backfired','tone':'red'}])
sc(26,set='leaders_meeting',actors=[BUSH(),MCC(face='worried'),OBA()],labels=[{'at':'@McCain','text':'John McCain','actor':1},{'at':'@leaders','text':'congressional leaders'}],out='whip')
sc(27,set='leaders_meeting',actors=[PAUL(face='worried'),BOEH(face='angry',actions=[{'at':'@chaos','do':'argue','with':0,'x':1000}]),MCC(face='worried')],labels=[{'at':'@John','text':'John Boehner','actor':1},{'at':'@chaos','text':'chaos','tone':'red'}])
sc(28,set='leaders_meeting',actors=[PAUL(face='angry',actions=[{'at':'@argued','do':'argue','with':1,'x':1000}]),BOEH(face='angry'),A('pack:congressman',1020,'angry',facing=-1)],labels=[{'at':'@conservative','text':"conservative lawmakers refused to endorse Paulson's plan",'tone':'red'},{'at':'@argued','text':'Paulson argued openly'}])
sc(29,set='leaders_meeting',actors=[MCC(face='worried',keys=[{'at':'@silent','pose':'hips'}]),BUSH(),OBA()],labels=[{'at':'@McCain','text':'McCain sat largely silent','actor':0},{'at':'@alternative','text':'no concrete alternative plan'}])
sc(31,set='leaders_meeting',actors=[OBA(face='neutral',keys=[{'at':'@notes','pose':'hold'}],actions=[{'at':'@notes','do':'read_paper'}]),BUSH(face='worried')],labels=[{'at':'@notes','text':'took notes'}])
S[32]={'from':S[32]['from'],'template':'studio','exhibits':[{'kind':'prop','prop':'ledger','at':'@oversight','label':'pointed questions about oversight'}],'pills':[{'text':'the steady hand in the room','at':'@steady'}]}
sc(33,set='debate',actors=[A('obama',660,keys=[{'at':'@hammered','pose':'point'}]),A('pack:senator',1260,'worried',facing=-1)],labels=[{'at':'@three','text':'three presidential debates','caps':True}],camera={'move':'push','amount':0.08})
S[34]={'from':S[34]['from'],'template':'studio','exhibits':[{'kind':'poll','at':'@ninety','title':'McCain voted with Bush','bars':[{'label':'of the time','value':90,'colour':'#c8372b'}],'note':'ninety percent'}]}
sc(35,set='polling',actors=[A('pack:voter_young',700,'happy',keys=[{'at':'@November','pose':'cheer'}],actions=[{'at':'@November','do':'vote_cast'}]),A('pack:voter_old',1050,'happy',facing=-1,actions=[{'at':'@Tuesday','do':'vote_cast'}]),A('pack:retiree',1400,'happy',facing=-1)],labels=[{'at':'@Tuesday','text':'election day'},{'at':'@69','text':'69.4 million Americans','tone':'blue'},{'at':'@voted','text':'voted for Barack Obama'}],out='whip')
S[36]={'from':S[36]['from'],'template':'studio','exhibits':[{'kind':'document','look':'certificate','at':'@largest','heading':'largest popular vote total','lines':['in American history up to that point']}]}
S[37]=dict(S[37],duotone='none',grain=True,vignette=True)
S[41]={'from':S[41]['from'],'template':'studio','exhibits':[{'kind':'document','look':'scroll','at':'@only','heading':'Indiana','lines':['Democratic only once since 1936','Obama carried it']}]}
sc(45,set={'kind':'rally','view':'faces'},actors=[A('pack:voter_young',520,'moved',keys=[{'at':'@gathered','pose':'cheer'}]),A('pack:voter_old',980,'moved'),A('pack:student',1440,'happy',facing=-1)],labels=[{'at':'@240','text':'240,000 people','tone':'blue'},{'at':'@people','text':'gathered'}])
S[48]=dict(S[48],duotone='none',grain=True,vignette=True)
sc(49,set={'kind':'rally','view':'faces'},actors=[A('pack:activist',640,'moved',keys=[{'at':'@tears','pose':'weep'}]),A('pack:anchor',1280,'moved',facing=-1,keys=[{'at':'@weeping','pose':'weep'}])],labels=[{'at':'@Reverend','text':'Reverend Jesse Jackson','actor':0},{'at':'@Oprah','text':'Oprah Winfrey','actor':1}],out='whip')
sc(52,set={'kind':'rally','view':'faces'},actors=[A('pack:voter_old',560,'moved'),A('pack:voter_young',960,'happy',keys=[{'at':'@possible','pose':'cheer'}]),A('pack:student',1360,'moved',facing=-1)],labels=[{'at':'@that','text':'a place where all things are possible','tone':'blue'}])
sc(55,set='advisers_room',actors=[A('obama',900,'worried',keys=[{'at':'@terrifying','pose':'hold'}],actions=[{'at':'@briefings','do':'read_paper'}]),A('pack:aide_with_folder',1400,'worried',facing=-1)],labels=[{'at':'@behind','text':'behind the scenes'},{'at':'@terrifying','text':'terrifying','tone':'red'}])
sc(56,set='oval',actors=[A('obama',700,keys=[{'at':'@appointed','pose':'point'}]),A('pack:spin_doctor',1250,facing=-1)],labels=[{'at':'@Rahm','text':'Rahm Emanuel','actor':1},{'at':'@Chief','text':'White House Chief of Staff','tone':'yellow'}])
S[57]={'from':S[57]['from'],'template':'studio','exhibits':[{'kind':'document','look':'paper','at':'@Emanuel','heading':'Rahm Emanuel','lines':['bare-knuckle political veteran','top aide to Bill Clinton, 1990s']}]}
S[58]=dict(S[58],grain=True,vignette=True,duotone='sepia')
sc(59,set='ncc_speech',actors=[A('pack:spin_doctor',700,keys=[{'at':'@philosophy','pose':'point'}]),A('pack:ceo',1150,facing=-1),A('pack:banker',1450,facing=-1)],labels=[{'at':'@Emanuel','text':'Rahm Emanuel','actor':0},{'at':'@incoming','text':"the incoming administration's philosophy",'tone':'yellow'}],out='whip')
sc(61,set='press_club',actors=[A('obama',900,keys=[{'at':'@announce','pose':'point'}]),A('pack:field_reporter',1350,facing=-1),A('pack:cameraman',1600,facing=-1)],labels=[{'at':'@press','text':'a press conference'},{'at':'@leadership','text':'economic leadership team','tone':'yellow'}])
sc(62,set='press_club',actors=[A('pack:central_banker',900,keys=[{'at':'@Treasury','pose':'hold'}]),A('obama',1300,facing=-1)],labels=[{'at':'@Timothy','text':'Timothy Geithner','actor':0},{'at':'@Treasury','text':'Treasury Secretary','tone':'yellow'}])
S[63]=dict(S[63],duotone='ink',vignette=True)
sc(64,set='wall_street_day',actors=[A('pack:trader_with_phones',760,'happy',keys=[{'at':'@reassuring','pose':'cheer'}]),A('pack:banker',1160,'happy',facing=-1,keys=[{'at':'@rose','pose':'cheer'}])],labels=[{'at':'@reassuring','text':'reassuring'},{'at':'@rose','text':'stock futures rose','tone':'green'}])
sc(65,set='main_street',actors=[A('pack:protester',720,'angry',keys=[{'at':'@architects','pose':'point'}]),A('pack:activist',1100,'angry',facing=-1),A('pack:unemployed',1450,'worried',facing=-1)],labels=[{'at':'@populist','text':'populist critics'},{'at':'@architects','text':'the very architects of the financial system','tone':'red'}])
lab68=S[68].get('labels',[])
sc(68,set='nyse_floor',actors=[A('pack:hedge_fund_manager',740,'smug',keys=[{'at':'@gamble','pose':'hips'}]),A('pack:trader_with_phones',1180,'smug',facing=-1)],labels=lab68)
sc(69,set='advisers_room',actors=[A('pack:regulator',640,'worried',keys=[{'at':'@falling','pose':'point'}]),A('pack:cabinet_minister',1020,'worried'),A('obama',1400,'worried',facing=-1)],labels=[{'at':'@Christina','text':'Christina Romer','actor':0},{'at':'@Larry','text':'Larry Summers','actor':1},{'at':'@falling','text':'falling off a cliff','tone':'red'}])
S[72]={'from':S[72]['from'],'template':'studio','exhibits':[{'kind':'chart','title':'stimulus size','unit':'billion dollars','at':'@Summers','bars':[{'label':'Romer, up to','value':1200,'colour':'#c8372b'},{'label':'Summers, over','value':800,'colour':'#2f7bb9'}]}]}
sc(73,set='oval',actors=[A('obama',900,keys=[{'at':'@target','pose':'hold'}]),A('pack:aide_with_folder',1400,facing=-1)],labels=[{'at':'@$800','text':'roughly $800 billion'}],camera={'move':'push','amount':0.05})
json.dump(d,open(P,'w',encoding='utf8'),ensure_ascii=False,indent=1)
