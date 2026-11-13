import json
from pathlib import Path
P=Path(__file__).resolve().parents[1];p=P/'beats.json';s=p.read_text(encoding='utf8');d=json.loads(s);r=d['shots'];b={x['from']:x for x in r[121:]}
b['or Tom Ridge']['from']='Tom Ridge'
b['With days left']['exhibits'][0].update(text='days',at='@days left')
b['looking into the camera']['pills'][0]['y']=930
x=b['John McCain was'];x['exhibits'][0].update(heading='John McCain',at='@John McCain');x['pills']=[dict(text='the Senate',at='@Senate',x=1200,y=830)]
x=b['A man stood'];x['exhibits']=[dict(kind='prop',prop='microphone',at='@microphone')]
prefix=s[:s.rfind('\n',0,s.index('"By August 2008"'))+1]
p.write_text(prefix+',\n\n'.join('    '+json.dumps(x,ensure_ascii=False) for x in r[121:])+'\n  ]\n}\n',encoding='utf8')
print('Fixed Connecticut lettering, short headings and camera/pill overlap.')
