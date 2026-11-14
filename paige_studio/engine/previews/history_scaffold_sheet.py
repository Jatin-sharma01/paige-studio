# Contact sheet of the stills history_scaffold_stills.ts drew: 6 x 4, 1280 px wide, each tile labelled
# with the shot number, its kind and the first 8 words of its script line.
import json, sys
from PIL import Image, ImageDraw, ImageFont
picks = json.load(open('out/history_format/scaffold3/picks.json'))
cols, tw = 4, 320
th = tw * 9 // 16
rows = (len(picks) + cols - 1) // cols
lab = 40
sheet = Image.new('RGB', (cols * tw, rows * (th + lab)), (24, 22, 20))
d = ImageDraw.Draw(sheet)
try: font = ImageFont.truetype('arial.ttf', 13)
except Exception: font = ImageFont.load_default()
for k, p in enumerate(picks):
    x, y = (k % cols) * tw, (k // cols) * (th + lab)
    im = Image.open(p['file']).convert('RGB').resize((tw, th))
    sheet.paste(im, (x, y + lab))
    words = ' '.join(p['line'].split()[:8])
    d.text((x + 4, y + 3), f"#{p['shot']}  {p['kind']}", fill=(255, 220, 120), font=font)
    d.text((x + 4, y + 21), words[:46], fill=(235, 235, 235), font=font)
import os
os.makedirs('out/history_format/scaffold3', exist_ok=True)
sheet.save('out/history_format/scaffold3/sheet.jpg', quality=82)
print(sheet.size)
