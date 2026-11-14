"""Contact sheets for T15 stills. Run from paige_studio after history_transitions_render.ts:
  python engine/previews/history_transitions_sheets.py
Writes out/history_format/T15/sheet_transitions.jpg and sheet_camera.jpg (tiles 320 px wide, labelled with the field name)
and overview.jpg (1280 px wide: three frames per transition, two per camera move)."""
import json, os
from PIL import Image, ImageDraw, ImageFont

OUT = 'out/history_format/T15'
data = json.load(open(f'{OUT}/props.json', encoding='utf8'))
FONT = next((f for f in ('C:/Windows/Fonts/segoeui.ttf', 'C:/Windows/Fonts/arial.ttf') if os.path.exists(f)), None)
font = lambda n: ImageFont.truetype(FONT, n) if FONT else ImageFont.load_default()
BG = (40, 36, 34)


def tile(name, w):
    return Image.open(f'{OUT}/stills/{name}.png').convert('RGB').resize((w, round(w * 9 / 16)), Image.LANCZOS)


def rows_sheet(rows, name, tile_w, label_w, max_w=None):
    """rows: [(label, [still names])]"""
    th = round(tile_w * 9 / 16)
    cols = max(len(r[1]) for r in rows)
    img = Image.new('RGB', (label_w + cols * (tile_w + 6) + 6, len(rows) * (th + 6) + 6), BG)
    d = ImageDraw.Draw(img)
    for i, (label, names) in enumerate(rows):
        y = 6 + i * (th + 6)
        d.text((8, y + th // 2 - 10), label, fill=(255, 255, 255), font=font(18))
        for j, n in enumerate(names):
            img.paste(tile(n, tile_w), (label_w + 6 + j * (tile_w + 6), y))
    if max_w and img.width > max_w:
        img = img.resize((max_w, round(img.height * max_w / img.width)), Image.LANCZOS)
    img.save(f'{OUT}/{name}', quality=85)


tr = [(f['label'], [f"{f['key']}_{i}" for i in range(4)]) for f in data['transitions']]
cam = [(f['label'], [f"{f['key']}_{i}" for i in range(2)]) for f in data['camera']]
rows_sheet(tr, 'sheet_transitions.jpg', 320, 150)
rows_sheet(cam, 'sheet_camera.jpg', 320, 190)
# overview: transitions start / middle / end, camera first / last
ov = [(f['label'], [f"{f['key']}_{i}" for i in (0, 2, 3)]) for f in data['transitions']] + [(f['label'], [f"{f['key']}_{i}" for i in (0, 1)]) for f in data['camera']]
rows_sheet(ov, 'overview.jpg', 330, 190, 1280)
print('sheets written')
