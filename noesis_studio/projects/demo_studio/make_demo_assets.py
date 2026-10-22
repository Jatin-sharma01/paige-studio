"""Makes the stand-in files this demo needs, so it renders without downloads.

    python projects/demo_studio/make_demo_assets.py

- assets/sample_page.png: a blank placeholder page (not a real document) to show
  the document layer's zoom, circle and highlight.
- assets/cutouts/ship.png: a cutout cut from Turner's The Shipwreck (public
  domain), to show the cutout layer. Needs projects/demo_real/assets/shipwreck.jpg.
Real videos use agents/downloader and agents/cutout instead.
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

here = Path(__file__).parent
sys.path.insert(0, str(here.parents[1] / 'agents' / 'cutout'))
from cutout import bake_edge, trim  # noqa: E402

page = Image.new('RGB', (1240, 1754), (236, 224, 196))
d = ImageDraw.Draw(page)
try:
    font = ImageFont.truetype(str(here.parents[1] / 'engine/assets/fonts/PatrickHand-Regular.ttf'), 64)
    small = ImageFont.truetype(str(here.parents[1] / 'engine/assets/fonts/PatrickHand-Regular.ttf'), 40)
except OSError:
    font = small = ImageFont.load_default()
d.text((620, 150), 'SAMPLE PAGE', font=font, fill=(60, 40, 20), anchor='mm')
d.text((620, 230), '(placeholder, not a real document)', font=small, fill=(110, 90, 60), anchor='mm')
for i in range(26):
    y = 340 + i * 52
    w = 900 if i % 6 != 5 else 520
    d.rounded_rectangle((170, y, 170 + w, y + 22), radius=8, fill=(120, 100, 75))
d.rectangle((40, 40, 1200, 1714), outline=(150, 120, 80), width=6)
page.save(here / 'assets' / 'sample_page.png')

src = here.parent / 'demo_real' / 'assets' / 'shipwreck.jpg'
if src.exists():
    img = Image.open(src).convert('RGBA')
    w, h = img.size
    mask = Image.new('L', img.size, 0)
    ImageDraw.Draw(mask).ellipse((int(w * 0.30), int(h * 0.05), int(w * 0.75), int(h * 0.72)), fill=255)
    img.putalpha(mask)
    out = here / 'assets' / 'cutouts'
    out.mkdir(parents=True, exist_ok=True)
    bake_edge(trim(img, 14), 10).save(out / 'ship.png')
print('demo assets written')
