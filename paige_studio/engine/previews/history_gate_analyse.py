import json,sys,random,re
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
from history_golden_compare import phash
sys.path.insert(0,str(Path('agents/reference').resolve()))
from compare import reference_shots,Shot,overlap,draw_side

def luminance(rgb):
    v=np.asarray(rgb,dtype=float)/255;v=np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4);return v@np.array([.2126,.7152,.0722])
def image_metrics(image):
    gray=np.asarray(image.convert('L'),dtype=float);edges=np.hypot(*np.gradient(gray))>24
    empty=sum(float(cell.mean())<.01 for row in np.array_split(edges,3) for cell in np.array_split(row,3,axis=1))/9
    return empty,phash(image)
if __name__=='__main__':
    project=sys.argv[1];out=Path('out')/project/'gate';built=json.loads((out/'shots.json').read_text());metrics=json.loads((out/'text_metrics.json').read_text());byshot={r['shot']:r for r in metrics}
    findings=[];hashes=[];small=[];low=[];empty=[];duplicates=[]
    for i,shot in enumerate(built['shots'],1):
        if not (out/f'shot_{i}.png').exists(): hashes.append(None);continue
        im=Image.open(out/f'shot_{i}.png').convert('RGB');arr=np.array(im);empty_fraction,h=image_metrics(im)
        if empty_fraction>1/3:empty.append(i)
        for j,old in enumerate(hashes,1):
            if old is not None and np.count_nonzero(h!=old)<6:duplicates.append([j,i]);break
        hashes.append(h)
        for text in byshot.get(i,{}).get('text',[]):
            # Browser coordinates include Remotion's .25 scale. Use measured viewport to normalize.
            x,y,w,ht=text['box'];viewport=byshot[i].get('width',480);factor=480/viewport
            x,y,w,ht=[v*factor for v in (x,y,w,ht)]
            if ht*4<28 and w>0:small.append({'shot':i,'text':text['text'],'height1080':ht*4})
            x0,y0=max(0,int(x)-2),max(0,int(y)-2);x1,y1=min(480,int(x+w)+3),min(270,int(y+ht)+3)
            if x1<=x0 or y1<=y0:continue
            region=arr[y0:y1,x0:x1];border=np.concatenate([region[0],region[-1],region[:,0],region[:,-1]])
            match=re.findall(r'[\d.]+',text['fill'])[:3]
            if len(match)<3:continue
            fg=luminance(list(map(float,match)));bg=luminance(np.median(border,axis=0));contrast=(max(fg,bg)+.05)/(min(fg,bg)+.05)
            if contrast<4.5:low.append({'shot':i,'text':text['text'],'contrast':float(contrast)})
    gates=[{'name':'Readability text height','status':'FAIL' if small else 'PASS','measured':str(len(small))+' small text runs','target':'>=28px at 1080p'},
        {'name':'Readability contrast screening','status':'WARN' if low else 'PASS','measured':str(len(low))+' low-contrast runs','target':'>=4.5 perimeter-background estimate'},
        {'name':'Readability empty frame','status':'WARN' if empty else 'PASS','measured':str(len(empty))+' sparse shots','target':'<=1/3 sparse regions'},
        {'name':'Readability duplicate frames','status':'WARN' if duplicates else 'PASS','measured':str(len(duplicates))+' near-duplicate pairs','target':'pHash distance >=6'},
        {'name':'Readability capture coverage','status':'PASS' if len(byshot)==len(built['shots']) else 'FAIL','measured':f'{len(byshot)}/{len(built["shots"])}','target':'all midpoint stills measured'}]
    (out/'readability.json').write_text(json.dumps({'small':small,'lowContrast':low,'sparse':empty,'duplicates':duplicates},indent=2))
    failed=sorted(set([r['shot'] for r in small+low]+empty+[p[1] for p in duplicates]));sheet=Image.new('RGB',(1280,max(1,(len(failed)+3)//4)*205),'white');pen=ImageDraw.Draw(sheet)
    for j,i in enumerate(failed):sheet.paste(Image.open(out/f'shot_{i}.png').resize((320,180)),(j%4*320,j//4*205));pen.text((j%4*320,j//4*205+182),f'Shot {i}',fill='black')
    sheet.save(out/'readability_failures.jpg',quality=90)
    ref=Path('out/ziro_study/uk');compare_dir=out/'compare';compare_dir.mkdir(exist_ok=True)
    if (ref/'shots.csv').exists():
        refs=reference_shots(ref);ours=[Shot(i+1,built['starts'][i],s['dur'],out/f'shot_{i+1}.png') for i,s in enumerate(built['shots'])]
        rng=random.Random(20261114);end=min(ours[-1].end,refs[-1].end);windows=[]
        for i in range(5):
            start=rng.uniform(0,max(0,end-20));stop=start+20;left=[s for s in ours if overlap(s,start,stop)];right=[s for s in refs if overlap(s,start,stop)];windows.append([start,stop])
            height=85+((max(len(left),len(right))+3)//4)*155;im=Image.new('RGB',(1936,height),'#eee');d=ImageDraw.Draw(im)
            draw_side(im,d,left,4,project,left,start,stop);draw_side(im,d,right,972,'UK reference',right,start,stop);im.save(compare_dir/f'window_{i+1}.jpg',quality=90)
        (compare_dir/'windows.json').write_text(json.dumps(windows,indent=2));gates.append({'name':'Reference comparison','status':'PASS','measured':'5 seeded 20s windows written','target':'review sheets; not a visual verdict'})
    else:gates.append({'name':'Reference comparison','status':'NOT RUN','measured':'UK study missing','target':'5 windows'})
    (out/'image_gates.json').write_text(json.dumps(gates,indent=2));print('Image screening complete')
