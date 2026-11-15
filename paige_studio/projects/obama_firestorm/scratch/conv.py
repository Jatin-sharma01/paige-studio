import json,re,glob,sys
BS=chr(92)
sys.stdout.reconfigure(encoding='utf-8')
b=json.load(open('../beats.json',encoding='utf-8'))['shots']
conv={42:('Anger over the payments',['crossed party lines']),85:('The uninsured',['central to the case for change']),121:('The insurance mechanism',["couldn't be discussed in isolation"]),125:('The legislation',['changing access changes the financing problem']),191:('His answer',['before he had all the facts']),205:('Reconciliation',['no license to invent a reconciliation']),216:('Those results',['a change in measured opinion']),239:('The proposal',["didn't create the panel Palin described"]),277:('The same research',['concern about the proposals']),317:('The chamber',['divide heavily along party lines']),400:('A legislative agreement',['on a particular text']),432:('The election',["didn't undo the Senate's December passage"]),459:('Reconciliation',['had limits of its own']),488:('Abortion funding',['a further commitment']),506:('Passing legislation',['established the obligation'])}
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
for n,(head,lines) in conv.items():
    frm=b[n-1]['from']
    hits=[(f,s) for f,s in files.items() if re.search(r"st\((['\"])"+re.escape(frm)+r"\1,",s)]
    assert len(hits)==1,(n,frm,[h[0] for h in hits])
    f,s=hits[0]
    m=re.search(r"st\((['\"])"+re.escape(frm)+r"\1,",s)
    i=s.index("E('word'",m.end())
    j=endcall(s,i+2)
    call=s[i:j]
    at=re.match(r"E\('word',\s*([^,=]+?)\s*(,|\))",call)
    atarg=at.group(1) if at and '=' not in at.group(1) else None
    new="E('document'"+(", "+atarg if atarg else "")+", look='paper', heading="+repr(head)+", lines="+repr(lines)+", highlight=0)"
    s=s[:i]+new+s[j:]
    k=endcall(s,m.start()+3)
    row=s[m.start():k]
    if 'dress=' not in row:
        s=s[:k-1]+", dress='desk'"+s[k-1:]
    files[f]=s
    print(n,call[:60],'->',new[:50])
for f,s in files.items(): open(f,'w',encoding='utf-8').write(s)
