# Ep 03 YouTube thumbnails (1280x720), Ziro History style: portrait/scan + bold boxed labels.
# Run from anywhere: python make_thumbnails.py  -> writes ../thumbnails/thumb_A/B/C.png
import random
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageEnhance, ImageOps

EP = Path(__file__).resolve().parent.parent
OUT = EP / "thumbnails"
OUT.mkdir(exist_ok=True)
W, H = 1280, 720
BLACK_FONT = "C:/Windows/Fonts/ariblk.ttf"
RED, BLUE, CREAM = (214, 30, 36), (28, 70, 140), (240, 226, 196)

ASSIGNAT = Image.open(EP / "assets/documents/shot_010.jpg").convert("RGB")
# trim the black scanner margin around the note
ASSIGNAT = ASSIGNAT.crop(ImageOps.grayscale(ASSIGNAT).point(lambda v: 255 if v > 90 else 0).getbbox())
ASSIGNAT = ASSIGNAT.crop((12, 12, ASSIGNAT.width - 12, ASSIGNAT.height - 12))
ROBES = Image.open(EP / "assets/paintings/shot_124.jpg").convert("RGB")


def font(size):
    return ImageFont.truetype(BLACK_FONT, size)


def cover(im, w, h):
    return ImageOps.fit(im, (w, h), Image.LANCZOS)


def boxed(d, xy, text, size, fg="white", bg="black", pad=14, anchor="lt"):
    f = font(size)
    l, t, r, b = d.textbbox(xy, text, font=f, anchor=anchor)
    d.rectangle((l - pad, t - pad, r + pad, b + pad), fill=bg)
    d.text(xy, text, font=f, fill=fg, anchor=anchor)


def big(d, xy, text, size, fill="white", stroke=10, anchor="ms"):
    d.text(xy, text, font=font(size), fill=fill, stroke_width=stroke, stroke_fill="black", anchor=anchor)


def fade_left(im, width):
    # alpha ramp so a portrait melts into the background on its left edge
    mask = Image.new("L", im.size, 255)
    md = ImageDraw.Draw(mask)
    for x in range(width):
        md.line((x, 0, x, im.height), fill=int(255 * x / width))
    return mask


def red_tint(im, amount=0.55):
    return Image.blend(im, Image.new("RGB", im.size, RED), amount)


