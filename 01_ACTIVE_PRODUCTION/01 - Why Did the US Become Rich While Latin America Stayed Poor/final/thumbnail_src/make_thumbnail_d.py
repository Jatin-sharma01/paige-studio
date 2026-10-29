"""Video 1 thumbnail D: torn-paper collage. Run: python make_thumbnail_d.py -> ../thumbnail_d_torn_collage.jpg (1280x720) + thumbnail_d_1920.png"""
import random
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps, ImageEnhance, ImageChops

HERE = Path(__file__).resolve().parent
FINAL = HERE.parent
A = HERE.parents[3] / 'paige_studio' / 'projects' / 'why_us_rich_latin_america_poor' / 'assets'
W, H = 1920, 1080
random.seed(7)


def sepia(im, dark=(18, 10, 4), light=(236, 218, 186)):
    return ImageOps.colorize(ImageOps.autocontrast(im.convert('L'), cutoff=1), dark, light)


def torn_mask(poly, jitter=9, step=14, size=(W, H)):
    """Polygon with a ragged edge: every side is subdivided and nudged."""
    pts = []
    for (x0, y0), (x1, y1) in zip(poly, poly[1:] + poly[:1]):
        n = max(2, int(((x1 - x0) ** 2 + (y1 - y0) ** 2) ** 0.5 / step))
        for i in range(n):
            t = i / n
            pts.append((x0 + (x1 - x0) * t + random.uniform(-jitter, jitter), y0 + (y1 - y0) * t + random.uniform(-jitter, jitter)))
    m = Image.new('L', size, 0)
    ImageDraw.Draw(m).polygon(pts, fill=255)
    return m


def torn_piece(canvas, img, poly, rim=14):
    m = torn_mask(poly)
    rimmask = m.filter(ImageFilter.MaxFilter(rim * 2 + 1)).filter(ImageFilter.GaussianBlur(1.5))
    sh = rimmask.filter(ImageFilter.GaussianBlur(18)).point(lambda v: v * 200 // 255)
    canvas.paste(Image.new('RGB', (W, H), (0, 0, 0)), (0, 0), ImageChops.offset(sh, 10, 14))
    canvas.paste(Image.new('RGB', (W, H), (232, 222, 200)), (0, 0), rimmask)
    canvas.paste(img, (0, 0), m)


def fit_box(path, box, centering=(0.5, 0.5)):
    im = Image.open(A / path).convert('RGB')
    x0, y0, x1, y1 = box
    return ImageOps.fit(im, (x1 - x0, y1 - y0), Image.LANCZOS, centering=centering), (x0, y0)


# dark paper background
bg = ImageOps.fit(Image.open(A / 'textures' / 'paper.jpg').convert('RGB'), (W, H))
bg = ImageEnhance.Brightness(sepia(bg, (6, 4, 3), (70, 60, 50))).enhance(0.9)
canvas = bg.copy()

# right: Latin America. Cerro Rico of Potosi with Bolivar in front
potosi, _ = fit_box('images/cerro_rico_potosi_historical_view.jpg', (0, 0, W, H), (0.5, 0.35))
potosi = ImageEnhance.Contrast(sepia(potosi)).enhance(1.2)
layer = Image.new('RGB', (W, H), (0, 0, 0))
layer.paste(potosi, (0, 0))
torn_piece(canvas, layer, [(1010, -20), (W + 20, -20), (W + 20, H + 20), (1200, H + 20), (1090, 560)])

bol = Image.open(A / 'images' / 'simon_bolivar_portrait.jpg').convert('RGB').crop((300, 40, 1300, 1000))
bol = ImageEnhance.Contrast(sepia(bol, (14, 8, 3), (240, 222, 190))).enhance(1.15)
bol = bol.resize((int(bol.width * 1060 / bol.height), 1060), Image.LANCZOS)
bm = Image.new('L', bol.size, 0)
ImageDraw.Draw(bm).ellipse((-60, -140, bol.width + 60, bol.height + 260), fill=255)
bm = bm.filter(ImageFilter.GaussianBlur(70))
canvas.paste(bol, (W - bol.width - 10, H - bol.height), bm)

# left: America. Baldwin Locomotive Works, torn
loco, _ = fit_box('images/american_locomotive_industrial_revolution.jpg', (0, 0, 1300, 760), (0.5, 0.45))
loco = ImageEnhance.Contrast(sepia(loco)).enhance(1.25)
lay = Image.new('RGB', (W, H), (0, 0, 0))
lay.paste(loco, (0, 0))
torn_piece(canvas, lay, [(-20, -20), (1180, -20), (1020, 330), (1130, 470), (700, 780), (-20, 700)])

# labels: white boxes, heavy black type
d = ImageDraw.Draw(canvas)
AB = 'C:/Windows/Fonts/ariblk.ttf'
rows = [('AMERICA GOT RICH', 84), ('WHILE LATIN AMERICA', 64), ('STAYED POOR', 128)]
y = 640
for s, size in rows:
    f = ImageFont.truetype(AB, size)
    w = d.textlength(s, font=f)
    h = int(size * 1.12)
    last = s == 'STAYED POOR'
    d.rectangle((50, y, 50 + w + 60, y + h), fill=(200, 24, 24) if last else (246, 241, 228))
    d.text((80, y + h / 2 + 2), s, font=f, fill=(255, 255, 255) if last else (8, 6, 4), anchor='lm')
    y += h + 6
# the red second line to separate the two ideas
canvas.convert('RGB').save(HERE / 'thumbnail_d_1920.png')
canvas.convert('RGB').resize((1280, 720), Image.LANCZOS).save(FINAL / 'thumbnail_d_torn_collage.jpg', quality=93)
print('ok')
