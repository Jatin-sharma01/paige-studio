"""Final text-fitting pass; all replacement wording is verbatim from script.final.md."""
import json,textwrap
from pathlib import Path
P=Path(__file__).resolve().parents[1]; p=P/'beats.json'
s=p.read_text(encoding='utf8'); d=json.loads(s); rows=d['shots']; b={r['from']:r for r in rows[27:]}
def exhibit(start,**kw): b[start]['exhibits'][0].update(kw)
exhibit('Before Iowa',lines=['Black voters','Hillary Clinton'])
exhibit('The Iowa result',text='broke that belief')
exhibit('His message was simple',text='simple',at='@simple')
exhibit('Its pastor',heading='Wright',at='@Wright')
exhibit("The title of Obama's book",heading='Audacity',at='@Audacity',lines=['of Hope'])
exhibit('He told his congregation',heading='He told',at='@He told',lines=['his congregation'])
exhibit('He said American',lines=['foreign policy','September 11'])
exhibit('God damn America',heading='God damn America',lines=['for treating','our citizens','as less than human'])
exhibit('He decided to answer',text='speech on race',at='@speech on race')
exhibit('But he refused',heading='family member',at='@family member')
exhibit('He described the anger',heading='communities')
exhibit('Jim Crow laws',lines=['housing loans'])
exhibit('When those families',heading='affirmative',at='@affirmative action',lines=['action'])
exhibit('The speech steadied',text='steadied',at='@steadied')
exhibit('Wright mocked',heading='Wright',at='@Wright',lines=['mocked the media'])
exhibit('publicly severing',heading='Wright',at='@Wright',lines=['severing his ties'])
exhibit('why working',text='small towns',at='@small Pennsylvania towns')
exhibit('or antipathy',text='antipathy',at='@antipathy')
exhibit('The tape leaked',heading='The tape',at='@The tape',lines=['two weeks before','the Pennsylvania','primary'])
exhibit('Hillary Clinton seized',lines=['elitist','out of touch'])
exhibit('Moderated by',heading='Moderated',at='@Moderated',lines=['Charles Gibson','George Stephanopoulos'])
exhibit('The debate drew',heading='controversies',at='@controversies',lines=['the housing meltdown'])
exhibit('But as the summer ended',heading='panic',at='@financial panic',lines=['financial'])
# Separate the two online check figures so one counter never covers another.
exhibit('mostly through online',value=25,prefix='$',label='online checks',at='@twenty-five')
b['mostly through online']['exhibits']=b['mostly through online']['exhibits'][:1]
b['mostly through online']['pills']=[dict(text='fifty dollars',at='@fifty',x=1200,y=830)]
# Replace three-in-a-row studio runs with an existing card or scene.
x=b['John McCain attacked']; x.clear(); x.update({'from':'John McCain attacked','template':'card','kind':'fact','text':'John McCain','at':'@John McCain'})
x=b['but it proved']; x.clear(); x.update({'from':'but it proved','template':'scene','set':dict(kind='interior',accent='window'), 'actors':[dict(look='voter',x=760,face='angry'),dict(look='voter_f',x=1160,face='angry',facing=-1)],'labels':[dict(text='cultural combat',at='@cultural combat',x=960,y=180)],'gag':True})
x=b['If you want more']; x.clear(); x.update({'from':'If you want more','template':'scene','set':dict(kind='interior',accent='window'),'props':[dict(prop='banknote',x=1200,y=600,scale=1,at='@finance')],'labels':[dict(text='American power and finance',at='@American power',x=960,y=180)]})
b['Then he did something']['gag']=True
# Eastern labels extend left; western labels extend right. Keep views inside US terrain.
for r in rows[27:]:
    if r['template']=='map':
        pin=r['pins'][0]; lon,lat=pin['place']; width=r['view']['from']['width']
        cx=max(-128+width/2,min(-64-width/2,lon))
        if lon>-90: cx=-82; pin['side']='left'
        r['view']['from']['center']=[cx,lat-1]
        # Stationary labels have generous top margins and avoid the host corner.
        for l in r.get('labels',[]): l['place']=[cx,lat+3.5]
    if r.get('kind')=='fact': r['text']='\n'.join(textwrap.wrap(r['text'],width=29,break_long_words=False))
    # Script nouns in count labels stay readable in the exhibit width.
    for e in r.get('exhibits',[]):
        if e['kind']=='count' and e.get('label')=='symbolic controversies': e['label']='controversies'
        if e['kind']=='prop' and len(e.get('label',''))>22: e['label']='lapel pin'
        if e['kind']=='icons':
            for it in e['items']:
                if len(it.get('label',''))>22: it['label']='television cameras' if it['prop']=='tv_camera' else 'jobs'
prefix=s[:s.rfind('\n',0,s.index('"Before Iowa"'))+1]
p.write_text(prefix+',\n\n'.join('    '+json.dumps(r,ensure_ascii=False) for r in rows[27:])+'\n  ]\n}\n',encoding='utf8')
print('Fitted text and map labels; kept opening rows unchanged.')
