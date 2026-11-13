"""Chapter 2 constraints plus preservation of every earlier beat."""
import json,re,statistics,hashlib
from pathlib import Path
P=Path(__file__).resolve().parents[1]; root=P.parents[1]
d=json.loads((P/'beats.json').read_text(encoding='utf8')); base=json.loads((P/'scratch/t1_ch2_baseline.json').read_text(encoding='utf8')); p=json.loads((root/'out/obama_bailout/history_props.json').read_text())
errors=[]; r=d['shots']; shots=p['shots']; starts=[];t=0; new_start=121
for x in shots: starts.append(t);t+=x['dur']
assert r[:new_start]==base['shots'],'A Chapter 1 beat was changed'
assert {k:v for k,v in d.items() if k not in ('shots','until')}=={k:v for k,v in base.items() if k not in ('shots','until')},'Narration or reusable sets/terrains changed'
def walk(x,path=''):
    if isinstance(x,dict):
        for k,v in x.items(): yield from walk(v,path+'.'+k)
    elif isinstance(x,list):
        for i,v in enumerate(x): yield from walk(v,path+f'[{i}]')
    else: yield path,x
cast=set(re.findall(r'^  (\w+): \{',(root/'engine/src/history/Cast.tsx').read_text(),re.M))
src=(P/'script.final.md').read_text(encoding='utf8'); chapter=src.split('## Chapter 2')[1].split('## Chapter 3')[0]
tokens=lambda s:set(re.findall(r'[^\W_]+',s.lower(),re.UNICODE))
script=tokens(chapter); textkeys={'text','heading','label','name','sub','caption','title','lines'}
for i,x in enumerate(r[new_start:],new_start+1):
    for key,v in walk(x):
        leaf=key.split('.')[-1].split('[')[0]
        if leaf in ('at','until') and not isinstance(v,str): errors.append(f'{i}: typed timing {key}')
        if leaf=='look' and v not in cast and v not in ('paper','scroll','certificate'): errors.append(f'{i}: invalid cast {v}')
        if leaf in textkeys and isinstance(v,str):
            missing=tokens(v)-script
            if missing: errors.append(f'{i}: words absent from chapter script {missing}')
for i in range(new_start,len(r)):
    if r[i]['template']==r[i-1]['template']==r[i-2]['template']: errors.append(f'{i+1}: three consecutive {r[i]["template"]} templates')
run=0; maxrun=0
for i,x in enumerate(shots[new_start:],new_start+1):
    run=0 if x['template']=='studio' else run+x['dur'];maxrun=max(maxrun,run)
    if run>20: errors.append(f'{i}: {run:.2f} s away from studio')
gags=[starts[i] for i,x in enumerate(r) if x.get('gag')]
gaps=[b-a for a,b in zip(gags,gags[1:]) if b>=starts[new_start]]+[t-gags[-1]]
if max(gaps)>90: errors.append(f'gag gap {max(gaps):.2f}')
images=[v for x in r for k,v in walk(x) if k.endswith('.file') and isinstance(v,str) and '/maps/' not in v]
if len(images)!=len(set(images)):errors.append('duplicate picture')
for f in images:
    if not (P/f).is_file():errors.append('missing '+f)
durations=[x['dur'] for x in shots[new_start:]]
out=dict(new_shots=len(durations),total_shots=len(r),start=round(starts[new_start],2),end=round(t,2),median_s=statistics.median(durations),max_nonstudio_s=round(maxrun,2),max_gag_gap_s=round(max(gaps),2),chapter1_unchanged=True,images=images,narration_sha256={d[k]:hashlib.sha256((P/d[k]).read_bytes()).hexdigest() for k in ('audio','words','levels')},errors=errors)
(P/'scratch/t1_ch2_audit.json').write_text(json.dumps(out,indent=2))
print(json.dumps(out,indent=2));raise SystemExit(bool(errors))
