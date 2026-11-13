"""Audit constraints the beat compiler does not enforce strictly."""
import json,re,statistics,hashlib
from pathlib import Path
P=Path(__file__).resolve().parents[1]; root=P.parents[1]
d=json.loads((P/'beats.json').read_text(encoding='utf8'))
p=json.loads((root/'out/obama_bailout/history_props.json').read_text())
r=d['shots']; shots=p['shots']; starts=[]; t=0
for x in shots: starts.append(t); t+=x['dur']
errors=[]; times=[]
new_start=next(i for i,x in enumerate(r) if x['from']=='Before Iowa')
def walk(x,path='',check_times=False):
    if isinstance(x,dict):
        for k,v in x.items():
            if check_times and k in ('at','until') and not isinstance(v,str): errors.append(f'{path}.{k} has a typed time')
            yield from walk(v,path+'.'+k,check_times)
    elif isinstance(x,list):
        for i,v in enumerate(x): yield from walk(v,path+f'[{i}]',check_times)
    elif isinstance(x,str): yield path,x
for i,x in enumerate(r[new_start:],new_start+1):
    list(walk(x,str(i),True))
for i in range(new_start+2,len(r)):
    if r[i]['template']==r[i-1]['template']==r[i-2]['template']: errors.append(f'template repeated in shots {i-1}–{i+1}')
run=0; maximum=0
for i,x in enumerate(shots[new_start:],new_start):
    run=0 if x['template']=='studio' else run+x['dur']; maximum=max(maximum,run)
    if run>20: errors.append(f'shot {i+1}: {run:.2f}s away from studio')
gags=[starts[i] for i,x in enumerate(r) if x.get('gag')]
gag_gaps=[b-a for a,b in zip(gags,gags[1:])]+[t-gags[-1]]
new_gag_gaps=[b-a for a,b in zip(gags,gags[1:]) if b>=starts[new_start]]+[t-gags[-1]]
if max(new_gag_gaps)>90: errors.append(f'gag gap {max(new_gag_gaps)}')
files=[]
for x in r:
    for key,v in walk(x):
        if key.endswith('.file') and '/maps/' not in v: files.append(v)
if len(files)!=len(set(files)): errors.append('A picture is reused')
for f in files:
    if not (P/f).is_file(): errors.append('Missing picture '+f)
src=(root/'engine/src/history/Cast.tsx').read_text()
cast=set(re.findall(r'^  (\w+): \{',src,re.M))
for i,x in enumerate(r[new_start:],new_start+1):
    for key,v in walk(x):
        if key.endswith('.look') and v not in cast and v not in ('paper','scroll','certificate'): errors.append(f'shot {i} unknown cast {v}')
def tokens(s): return re.findall(r'[^\W_]+',s.lower(),re.UNICODE)
script=set(tokens((P/'script.final.md').read_text(encoding='utf8')))
textkeys={'text','heading','label','name','sub','caption','title','lines'}
for i,x in enumerate(r[new_start:],new_start+1):
    for key,v in walk(x):
        if key.split('.')[-1].split('[')[0] in textkeys:
            missing=set(tokens(v))-script
            if missing: errors.append(f'shot {i}: words absent from script: {missing}')
audio={k:d[k] for k in ('audio','words','levels')}
out=dict(appended_shots=len(r)-new_start,added_scrolls=1,total_shots=len(r),start=starts[new_start],end=t,new_median=statistics.median(x['dur'] for x in shots[new_start:]),max_new_nonstudio_run=maximum,max_new_gag_gap=max(new_gag_gaps),max_original_gag_gap=max(gag_gaps),photo_files=files,narration=audio,narration_sha256={f:hashlib.sha256((P/f).read_bytes()).hexdigest() for f in audio.values()},errors=errors)
(P/'scratch/t1_ch1_audit.json').write_text(json.dumps(out,indent=2))
print(json.dumps(out,indent=2))
raise SystemExit(bool(errors))
