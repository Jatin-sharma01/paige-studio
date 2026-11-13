import json
from pathlib import Path
P=Path(__file__).resolve().parents[1]; p=P/'beats.json'; s=p.read_text(encoding='utf8'); d=json.loads(s)
chapter=dict({'from':'The dream began','template':'chapter','chapters':['Iowa','Maverick','Panic','Victory','Pact','Battle','Spark'],'index':0,'title':'The Iowa Miracle & The First Tripwire'})
# The compiled 1.74-second opening fits the accelerated scroll; the map starts on Iowa.
old='    {"from": "The dream began", "template": "map", "terrain": "us", "host": true, "spotlight": {"at": 0.4, "from": "2016", "to": "3 Jan 2008"},'
new='    '+json.dumps(chapter)+',\n\n    {"from": "Iowa on the freezing", "template": "map", "terrain": "us", "host": true, "spotlight": {"at": "@January", "from": "2016", "to": "3 Jan 2008"},'
assert old in s; s=s.replace(old,new,1)
# Add a small-money visual beat; the original cold-open gag spacing remains unchanged.
d=json.loads(s)
for r in d['shots']:
    if r['from']=='mostly through online':
        oldline=next(l for l in s.splitlines() if '"from": "mostly through online"' in l)
        r['gag']=True; r['poses']=[dict(at='@twenty-five',pose='up')]
        s=s.replace(oldline,'    '+json.dumps(r,ensure_ascii=False)+',')
p.write_text(s,encoding='utf8')
print('Added Chapter 1 scroll and preserved Iowa pin on its first spoken word.')