def thumb_a():
    """Robespierre + tilted assignat on red, 'WORTHLESS' label (closest to Ziro)."""
    bg = Image.new("RGB", (W, H), RED)
    # dark radial-ish vignette
    vg = Image.new("L", (W, H), 0)
    ImageDraw.Draw(vg).ellipse((-300, -250, W + 300, H + 250), fill=255)
    bg = Image.composite(bg, Image.new("RGB", (W, H), (60, 0, 0)), vg.filter(ImageFilter.GaussianBlur(120)))

    note = ImageEnhance.Contrast(ASSIGNAT).enhance(1.15).resize((780, 460), Image.LANCZOS).convert("RGBA")
    note = note.rotate(9, expand=True, resample=Image.BICUBIC)
    shadow = Image.new("RGBA", note.size, (0, 0, 0, 0))
    shadow.putalpha(note.getchannel("A").point(lambda a: 150 if a else 0))
    bg.paste(shadow.filter(ImageFilter.GaussianBlur(16)), (10, 150), shadow.filter(ImageFilter.GaussianBlur(16)))
    bg.paste(note, (-30, 130), note)

    p = cover(ROBES.crop((0, 0, 2426, 2600)), 600, 720)
    bg.paste(p, (W - 600, 0), fade_left(p, 160))

    d = ImageDraw.Draw(bg)
    boxed(d, (40, 40), "FRANCE 1789 – 1803", 54)
    big(d, (W // 2 - 40, 690), "WORTHLESS?", 150, stroke=12)
    return bg


def thumb_b():
    """Split: same 100-livre note in 1790 vs 1796 (from script: under 0.5% of face value by Feb 1796)."""
    bg = Image.new("RGB", (W, H))
    left = cover(Image.new("RGB", (10, 10), CREAM), W // 2, H)
    right = Image.new("RGB", (W // 2, H), (35, 10, 10))
    bg.paste(left, (0, 0))
    bg.paste(right, (W // 2, 0))

    note = ASSIGNAT.resize((600, 354), Image.LANCZOS)
    bg.paste(note, (20, 200))
    burnt = ImageEnhance.Brightness(red_tint(ImageOps.grayscale(note).convert("RGB"), 0.45)).enhance(0.75)
    burnt = burnt.rotate(-8, expand=True, resample=Image.BICUBIC, fillcolor=(35, 10, 10))
    bg.paste(burnt, (W // 2 + 20, 180))

    d = ImageDraw.Draw(bg)
    d.line((W // 2, 0, W // 2, H), fill="white", width=8)
    boxed(d, (W // 4, 70), "1790", 84, anchor="mm")
    boxed(d, (3 * W // 4, 70), "1796", 84, anchor="mm")
    # big red X over the burnt note
    cx, cy, r = 3 * W // 4, 380, 190
    d.line((cx - r, cy - r, cx + r, cy + r), fill=RED, width=34)
    d.line((cx - r, cy + r, cx + r, cy - r), fill=RED, width=34)
    big(d, (W // 4, 660), "100 LIVRES", 84, fill=(30, 140, 60), stroke=8)
    big(d, (3 * W // 4, 660), "< 0.5 LIVRES", 76, fill=RED, stroke=8)
    return bg


def jag_line(d, pts, fill, width):
    # wobbly, mouse-drawn line for the MS Paint look
    rnd = random.Random(sum(int(p[0] + p[1]) for p in pts))
    wob = [(x + rnd.randint(-3, 3), y + rnd.randint(-3, 3)) for x, y in pts]
    d.line(wob, fill=fill, width=width, joint=None)


def thumb_c():
    """MS Paint stickman pushing a wheelbarrow of assignats toward one loaf of bread."""
    bg = Image.new("RGB", (W, H), "white")
    d = ImageDraw.Draw(bg)
    K = "black"
    # mountain of notes in the barrow (mini assignats)
    mini = ASSIGNAT.resize((150, 88), Image.NEAREST).convert("RGBA")
    rnd = random.Random(3)
    for i in range(34):
        m = mini.rotate(rnd.randint(-35, 35), expand=True, resample=Image.NEAREST)
        x = 120 + rnd.randint(0, 420) - abs(i % 9 - 4) * 10
        y = 470 - rnd.randint(0, 260) * (1 - abs(x - 330) / 500)
        bg.paste(m, (int(x), int(y)), m)
    # barrow
    d.polygon([(110, 520), (600, 520), (540, 620), (170, 620)], fill=(200, 40, 40), outline=K)
    jag_line(d, [(110, 520), (600, 520), (540, 620), (170, 620), (110, 520)], K, 8)
    d.ellipse((300, 600, 390, 690), fill=(60, 60, 60), outline=K, width=8)
    jag_line(d, [(560, 560), (720, 520)], K, 9)  # handle
    # stickman, leaning and sweating
    hx, hy = 800, 330
    d.ellipse((hx - 50, hy - 50, hx + 50, hy + 50), fill="white", outline=K, width=8)
    d.ellipse((hx - 25, hy - 15, hx - 13, hy - 3), fill=K)
    d.ellipse((hx + 13, hy - 15, hx + 25, hy - 3), fill=K)
    d.arc((hx - 22, hy + 12, hx + 22, hy + 38), 200, 340, fill=K, width=6)
    d.polygon([(hx + 52, hy - 30), (hx + 66, hy - 4), (hx + 52, hy - 4)], fill=(60, 140, 255))
    jag_line(d, [(hx - 20, hy + 48), (740, 520)], K, 9)  # body
    jag_line(d, [(770, 420), (720, 520)], K, 8)  # arm to handle
    jag_line(d, [(740, 520), (690, 640)], K, 8)
    jag_line(d, [(740, 520), (800, 640)], K, 8)
    # tri-colour cockade hat
    d.polygon([(hx - 70, hy - 40), (hx + 70, hy - 40), (hx, hy - 110)], fill=(30, 30, 30), outline=K)
    d.ellipse((hx - 18, hy - 72, hx + 18, hy - 40), fill=BLUE, outline="white", width=6)
    # the loaf
    d.ellipse((960, 470, 1200, 580), fill=(210, 150, 60), outline=K, width=8)
    for x in (1010, 1060, 1110):
        jag_line(d, [(x, 490), (x + 30, 560)], K, 6)
    jag_line(d, [(905, 525), (950, 525)], K, 8)
    d.polygon([(950, 505), (950, 545), (975, 525)], fill=K)

    boxed(d, (1080, 420), "1 LOAF", 54, anchor="mm")
    big(d, (W - 40, 130), "PAPER MONEY", 104, fill=RED, stroke=9, anchor="rs")
    big(d, (W - 40, 250), "LIES.", 116, fill=RED, stroke=9, anchor="rs")
    boxed(d, (40, 30), "PARIS 1793", 54)
    return bg


if __name__ == "__main__":
    for name, fn in (("A", thumb_a), ("B", thumb_b), ("C", thumb_c)):
        im = fn()
        assert im.size == (W, H)
        im.save(OUT / f"thumb_{name}.png", optimize=True)
        print(OUT / f"thumb_{name}.png")
