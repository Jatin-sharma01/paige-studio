import sys,json,subprocess
from PIL import Image
keys=[k for k in open('scratch/failed_keys.txt').read().split()]
pref=sys.argv[1].split(',');groups=[k for k in keys if any(k.startswith(p) for p in pref)]
for k in groups:Image.open(f'out/g4_1/{k}.png').convert('RGB').quantize(colors=256).save(f'engine/previews/golden/{k}.png',optimize=True)
subprocess.run(['git','add','-f']+[f'engine/previews/golden/{k}.png' for k in groups],check=True)
print(len(groups))
