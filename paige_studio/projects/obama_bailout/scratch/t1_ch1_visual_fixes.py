"""Corrections found by visually inspecting contact sheets 01–07."""
import json
from pathlib import Path
P=Path(__file__).resolve().parents[1]; p=P/'beats.json'; s=p.read_text(encoding='utf8'); d=json.loads(s); r=d['shots']; b={x['from']:x for x in r}
b['ABC News broadcast']['pins'][0]['side']='right'
b['Obama had belonged']['exhibits'][0]['label']='church'
b['Advisers urged']['exhibits'][0].update(heading='dry',at='@dry statement')
b['Obama refused']['at']='@Obama refused'
b["He didn't pretend"].update(text="Wright's words",at="@Wright's words")
b['He described the anger']['exhibits'][0].update(heading='anger',at='@anger')
b['Yet weeks later'].update(text='the issue',at='@the issue')
b['publicly severing']['exhibits'][0].update(heading='severing',at='@severing',lines=['his ties'])
b['He added']['at']='@they get bitter'
b['they cling']['exhibits'][0].update(heading='guns',at='@guns',lines=[])
b['Obama lost'].update(text='ten points',at='@ten points')
b['The stage featured']['labels'][1]['at']='@mocked as imperial'
# Two clauses of the same sentence may share a map; the pin must have time to type in full.
r.remove(b['and worked on the draft'])
b['He checked into']['labels'].append(dict(at='@draft',place=[-82,46.4],text='the draft',size=44))
r.remove(b['to watch him accept'])
prefix=s[:s.rfind('\n',0,s.index('"Before Iowa"'))+1]
p.write_text(prefix+',\n\n'.join('    '+json.dumps(x,ensure_ascii=False) for x in r[r.index(b['Before Iowa']):])+'\n  ]\n}\n',encoding='utf8')
print('Fixed clipped Trinity label, late lettering, and short holds for Philadelphia and Denver.')
