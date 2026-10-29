import sys
from pathlib import Path
from PIL import Image
from rembg import new_session, remove
base=Path('projects/why_us_rich_latin_america_poor/assets/images')
s=new_session('u2net')
for n in sys.argv[1:]:
    im=Image.open(base/f'{n}.jpg').convert('RGB')
    im.thumbnail((1600,1600))
    out=remove(im,session=s)
    out=out.crop(out.getbbox())
    out.save(f'out/thumb_v1/{n}.png'); print(n,out.size)
