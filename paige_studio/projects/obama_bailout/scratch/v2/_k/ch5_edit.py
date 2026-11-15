import json
P='projects/obama_bailout/scratch/v2/ch5.json'
d=json.load(open(P,encoding='utf8'))
S=d['shots']
def sc(i,**kw):
    old=S[i]; new={'from':old['from'],'template':'scene'}; new.update(kw)
    for k in ('spotlight','date'):
        if k in old and k not in new: new[k]=old[k]
    S[i]=new
def st(i,*ex,**kw):
    S[i]={'from':S[i]['from'],'template':'studio','exhibits':list(ex),**kw}
def A(look,x,face='neutral',facing=None,**kw):
    a={'look':look,'x':x,'face':face}
    if facing: a['facing']=facing
    a.update(kw); return a
GING=lambda **k:A('pack:congressman',640,**k)
LUNTZ=lambda **k:A('pack:pollster_clipboard',960,**k)
CANT=lambda **k:A('pack:congressman',1280,facing=-1,**k)
KYL=lambda **k:A('pack:senator',1600,facing=-1,**k)

S[1]=dict(S[1],duotone='none',grain=True,vignette=True)
sc(2,set='capitol_day',actors=[A('obama',860,'happy',keys=[{'at':'@oath','pose':'hold'}],actions=[{'at':'@oath','do':'take_oath'}]),A('pack:supreme_court_justice',1240,facing=-1),A('pack:first_lady_or_spouse',560)],labels=[{'at':'@oath','text':'the oath of office'},{'at':'@West','text':'West Front of the Capitol','tone':'yellow'}])
S[3]=dict(S[3],duotone='none',grain=True,vignette=True)
sc(4,set='capitol_day',actors=[A('obama',960,keys=[{'at':'@address','pose':'hold'}]),A('pack:student',1400,'moved',facing=-1)],says=[{'at':'@an','actor':0,'text':'"an end to the petty grievances and false promises,"'}],camera={'move':'push','amount':0.07})
st(5,{'kind':'document','look':'scroll','at':'@recriminations','heading':'"the recriminations and worn-out dogmas"','lines':['that for far too long have strangled our politics',"Obama's inaugural address"]},out='whip')
sc(6,set='fundraiser',actors=[A('pack:congresswoman',780,'happy',keys=[{'at':'@balls','pose':'cheer'}]),A('pack:banker',1140,'happy',facing=-1),A('pack:ceo',1480,'happy',facing=-1)],labels=[{'at':'@ten','text':'ten official inaugural balls','caps':True},{'at':'@hotels','text':'hotels and convention halls','tone':'yellow'}])
sc(7,set='ninth_street',actors=[A('pack:senator',620,'worried'),A('pack:congressman',900,'worried',facing=-1),A('pack:senator',1180,'worried',facing=-1),A('pack:congressman',1460,'worried',facing=-1)],labels=[{'at':'@fifteen','text':'fifteen senior Republicans','tone':'red'},{'at':'@balls','text':'while the balls raged'}])
S[8]=dict(S[8],duotone='sepia',vignette=True,push=0.02,out='whip')
sc(9,set='caucus_dinner',actors=[GING(),LUNTZ(face='happy',keys=[{'at':'@organized','pose':'point'}]),CANT()],labels=[{'at':'@Frank','text':'Frank Luntz','actor':1},{'at':'@pollster','text':'Republican strategist and pollster'}])
S[11]=dict(S[11],duotone='ink',vignette=True)
st(14,{'kind':'prop','prop':'clock','at':'@The','label':'the dinner lasted nearly four hours'})
st(16,{'kind':'newspaper','at':'@obituaries','headline':'obituaries for the Republican Party','caption':'commentators and political scientists','dateline':'2009'})
sc(18,set='caucus_dinner',actors=[GING(face='worried',actions=[{'at':'@debated','do':'argue','with':1,'x':960}]),LUNTZ(face='worried'),CANT(face='worried'),KYL(face='worried')],labels=[{'at':'@two','text':'two hours of debate'},{'at':'@brought','text':'what had brought them here','tone':'red'}])
sc(19,set='caucus_dinner',actors=[GING(face='angry',keys=[{'at':'@spoke','pose':'point'}]),LUNTZ(),CANT(),KYL()],labels=[{'at':'@Newt','text':'Newt Gingrich','actor':0},{'at':'@Then','text':'the conversation shifted to strategy'}])
S[20]=dict(S[20],duotone='ink',vignette=True,grain=True)
sc(23,set='caucus_dinner',actors=[A('pack:congressman',720,'smug',keys=[{'at':'@Young','pose':'hips'}]),A('pack:congressman',1100,'smug',facing=-1),A('pack:congressman',1480,'smug',facing=-1)],labels=[{'at':'@Cantor,','text':'Eric Cantor','actor':0},{'at':'@Ryan,','text':'Paul Ryan','actor':1},{'at':'@McCarthy,','text':'Kevin McCarthy','actor':2}])
sc(24,set='oval',actors=[A('obama',1180,keys=[{'at':'@worked','pose':'hold'}],facing=-1,actions=[{'at':'@bills','do':'handshake','with':1,'x':800}]),A('pack:congressman',740,'happy')],labels=[{'at':'@reality','text':'a stark political reality','tone':'red'},{'at':'@bills','text':'co-sponsored his bills'}])
sc(25,set='whitehouse',actors=[A('obama',1080,'happy',keys=[{'at':'@unifying','pose':'wave'}]),A('pack:aide_with_folder',1480,facing=-1)],labels=[{'at':'@bipartisan','text':'bipartisan legislation'},{'at':'@unifying','text':'a unifying leader','tone':'green'}],camera={'move':'push','amount':0.07})
st(29,{'kind':'prop','prop':'stopwatch','at':'@legislative','label':'the legislative process would drag out'},pills=[{'text':'Bipartisanship would fail','at':'@Bipartisanship'}])
sc(30,set='main_street',actors=[A('pack:voter_old',700,'angry',keys=[{'at':'@frustrated','pose':'hips'}]),A('pack:worker_blue_collar',1040,'angry',facing=-1,keys=[{'at':'@dysfunction','pose':'point'}]),A('pack:voter_young',1380,'angry',facing=-1)],labels=[{'at':'@voters','text':'voters'},{'at':'@dysfunction','text':'government dysfunction','tone':'yellow'},{'at':'@punish','text':'punish the party in the White House','tone':'red'}])
sc(32,set='livingroom',actors=[A('pack:retiree',760,'happy',keys=[{'at':'@Limbaugh','pose':'cheer'}]),A('pack:worker_blue_collar',1160,'happy',facing=-1)],labels=[{'at':'@Limbaugh','text':'Rush Limbaugh'},{'at':'@twenty','text':'twenty million loyal listeners','tone':'blue'}],props=[{'prop':'radio','x':960,'y':760,'scale':0.8,'at':'@Over'}])
sc(34,set='livingroom',actors=[A('pack:retiree',760,'angry',keys=[{'at':'@hope','pose':'point'}]),A('pack:voter_old',1160,'angry',facing=-1)],labels=[{'at':'@hope','text':'"I hope he fails"','tone':'red'}])
sc(36,set='house_floor',actors=[A('pack:congressman',760,'worried',keys=[{'at':'@wavered','pose':'shrug'}]),A('pack:congresswoman',1160,'worried',facing=-1,keys=[{'at':'@compromise','pose':'hips'}])],labels=[{'at':'@lawmakers','text':'lawmakers','actor':0},{'at':'@sought','text':'sought compromise','tone':'yellow'}],out='whip')
sc(40,set='hill_office',actors=[A('pack:senator',860,keys=[{'at':'@challenge','pose':'point'}]),A('pack:aide_with_folder',1320,facing=-1)],labels=[{'at':'@Jon','text':'Jon Kyl','actor':0},{'at':'@First','text':'First: an aggressive challenge'}])
sc(45,set='caucus_dinner',actors=[GING(),LUNTZ(face='angry',keys=[{'at':'@pushed','pose':'point'}]),CANT(),KYL()],labels=[{'at':'@Frank','text':'Frank Luntz','actor':1},{'at':'@secret','text':'a secret conspiracy','tone':'red'}])
sc(46,set='caucus_dinner',actors=[GING(face='worried'),LUNTZ(face='worried'),CANT(face='worried',keys=[{'at':'@candid','pose':'shrug'}])],labels=[{'at':'@candid','text':'a candid discussion','tone':'yellow'},{'at':'@shell','text':'shell-shocked lawmakers'},{'at':'@minority','text':'a minority party'}])
sc(48,set='ninth_street',actors=[A('pack:congressman',720,facing=None),A('pack:senator',1000,facing=-1),A('pack:congressman',1280,facing=-1)],labels=[{'at':'@Caucus','text':'The Caucus Room'},{'at':'@freezing','text':'the freezing Washington night','tone':'blue'},{'at':'@blueprint','text':'a clear blueprint','tone':'yellow'}],out='whip')
sc(49,set='oval',actors=[A('obama',960,'happy',keys=[{'at':'@mandate','pose':'hold'}]),A('pack:aide_with_folder',1400,facing=-1)],labels=[{'at':'@mandate','text':'a mandate'},{'at':'@bridge','text':'bridge the partisan divide','tone':'yellow'}],camera={'move':'push','amount':0.07})
st(50,{'kind':'prop','prop':'calendar_page','at':'@seven','label':'seven days until he found out the divide had hardened'},stamps=[{'text':'concrete','at':'@concrete'}])
d['until']='On the morning of January'
json.dump(d,open(P,'w',encoding='utf8'),ensure_ascii=False,indent=1)
