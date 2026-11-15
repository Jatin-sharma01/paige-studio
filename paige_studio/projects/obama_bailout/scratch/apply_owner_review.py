"""Apply the owner's numbered review notes without changing the voiced wording."""
import json
from pathlib import Path
P=Path(__file__).resolve().parents[1]; p=P/'beats.json'; original=p.read_text(encoding='utf8'); d=json.loads(original); r=d['shots']
backup=P/'review/before_owner_review.beats.json'
if backup.exists():raise SystemExit('Review corrections already applied; do not run twice.')
backup.write_text(original,encoding='utf8')
# Keep the same 207 shot numbers so the owner's notes remain easy to locate.
r[3]['exhibits'][0].update(instant=True,label='')
r[4]['from']='90';r[4]['exhibits'][0].update(instant=True,label='');r[4]['brows']=[dict(at='@90',brows='up')]
r[5].update({'from':'The two men','labels':[dict(at='@different visions',x=960,y=180,text='very different visions')]})
r[5].pop('aside',None)
for a in r[5]['actors']:a.pop('keys',None)
# The short chapter scroll borrows the end of the closing question and its pause.
r[16]['from']='armchair The dream'
r[15]['labels'][0]['at']='@Donald Trump'
r[7]['vivid']=True
r[7]['crowd'].update(count=6,x0=780,x1=1780)
r[7]['crowd']['keys']=[dict(at='@Thousands',pose='cheer',face='happy')]
r[8]['vivid']=True
r[8]['actors'][0].update(x=900,scale=1.15,pose='idle',face='sad')
r[8]['actors'][1].update(x=1400,scale=1.15,pose='idle',face='sad')
r[8]['actors'][0]['keys']=[dict(at='@wept',pose='shrug')]
r[10]['vivid']=True
r[10]['actors'][0].update(back=False,scale=1.15)
r[10]['actors'][0].pop('talk',None)
r[10]['crowd'].update(count=5,x0=1000,x1=1800)
r[14]['vivid']=True;r[14]['crowd'].update(count=6,x0=780,x1=1780)
r[14]['labels']=[dict(at='@crowds cheering',x=1250,y=170,text='crowds cheering'),dict(at='@national unity',x=1250,y=270,text='national unity',tone='yellow')]
# A developed donor/campaign metaphor, not a likeness of a named real person.
r[36]=dict({'from':'That broke','template':'scene','gag':True,
 'set':dict(kind='interior',accent='window',wall='#e4effb',rug='#176bb4',fg=[dict(kind='drape',side='left'),dict(kind='crate',side='right')]),
 'actors':[dict(look='staffer',x=710,side=True,pose='hold',keys=[dict(at='@broke',face='shocked',pose='shrug')]),dict(look='staffer_f',x=1180,facing=-1,side=True,face='happy',keys=[dict(at='@primary politics',pose='point')])],
 'props':[dict(prop='briefcase',x=520,y=850,scale=.65,at='@That'),dict(prop='banknote',x=850,y=650,scale=.8,at='@broke',move=dict(at='@broke',x=1420,speed=360))],
 'labels':[dict(text='big donors',at='@big donors',x=710,y=210),dict(text='primary politics',at='@primary politics',x=1200,y=310)],
 'stamps':[dict(text='broke',at='@broke',x=1400,y=840)],
 'note':'Owner review of shot 37: modern suits, three-quarter reactions, detailed room and money leaving the donor’s grip. Visual metaphor only.'})
r[40].update({'from':'Washington consultants','text':'Washington consultants','at':'@Washington consultants'})
# Years mentioned in biographical context stay with the subject, rather than
# throwing the whole timeline back to that date and then zooming into a corner.
for i,x in enumerate(r):
    sp=x.pop('spotlight',None)
    if sp:
        if i==44:
            x.pop('date',None);x['pills']=[dict(text='1992',at='@1992',x=1200,y=830)]
        elif i==47:
            x.pop('date',None)
            x.clear();x.update({'from':'came directly','template':'studio','exhibits':[dict(kind='document',look='paper',heading='a sermon',at='@sermon')],'pills':[dict(text='1990',at='@1990',x=1200,y=830)]})
        elif i==48:
            x['date']='March 2008'
        else:x['date']=sp['to']
p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print('Applied review notes; kept 207 shots; removed all top-left spotlight moves.')
