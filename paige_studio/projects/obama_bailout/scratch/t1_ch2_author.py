"""Append Chapter 2 from voiced words, using existing history templates only."""
import json,textwrap
from pathlib import Path
P=Path(__file__).resolve().parents[1]; p=P/'beats.json'; source=p.read_text(encoding='utf8'); d=json.loads(source)
assert len(d['shots'])==121,'Chapter 2 is already appended or the baseline changed.'
(P/'scratch/t1_ch2_baseline.json').write_text(json.dumps(d,ensure_ascii=False))
R=[]
room=dict(kind='interior',accent='window',wall='#d9d4c6',rug='#647889',fg=[dict(kind='drape',side='left')])
gym=dict(kind='interior',accent='gym',wall='#d9d4c6',rug='#8c6a4a')
def add(start,template,**kw):
    x={'from':start,'template':template,**kw}; R.append(x); return x
def studio(start,kind,anchor,**kw):
    return add(start,'studio',exhibits=[dict(kind=kind,at='@'+anchor,**kw)])
def word(start,text,at=None,tone='ink'):
    return studio(start,'word',at or text,text=text,tone=tone)
def doc(start,head,at=None,lines=None):
    return studio(start,'document',at or head,look='paper',heading=head,lines=lines or [])
def fact(start,text,at=None):
    return add(start,'card',kind='fact',text='\n'.join(textwrap.wrap(text,29)),at='@'+(at or text))
def count(start,n,anchor,label,suffix='',prefix=''):
    return studio(start,'count',anchor,value=n,label=label,suffix=suffix,prefix=prefix)
def scene(start,text,at=None,prop=None,face='neutral',gag=False,crowd=False,set_=None):
    x=add(start,'scene',set=set_ or room,labels=[dict(text=text,at='@'+(at or text),x=960,y=180,size=56)])
    if crowd: x['crowd']=dict(look='voter',count=7,x0=400,x1=1660,keys=[dict(at='@'+(at or text),pose='cheer' if face=='happy' else 'hips',face=face)])
    else: x['actors']=[dict(look='staffer',x=760,face=face),dict(look='staffer_f',x=1160,face=face,facing=-1)]
    if prop: x['props']=[dict(prop=prop,x=1460,y=690,scale=.65,at='@'+(at or text))]
    if gag: x['gag']=True
    return x
def loc(start,label,lon,lat,at=None):
    return add(start,'map',terrain='us',host=True,view={'from':dict(center=[-82 if lon>-90 else max(-112,lon),lat-1],width=32)},pins=[dict(place=[lon,lat],label=label,at='@'+(at or label),side='left' if lon>-90 else 'right')])
def photo(start,file,caption,at=None):
    return add(start,'card',kind='photo',file='assets/fit/'+file+'_1920.jpg',caption=caption,at='@'+(at or caption))
def date(x,anchor,new,old='2008'):
    x['spotlight']={'at':'@'+anchor,'from':old,'to':new}; return x

