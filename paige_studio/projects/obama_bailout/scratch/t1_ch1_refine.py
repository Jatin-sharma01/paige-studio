"""Apply chapter-1 staging and pacing corrections without touching opening rows."""
import json
from pathlib import Path
P=Path(__file__).resolve().parents[1]
p=P/'beats.json'
s=p.read_text(encoding='utf-8'); d=json.loads(s)
r=d['shots']; by={x['from']:x for x in r[27:]}
office=dict(kind='interior',accent='window',wall='#d9d4c6',rug='#647889',fg=[dict(kind='drape',side='left')])
def convert(start,kind='scene',prop=None,gag=False,actor=None):
    x=by[start]; e=x.get('exhibits',[{}])[0]
    label=e.get('text',e.get('heading',e.get('label','')))
    at=e.get('at','@'+start)
    keep={k:x[k] for k in ('from','note','spotlight') if k in x}
    if kind=='card':
        x.clear(); x.update(keep,template='card',kind='fact',text=label,at=at)
    else:
        x.clear(); x.update(keep,template='scene',set=office,
            actors=[dict(look=actor or 'voter',x=760),dict(look='voter_f',x=1160)],
            labels=[dict(text=label,at=at,x=960,y=180,size=54)])
        if prop: x['props']=[dict(prop=prop,x=1450,y=660,scale=.6,at=at)]
    if gag: x['gag']=True

convert('That broke',prop='banknote',gag=True)
by['That broke']['stamps']=[dict(text='broke',at='@broke',x=1400,y=820)]
convert('were an illusion',kind='card')
convert('came directly',kind='card')
convert('had manufactured',kind='card')
# Keep attribution in both adjacent claim shots.
by['had manufactured']['sub']='He told his congregation'
convert('For four years',prop='question')
by['For four years']['labels'].insert(0,dict(text='For four years',at='@For four years',x=960,y=290))
convert('Obama refused',kind='card')
convert('Then he did something',prop='question')
convert('rooted in centuries',kind='card')
convert('and their pensions vanish',prop='briefcase',gag=True,actor='worker')
by['and their pensions vanish']['stamps']=[dict(text='vanish',at='@vanish',x=1420,y=800)]
convert('and accused the Obama',kind='card')
convert('and expressing outrage',kind='card')
convert('Obama said',kind='card')
by['Obama said']['text']='jobs had been gone for twenty-five years'
convert('or anti -immigrant',kind='card')
by['or anti -immigrant']['sub']='anti-trade sentiment'
convert('Stephanopoulos pressed',kind='card')
convert('Obama lost',kind='card')
by['Obama lost']['text']='lost the Pennsylvania primary by ten points'
convert('On June 3',prop='ballot_box',actor='voter')
# No new CC photographs: this template has no credit slot and on-screen wording is script-only.
x=by['Hillary Clinton seized']; x.clear(); x.update({'from':'Hillary Clinton seized','template':'studio','exhibits':[dict(kind='document',look='paper',heading='Hillary Clinton',lines=['elitist and out of touch'],at='@Hillary Clinton')]})
x=by['to watch him accept']; x.clear(); x.update({'from':'to watch him accept','template':'scene','set':'grant_park','crowd':dict(look='voter',count=8,x0=420,x1=1660,keys=[dict(at='@accept the nomination',pose='cheer')]),'labels':[dict(text='accept the nomination',at='@accept the nomination',x=960,y=180)]})
# Split map lead-ins at sentence/clause boundaries so places arrive without a long empty hold.
def before(start,newstart,newrow):
    x=by[start]; idx=r.index(x); r.insert(idx,newrow); x['from']=newstart
before('He decided to answer','He checked into',dict({'from':'He decided to answer','template':'studio','exhibits':[dict(kind='word',text='a major speech on race',at='@speech on race')]}))
by['He decided to answer']['labels']=[dict(at='@Sheraton Society Hill hotel',place=[-75.16,43.9],text='Sheraton Society Hill hotel',size=44)]
before('On April 16','Obama and Clinton met',dict({'from':'On April 16','template':'studio','spotlight':by['On April 16'].pop('spotlight'),'exhibits':[dict(kind='word',text='April 16, 2008',at='@April 16')]}))
by['On April 16']['labels']=[dict(at='@debate stage',place=[-75.15,43.9],text='a debate stage')]
before('On August 28','eighty-four thousand',dict({'from':'On August 28','template':'studio','spotlight':by['On August 28'].pop('spotlight'),'exhibits':[dict(kind='word',text='August 28, 2008',at='@August 28')]}))
by['On August 28']['labels']=[dict(at='@eighty-four thousand',place=[-104.99,43.6],text='eighty-four thousand people',size=48)]
by['Mayhill Fowler']['exhibits'][0]['lines']=[]
by['Mayhill Fowler']['pills']=[dict(text='the Huffington Post',at='@Huffington Post',x=1230,y=830),dict(text='recorded his response',at='@recorded his response',x=1230,y=930)]
# Put metaphors on an actual named prop rather than merely flagging text as a gag.
x=by['why working']; x.update(gag=True); x['poses']=[dict(at='@hard to win over',pose='shrug')]
x=by['and his failure']; x.update(gag=True); x['poses']=[dict(at='@failure',pose='think')]
# Reuse one neutral room instead of implying campaign headquarters was in the Oval Office.
for x in r[27:]:
    if x.get('set')=='oval': x['set']=office
prefix=s[:s.rfind('\n',0,s.index('"Before Iowa"'))+1]
# Preserve all original 27 rows verbatim, serialize only the appended rows.
p.write_text(prefix+',\n\n'.join('    '+json.dumps(x,ensure_ascii=False) for x in r[27:])+'\n  ]\n}\n',encoding='utf-8')
print('Refined appended shots:',len(r)-27)
