import sys,glob
from PIL import Image
import numpy as np
x0,x1,y0,y1=[int(v) for v in sys.argv[2:6]]
prev=None
for f in sorted(glob.glob(sys.argv[1]),key=lambda x:int(x.split('_')[-1].split('.')[0])):
    a=np.array(Image.open(f).convert('RGB')).astype(float)[y0:y1,x0:x1]
    w=(a.min(axis=2)>=245).astype(float)
    ys=np.arange(y0,y1)[:,None]
    cy=(w*ys).sum()/w.sum(); xs=np.arange(x0,x1)[None,:]; cx=(w*xs).sum()/w.sum()
    print(f[-8:], 'cy %.2f cx %.2f n %d'%(cy,cx,w.sum()), '' if prev is None else 'd %.2f'%(cy-prev)); prev=cy
