import json,re,glob,sys
BS=chr(92)
b=json.load(open('../beats.json',encoding='utf-8'))['shots']
files={f:open(f,encoding='utf-8').read() for f in glob.glob('ch?.py')}
def endcall(s,j):
    d=1
    while d:
        c=s[j]
        if c in "'\"":
            q=c;j+=1
            while s[j]!=q:
                if s[j]==BS: j+=1
                j+=1
        elif c=='(':d+=1
        elif c==')':d-=1
        j+=1
    return j
ok={'prop','icons','word','poll','count','picture'}
cands=[i for i,s in enumerate(b) if s['template']=='studio' and not s.get('dress') and s.get('exhibits') and s['exhibits'][0]['kind'] in ok]
take=cands[::2]
wi=0;wc=['chalk','board','screen']
assign={}
for i in take:
    s=b[i];k=s['exhibits'][0]['kind']
    if k=='word' and not s.get('stamps') and not s.get('pills'):
        assign[i]=wc[wi%3];wi+=1
    elif k=='prop' and i%5==0 and not s.get('stamps') and not s.get('pills') and not s['exhibits'][0].get('label'):
        assign[i]='board'
    else: assign[i]='desk'
# run check: at most 3 adjacent studio shots with same dress
def dr(i): return assign.get(i,b[i].get('dress')) if b[i]['template']=='studio' else None
for i in sorted(assign):
    run=1;j=i-1
    while j>=0 and dr(j) is not None and dr(j)==assign[i]: run+=1;j-=1
    j=i+1
    while j<len(b) and dr(j)==assign[i]: run+=1;j+=1
    if run>3: del assign[i]
for i,d in assign.items():
    frm=b[i]['from']
    m=[(f,re.search(r"st\((['\"])"+re.escape(frm)+r"\1,",s)) for f,s in files.items()]
    m=[(f,x) for f,x in m if x]
    assert len(m)==1,(i,frm)
    f,x=m[0];s=files[f]
    k=endcall(s,x.start()+3)
    row=s[x.start():k]
    if 'dress=' in row: continue
    files[f]=s[:k-1]+", dress='"+d+"'"+s[k-1:]
for f,s in files.items(): open(f,'w',encoding='utf-8').write(s)
from collections import Counter
print(len(assign),Counter(assign.values()))
