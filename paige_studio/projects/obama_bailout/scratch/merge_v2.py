# Merge scratch/v2/ch2..ch7.json (kit pass) after Chapter 1 of scratch/v2/beats_before_kit_pass.json into beats.json
import json,collections
D='projects/obama_bailout/'
base=json.load(open(D+'scratch/v2/beats_before_kit_pass.json',encoding='utf-8'))
ch=[i for i,s in enumerate(base['shots']) if s['template']=='chapter']
d=dict(base);d['shots']=base['shots'][:ch[1]];sets=dict(base['sets']);st=dict(base.get('standins',{}))
for n in range(2,8):
    c=json.load(open(D+f'scratch/v2/ch{n}.json',encoding='utf-8'))
    for k,v in c['sets'].items():
        if k in sets and sets[k]!=v: print('SET CLASH',n,k)
        sets.setdefault(k,v)
    for k,v in c.get('standins',{}).items():
        if k in st and st[k]!=v: print('STANDIN CLASH',n,k)
        st.setdefault(k,v)
    extra=set(c)-set(base)-{'standins','until'}
    if extra: print('extra keys',n,extra)
    d['shots']+=c['shots']
d['sets']=sets
if st: d['standins']=st
d.pop('until',None)
json.dump(d,open(D+'beats.json','w',encoding='utf-8'),ensure_ascii=False)
c=collections.Counter();loc={}
def f(o,n):
    if isinstance(o,list): [f(x,n) for x in o]
    elif isinstance(o,dict):
        for k,v in o.items():
            if k=='file' and isinstance(v,str): loc.setdefault(v,[]).append(n)
            else: f(v,n)
for i,s in enumerate(d['shots']): f(s,i+1)
print(len(d['shots']),'shots; repeats',{k:v for k,v in loc.items() if len(v)>1})
j=json.dumps(d['shots'][100:]);print('sit',j.count('"sit"'),'interior',json.dumps(d).count('"interior"'),'voter"',j.count('"voter"'),'walk',j.count('"walk'),'kneel',j.count('kneel'))