add('By August 2008','chapter',chapters=['Iowa','Maverick','Panic','Victory','Pact','Battle','Spark'],index=1,title='The Maverick & The Populist Bomb')
photo('Republican nominee','john_mccain_portrait_2008','John McCain','John McCain')
count('McCain was seventy-two',72,'seventy-two','years old',suffix=' years')
photo('a former naval aviator','mccain_vietnam_pow_photo','a former naval aviator','naval aviator')['note']='Existing index: returning POW interview, 24 April 1974. Illustrates McCain’s naval service, not a picture inside a North Vietnamese prison.'
fact('who had spent','five and a half years','five and a half')['note']='North Vietnam is outside the existing US terrain; drawn text substitute. Map terrain wanted; no download.'
count('He had served',25,'twenty-five','Congress',suffix=' years')
scene('But conservative activists','never trusted him','never trusted',face='worried',prop='question')
doc('He had broken','finance reform','campaign finance reform',lines=['immigration','tax cuts'])
fact('Worse President','very unpopular','very unpopular')
scene('dragging down','the Republican ticket','Republican ticket',prop='ballot_box',gag=True,face='worried')
doc("McCain's chief strategists",'Steve Schmidt','Steve Schmidt',lines=['Rick Davis'])
fact('believed a conventional','would lose','would lose')
scene('They needed','a bold move','bold move',prop='tv_camera',face='worried')
doc('McCain wanted','Joe Lieberman','Joe Lieberman')
loc('the former Democratic senator','Connecticut',-72.7,41.6)
doc('or Tom Ridge','Tom Ridge','Tom Ridge',lines=['Pennsylvania'])
fact('Both men supported','abortion rights','abortion rights')
scene('Senior party leaders','a walkout','walkout',face='angry',crowd=True)
word('With days left','the convention','convention')
photo('the campaign turned','sarah_palin_governor_portrait_2008','Sarah Palin','Sarah Palin')
doc('the 44 -year -old','Alaska','Alaska')['note']='The existing terrain does not cover Alaska. Drawn label substitute; Alaska terrain wanted, no downloads.'
count('Palin had been',2,'less than two years','governor',suffix=' years')['pills']=[dict(text='less than',at='@less than two years',x=1200,y=790)]
fact('The vetting process','less than five days','less than five days')
scene('Campaign lawyers','hasty interviews','hasty interviews',prop='briefcase',face='worried')
count('They saw an energetic',80,'eighty percent','approval rating',suffix='%')
scene('an outsider','the oil companies','oil companies',prop='briefcase',face='angry')
date(loc('On August 29','Dayton, Ohio',-84.19,39.76,at='Dayton'),'August 29','August 29, 2008','August 28, 2008')
count('before fifteen thousand',15000,'fifteen thousand','supporters')
doc('He introduced','Sarah Palin','Sarah Palin',lines=['running mate'])
scene('The base caught','caught fire','caught fire',prop='microphone',face='happy',crowd=True,gag=True)
count('The campaign reported',7,'seven million','online',prefix='$',suffix=' million')['pills']=[dict(text='the first twenty-four hours',at='@first twenty-four hours',x=1200,y=820)]
fact("Palin didn't speak",'a Washington politician','Washington politician')
scene('She talked about','hunting moose','hunting moose',crowd=True)
count('packing lunches',5,'five children','children')
word('and being a hockey mom','a hockey mom','hockey mom')
scene('She ridiculed','national reporters','national reporters',prop='tv_camera',face='angry')
date(loc('Five days later','St. Paul, Minnesota',-93.09,44.95,at='St. Paul'),'September 3','September 3, 2008','August 29, 2008')
doc('Speechwriter Matthew','Matthew Scully','Matthew Scully')
count('Over thirty-seven million',37,'thirty-seven million','live television',suffix=' million')['pills']=[dict(text='Over',at='@Over thirty-seven million',x=1200,y=790)]
count('nearly matching',38,'thirty-eight million','Obama in Denver',suffix=' million')
fact('Palin went directly',"Obama's credentials","Obama's credentials")
doc('I guess','a small-town mayor','small town mayor')
fact('is sort of like','a community organizer','community organizer')
word('except that you','responsibilities','actual responsibilities')
photo('The arena erupted','sarah_palin_rnc_speech_2008','The arena erupted','arena')['note']='Existing public-domain RNC greeting photograph. Broad convention context, not asserted to be the precise quoted speech moment.'
scene('Delegates stood','Drill, baby, drill','Drill baby drill',crowd=True,face='happy',set_=gym)
word('Palin quickly','larger crowds','crowds larger')
scene('At her events','populist','populist',crowd=True,face='angry')
date(doc('In early October','October','October'),'October','October 2008','September 3, 2008')
fact('she told a rally','palling around with terrorists','palling around with terrorists')['note']='Script [S8], quotation attributed to Sarah Palin; not a factual assertion about Obama.'
doc('pointing to 1960s','Bill Ayers','Bill Ayers')
scene('She drew a sharp','a sharp line','sharp line',prop='question',gag=True,face='angry')
studio('talking about','compare','pro -America',panels=[dict(title='pro-America',lines=[],colour='#c8372b'),dict(title='liberal cities',lines=[],colour='#2f7bb9')])
scene('Reporters traveling','shouts from the crowd','shouts',prop='microphone',face='angry',crowd=True)
doc("When Obama's name",'Traitor!','Traitor',lines=['Off with his head!'])['note']='Script [S8]: audience shouts, not the narrator’s description of Obama.'
scene('Inside campaign headquarters','Steve Schmidt grew alarmed','Steve Schmidt',face='worried')['actors']=[]
word('The campaign had unleashed','populist fury','populist fury',tone='red')
scene('Television interviews','national policy','national policy',prop='tv_camera',face='worried')
doc('In a broadcast interview','Katie Couric','Katie Couric')
studio('Palin could not name','prop','newspaper',prop='newspaper',label='newspaper')['poses']=[dict(at='@could not name',pose='shrug')]
fact('and struggled to cite','Roe v. Wade','Roe v Wade')
date(loc('Yet on October 2','St. Louis',-90.2,38.63,at='St. Louis'),'October 2','October 2, 2008','October 2008')
doc('Moderated by Gwen','Gwen Ifill','Gwen Ifill')
count('seventy million',70,'seventy million','Americans tuned in',suffix=' million')
fact('making it the most','vice-presidential debate','vice presidential debate')
scene('Palin bypassed','policy questions','policy questions',prop='question',face='happy',gag=True)
studio('looking into the camera','prop','camera',prop='tv_camera',label='winking')
fact("Say it ain't", "Say it ain't so, Joe", "Say it ain't so Joe")
scene('The performance','the grassroots','grassroots',crowd=True,face='happy')
doc('John McCain was','the Senate','Senate')
fact('He believed politics','honorable opponents','honorable opponents')
word('over defense policy','tax rates','tax rates')
date(loc('The collision between', 'Lakeville, Minnesota',-93.24,44.65,at='Lakeville'),'October 10','October 10, 2008','October 2, 2008')
scene('McCain was taking','an audience of supporters','audience',crowd=True,set_=gym)
doc('A man stood','the microphone','microphone')
fact('and said he was terrified','terrified','terrified')
studio('McCain took the microphone and answered','prop','microphone',prop='microphone',label='answered')
fact('I have to tell you','Senator Obama','Senator Obama')
doc('is a a decent person','a decent person','decent person')
fact('and a person that you','do not have to be scared','do not have to be scared')
word('as President of','United States','United States')
scene('The crowd booed','booed','booed',crowd=True,face='angry',set_=gym)
fact('His own loyal','defending his rival','defending his rival')
doc('Moments later','Gayle Quinnell','Gayle Quinnell')
scene('She shook her head','her head','shook her head',prop='microphone',set_=gym)['actors']=[]
fact('I can’t trust Obama','I can’t trust Obama','I can’t trust Obama')['note']='Script [S8]: quotation attributed to Gayle Quinnell. No stand-in actor depicts her.'
doc('I have read about','he’s an Arab','he’s an Arab')['note']='Script [S8]: audience claim contradicted immediately by McCain. Not a factual claim about Obama.'
scene('McCain shook his head','the microphone back','microphone back',prop='microphone',set_=gym)['actors']=[]
word('No ma’am','No, ma’am','No ma’am',tone='red')
fact('He’s a decent family man','a decent family man','decent family man')
doc('a citizen that I','disagreements','disagreements',lines=['fundamental issues'])
fact('And that’s what','this campaign','this campaign')
word('The national press','decency','decency',tone='blue')
scene('But many conservative','furious','furious',crowd=True,face='angry',set_=gym)
doc('They felt McCain','weak','weak',lines=['refused to fight'])
fact('Lakeville proved','moved past John McCain','moved past John McCain')
scene('Sarah Palin had tapped','grassroots anger','grassroots anger',crowd=True,face='angry',set_=gym)
word('that had little use','Senate decorum','Senate decorum')
fact('Yet while politics','town halls','town halls')
loc('Wall Street was already','Wall Street',-74.01,40.71,at='Wall Street')['gag']=True
R[-1]['events']=[dict(at='@free fall',place=[-82,44.2],kind='say',text='free fall')]

# Keep the prior chapter bytes unchanged; only extend its end phrase.
tail=source.rfind('\n  ]')
out=source[:tail]+',\n\n'+',\n\n'.join('    '+json.dumps(x,ensure_ascii=False) for x in R)+source[tail:]
out=out.replace('"until": "hit subscribe"','"until": "already in free fall"',1)
p.write_text(out,encoding='utf8')
print(f'Appended {len(R)} Chapter 2 shots; total {len(d["shots"])+len(R)}.')
