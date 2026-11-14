from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation
from history_golden_compare import compare
base=Image.open('engine/previews/golden/props.coin.png').convert('RGB')
assert compare(base,base)==(0,0)
# Widen dark outlines in a scratch raster only. Production drawing source stays read-only.
a=np.asarray(base).copy();ink=np.max(a,axis=2)<75;wide=binary_dilation(ink,iterations=4);a[wide]=[40,32,28]
changed=Image.fromarray(a);p,mean=compare(base,changed);assert p>6 or mean>1.5,(p,mean)
Path('out/history_format/golden_mutation').mkdir(parents=True,exist_ok=True)
changed.save('out/history_format/golden_mutation/outline_widened.png')
print('Scratch outline regression caught:',p,mean)
