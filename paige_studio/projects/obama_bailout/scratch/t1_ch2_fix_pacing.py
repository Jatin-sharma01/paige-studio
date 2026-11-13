import json
from pathlib import Path
P=Path(__file__).resolve().parents[1]; p=P/'beats.json';s=p.read_text(encoding='utf8');d=json.loads(s);r=d['shots'];b={x['from']:x for x in r[121:]}
b['On August 29']['labels']=[dict(at='@Nutter Center',place=[-82,43.7],text='Nutter Center',size=48)]
b['Five days later']['labels']=[dict(at='@acceptance speech',place=[-93.09,48.45],text='acceptance speech',size=48)]
x=b['She ridiculed'];x.clear();x.update({'from':'She ridiculed','template':'studio','exhibits':[dict(kind='prop',prop='tv_camera',label='reporters',at='@national reporters')]})
x=b['Speechwriter Matthew'];x.clear();x.update({'from':'Speechwriter Matthew','template':'card','kind':'fact','text':'Matthew Scully','at':'@Matthew Scully'})
prefix=s[:s.rfind('\n',0,s.index('"By August 2008"'))+1]
p.write_text(prefix+',\n\n'.join('    '+json.dumps(x,ensure_ascii=False) for x in r[121:])+'\n  ]\n}\n',encoding='utf8')
print('Added map changes and a studio return before the convention locator.')
