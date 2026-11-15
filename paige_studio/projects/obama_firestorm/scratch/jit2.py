import sys,glob
from PIL import Image
import numpy as np
x0,x1,y0,y1=[int(v) for v in sys.argv[2:6]]
for f in sorted(glob.glob(sys.argv[1]),key=lambda x:int(x.split('_')[-1].split('.')[0])):
    a=np.array(Image.open(f).convert('RGB')).astype(int)[y0:y1,x0:x1]
    m=a.max(axis=2)<60
    r=np.where(m.sum(axis=1)>0)[0]; c=np.where(m.sum(axis=0)>0)[0]
    w=(a.min(axis=2)>=250); wr=np.where(w.sum(axis=1)>2)[0]
    print(f[-8:], 'dark rows',y0+r.min(),y0+r.max(),'cols',x0+c.min(),x0+c.max(),'white rows',y0+wr.min(),y0+wr.max())
