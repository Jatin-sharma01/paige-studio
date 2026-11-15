"""J2-0: contact sheets, measured motion regions, sampled actor-mark evidence."""
import json
from pathlib import Path
from collections import defaultdict
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

OUT = Path('out/history_format/proofs_2026-11')
font = ImageFont.truetype('C:/Windows/Fonts/consola.ttf', 13)
data = json.loads((OUT / 'manifest.json').read_text())
groups = defaultdict(list)
for row in data['manifest']:
    groups[row['group']].append(row)

def sheet(rows, target, height=180):
    im = Image.new('RGB', (1280, ((len(rows)+3)//4)*(height+42)), '#eeeeee')
    d = ImageDraw.Draw(im)
    for i, (path, label) in enumerate(rows):
        tile = Image.open(path).convert('RGB'); tile.thumbnail((320,height))
        x,y = i%4*320,i//4*(height+42)
        im.paste(tile,(x+(320-tile.width)//2,y))
        for j in range(0,len(label),39): d.text((x+3,y+height+2+j//39*15),label[j:j+39],font=font,fill='black')
    im.save(target, quality=90)

for group, rows in groups.items():
    if group.endswith('motion'): continue
    sheet([(OUT/r['file'],r['key']+' / '+group) for r in rows],OUT/(group+'.jpg'),400 if group.startswith(('cast','standins')) else 180)

motion=[]
(OUT/'motion_diff').mkdir(exist_ok=True)
for group in ('interiors','exteriors'):
    for row in groups[group+'_day']:
        key=row['key']
        a=np.array(Image.open(OUT/row['file']).convert('RGB')).astype(np.int16)
        b=np.array(Image.open(OUT/f'{group}_motion/{key}.png').convert('RGB')).astype(np.int16)
        mask=np.max(np.abs(a-b),axis=2)>8
        # Join nearby changed pixels into regions; do not count disconnected endpoints twice.
        connected,n=ndimage.label(ndimage.binary_dilation(mask,iterations=12))
        regions=[]
        for i,sl in enumerate(ndimage.find_objects(connected),1):
            if sl is None: continue
            changed=int(np.count_nonzero(mask[sl] & (connected[sl]==i)))
            if changed<12: continue
            y,x=sl; regions.append({'box':[x.start,y.start,x.stop,y.stop],'changedPixels':changed})
        im=Image.fromarray(a.astype(np.uint8)); d=ImageDraw.Draw(im)
        for i,r in enumerate(regions): d.rectangle(r['box'],outline='red',width=3);d.text(r['box'][:2],str(i+1),font=font,fill='red')
        im.save(OUT/f'motion_diff/{key}.jpg')
        motion.append({'key':key,'group':group,'regions':regions,'count':len(regions),'changedPixels':int(mask.sum())})
(OUT/'motion.json').write_text(json.dumps(motion,indent=2))
sheet([(OUT/f"motion_diff/{r['key']}.jpg",f"{r['key']}: {r['count']} regions") for r in motion],OUT/'motion_regions.jpg')

geometry=json.loads((OUT/'mark_geometry.json').read_text())
mark_rows=[]; suspects=[]
(OUT/'marks').mkdir(exist_ok=True)
for row in geometry:
    im=Image.open(OUT/f"{row['group']}/{row['key']}.png").convert('RGB'); labelled=im.copy();d=ImageDraw.Draw(labelled)
    for sample in row['samples']:
        x,y=round(sample['x']),round(sample['y'])
        sample['rgb']=im.getpixel((x,y))
        hit=sample['hits'][0] if sample['hits'] else {}
        item=hit.get('item')
        sample['classification']='furniture' if item and item not in ('ovalrug','flag') else 'unclassified'
        if sample['point']!='origin' and sample['classification']=='furniture': suspects.append({'set':row['key'],**sample})
        if sample['point']=='origin':
            d.ellipse((x-6,y-6,x+6,y+6),fill='red');d.text((x+8,y-15),sample['mark'],font=font,fill='red')
    labelled.save(OUT/f"marks/{row['key']}.jpg")
    mark_rows.append((OUT/f"marks/{row['key']}.jpg",row['key']))
sheet(mark_rows,OUT/'actor_marks.jpg')
(OUT/'mark_samples.json').write_text(json.dumps(geometry,indent=2))
(OUT/'bad_marks.json').write_text(json.dumps(suspects,indent=2))
print('Stills:',len(data['manifest']),'motion under 2:',[(r['key'],r['count']) for r in motion if r['count']<2])
print('Furniture marks:',len(set((r['set'],r['mark']) for r in suspects)))
