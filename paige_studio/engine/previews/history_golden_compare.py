import json,sys,shutil
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
from scipy.fft import dctn
BASE=Path('engine/previews/golden'); NEW=Path('out/history_format/golden_current'); FAIL=Path('out/history_format/golden_fail'); FAIL.mkdir(parents=True,exist_ok=True)
def phash(im):
    a=np.asarray(im.convert('L').resize((32,32)),dtype=float);d=dctn(a,norm='ortho')[:8,:8];return d>np.median(d.flatten()[1:])
def compare(a,b):
    return int(np.count_nonzero(phash(a)!=phash(b))),float(np.abs(np.asarray(a,dtype=float)-np.asarray(b,dtype=float)).mean())
if __name__=='__main__':
    keys=json.loads((NEW/'selected.json').read_text());manifest=json.loads((BASE/'manifest.json').read_text());limit=manifest['thresholds'];results=[]
    update=sys.argv[sys.argv.index('--update')+1] if '--update' in sys.argv else None
    if update and update not in keys: raise SystemExit('Update key not selected')
    for key in keys:
        path=BASE/(key+'.png');fresh=Image.open(NEW/(key+'.png')).convert('RGB')
        if fresh.getextrema()==((0,0),(0,0),(0,0)): raise SystemExit('Black capture refused: '+key)
        if not path.exists(): state='new';metric=None
        else:
            old=Image.open(path).convert('RGB');metric=compare(old,fresh);state='passed' if metric[0]<=limit['phash'] and metric[1]<=limit['meanAbsolute'] else 'failed'
            if state=='failed':
                old.save(FAIL/(key+'_old.png'));fresh.save(FAIL/(key+'_new.png'));Image.fromarray(np.abs(np.array(old).astype(np.int16)-np.array(fresh).astype(np.int16)).astype(np.uint8)).save(FAIL/(key+'_diff.png'))
        results.append({'key':key,'state':state,'metric':metric})
        if (state=='new' and '--init' in sys.argv) or update==key: fresh.quantize(colors=256).save(path,optimize=True)
    (NEW/'results.json').write_text(json.dumps(results,indent=2))
    failures=[r for r in results if r['state']=='failed']
    if failures:
        sheet=Image.new('RGB',(960,180*len(failures)),'white')
        for i,r in enumerate(failures):
            for j,suffix in enumerate(['old','new','diff']):sheet.paste(Image.open(FAIL/(r['key']+'_'+suffix+'.png')).resize((320,180)),(j*320,i*180))
        sheet.save(FAIL/'contact.jpg')
    for state in ['passed','failed','new']:print(state,sum(r['state']==state for r in results))
    print('total',len(results),'baseline bytes',sum(p.stat().st_size for p in BASE.glob('*.png')))
    menu=json.loads(Path('out/history_format/menu/labels.json').read_text());allkeys={r['key'] for r in manifest['fixtures']}
    import re
    missing=[r['name'] for r in menu if re.sub('[^a-zA-Z0-9_.-]','_',r['group']+'.'+r['name']) not in allkeys]
    print('missing golden:',', '.join(missing) or 'none in menu fixture inventory')
    sys.exit(1 if failures or (any(r['state']=='new' for r in results) and '--init' not in sys.argv and not update) else 0)
