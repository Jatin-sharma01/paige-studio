"""Contact sheets for T13 stills. Run from paige_studio after history_treatments_render.ts:
  python engine/previews/history_treatments_sheets.py
Writes out/history_format/T13/sheet_fullframe_and_looks.jpg, sheet_overlays_and_clip.jpg (tiles 320 px wide, labelled with the field name)
and overview.jpg (one tile per treatment plus the two slot/enter tiles, at most 1280 px wide)."""
import json, os, re
from PIL import Image, ImageDraw, ImageFont

OUT = 'out/history_format/T13'
src = open('engine/previews/history_treatments_data.ts', encoding='utf8').read()
rows = re.findall(r"\{key: '([a-z_]+)', label: '([^']+)'", src)
FONT = None
for f in ('C:/Windows/Fonts/segoeui.ttf', 'C:/Windows/Fonts/arial.ttf'):
    if os.path.exists(f):
        FONT = f
        break


def font(n):
    return ImageFont.truetype(FONT, n) if FONT else ImageFont.load_default()


def sheet(keys, name, tile_w, cols, label_h=26, max_w=None):
    tile_h = round(tile_w * 9 / 16)
    n = len(keys)
    rows_n = (n + cols - 1) // cols
    W = cols * tile_w + (cols + 1) * 8
    img = Image.new('RGB', (W, rows_n * (tile_h + label_h + 8) + 8), (40, 36, 34))
    d = ImageDraw.Draw(img)
    labels = dict(rows)
    for i, k in enumerate(keys):
        x, y = 8 + (i % cols) * (tile_w + 8), 8 + (i // cols) * (tile_h + label_h + 8)
        im = Image.open(f'{OUT}/stills/{k}.png').convert('RGB').resize((tile_w, tile_h), Image.LANCZOS)
        img.paste(im, (x, y + label_h))
        d.text((x + 2, y + 2), labels[k], fill=(255, 255, 255), font=font(max(12, label_h - 8)))
    if max_w and img.width > max_w:
        img = img.resize((max_w, round(img.height * max_w / img.width)), Image.LANCZOS)
    img.save(f'{OUT}/{name}', quality=85)


all_keys = [k for k, _ in rows]
treat = [k for k in all_keys if k not in ('slot_slide', 'swap_flip', 'plain_legacy')]
sheet(treat[:16], 'sheet_fullframe_and_looks.jpg', 320, 4)
sheet(treat[16:], 'sheet_overlays_and_clip.jpg', 320, 4)
# overview: 5 columns, 28 tiles -> keep under 1280 px wide
sheet(treat + ['slot_slide', 'swap_flip'], 'overview.jpg', 240, 5, label_h=22, max_w=1280)
print('sheets done', len(treat) + 2)
