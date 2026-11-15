import json
b=json.load(open('beats.json',encoding='utf8'))
F='assets/fit/'
S=[]
def studio(f,ex=None,pills=None,poses=None,spot=None,**k):
    d={'from':f,'template':'studio'}
    if ex: d['exhibits']=ex
    if pills: d['pills']=pills
    if poses: d['poses']=[{'at':'@'+a,'pose':p} for a,p in poses]
    if spot: d['spotlight']=spot
    d.update(k); S.append(d)
def scene(f,st,actors=None,labels=(),props=None,stamps=None,**k):
    d={'from':f,'template':'scene','set':st}
    if actors: d['actors']=actors
    if props: d['props']=props
    d['labels']=[{'at':'@'+a,'text':t,**({'tone':tn} if tn else {})} for a,t,tn in labels]
    if stamps: d['stamps']=[{'text':t,'at':'@'+a} for a,t in stamps]
    d.update(k); S.append(d)
def mp(f,pins,labels=None,view=None,spot=None,**k):
    d={'from':f,'template':'map','terrain':'us','host':True,'view':view}
    if pins: d['pins']=[{'at':'@'+a,'place':p,'label':l,'side':s} for a,p,l,s in pins]
    if labels: d['labels']=[{'at':'@'+a,'place':p,'text':t,**({'tone':tn} if tn else {})} for a,p,t,tn in labels]
    if spot: d['spotlight']=spot
    d.update(k); S.append(d)
def card(f,file,cap,at,**k):
    S.append({'from':f,'template':'card','kind':'photo','file':F+file,'caption':cap,'at':'@'+at,**k})
def A(look,x,face='neutral',keys=None,actions=None):
    d={'look':look,'x':x,'face':face}
    if keys: d['keys']=[{'at':'@'+a,**kk} for a,kk in keys]
    if actions: d['actions']=[{'at':'@'+a,'do':x2} for a,x2 in actions]
    return d
def W(at,text,tone=None,sub=None):
    d={'kind':'word','at':'@'+at,'text':text}
    if tone: d['tone']=tone
    if sub: d['sub']=sub
    return d
def cnt(at,v,label,prefix='',suffix='',tone=None):
    d={'kind':'count','at':'@'+at,'value':v,'label':label,'prefix':prefix,'suffix':suffix}
    if tone: d['tone']=tone
    return d
def pill(at,t): return {'text':t,'at':'@'+at}
def doc(at,head,lines): return {'kind':'document','at':'@'+at,'look':'paper','heading':head,'lines':lines}
def board(at,t,sub): return {'kind':'board','at':'@'+at,'text':t,'sub':sub}
def view(c,w,c2=None,w2=None):
    v={'from':{'center':c,'width':w}}
    if c2: v['to']={'center':c2,'width':w2}
    return v
LECT=lambda x:{'prop':'lectern_with_mics','x':x,'y':900,'front':True}

