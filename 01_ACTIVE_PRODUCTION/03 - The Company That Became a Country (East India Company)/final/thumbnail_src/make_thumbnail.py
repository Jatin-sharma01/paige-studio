"""Thumbnails for video 3 (East India Company). Run: python make_thumbnail.py  -> writes ../thumbnail_a_dark_reality.jpg and ../thumbnail_b_company_became_a_country.jpg (1280x720)."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps, ImageEnhance

HERE = Path(__file__).resolve().parent
FINAL = HERE.parent
A = HERE.parents[3] / 'paige_studio' / 'projects' / 'east_india_company' / 'assets'
W, H = 1920, 1080
GEO_B = 'C:/Windows/Fonts/georgiab.ttf'
GEO_I = 'C:/Windows/Fonts/georgiaz.ttf'


def background():
    bg = ImageOps.fit(Image.open(A / 'textures' / 'paper.jpg').convert('RGB'), (W, H))
    bg = ImageEnhance.Brightness(bg).enhance(0.28)
    bg = Image.blend(bg, Image.new('RGB', (W, H), (40, 14, 10)), 0.55)
    v = Image.new('L', (W, H), 0)
    ImageDraw.Draw(v).ellipse((-250, -200, W + 250, H + 200), fill=255)
    v = v.filter(ImageFilter.GaussianBlur(200))
    return Image.composite(bg, Image.new('RGB', (W, H), (8, 3, 2)), v).convert('RGBA')


def shadow(im, blur=24, op=190):
    a = im.split()[3].filter(ImageFilter.GaussianBlur(blur)).point(lambda x: x * op // 255)
    s = Image.new('RGBA', im.size, (0, 0, 0, 0))
    s.putalpha(a)
    return s


def paste(canvas, im, xy, rot=0):
    if rot:
        im = im.rotate(rot, expand=True, resample=Image.BICUBIC)
    canvas.alpha_composite(shadow(im), (xy[0] + 16, xy[1] + 22))
    canvas.alpha_composite(im, xy)


def card(rel, w, crop=None, tint=None):
    im = Image.open(A / rel).convert('RGB')
    if crop:
        im = im.crop(crop)
    im = im.resize((w, int(im.height * w / im.width)), Image.LANCZOS)
    if tint:
        im = Image.blend(im, Image.new('RGB', im.size, tint), 0.18)
    fr = Image.new('RGBA', (im.width + 30, im.height + 30), (238, 228, 205, 255))
    fr.paste(im, (15, 15))
    return fr


def text(d, xy, s, size, fill, font=GEO_B, anchor='lm', stroke=0):
    d.text(xy, s, font=ImageFont.truetype(font, size), fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=(0, 0, 0))


def version_a():
    c = background()
    clive = card('images/clive_second_governorship_portrait.jpg', 620, crop=(0, 150, 1920, 2200), tint=(120, 20, 10))
    battle = card('images/plassey_battle_painting.jpg', 760, crop=(60, 60, 1860, 1150), tint=(120, 20, 10))
    paste(c, battle, (1080, 560), rot=-4)
    paste(c, clive, (1240, 40), rot=3)
    d = ImageDraw.Draw(c)
    text(d, (70, 160), 'THE DARK', 230, (240, 232, 214), stroke=6)
    text(d, (70, 390), 'REALITY', 270, (214, 26, 22), stroke=6)
    text(d, (76, 600), 'of the East India Company', 100, (240, 232, 214), font=GEO_I, stroke=4)
    f = ImageFont.truetype(GEO_I, 58)
    label = 'A company with its own army'
    w = d.textlength(label, font=f)
    d.rounded_rectangle((70, 800, 70 + w + 70, 930), 16, fill=(240, 232, 214), outline=(0, 0, 0), width=5)
    d.text((70 + 35 + w / 2, 865), label, font=f, fill=(20, 10, 6), anchor='mm')
    return c


def version_b():
    c = background()
    gill = card('images/gillray_hastings_caricature.jpg', 760, tint=(120, 20, 10))
    house = card('images/east_india_house_1700s_engraving.jpg', 360)
    paste(c, gill, (1100, 60), rot=2)
    paste(c, house, (1500, 600), rot=-5)
    d = ImageDraw.Draw(c)
    text(d, (70, 150), 'THE COMPANY', 170, (240, 232, 214), stroke=6)
    text(d, (70, 335), 'THAT BECAME', 170, (240, 232, 214), stroke=6)
    text(d, (70, 560), 'A COUNTRY', 230, (214, 26, 22), stroke=6)
    text(d, (76, 790), 'With an army of 200,000', 84, (240, 232, 214), font=GEO_I, stroke=4)
    return c


def blend_panel(c, rel, box, crop=None, fade=('l', 'r'), warm=0.0):
    """Paste a picture into box=(x0,y0,x1,y1), fading the chosen edges ('l','r','t','b') into what is under it."""
    x0, y0, x1, y1 = box
    im = Image.open(A / rel).convert('RGB')
    if crop:
        im = im.crop(crop)
    im = ImageOps.fit(im, (x1 - x0, y1 - y0), Image.LANCZOS, centering=(0.5, 0.3))
    im = ImageEnhance.Color(im).enhance(1.25)
    im = ImageEnhance.Contrast(im).enhance(1.1)
    if warm:
        im = Image.blend(im, Image.new('RGB', im.size, (200, 130, 60)), warm)
    w, h = im.size
    m = Image.new('L', (w, h), 255)
    px = m.load()
    f = 170
    for x in range(w):
        for y in range(h):
            a = 255
            if 'l' in fade and x < f: a = min(a, x * 255 // f)
            if 'r' in fade and x > w - f: a = min(a, (w - x) * 255 // f)
            if 't' in fade and y < f: a = min(a, y * 255 // f)
            if 'b' in fade and y > h - f: a = min(a, (h - y) * 255 // f)
            px[x, y] = a
    im = im.convert('RGBA')
    im.putalpha(m)
    c.alpha_composite(im, (x0, y0))


def version_c():
    """Bright cinematic collage: map backdrop, Clive left, title centre, ships and Delhi right."""
    bg = ImageOps.fit(Image.open(A / 'maps' / 'map_indian_ocean_trade_routes_1600s.jpg').convert('RGB'), (W, H))
    bg = Image.blend(ImageEnhance.Brightness(bg).enhance(1.15), Image.new('RGB', (W, H), (236, 214, 170)), 0.45)
    c = bg.convert('RGBA')
    blend_panel(c, 'images/red_fort_delhi_early_1800s.jpg', (1150, 0, 1920, 640), fade=('l', 'b'))
    blend_panel(c, 'images/east_indiaman_ship_painting.jpg', (560, 560, 1620, 1080), crop=(0, 600, 7200, 4583), fade=('l', 'r', 't'))
    blend_panel(c, 'images/clive_second_governorship_portrait.jpg', (0, 0, 760, 1080), crop=(0, 60, 1920, 2433), fade=('r',), warm=0.08)
    v = Image.new('L', (W, H), 0)
    ImageDraw.Draw(v).ellipse((-350, -300, W + 350, H + 300), fill=255)
    v = v.filter(ImageFilter.GaussianBlur(230))
    c = Image.composite(c, Image.new('RGBA', (W, H), (40, 20, 8, 255)), v)
    glow = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(glow).ellipse((620, 230, 1640, 700), fill=(248, 236, 205, 210))
    c.alpha_composite(glow.filter(ImageFilter.GaussianBlur(90)))
    d = ImageDraw.Draw(c)
    IMP = 'C:/Windows/Fonts/impact.ttf'
    gold, white, red = (255, 204, 30), (255, 255, 255), (214, 24, 24)
    # soft dark halo so the letters separate from the busy map
    halo = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(halo).rounded_rectangle((660, 200, 1700, 830), 120, fill=(10, 4, 2, 170))
    c.alpha_composite(halo.filter(ImageFilter.GaussianBlur(70)))
    d = ImageDraw.Draw(c)
    text(d, (1170, 290), 'THE', 110, white, font=IMP, anchor='mm', stroke=8)
    text(d, (1170, 445), 'EAST INDIA', 260, gold, font=IMP, anchor='mm', stroke=12)
    text(d, (1170, 645), 'COMPANY', 260, white, font=IMP, anchor='mm', stroke=12)
    f = ImageFont.truetype(IMP, 112)
    label = 'THE DARK REALITY'
    w = d.textlength(label, font=f)
    d.rounded_rectangle((1170 - w / 2 - 40, 765, 1170 + w / 2 + 40, 885), 14, fill=red, outline=(0, 0, 0), width=6)
    d.text((1170, 828), label, font=f, fill=white, anchor='mm')
    return c


for name, fn in (('thumbnail_c_cinematic', version_c), ('thumbnail_a_dark_reality', version_a), ('thumbnail_b_company_became_a_country', version_b)):
    im = fn().convert('RGB')
    im.save(HERE / (name + '_1920.png'))
    im.resize((1280, 720), Image.LANCZOS).save(FINAL / (name + '.jpg'), quality=93)
    print('wrote', name)
