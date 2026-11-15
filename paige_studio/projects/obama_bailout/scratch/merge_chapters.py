# Merge scratch/chN.json (N=2..7, those that exist) after Chapter 1 of beats.json. Usage: python merge_chapters.py
import json,os,shutil
D='projects/obama_bailout/';P=D+'beats.json'
d=json.load(open(P,encoding='utf-8'))
if not os.path.exists(D+'scratch/beats_before_ch2_7_merge.json'): shutil.copy(P,D+'scratch/beats_before_ch2_7_merge.json')
base=json.load(open(D+'scratch/beats_before_ch2_7_merge.json',encoding='utf-8'))
ch=[i for i,s in enumerate(base['shots']) if s['template']=='chapter']
shots=base['shots'][:ch[1]]; sets=dict(base['sets']); until=None; last=1
for n in range(2,8):
    f=D+f'scratch/ch{n}.json'
    if not os.path.exists(f): break
    c=json.load(open(f,encoding='utf-8'))
    for k,v in c['sets'].items():
        if k in sets and sets[k]!=v: print('SET CLASH',n,k)
        sets.setdefault(k,v)
    shots+=c['shots']; until=c.get('until'); last=n
d['shots']=shots; d['sets']=sets
if until: d['until']=until
else: d.pop('until',None)
json.dump(d,open(P,'w',encoding='utf-8'),ensure_ascii=False)
print('merged to chapter',last,len(shots),'shots, until',until)
