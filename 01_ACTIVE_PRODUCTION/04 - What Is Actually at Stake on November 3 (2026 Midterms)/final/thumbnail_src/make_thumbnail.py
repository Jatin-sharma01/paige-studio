"""Thumbnails for video 4 (2026 midterms). Run: python make_thumbnail.py -> ../thumbnail_a_20_of_23.jpg and ../thumbnail_b_trump_next.jpg (1280x720)."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps, ImageEnhance

HERE = Path(__file__).resolve().parent
FINAL = HERE.parent
A = HERE.parents[3] / 'paige_studio' / 'projects' / 'midterms_2026_at_stake' / 'assets'
W, H = 1920, 1080
IMP = 'C:/Windows/Fonts/impact.ttf'
YEL, WHITE, RED, NAVY = (255, 226, 20), (255, 255, 255), (214, 24, 24), (14, 26, 58)


def txt(d, xy, s, size, fill, anchor='lm', stroke=10):
    d.text(xy, s, font=ImageFont.truetype(IMP, size), fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=(0, 0, 0))


def banner(d, xy, s, size, fill, bg, pad=34):
    f = ImageFont.truetype(IMP, size)
    w = d.textlength(s, font=f)
    x, y = xy
    d.rectangle((x, y - size * 0.62, x + w + pad * 2, y + size * 0.62), fill=bg)
    d.text((x + pad, y), s, font=f, fill=fill, anchor='lm')


def backdrop(split=True):
    bg = Image.new('RGB', (W, H), NAVY)
    g = Image.new('RGB', (W, H))
    gd = ImageDraw.Draw(g)
    for x in range(W):
        t = x / W
        gd.line((x, 0, x, H), fill=(int(14 + 150 * t * t), int(26 - 8 * t), int(58 - 30 * t)))
    bg = g
    m = Image.open(A / 'maps' / 'us_states_blank_map.png').convert('L')
    m = ImageOps.fit(m, (1500, 928))
    states = ImageOps.invert(m).point(lambda v: 0 if v < 40 else min(255, v))  # dark outlines become light lines
    lines = Image.new('RGB', m.size, (255, 255, 255))
    la = states.point(lambda v: v // 3)
    c = bg.convert('RGBA')
    c.alpha_composite(Image.merge('RGBA', (*lines.split(), la)), (-60, 90))
    return c


def trump(c, x, h, flip=False):
    im = Image.open(A / 'images' / 'trump_portrait_2025.jpg').convert('RGB')
    im = ImageEnhance.Contrast(im).enhance(1.12)
    im = im.resize((int(im.width * h / im.height), h), Image.LANCZOS)
    m = Image.new('L', im.size, 255)
    px = m.load()
    f = 260
    for xx in range(im.width):
        a = min(255, xx * 255 // f) if xx < f else 255
        for yy in range(im.height):
            px[xx, yy] = a
    im = im.convert('RGBA')
    im.putalpha(m)
    c.alpha_composite(im, (W - im.width, 1080 - h))


def version_a():
    c = backdrop()
    trump(c, 1000, 1080)
    d = ImageDraw.Draw(c)
    banner(d, (60, 95), 'NOVEMBER 3, 2026', 78, WHITE, RED)
    txt(d, (60, 360), '20 OF 23', 330, YEL, stroke=14)
    txt(d, (60, 600), 'MIDTERMS', 190, WHITE, stroke=12)
    banner(d, (60, 790), 'PRESIDENTS LOSE SEATS', 112, WHITE, RED, pad=40)
    d.text((70, 930), 'House seat losses, 1934 to 2022', font=ImageFont.truetype(IMP, 62), fill=(220, 230, 255), anchor='lm', stroke_width=6, stroke_fill=(0, 0, 0))
    return c


def version_b():
    c = backdrop()
    trump(c, 980, 1080)
    d = ImageDraw.Draw(c)
    txt(d, (60, 190), 'WILL TRUMP', 250, WHITE, stroke=12)
    txt(d, (60, 440), 'LOSE THE', 250, WHITE, stroke=12)
    txt(d, (60, 700), 'HOUSE?', 360, YEL, stroke=14)
    banner(d, (60, 940), '20 OF 23 PRESIDENTS LOST SEATS', 74, WHITE, RED, pad=30)
    return c


for name, fn in (('thumbnail_a_20_of_23', version_a), ('thumbnail_b_will_trump_lose_the_house', version_b)):
    im = fn().convert('RGB')
    im.save(HERE / (name + '_1920.png'))
    im.resize((1280, 720), Image.LANCZOS).save(FINAL / (name + '.jpg'), quality=93)
    print('wrote', name)
