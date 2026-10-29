"""Thumbnail for video 01: the globe with Latin America lit red, "IT WAS RICHER", an arrow, and Paige.

    python projects/why_us_rich_latin_america_poor/scratch/make_thumbnail.py
Inputs: out/thumb_globe_still_f29.png (agents/globe, project zz_thumb) and out/zz_thumb/still_1.5s.png (Paige on white).
Writes out/why_us_rich_latin_america_poor/thumbnail_a.jpg and thumbnail_b.jpg (1280x720).
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / 'out' / 'why_us_rich_latin_america_poor'
W, H = 1280, 720
FONT = 'C:/Windows/Fonts/impact.ttf'


def paige_cutout():
    im = Image.open(ROOT / 'out' / 'zz_thumb' / 'still_1.5s.png').convert('RGB')
    # the white stage becomes transparent: flood from the corners, then trim
    mask = Image.new('L', im.size, 255)
    for corner in [(0, 0), (im.width - 1, 0), (0, im.height - 1), (im.width - 1, im.height - 1)]:
        ImageDraw.floodfill(im, corner, (255, 0, 255), thresh=40)
    px = im.load()
    m = mask.load()
    for y in range(im.height):
        for x in range(im.width):
            if px[x, y] == (255, 0, 255):
                m[x, y] = 0
    # pixels that are nearly white along the edge are leftovers of the stage: clear them too
    for y in range(im.height):
        for x in range(im.width):
            r, g, b = px[x, y]
            if m[x, y] and r > 225 and g > 225 and b > 225:
                m[x, y] = 0
    mask = mask.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
    rgba = im.convert('RGBA')
    rgba.putalpha(mask)
    return rgba.crop(mask.getbbox())


def outlined(d, xy, text, font, fill, stroke=10):
    d.text(xy, text, font=font, fill=fill, stroke_width=stroke, stroke_fill='black')


def arrow(d, pts, width=18):
    d.line(pts, fill='black', width=width + 12, joint='curve')
    d.line(pts, fill='white', width=width, joint='curve')
    (x0, y0), (x1, y1) = pts[-2], pts[-1]
    import math
    a = math.atan2(y1 - y0, x1 - x0)
    head = [(x1 + 40 * math.cos(a), y1 + 40 * math.sin(a)),
            (x1 + 34 * math.cos(a + 2.4), y1 + 34 * math.sin(a + 2.4)),
            (x1 + 34 * math.cos(a - 2.4), y1 + 34 * math.sin(a - 2.4))]
    d.polygon(head, fill='white', outline='black', width=6)


def make(words, name):
    globe = Image.open(ROOT / 'out' / 'thumb_globe_still_f29.png').convert('RGB')
    globe = globe.resize((int(1920 * 0.86), int(1080 * 0.86)), Image.LANCZOS)
    canvas = Image.new('RGB', (W, H), (6, 10, 20))
    canvas.paste(globe, (W - globe.width + 230, (H - globe.height) // 2 + 20))
    # a soft dark band on the left so the words stand out
    shade = Image.new('L', (W, H), 0)
    ImageDraw.Draw(shade).rectangle([0, 0, 520, H], fill=150)
    canvas = Image.composite(Image.new('RGB', (W, H), (0, 0, 0)), canvas, shade.filter(ImageFilter.GaussianBlur(60)))
    d = ImageDraw.Draw(canvas)
    big, small = ImageFont.truetype(FONT, 150), ImageFont.truetype(FONT, 104)
    outlined(d, (46, 70), words[0], small, 'white', 8)
    outlined(d, (40, 175), words[1], big, '#ffd400', 10)
    # a smooth curve from the words down to South America
    p0, c, p1 = (330, 360), (420, 560), (700, 480)
    pts = [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p1[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p1[1]) for t in [i / 30 for i in range(31)]]
    arrow(d, pts)
    p = paige_cutout()
    p = p.resize((int(p.width * 400 / p.height), 400), Image.LANCZOS)
    canvas.paste(p, (40, H - p.height + 110), p)  # legs run off the bottom; the head stays clear of the words
    canvas.save(OUT / name, quality=92)
    print(OUT / name)


make(('IT WAS', 'RICHER'), 'thumbnail_a.jpg')
make(('SO WHY', 'POOR?'), 'thumbnail_b.jpg')
