import json
from pathlib import Path
P=Path(__file__).resolve().parents[1]; p=P/'beats.json'; s=p.read_text(encoding='utf8'); d=json.loads(s); r=d['shots']; b={x['from']:x for x in r[121:]}
def remove(start): r.remove(b[start])
b['And that’s what']['at']='@this campaign’s'
remove('who had spent')
b['a former naval aviator']['note']+=' North Vietnam lies outside the available terrain; no locator can be supplied without a new asset.'
# Keep the place name on a map while allowing its lettering to finish.
x=b['the former Democratic senator']; x['from']='McCain wanted'; x['labels']=[dict(at='@Joe Lieberman',place=[-82,45],text='Joe Lieberman',size=48)]; remove('McCain wanted')
remove('the 44 -year -old')
b['the campaign turned']['note']='Existing public-domain Palin photograph. Alaska lies outside the available terrain; map asset wanted.'
x=b['She talked about']; x['labels']=[dict(text='hunting moose',at='@hunting moose',x=960,y=180),dict(text='five children',at='@five children',x=960,y=290),dict(text='a hockey mom',at='@hockey mom',x=960,y=400)]; remove('packing lunches');remove('and being a hockey mom')
x=b['I guess']; x['exhibits'][0].update(heading='mayor',at='@small town mayor'); x['pills']=[dict(text='community organizer',at='@community organizer',x=1200,y=830)];remove('is sort of like')
x=b['she told a rally']; x['from']='In early October';x['spotlight']=b['In early October']['spotlight']; remove('In early October')
x=b['looking into the camera']; x['exhibits'][0]['label']='camera';x['pills']=[dict(text="Say it ain't so, Joe",at="@Say it ain't so Joe",x=1200,y=830)]; x['poses']=[dict(at='@winking',pose='up')];x['gag']=True;remove("Say it ain't")
x=b['seventy million'];x['from']='Moderated by Gwen';x['pills']=[dict(text='Gwen Ifill',at='@Gwen Ifill',x=1200,y=830)];remove('Moderated by Gwen')
x=b['is a a decent person']; x['from']='I have to tell you';x['exhibits'][0].update(heading='Senator Obama',at='@Senator Obama');x['pills']=[dict(text='a decent person',at='@decent person',x=1200,y=830)];remove('I have to tell you')
remove('as President of')
x=b['I have read about']; x['from']='I can’t trust Obama';x['exhibits'][0].update(heading='can’t trust',at='@can’t trust',lines=[]);x['pills']=[dict(text='he’s an Arab',at='@he’s an Arab',x=1200,y=830)];remove('I can’t trust Obama')
x=b['No ma’am']; x['pills']=[dict(text='a decent family man',at='@decent family man',x=1200,y=830)];remove('He’s a decent family man')
x=b['Sarah Palin had tapped'];x['labels'].append(dict(text='Senate decorum',at='@Senate decorum',x=960,y=290));remove('that had little use')
x=b['Wall Street was already'];x['from']='Yet while politics';x['labels']=[dict(at='@town halls',place=[-82,46],text='town halls',size=48)];remove('Yet while politics')
# Split the long chronological lead-in before the Lakeville location.
x=b['The collision between']; idx=r.index(x);x['from']='arrived on October 10';r.insert(idx,dict({'from':'The collision between','template':'studio','exhibits':[dict(kind='word',text='old-school',at='@old school worldview')]}))
x=b['McCain shook his head'];x['gag']=True;x['props'][0]['move']=dict(at='@microphone back',x=1000,speed=500);x['stamps']=[dict(text='cut her off',at='@cut her off',x=1400,y=820)]
# Keep all paper headings short and script-only.
b['He had broken']['exhibits'][0].update(heading='reform',at='@campaign finance reform')
b['except that you']['exhibits'][0].update(text='responsibilities',at='@actual responsibilities')
b['Palin quickly']['exhibits'][0].update(text='crowds',at='@crowds larger')
b['Inside campaign headquarters']['labels'][0].update(text='alarmed',at='@alarmed')
b['and a person that you']['text']='do not have to be scared';b['and a person that you']['at']='@do not have to be scared'
b['a citizen that I']['exhibits'][0].update(heading='issues',at='@disagreements',lines=['fundamental issues'])
b['Palin had been']['exhibits'][0]['label']='governor'
prefix=s[:s.rfind('\n',0,s.index('"By August 2008"'))+1]
p.write_text(prefix+',\n\n'.join('    '+json.dumps(x,ensure_ascii=False) for x in r[121:])+'\n  ]\n}\n',encoding='utf8')
print('Chapter 2 refined:',len(r)-121,'new shots')
