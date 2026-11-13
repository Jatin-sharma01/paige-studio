"""Render one late still per new/changed shot, then make numbered PIL contact sheets."""
import json,subprocess,sys,os
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
P=Path(__file__).resolve().parents[1]; root=P.parents[1]
out=root/'out/history_format/obama_bailout/ch1'; out.mkdir(parents=True,exist_ok=True)
d=json.loads((P/'beats.json').read_text(encoding='utf8'))
p=json.loads((root/'out/obama_bailout/history_props.json').read_text())
t=0; items=[]
for i,(row,shot) in enumerate(zip(d['shots'],p['shots'])):
    if i>=28 or row['template']=='chapter' or row['from']=='Iowa on the freezing':
        at=round(t+shot['dur']-.10,2)
        items.append(dict(shot=i+1,from_words=row['from'],time=at,file=f't_{at:06.2f}.png'))
    t+=shot['dur']
(P/'scratch/t1_ch1_stills_manifest.json').write_text(json.dumps(items,indent=2))
only=next((int(a.split('=')[1]) for a in sys.argv if a.startswith('--only=')),None)
render_items=[x for x in items if only is None or x['shot']==only]
cmd=['node','out/history_format/stills_props.mjs','engine/previews/history_episode.tsx','HistoryEpisode','projects/obama_bailout','out/obama_bailout/history_props.json',str(out),*[str(x['time']) for x in render_items]]
if '--sheets-only' not in sys.argv:
    print(subprocess.list2cmdline(cmd),flush=True)
    temp=out/'temp'; temp.mkdir(exist_ok=True)
    env={**os.environ,'TEMP':str(temp),'TMP':str(temp)}
    proc=subprocess.run(cmd,cwd=root,env=env,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
    (P/('scratch/t1_ch1_stills.log' if only is None else 'scratch/t1_ch1_stills_patch.log')).write_text(proc.stdout,encoding='utf8')
    print('\n'.join(proc.stdout.splitlines()[-10:]),flush=True)
    if proc.returncode: raise SystemExit(proc.returncode)
font=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',16)
for page in range((len(items)+15)//16):
    group=items[page*16:page*16+16]
    sheet=Image.new('RGB',(1600,1040),'#ede7dd'); draw=ImageDraw.Draw(sheet)
    for j,it in enumerate(group):
        x=(j%4)*400; y=(j//4)*260
        im=Image.open(out/it['file']).convert('RGB'); im.thumbnail((400,225)); sheet.paste(im,(x,y+28))
        draw.text((x+5,y+4),f"#{it['shot']:03} | {it['time']:.2f}s | {it['from_words'][:29]}",fill='#222222',font=font)
    dest=out/f'contact_{page+1:02}.jpg'; sheet.save(dest,quality=94); print(dest.relative_to(root))
print(f'{len(items)} stills; {(len(items)+15)//16} sheets.')
