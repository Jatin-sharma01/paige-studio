import sys,glob
from PIL import Image
import numpy as np
# rows (top 40% of frame) that contain pure-white label glyph pixels
for f in sorted(glob.glob(sys.argv[1]),key=lambda x:int(x.split('_')[-1].split('.')[0])):
    a=np.array(Image.open(f).convert('RGB')).astype(int)[:430]
    m=(a.min(axis=2)>=250)
    rows=np.where(m.sum(axis=1)>3)[0]
    cols=np.where(m.sum(axis=0)>0)[0]
    print(f[-14:], rows.min() if len(rows) else None, rows.max() if len(rows) else None, int(m.sum()))
