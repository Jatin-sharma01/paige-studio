"""Render already-validated local packaging candidates into a proof folder."""
import json
from pathlib import Path
import re
import sys
from PIL import Image
from thumbs import draw, feed_sheet, video_length

project,out=(Path(p).resolve() for p in sys.argv[1:3])
root=Path(__file__).resolve().parents[2]
if not out.is_relative_to(root/'out') or not project.is_relative_to(root/'projects'):
    raise SystemExit('Thumbnail proof requires a studio project and out/ destination')
made=[]
for spec in json.load(sys.stdin):
    key=spec['id']
    if not re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9_-]{0,40}',key):raise ValueError('Invalid candidate name')
    image=draw(spec,{'dir':project})
    image.save(out/f'{key}.png')
    image.resize((320,180),Image.Resampling.LANCZOS).save(out/f'{key}_320.png')
    image.resize((160,90),Image.Resampling.LANCZOS).save(out/f'{key}_160.png')
    made.append((key,spec['title'],out/f'{key}.png'))
feed_sheet(made,None,out/'feed.jpg',video_length(project))
print(f'{len(made)} local packaging proofs; no project files written.')