S.append({"from":"By August 2008","template":"chapter","chapters":["Iowa","Maverick","Panic","Victory","Pact","Battle","Spark"],"index":1,"title":"The Maverick & The Populist Bomb"})
card('Republican nominee','john_mccain_portrait_2008_1920.jpg','Republican nominee John McCain','John')
studio('McCain was seventy-two',[cnt('seventy-two',72,'John McCain',suffix=' years old')])
card('a former naval','mccain_vietnam_pow_photo_1920.jpg','five and a half years a prisoner of war','prisoner')
studio('He had served',[cnt('twenty-five',25,'in Congress',suffix=' years')])
scene('But conservative','mccain_hq',[A('staffer',700,'smug',keys=[('activists',{'pose':'shrug'})]),A('staffer_f',1000,'neutral',keys=[('never',{'pose':'hips'})])],[('activists','conservative activists',None),('trusted','never trusted him','red')])
studio('He had broken',[doc('broken','Broke with his party on',['campaign finance reform','immigration','tax cuts'])])
studio('Worse President',[W('Worse','very unpopular','red','President George W. Bush')],poses=[('Worse','point')])
scene('dragging down','convention_hall',[A('staffer',860,'worried',keys=[('dragging',{'pose':'shrug'})])],[('entire','the entire Republican ticket',None),('Republican','dragged down','red')],props=[{'prop':'graph_arrow_down','x':1380,'y':420,'scale':0.8,'at':'@dragging'}])
studio("McCain's chief",[board('Steve','Steve Schmidt and Rick Davis',"McCain's chief strategists")],pills=[pill('conventional','a conventional campaign would lose')])
scene('They needed','mccain_hq',[A('staffer',700,'worried',keys=[('bold',{'pose':'point'})]),A('staffer_f',1060,'neutral',keys=[('energize',{'pose':'hips'})])],[('bold','a bold move',None),('media','break the media cycle',None),('energize','energize conservative voters','yellow')])
mp('McCain wanted',[('Lieberman',[-72.7,41.6],'Joe Lieberman','right')],[('friend',[-72.7,44.2],'his close friend','yellow')],view((-90,40),44,(-72.7,41.8),22))
mp('or Tom Ridge',[('Ridge',[-77.2,40.9],'Tom Ridge','right')],[('governor',[-77.2,43.2],'former governor','yellow')],view((-72.7,41.6),22,(-77.2,40.9),20))
studio('Both men',[W('Both','supported abortion rights','yellow')])
scene('Senior party','convention_hall',[A('staffer',680,'worried',keys=[('leaders',{'pose':'point'})]),A('staffer_f',1040,'worried',keys=[('told',{'pose':'hips'})])],[('leaders','senior party leaders',None),('walkout','a walkout','red'),('floor','on the convention floor',None)],stamps=[('walkout','walkout')])
studio('With days',[W('days','days left before the convention','yellow')])
card('Sarah Palin','sarah_palin_governor_portrait_2008_1920.jpg','Sarah Palin, 44, governor of Alaska','Sarah')
studio('Palin had been',[cnt('two',2,'years as governor',prefix='less than ')],pills=[pill('vetting','vetting: less than five days')])
scene('Campaign lawyers','mccain_hq',[A('staffer',700,'neutral',keys=[('lawyers',{'pose':'point'})]),A('staffer_f',1060,'neutral',keys=[('hasty',{'pose':'hold'})])],[('lawyers','campaign lawyers',None),('Alaska','flew to Alaska',None),('hasty','hasty interviews','yellow')])
studio('They saw',[cnt('eighty',80,'approval rating',suffix='%',tone='green')])
studio('an outsider',[doc('outsider','An outsider',['took on the oil companies',"took on her state's corrupt establishment"])])
mp('On August',[('Dayton',[-84.19,39.76],'Dayton, Ohio','right')],[('Nutter',[-84.19,42.4],'Nutter Center','yellow')],view((-92,38),40,(-84.19,39.76),16),spot={'at':'@August','from':'Aug 2008','to':'29 Aug 2008'})
card('before fifteen','mccain_palin_dayton_announcement_2008_1920.jpg','fifteen thousand supporters','fifteen')
studio('The base caught',[cnt('seven',7,'raised online in the first 24 hours',prefix='$',suffix=' million',tone='green')],pills=[pill('fire','the base caught fire')])
studio("Palin didn't",[doc('moose','Palin talked about',['hunting moose','packing lunches for five children','being a hockey mom'])])
scene('She ridiculed','press_plane',[A('staffer',700,'smug',keys=[('reporters',{'pose':'shrug'})]),A('staffer_f',1060,'smug',keys=[('insiders',{'pose':'hips'})])],[('reporters','national reporters',None),('insiders','Washington insiders','red')])
mp('Five days later',[('Paul',[-93.09,44.95],'St. Paul, Minnesota','right')],[('acceptance',[-93.09,47.6],'acceptance speech','yellow')],view((-90,40),44,(-93.09,44.95),18),spot={'at':'@September','from':'29 Aug 2008','to':'3 Sep 2008'})
card('Speechwriter Matthew','sarah_palin_rnc_speech_2008_1920.jpg','speechwriter Matthew Scully drafted the address','drafted')
studio('Over thirty-seven',[{'kind':'chart','at':0.2,'title':'Viewers on live television','unit':'million','bars':[{'label':'Palin, St. Paul','value':37},{'label':'Obama, Denver','value':38,'colour':'#5b8fd0'}]}])
scene('Palin went directly','stadium_stage',[A('obama',960,'neutral')],[('credentials',"Obama's credentials",None),('credentials+1.0','community organizer','yellow')])
studio('I guess',[W('small','a small town mayor is sort of like a community organizer','yellow','"except that you have actual responsibilities"')],poses=[('guess','point')])
card('The arena','rnc_delegates_2008_convention_1920.jpg','the arena erupted','erupted')
scene('Delegates stood','convention_hall',[A('staffer',620,'happy',keys=[('chairs',{'pose':'cheer'})]),A('staffer_f',960,'happy',keys=[('waving',{'pose':'cheer'})]),A('staffer',1300,'happy',keys=[('chanting',{'pose':'cheer'})])],[('chairs','delegates on chairs',None),('Drill','"Drill, baby, drill"','yellow')])
card('Palin quickly','palin_rally_crowd_2008_1920.jpg',"crowds larger than McCain's",'larger')
studio('In early',[W('palling','palling around with terrorists who would target their own country','red','Palin, to a rally crowd')],spot={'at':'@October','from':'3 Sep 2008','to':'Oct 2008'})
studio('pointing to',[board('Bill','Bill Ayers','1960s radical')])
mp('She drew',None,[('pro',[-98,38],'"pro-America areas"','red'),('liberal',[-120,40],'the liberal cities','yellow')],view((-96,39),60))
scene('Reporters traveling','press_plane',[A('staffer',700,'worried',keys=[('shouts',{'pose':'point'})]),A('staffer_f',1060,'shocked')],[('Reporters','reporters with Palin',None),('shouts','shouts from the crowd','red')])
scene("When Obama's",'town_hall_gym',[A('staffer',620,'worried'),A('staffer_f',960,'shocked'),A('staffer',1300,'worried')],[('Traitor','"Traitor!"','red'),('Off','"Off with his head!"','red')])
studio('Inside campaign',[board('Steve','Steve Schmidt','grew alarmed')],pills=[pill('populist','a populist fury it could not direct')])
scene('Television interviews','tv_home',[A('staffer',700,'worried',actions=[('Television','stare_at_screen')]),A('staffer_f',1060,'worried',actions=[('Television','stare_at_screen')])],[('interviews','television interviews',None),('lack','lack of preparation','red')])
studio('In a broadcast',[{'kind':'tv','at':'@broadcast','caption':'CBS anchor Katie Couric','tone':'red'}],pills=[pill('newspaper','not a single newspaper or magazine')])
studio('struggled to',[doc('Supreme','Supreme Court decisions',['beyond Roe v. Wade'])])
mp('Yet on October',[('Louis',[-90.2,38.63],'St. Louis','right')],[('Biden',[-90.2,41.2],'against Joe Biden','yellow')],view((-90,40),46,(-90.2,38.63),18),spot={'at':'@October','from':'Oct 2008','to':'2 Oct 2008'})
studio('Moderated by',[cnt('70',70,'Americans tuned in',suffix=' million')],pills=[pill('most','most watched vice presidential debate in history')])
scene('Palin bypassed','debate',None,[('bypassed','tough policy questions',None),('charm','conversational charm','yellow'),('camera','looking into the camera',None)],props=[LECT(620),LECT(1300)])
studio('declaring',[W('Say','"Say it ain\'t so, Joe"','yellow')])
scene('The performance','tv_home',[A('staffer',700,'happy',keys=[('grassroots',{'pose':'cheer'})]),A('staffer_f',1060,'happy',keys=[('grassroots',{'pose':'cheer'})])],[('grassroots','the grassroots',None),('columnists','establishment columnists recoiled','red')])
studio('John McCain was',[board('creature','John McCain','a creature of the Senate')],pills=[pill('honorable','honorable opponents'),pill('defense','defense policy')])
studio('The collision',[{'kind':'compare','at':'@collision','panels':[{'title':"McCain's old school worldview",'lines':[],'colour':'#2f7bb9'},{'title':'the new populist base','lines':[],'colour':'#c8372b'}]}])
mp('arrived on',[('Lakeville',[-93.24,44.65],'Lakeville, Minnesota','right')],[('gym',[-93.24,47.2],'a high school gym','yellow')],view((-92,41),38,(-93.24,44.65),14),spot={'at':'@October','from':'2 Oct 2008','to':'10 Oct 2008'})
scene('McCain was taking','town_hall_gym',[A('staffer',700,'neutral',keys=[('man',{'pose':'point'})]),A('staffer_f',1060,'neutral')],[('audience','an audience of supporters',None),('man','a man stood up','yellow')],props=[LECT(1380)])
studio('said he was',[W('terrified','terrified of raising his children under an Obama presidency','red')],pills=[pill('McCain','McCain took the microphone and answered')])
studio('I have to',[W('decent','"Senator Obama is a decent person"','green','"a person that you do not have to be scared of"')])
scene('The crowd booed','town_hall_gym',[A('staffer',620,'worried'),A('staffer_f',960,'shocked'),A('staffer',1300,'worried')],[('booed','The crowd booed','red'),('loyal','his own loyal supporters',None)],stamps=[('booed','booed')])
studio('Moments later',[board('Gayle','Gayle Quinnell','took the microphone')])
studio('She shook',[W('trust','"I can\'t trust Obama"','red','"I have read about him, and he\'s an Arab"')])
scene('McCain shook his','town_hall_gym',[A('staffer_f',860,'worried',keys=[('shook',{'pose':'shrug'})])],[('shook','McCain shook his head',None),('cut','cut her off','yellow')],props=[LECT(1380)])
studio('No, ma’am.',[W('decent','a decent family man','green','"And that\'s what this campaign\'s all about"')])
studio('The national press',[W('praised','praised for his decency','green')])
scene('But many','convention_hall',[A('staffer',700,'worried',keys=[('furious',{'pose':'hips'})]),A('staffer_f',1060,'shocked',keys=[('furious',{'pose':'point'})])],[('conservative','conservative activists',None),('furious','furious','red')])
studio('They felt',[W('weak','weak, and refused to fight','red')])
studio('Lakeville proved',[W('moved','the Republican base had moved past John McCain','yellow')])
scene('Sarah Palin had','convention_hall',[A('staffer',620,'happy',keys=[('anger',{'pose':'cheer'})]),A('staffer_f',1000,'happy',keys=[('anger',{'pose':'cheer'})])],[('grassroots','grassroots anger',None),('decorum','little use for Senate decorum','yellow')])
mp('Yet while',[('Wall',[-74.01,40.71],'Wall Street','right')],[('free',[-74.01,43.5],'free fall','red')],view((-90,40),50,(-74.01,40.71),14))
out={k:b[k] for k in ['audio','words','levels','terrains','sets']}
out['shots']=S; out['until']='At 1 .45 on'
json.dump(out,open('scratch/ch2.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
print(len(S))
