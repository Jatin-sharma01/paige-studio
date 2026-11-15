"""Thumbnails written like scenes: projects/<name>/thumbnails.json lists each thumbnail as a stack of layers, and this draws them.

    python agents/thumbs/thumbs.py <project>             draws every thumbnail
    python agents/thumbs/thumbs.py <project> a c         only these ids
    python agents/thumbs/thumbs.py <project> --refs dir  also tests them at feed size beside the pictures in dir

Writes <final>/thumbnail_<id>_<slug>.jpg (1280x720, for upload), <final>/thumbnail_src/<id>_1920.png and
out/<project>/thumb_feed.jpg, the sheet to judge them on: real YouTube feed size, on dark, next to competitors.

The rules (see rules/RULES.md, "Thumbnails"): one giant object, at most three words, no words the title already says, a number
or a name, every figure from the script. Layers, drawn in order, all in 1920x1080 pixels:
  bg       color, to, angle                                   a flat colour or gradient
  image    file, focus, zoom, bright, contrast, sat, tint, blur   a picture cropped to the frame
  rays     x, y, colors, n                                    comic sunburst
  vignette strength                                           darker corners
  chart    data, box, up, down, width                         a real price series: green while it climbs, red from its peak on
  bubble   x, y, r, color, stars, burst, label                a glossy balloon, whole or bursting
  flash    x, y, r, color                                     a soft glow behind something
  burstshape x, y, r, fill, line, points                      a comic explosion
  cast     pose, x, y (feet), h, flip, edge, head             a cut-out from agents/thumbs/cast; head = crop to the head
  text     text, x, y, size, font, fill, to, stroke, sw, rot, anchor, bar, shadow
  arrow    points [[x, y], ...], color, width                 a thick hand-drawn arrow
  stopsign x, y, r, text, crack, split, angle                 a road sign, whole, cracked, or torn in two along angle
  flag     x, y (foot of the pole), h, w, at                  the flag of China on a pole; at = 'peak' or 'end' of the last chart
  hall     lit, seed, y                                       a dark server hall in perspective, drawn, with only a few racks lit
  cobweb   x, y, r, corner                                    a cobweb in a corner of the frame
  split    x, lean, left, right, to_left, to_right            two colours divided by a jagged slanted crack
  crowd    y0, y1, rows, seed, target                         people rushing at a point, arms up
  ticket   x, y, w, text                                      a gold ticket
  deal     x, y, w, text, lines, rot                          a one-page agreement with both signature lines empty
  goldbar  x, y, w, rot                                       a gold bar seen from the front
  domino   x, y, w, h, angle, flag                            a domino with a flag on its face (china, usa, blank)
  cone     from, to, spread, color, alpha                     a beam of light
  dim      alpha, color                                       a flat wash over everything so far
  panel    file, side, x, lean, focus, zoom, bright, sat, edge    a picture on one side of a jagged crack (for this or that)
  stamp    text, x, y, size, color, rot                       a rubber stamp
  hat      x, y, w, rot, edge                                 Napoleon's bicorne
  snow     y, seed, flakes                                    a snowfield and falling snow
  waves    y, color, n                                        lines of swell on a dark sea
  rock     x, y, w, h, seed                                   a small jagged island
  tomb     x, y, w, h, crack                                  a blank gravestone
  seesaw   x, y, len, tilt, n, seed                           a plank on a pivot, a crowd on its raised end
  house    x, y (ground), w, wall, roof, gold, rot, edge      a drawn house
  sign     x, y (foot), w, text                               a red for-sale sign on a post
  street   vx, vy, rows, seed                                 a road to the horizon, a house and a sign every few metres
  hook     x, y, w, drop                                      a crane hook lifting whatever hangs at y, straps w apart
  cake     x, y (plate), w, digits                            a house-shaped birthday cake with number candles

The leader look (owner, 31 Oct 2026; one huge red country, a leader in each far corner, a title bar, small labels):
  map      red [names], style, fill, lift, center [lon, lat], span, zoom, nudge [x, y], picture, sea, shallow, land, color
           a drawn world map, Mercator, from library/maps/world.json. Names are Natural Earth's. Frames the main body of the first
           red country, fill = how much of the width it takes; center and span (degrees of longitude across the frame) override that.
           style is one of agents/thumbs/map_styles.json. zoom and nudge (a share of the frame) move it, as the Thumbnails tab does.
           main_only colours only the country's largest piece (America without Alaska and Hawaii).
           states [{names: [..] or "rest", color}]  US states painted like the subject (library/maps/us_states.json, Natural
           Earth); "rest" = every state not named in another group, skip_states (default Alaska, Hawaii), state_lines = line strength.
           picture = an id in library/map_pictures: a painted map used instead of drawing one (agents/thumbs/mappicture.py).
  portrait person, side (left, right), variant, h, x          a painting from library/portraits, in that corner, turned to the middle
  titlebar text, size, y, align (left)                        the black bar along the top
  tag      text, x, y, size, align (left), plain, fill        a small black label with a white edge; plain = no edge, fill = the words' colour

The one-character look: map with dark true (a dim blue-grey world, the country glowing red), one big portrait in the right corner,
titlebar and tag with align left, and a yellow tag along the bottom.
  tally    x, y, w, cols, n, hit, hitcolor, restcolor         n blocks across w: the first hit crossed out in red, the rest ticked (20 of 23)

The craft kit (owner, 2 Nov 2026; one huge headline with no box, a portrait coloured to sit in its scene, one warm and one cold colour):
  headline text, x, y, size, font (anton, cinzel), fill, to, sw, anchor, rot, maxw   big words with no box; shrinks to fit maxw
  portrait ..., grade [r, g, b], sat, contrast, rim, rim_w, stand_in, stand_variant  rim = a coloured light on the side facing the middle, in place of
           the white sticker edge. stand_in = another person's portrait to draw until this one exists, so the layout can be judged
  scene    id, focus, zoom, bright, contrast, sat, tint, blur a painted picture from library/scene_pictures (agents/thumbs/scenepicture.py), full frame
  band     points [[x, y], ...], w0, w1, power, color, line, linew    one thick line thinning along its path: an army or a fortune melting away
  diptych  left [layers], right [layers], x, lean, edge       two pictures, each its own stack of layers, meeting on a jagged crack

A thumbnail still missing a picture is drawn with a red NOT FOR UPLOAD bar, so a stand-in can't be uploaded by accident.
"""
import json
import math
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
W, H = 1920, 1080
FONTS = {'impact': 'C:/Windows/Fonts/impact.ttf', 'black': 'C:/Windows/Fonts/ariblk.ttf', 'hand': str(ROOT / 'engine' / 'assets' / 'fonts' / 'PatrickHand-Regular.ttf'),
         'anton': str(HERE / 'fonts' / 'Anton-Regular.ttf'), 'cinzel': str(HERE / 'fonts' / 'Cinzel-Variable.ttf')}
WEIGHTS = {'cinzel': 900}  # variable fonts: the weight to draw them in
INK = (0, 0, 0)
BADGE = (1480, 870)  # at sidebar size YouTube's duration label covers the frame from here to the corner


def rgb(c):
    if isinstance(c, (list, tuple)):
        return tuple(c)
    c = c.lstrip('#')
    return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))


def font(name, size):
    f = ImageFont.truetype(FONTS.get(name, name), int(size))
    if name in WEIGHTS:
        f.set_variation_by_axes([WEIGHTS[name]])
    return f


def paste(base, layer):
    base.paste(layer, (0, 0), layer)


def rgba():
    return Image.new('RGBA', (W, H), (0, 0, 0, 0))


# ---------------------------------------------------------------- backgrounds
def do_bg(im, l, ctx):
    a, b = rgb(l['color']), rgb(l.get('to', l['color']))
    ang = math.radians(l.get('angle', 90))
    x, y = np.meshgrid(np.linspace(0, 1, W), np.linspace(0, 1, H))
    t = np.clip(x * math.cos(ang) + y * math.sin(ang), 0, 1)[..., None]
    arr = np.array(a)[None, None] * (1 - t) + np.array(b)[None, None] * t
    im.paste(Image.fromarray(arr.astype(np.uint8)), (0, 0))


def do_box(im, l, ctx):
    """Flat safe-zone panel, shared by native studio thumbnail layouts."""
    x, y, w, h = l['x'], l['y'], l['w'], l['h']
    ImageDraw.Draw(im).rectangle([x, y, x+w-1, y+h-1], fill=rgb(l['color']))


def do_frame(im, l, ctx):
    """Source image cropped inside a bounded rectangle, without stretching."""
    w, h = int(l['w']), int(l['h'])
    with Image.open(ctx['dir'] / l['file']) as source:
        src = source.convert('RGB')
    scale = max(w/src.width, h/src.height) * l.get('zoom', 1)
    src = src.resize((round(src.width*scale), round(src.height*scale)), Image.Resampling.LANCZOS)
    fx, fy = l.get('focus', [.5, .5])
    x, y = round((src.width-w)*fx), round((src.height-h)*fy)
    im.paste(src.crop((x, y, x+w, y+h)), (int(l['x']), int(l['y'])))


def do_image(im, l, ctx):
    src = Image.open(ctx['dir'] / l['file']).convert('RGB')
    s = max(W / src.width, H / src.height) * l.get('zoom', 1.0)
    src = src.resize((round(src.width * s), round(src.height * s)), Image.LANCZOS)
    fx, fy = l.get('focus', [0.5, 0.5])
    src = src.crop((round((src.width - W) * fx), round((src.height - H) * fy), round((src.width - W) * fx) + W, round((src.height - H) * fy) + H))
    if l.get('sat') is not None:
        src = ImageEnhance.Color(src).enhance(l['sat'])
    if l.get('contrast') is not None:
        src = ImageEnhance.Contrast(src).enhance(l['contrast'])
    if l.get('bright') is not None:
        src = ImageEnhance.Brightness(src).enhance(l['bright'])
    if l.get('tint'):
        src = ImageChops.multiply(src, Image.new('RGB', src.size, rgb(l['tint'])))
    if l.get('blur'):
        src = src.filter(ImageFilter.GaussianBlur(l['blur']))
    im.paste(src, (0, 0))


def do_rays(im, l, ctx):
    x0, y0 = l.get('x', W / 2), l.get('y', H / 2)
    a, b = [rgb(c) for c in l.get('colors', ['#7a1712', '#a11f18'])]
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, H], fill=a)
    n = l.get('n', 16)
    for i in range(n):
        t0 = 2 * math.pi * i / n
        t1 = t0 + math.pi / n
        d.polygon([(x0, y0), (x0 + 3000 * math.cos(t0), y0 + 3000 * math.sin(t0)), (x0 + 3000 * math.cos(t1), y0 + 3000 * math.sin(t1))], fill=b)


def do_vignette(im, l, ctx):
    x, y = np.meshgrid(np.linspace(-1, 1, W), np.linspace(-1, 1, H))
    v = np.clip((x ** 2 + y ** 2) / 2, 0, 1) ** 1.2 * l.get('strength', 0.7)
    arr = np.asarray(im).astype(np.float32) * (1 - v[..., None])
    im.paste(Image.fromarray(arr.astype(np.uint8)), (0, 0))


def do_dim(im, l, ctx):
    lay = Image.new('RGBA', (W, H), rgb(l.get('color', '#000000')) + (int(255 * l['alpha']),))
    paste(im, lay)


def do_flash(im, l, ctx):
    x, y = np.meshgrid(np.arange(W), np.arange(H))
    d = np.sqrt((x - l['x']) ** 2 + (y - l['y']) ** 2) / l['r']
    a = np.clip(1 - d, 0, 1) ** l.get('falloff', 2)
    c = np.array(rgb(l.get('color', '#ffcc33')), dtype=np.float32)
    arr = np.asarray(im).astype(np.float32)
    arr = arr + (c - arr) * (a[..., None] * l.get('alpha', 1.0))
    im.paste(Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)), (0, 0))


# ---------------------------------------------------------------- data
def do_chart(im, l, ctx):
    series = json.loads((ctx['dir'] / l['data']).read_text(encoding='utf-8'))
    if l.get('until'):
        series = [p for p in series if p[0] <= l['until']]
    vals = [p[1] for p in series]
    x0, y0, w, h = l['box']
    lo, hi = min(vals), max(vals)
    pts = [(x0 + w * i / (len(vals) - 1), y0 + h * (1 - (v - lo) / (hi - lo))) for i, v in enumerate(vals)]
    peak = vals.index(hi)
    # the area under the fall, then a glow, then the line
    lay = rgba()
    d = ImageDraw.Draw(lay)
    d.polygon(pts[peak:] + [(pts[-1][0], y0 + h + 200), (pts[peak][0], y0 + h + 200)], fill=rgb(l.get('down', '#ff1a1a')) + (70,))
    d.polygon(pts[:peak + 1] + [(pts[peak][0], y0 + h + 200), (pts[0][0], y0 + h + 200)], fill=rgb(l.get('up', '#22ff66')) + (34,))
    paste(im, lay)
    width = l.get('width', 20)
    for seg, col in ((pts[:peak + 1], l.get('up', '#22ff66')), (pts[peak:], l.get('down', '#ff1a1a'))):
        glow = rgba()
        ImageDraw.Draw(glow).line(seg, fill=rgb(col) + (255,), width=width + 26, joint='curve')
        paste(im, glow.filter(ImageFilter.GaussianBlur(20)))
        d2 = ImageDraw.Draw(im)
        d2.line(seg, fill=INK, width=width + 10, joint='curve')
        d2.line(seg, fill=rgb(col), width=width, joint='curve')
    ctx['anchors'] = {'peak': pts[peak], 'end': pts[-1]}


# ---------------------------------------------------------------- objects
def sphere(r, color):
    """A glossy ball as RGBA numpy, lit from the top left."""
    s = int(r * 2) + 4
    y, x = np.mgrid[0:s, 0:s]
    nx, ny = (x - s / 2) / r, (y - s / 2) / r
    rr = nx ** 2 + ny ** 2
    mask = np.clip((1 - rr) * r / 2, 0, 1)
    nz = np.sqrt(np.clip(1 - rr, 0, 1))
    lx, ly, lz = -0.5, -0.6, 0.63
    diff = np.clip(nx * lx + ny * ly + nz * lz, 0, 1)
    spec = np.clip(nx * (-0.4) + ny * (-0.5) + nz * 0.77, 0, 1) ** 60
    rim = (1 - nz) ** 3
    c = np.array(rgb(color), dtype=np.float32) / 255
    shade = (0.28 + 0.92 * diff)[..., None] * c + (rim * 0.55)[..., None] * np.array([1.0, 0.75, 0.55]) + spec[..., None] * 1.3
    out = np.dstack([np.clip(shade, 0, 1) * 255, mask * 255]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')


def star_points(cx, cy, r, rot=-math.pi / 2):
    return [(cx + (r if i % 2 == 0 else r * 0.4) * math.cos(rot + i * math.pi / 5), cy + (r if i % 2 == 0 else r * 0.4) * math.sin(rot + i * math.pi / 5)) for i in range(10)]


def do_bubble(im, l, ctx):
    x, y, r = l['x'], l['y'], l['r']
    color = l.get('color', '#e0121a')
    ball = sphere(r, color)
    bx, by = int(x - ball.width / 2), int(y - ball.height / 2)
    if l.get('stars'):
        # a big star and four small ones, wrapped a little towards the edge, as on the flag
        d = ImageDraw.Draw(ball)
        cx, cy = ball.width / 2, ball.height / 2
        d.polygon(star_points(cx - r * 0.30, cy - r * 0.10, r * 0.34), fill=(255, 214, 10, 255))
        for ang, dist in ((-55, 0.68), (-22, 0.72), (12, 0.72), (45, 0.66)):
            sx = cx - r * 0.30 + math.cos(math.radians(ang)) * dist * r
            sy = cy - r * 0.10 + math.sin(math.radians(ang)) * dist * r
            d.polygon(star_points(sx, sy, r * 0.105, rot=math.radians(ang + 90)), fill=(255, 214, 10, 255))
        # the highlight goes back over the stars
        hl = sphere(r, color).split()
        hi = np.asarray(Image.merge('RGB', hl[:3])).astype(np.float32)
        spec = np.clip(hi.min(axis=2) - 170, 0, 85) / 85
        arr = np.asarray(ball).astype(np.float32)
        arr[..., :3] = arr[..., :3] + (255 - arr[..., :3]) * spec[..., None]
        ball = Image.fromarray(arr.astype(np.uint8), 'RGBA')
    if l.get('burst'):
        rng = np.random.default_rng(l.get('seed', 3))
        # a jagged hole opens on one side of the ball: everything past the crack line is gone
        ang0 = math.radians(l.get('open', -20))
        arr = np.asarray(ball).copy()
        yy, xx = np.mgrid[0:ball.height, 0:ball.width]
        rel = (xx - ball.width / 2) * math.cos(ang0) + (yy - ball.height / 2) * math.sin(ang0)
        perp = -(xx - ball.width / 2) * math.sin(ang0) + (yy - ball.height / 2) * math.cos(ang0)
        jag = np.sin(perp / (r * 0.05)) * r * 0.05 + np.sin(perp / (r * 0.017)) * r * 0.022
        cut = r * l.get('cut', 0.3) + jag
        arr[..., 3] = np.where(rel > cut, 0, arr[..., 3])
        ball = Image.fromarray(arr, 'RGBA')
        im.paste(ball, (bx, by), ball)
        # white torn lip along the edge
        edge = Image.fromarray(((rel > cut - 11) & (rel <= cut + 3) & (np.asarray(sphere(r, color))[..., 3] > 128)).astype(np.uint8) * 255).filter(ImageFilter.GaussianBlur(1))
        lip = Image.new('RGBA', ball.size, (255, 236, 180, 255))
        im.paste(lip, (bx, by), edge)
        # the scraps fly away from the hole
        d = ImageDraw.Draw(im)
        for i in range(l.get('scraps', 42)):
            spread = rng.uniform(-1.25, 1.25)
            a = ang0 + spread
            dist = r * rng.uniform(0.55, 1.7)
            sx = x + math.cos(a) * dist
            sy = y + math.sin(a) * dist
            sz = rng.uniform(r * 0.022, r * 0.11) * (1.25 - abs(spread) * 0.4)
            rot = rng.uniform(0, 6.28)
            pts = [(sx + math.cos(rot + k * 2.1 + rng.uniform(-.5, .5)) * sz * rng.uniform(.6, 1.3), sy + math.sin(rot + k * 2.1 + rng.uniform(-.5, .5)) * sz * rng.uniform(.6, 1.3)) for k in range(3 + i % 3)]
            d.polygon(pts, fill=rgb(color) if i % 5 else (255, 214, 10))
            d.line(pts + [pts[0]], fill=INK, width=max(2, int(sz * 0.12)))
    else:
        im.paste(ball, (bx, by), ball)
    d = ImageDraw.Draw(im)
    if l.get('outline', 0):
        d.ellipse([x - r, y - r, x + r, y + r], outline=INK, width=l['outline'])
    if l.get('label'):
        f = font(l.get('font', 'impact'), l.get('size', r * 0.6))
        d.text((x, y), l['label'], font=f, fill=(255, 255, 255), stroke_width=l.get('sw', 12), stroke_fill=INK, anchor='mm')


def do_burstshape(im, l, ctx):
    x, y, r = l['x'], l['y'], l['r']
    n = l.get('points', 14)
    pts = []
    for i in range(n * 2):
        a = math.pi * i / n - math.pi / 2
        rr = r * (1 + 0.1 * math.sin(i * 1.9)) if i % 2 == 0 else r * (0.62 + 0.08 * math.sin(i * 2.7))
        pts.append((x + math.cos(a) * rr * l.get('wide', 1.25), y + math.sin(a) * rr * l.get('tall', 0.9)))
    d = ImageDraw.Draw(im)
    d.polygon(pts, fill=rgb(l.get('fill', '#ffd60a')))
    d.line(pts + [pts[0]], fill=rgb(l.get('line', '#000000')), width=l.get('sw', 12), joint='curve')


def cutout(name, key_tol=70):
    src = Image.open(HERE / 'cast' / f'{name}.png').convert('RGB')
    a = np.asarray(src).astype(np.int32)
    # green screen: how far each pixel is from pure key colour
    green = a[..., 1] - np.maximum(a[..., 0], a[..., 2])
    alpha = np.clip(255 - (green - 20) * 255 / key_tol, 0, 255).astype(np.uint8)
    # no green spill on the edges
    fixed = a.copy()
    spill = green > 0
    fixed[..., 1] = np.where(spill, np.maximum(a[..., 0], a[..., 2]), a[..., 1])
    im = Image.merge('RGBA', (*Image.fromarray(fixed.astype(np.uint8)).split(), Image.fromarray(alpha)))
    box = im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
    return im.crop(box)


def do_cast(im, l, ctx):
    c = cutout(l['pose'])
    if l.get('head'):
        # the top part of the figure: head and shoulders, for a big reaction
        c = c.crop((0, 0, c.width, int(c.height * l['head'])))
    s = l['h'] / c.height
    c = c.resize((round(c.width * s), round(c.height * s)), Image.LANCZOS)
    if l.get('flip'):
        c = c.transpose(Image.FLIP_LEFT_RIGHT)
    if l.get('rot'):
        c = c.rotate(l['rot'], expand=True, resample=Image.BICUBIC)
    edge = l.get('edge', 12)
    px, py = int(l['x'] - c.width / 2), int(l['y'] - c.height)
    if edge:
        # a white sticker edge, so she lifts off anything behind her
        mask = Image.new('L', (W, H), 0)
        mask.paste(c.getchannel('A'), (px, py))
        grown = mask.filter(ImageFilter.MaxFilter(edge * 2 + 1)).filter(ImageFilter.GaussianBlur(1.2))
        im.paste(Image.new('RGB', (W, H), rgb(l.get('edgecolor', '#ffffff'))), (0, 0), grown)
    im.paste(c, (px, py), c)


def do_text(im, l, ctx):
    f = font(l.get('font', 'impact'), l['size'])
    lay = rgba()
    d = ImageDraw.Draw(lay)
    text = l['text']
    sw = l.get('sw', int(l['size'] * 0.07))
    anchor = l.get('anchor', 'mm')
    x, y = l['x'], l['y']
    if l.get('bar'):
        b = d.textbbox((x, y), text, font=f, anchor=anchor)
        pad = l.get('pad', [34, 18])
        d.rectangle([b[0] - pad[0], b[1] - pad[1], b[2] + pad[0], b[3] + pad[1]], fill=rgb(l['bar']))
    if l.get('shadow', True) and not l.get('bar'):
        sh = rgba()
        ImageDraw.Draw(sh).text((x + sw * 0.8, y + sw), text, font=f, fill=(0, 0, 0, 220), stroke_width=sw, stroke_fill=(0, 0, 0, 220), anchor=anchor)
        lay = Image.alpha_composite(lay, sh.filter(ImageFilter.GaussianBlur(sw * 0.5)))
        d = ImageDraw.Draw(lay)
    if l.get('to'):
        d.text((x, y), text, font=f, fill=rgb(l.get('stroke', '#000000')) + (255,), stroke_width=sw, stroke_fill=rgb(l.get('stroke', '#000000')), anchor=anchor)
        mask = rgba()
        ImageDraw.Draw(mask).text((x, y), text, font=f, fill=(255, 255, 255, 255), anchor=anchor)
        b = mask.getbbox()
        grad = np.linspace(0, 1, max(1, b[3] - b[1]))[:, None, None]
        arr = (np.array(rgb(l['fill']))[None, None] * (1 - grad) + np.array(rgb(l['to']))[None, None] * grad).astype(np.uint8)
        g = Image.fromarray(np.repeat(arr, b[2] - b[0], axis=1))
        lay.paste(g, (b[0], b[1]), mask.crop(b).getchannel('A'))
    else:
        d.text((x, y), text, font=f, fill=rgb(l.get('fill', '#ffffff')), stroke_width=sw if not l.get('bar') else 0, stroke_fill=rgb(l.get('stroke', '#000000')), anchor=anchor)
    if l.get('rot'):
        lay = lay.rotate(l['rot'], center=(x, y), resample=Image.BICUBIC)
    paste(im, lay)


def do_arrow(im, l, ctx):
    pts = [tuple(p) for p in l['points']]
    col = rgb(l.get('color', '#ffd60a'))
    w = l.get('width', 26)
    d = ImageDraw.Draw(im)
    (x1, y1), (x2, y2) = pts[-2], pts[-1]
    a = math.atan2(y2 - y1, x2 - x1)
    hl = w * 2.6
    head = [(x2 + math.cos(a) * hl * 0.5, y2 + math.sin(a) * hl * 0.5), (x2 + math.cos(a + 2.5) * hl, y2 + math.sin(a + 2.5) * hl), (x2 + math.cos(a - 2.5) * hl, y2 + math.sin(a - 2.5) * hl)]
    d.line(pts, fill=INK, width=w + 14, joint='curve')
    d.polygon(head, fill=INK, outline=INK)
    d.line(head + [head[0]], fill=INK, width=14)
    d.line(pts, fill=col, width=w, joint='curve')
    d.polygon(head, fill=col)


def do_stopsign(im, l, ctx):
    x, y, r = l['x'], l['y'], l['r']

    def octa(rr):
        return [(x + rr * math.cos(math.pi / 8 + i * math.pi / 4), y + rr * math.sin(math.pi / 8 + i * math.pi / 4)) for i in range(8)]
    lay = rgba()
    d = ImageDraw.Draw(lay)
    d.polygon(octa(r * 1.06), fill=INK + (255,))
    d.polygon(octa(r), fill=(255, 255, 255, 255))
    d.polygon(octa(r * 0.92), fill=(214, 16, 24, 255))
    d.text((x, y), l.get('text', 'STOP'), font=font('black', r * 0.56), fill=(255, 255, 255, 255), anchor='mm')
    if l.get('crack'):
        rng = np.random.default_rng(l.get('seed', 5))
        for k in range(l['crack']):
            a = rng.uniform(0, 6.28)
            px, py = x + math.cos(a) * r * 0.05, y + math.sin(a) * r * 0.05
            pts = [(px, py)]
            for i in range(5):
                a += rng.uniform(-0.45, 0.45)
                px += math.cos(a) * r * 0.22
                py += math.sin(a) * r * 0.22
                pts.append((px, py))
            d.line(pts, fill=INK + (255,), width=int(r * 0.03), joint='curve')
    if not l.get('split'):
        paste(im, lay)
        return
    # torn along a jagged line through the middle, the two halves pushed apart
    ang = math.radians(l.get('angle', -30))
    yy, xx = np.mgrid[0:H, 0:W]
    along = (xx - x) * math.cos(ang) + (yy - y) * math.sin(ang)
    across = -(xx - x) * math.sin(ang) + (yy - y) * math.cos(ang)
    jag = np.sin(along / (r * 0.09)) * r * 0.05 + np.sin(along / (r * 0.031)) * r * 0.022
    a = np.asarray(lay)
    gap = l['split']
    for sign in (-1, 1):
        keep = (across * sign > jag * sign)
        part = a.copy()
        part[..., 3] = np.where(keep, part[..., 3], 0)
        half = Image.fromarray(part, 'RGBA').rotate(sign * l.get('tilt', -7), center=(x, y), resample=Image.BICUBIC)
        shift = (int(-math.sin(ang) * gap * sign), int(math.cos(ang) * gap * sign))
        moved = rgba()
        moved.paste(half, shift, half)
        paste(im, moved)


def do_flag(im, l, ctx):
    x, y = l.get('x'), l.get('y')
    if l.get('at'):
        x, y = ctx['anchors'][l['at']]
    h, w = l.get('h', 300), l.get('w', 260)
    top = y - h
    d = ImageDraw.Draw(im)
    d.line([(x, y), (x, top)], fill=INK, width=20)
    d.line([(x, y), (x, top)], fill=(230, 230, 230), width=10)
    # the cloth, with a wave along it
    fh = w * 0.62
    n = 40
    wave = lambda t: math.sin(t * 5.2) * fh * 0.09 * t
    upper = [(x + w * i / n, top + wave(i / n)) for i in range(n + 1)]
    lower = [(x + w * i / n, top + fh + wave(i / n)) for i in range(n, -1, -1)]
    d.polygon(upper + lower, fill=(222, 16, 24))
    d.line(upper + lower + [upper[0]], fill=INK, width=9, joint='curve')
    d.polygon(star_points(x + w * 0.2, top + fh * 0.32, w * 0.115), fill=(255, 214, 10))
    for ang, dist in ((-40, 0.2), (-10, 0.22), (20, 0.22), (50, 0.2)):
        d.polygon(star_points(x + w * 0.2 + math.cos(math.radians(ang)) * dist * w, top + fh * 0.32 + math.sin(math.radians(ang)) * dist * w, w * 0.038), fill=(255, 214, 10))


def do_hall(im, l, ctx):
    """A server hall drawn in perspective: dark racks going away on both sides, nearly every light off."""
    vx, vy = l.get('vx', 1240), l.get('vy', 470)
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, H], fill=(5, 7, 13))
    d.polygon([(0, H), (W, H), (W, 900), (vx, vy), (0, 860)], fill=(22, 27, 40))
    d.polygon([(0, 0), (W, 0), (vx, vy)], fill=(14, 17, 27))
    rng = np.random.default_rng(l.get('seed', 4))
    rows = l.get('rows', 7)
    lit_every = l.get('lit', 5)
    idx = 0
    for side in (-1, 1):
        edge = 0 if side < 0 else W
        for k in range(rows):
            # racks from far to near: t goes from the vanishing point to the frame edge
            t0 = (k / rows) ** 2.1
            t1 = ((k + 0.88) / rows) ** 2.1
            x0, x1 = vx + (edge - vx) * t0, vx + (edge - vx) * t1
            top = lambda t: vy + (-120 - vy) * t
            bot = lambda t: vy + (1130 - vy) * t
            d.polygon([(x0, top(t0)), (x1, top(t1)), (x1, bot(t1)), (x0, bot(t0))], fill=(38, 46, 66), outline=(92, 108, 145))
            on = idx % lit_every == 0
            idx += 1
            # shelves and their little lights
            for j in range(1, 11):
                f = j / 11
                y0, y1 = top(t0) + (bot(t0) - top(t0)) * f, top(t1) + (bot(t1) - top(t1)) * f
                d.line([(x0, y0), (x1, y1)], fill=(70, 82, 112), width=max(1, int(1 + t1 * 7)))
                for m in range(1, 5):
                    g = m / 5
                    px, py = x0 + (x1 - x0) * g, y0 + (y1 - y0) * g + 4
                    pr = max(1.5, t1 * 11)
                    lit = on and rng.uniform() < 0.8
                    d.ellipse([px - pr, py - pr, px + pr, py + pr], fill=(50, 255, 120) if lit else (18, 22, 30))


def do_cobweb(im, l, ctx):
    x, y, r = l['x'], l['y'], l['r']
    corner = l.get('corner', 'tr')
    a0 = {'tr': 90, 'tl': 0, 'br': 180, 'bl': 270}[corner]
    n = 7
    lay = rgba()
    d = ImageDraw.Draw(lay)
    col = (232, 236, 245, 235)
    width = l.get('width', 5)
    spokes = [math.radians(a0 + 90 * i / (n - 1)) for i in range(n)]
    for a in spokes:
        d.line([(x, y), (x + math.cos(a) * r, y + math.sin(a) * r)], fill=col, width=width)
    for ring in (0.28, 0.46, 0.64, 0.82, 1.0):
        for a, b in zip(spokes, spokes[1:]):
            p0 = (x + math.cos(a) * r * ring, y + math.sin(a) * r * ring)
            p1 = (x + math.cos(b) * r * ring, y + math.sin(b) * r * ring)
            mid = (x + math.cos((a + b) / 2) * r * ring * 0.82, y + math.sin((a + b) / 2) * r * ring * 0.82)
            d.line([p0, mid, p1], fill=col, width=width, joint='curve')
    paste(im, lay)


def do_split(im, l, ctx):
    """Two halves of the story: the colours meet on a jagged slanted crack."""
    a0, a1 = rgb(l['left']), rgb(l.get('to_left', l['left']))
    b0, b1 = rgb(l['right']), rgb(l.get('to_right', l['right']))
    yy, xx = np.mgrid[0:H, 0:W]
    x0, lean = l.get('x', 960), l.get('lean', 150)
    line = x0 + lean * (0.5 - yy / H) + np.sin(yy / 34) * 24 + np.sin(yy / 11) * 9
    t = (yy / H)[..., None]
    left = np.array(a0)[None, None] * (1 - t) + np.array(a1)[None, None] * t
    right = np.array(b0)[None, None] * (1 - t) + np.array(b1)[None, None] * t
    out = np.where((xx < line)[..., None], left, right)
    edge = np.abs(xx - line) < l.get('edge', 11)
    out[edge] = (0, 0, 0)
    im.paste(Image.fromarray(out.astype(np.uint8)), (0, 0))


def stick(d, x, y, s, color, seed):
    """A little figure, arms in the air, running. y = feet."""
    r = np.random.default_rng(seed)
    hy = y - s * 0.86
    lean = r.uniform(-0.1, 0.1) * s
    lw = max(3, int(s * 0.055))
    d.line([(x, y - s * 0.3), (x + lean, hy + s * 0.12)], fill=INK, width=lw)
    d.line([(x, y - s * 0.3), (x - s * 0.17, y)], fill=INK, width=lw)
    d.line([(x, y - s * 0.3), (x + s * 0.17, y)], fill=INK, width=lw)
    d.line([(x + lean, hy + s * 0.2), (x + lean - s * 0.24, hy - s * r.uniform(0.1, 0.25))], fill=INK, width=lw)
    d.line([(x + lean, hy + s * 0.2), (x + lean + s * 0.24, hy - s * r.uniform(0.1, 0.25))], fill=INK, width=lw)
    hr = s * 0.13
    d.ellipse([x + lean - hr, hy - hr, x + lean + hr, hy + hr], fill=color, outline=INK, width=max(2, int(lw * 0.7)))


def do_crowd(im, l, ctx):
    d = ImageDraw.Draw(im)
    y0, y1 = l['y0'], l['y1']
    rows = l.get('rows', 7)
    rng = np.random.default_rng(l.get('seed', 11))
    colors = [rgb(c) for c in l.get('colors', ['#ffffff', '#ffe0b2', '#ffd60a', '#9bd1ff', '#ffb3a7'])]
    for r in range(rows):
        t = r / max(1, rows - 1)
        y = y0 + (y1 - y0) * t ** 1.35
        s = l.get('smin', 40) + (l.get('smax', 230) - l.get('smin', 40)) * t ** 1.5
        n = int(W / (s * 0.46)) + 2
        for i in range(n):
            x = (i + rng.uniform(-0.3, 0.3)) * W / (n - 1)
            stick(d, x, y + rng.uniform(-s * 0.1, s * 0.1), s, colors[int(rng.integers(0, len(colors)))], int(rng.integers(0, 99999)))


def do_ticket(im, l, ctx):
    x, y, w = l['x'], l['y'], l['w']
    h = w * 0.5
    lay = Image.new('RGBA', (int(w + 40), int(h + 40)), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.rounded_rectangle([20, 20, w + 20, h + 20], radius=w * 0.05, fill=(255, 214, 10), outline=INK, width=max(6, int(w * 0.022)))
    for side in (20, w + 20):
        d.ellipse([side - h * 0.14, 20 + h * 0.36, side + h * 0.14, 20 + h * 0.64], fill=(0, 0, 0, 0), outline=INK, width=max(6, int(w * 0.02)))
    d.text((w / 2 + 20, h / 2 + 20), l.get('text', 'SHARE'), font=font('black', h * 0.34), fill=INK, anchor='mm')
    lay = lay.rotate(l.get('rot', -6), expand=True, resample=Image.BICUBIC)
    im.paste(lay, (int(x - lay.width / 2), int(y - lay.height / 2)), lay)


def do_deal(im, l, ctx):
    x, y, w = l['x'], l['y'], l['w']
    h = w * 1.28
    lay = Image.new('RGBA', (int(w + 40), int(h + 40)), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.rectangle([20, 20, w + 20, h + 20], fill=(244, 236, 214), outline=INK, width=max(6, int(w * 0.012)))
    d.text((w / 2 + 20, h * 0.11 + 20), l.get('text', 'AGREEMENT'), font=font('black', w * 0.105), fill=INK, anchor='mm')
    for i in range(l.get('lines', 6)):
        ly = 20 + h * (0.24 + i * 0.075)
        d.line([(20 + w * 0.1, ly), (20 + w * (0.9 if i % 3 != 2 else 0.62), ly)], fill=(176, 166, 142), width=max(4, int(w * 0.012)))
    for side in (0.1, 0.56):
        ly = 20 + h * 0.9
        d.line([(20 + w * side, ly), (20 + w * (side + 0.34), ly)], fill=INK, width=max(5, int(w * 0.012)))
    lay = lay.rotate(l.get('rot', -4), expand=True, resample=Image.BICUBIC)
    im.paste(lay, (int(x - lay.width / 2), int(y - lay.height / 2)), lay)


def do_goldbar(im, l, ctx):
    x, y, w = l['x'], l['y'], l['w']
    h = w * 0.42
    lay = Image.new('RGBA', (int(w + 40), int(h + 40)), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    inset, top = w * 0.13, h * 0.38
    edge = max(6, int(w * 0.008))
    d.polygon([(20 + inset, 20), (20 + w - inset, 20), (20 + w, 20 + h), (20, 20 + h)], fill=(188, 128, 8), outline=INK, width=edge)
    d.polygon([(20 + inset, 20), (20 + w - inset, 20), (20 + w - inset * 1.25, 20 + top), (20 + inset * 1.25, 20 + top)], fill=(255, 226, 92), outline=INK, width=edge)
    d.polygon([(20 + inset * 1.25, 20 + top), (20 + w - inset * 1.25, 20 + top), (20 + w, 20 + h), (20, 20 + h)], fill=(240, 180, 22), outline=INK, width=edge)
    lay = lay.rotate(l.get('rot', 0), expand=True, resample=Image.BICUBIC)
    im.paste(lay, (int(x - lay.width / 2), int(y - lay.height / 2)), lay)


def do_domino(im, l, ctx):
    x, y, w, h = l['x'], l['y'], l['w'], l['h']
    face = Image.new('RGBA', (int(w), int(h)), (245, 245, 240, 255))
    d = ImageDraw.Draw(face)
    flag = l.get('flag')
    if flag == 'china':
        d.rectangle([0, 0, w, h], fill=(222, 16, 24))
        d.polygon(star_points(w * 0.3, h * 0.2, w * 0.2), fill=(255, 214, 10))
        for ang, dist in ((-40, 0.34), (-10, 0.36), (20, 0.36), (50, 0.32)):
            d.polygon(star_points(w * 0.3 + math.cos(math.radians(ang)) * dist * w, h * 0.2 + math.sin(math.radians(ang)) * dist * w, w * 0.065), fill=(255, 214, 10))
    elif flag == 'usa':
        stripes = 13
        for i in range(stripes):
            d.rectangle([0, h * i / stripes, w, h * (i + 1) / stripes], fill=(214, 26, 40) if i % 2 == 0 else (255, 255, 255))
        d.rectangle([0, 0, w * 0.62, h * 7 / stripes], fill=(30, 50, 130))
        for r in range(5):
            for c in range(4):
                d.polygon(star_points(w * (0.09 + c * 0.15), h * (0.05 + r * 0.095), w * 0.045), fill=(255, 255, 255))
    else:
        d.rectangle([0, 0, w, h], fill=l.get('fill', (40, 44, 52)))
    d.rectangle([0, h * 0.5 - 7, w, h * 0.5 + 7], fill=INK if flag != 'blank' else (90, 90, 96))
    d.rectangle([0, 0, w - 1, h - 1], outline=INK, width=14)
    side = Image.new('RGBA', (int(w + l.get('depth', 40)), int(h)), (0, 0, 0, 0))
    ds = ImageDraw.Draw(side)
    ds.rectangle([w, 0, w + l.get('depth', 40), h], fill=(190, 190, 185, 255), outline=INK, width=10)
    side.paste(face, (0, 0), face)
    rot = side.rotate(l.get('angle', 0), expand=True, resample=Image.BICUBIC, center=None)
    im.paste(rot, (int(x - rot.width / 2), int(y - rot.height)), rot)


def do_cone(im, l, ctx):
    (x0, y0), (x1, y1) = l['from'], l['to']
    a = math.atan2(y1 - y0, x1 - x0)
    n = math.hypot(x1 - x0, y1 - y0)
    sp = l.get('spread', 0.3)
    pts = [(x0, y0), (x0 + n * math.cos(a - sp), y0 + n * math.sin(a - sp)), (x0 + n * math.cos(a + sp), y0 + n * math.sin(a + sp))]
    lay = rgba()
    ImageDraw.Draw(lay).polygon(pts, fill=rgb(l.get('color', '#fff3b0')) + (int(255 * l.get('alpha', 0.45)),))
    paste(im, lay.filter(ImageFilter.GaussianBlur(l.get('blur', 18))))
    if l.get('torch'):
        n = l['torch']
        back = (x0 - math.cos(a) * n, y0 - math.sin(a) * n)
        d = ImageDraw.Draw(im)
        d.line([back, (x0, y0)], fill=INK, width=int(n * 0.62))
        d.line([back, (x0, y0)], fill=(255, 214, 10), width=int(n * 0.42))


def do_panel(im, l, ctx):
    """A painting on one side of a jagged crack: this one or that one."""
    x0, lean = l.get('x', 960), l.get('lean', 150)
    side = l.get('side', 'left')
    box = x0 + abs(lean) if side == 'left' else W - x0 + abs(lean)
    src = Image.open(ctx['dir'] / l['file']).convert('RGB')
    s = max(box / src.width, H / src.height) * l.get('zoom', 1.0)
    src = src.resize((round(src.width * s), round(src.height * s)), Image.LANCZOS)
    fx, fy = l.get('focus', [0.5, 0.5])
    left, top = round((src.width - box) * fx), round((src.height - H) * fy)
    src = src.crop((left, top, left + round(box), top + H))
    if l.get('sat') is not None:
        src = ImageEnhance.Color(src).enhance(l['sat'])
    if l.get('contrast') is not None:
        src = ImageEnhance.Contrast(src).enhance(l['contrast'])
    if l.get('bright') is not None:
        src = ImageEnhance.Brightness(src).enhance(l['bright'])
    yy, xx = np.mgrid[0:H, 0:W]
    line = x0 + lean * (0.5 - yy / H) + np.sin(yy / 34) * 24 + np.sin(yy / 11) * 9
    keep = xx < line if side == 'left' else xx >= line
    frame = Image.new('RGB', (W, H))
    frame.paste(src, (0 if side == 'left' else W - round(box), 0))
    im.paste(frame, (0, 0), Image.fromarray(keep.astype(np.uint8) * 255))
    if l.get('edge', 11):
        im.paste((0, 0, 0), (0, 0), Image.fromarray((np.abs(xx - line) < l.get('edge', 11)).astype(np.uint8) * 255))


def do_stamp(im, l, ctx):
    f = font(l.get('font', 'impact'), l['size'])
    col = rgb(l.get('color', '#e01018'))
    lay = rgba()
    d = ImageDraw.Draw(lay)
    x, y = l['x'], l['y']
    b = d.textbbox((x, y), l['text'], font=f, anchor='mm')
    pad = l['size'] * 0.16
    box = [b[0] - pad, b[1] - pad, b[2] + pad, b[3] + pad]
    d.rounded_rectangle(box, radius=l['size'] * 0.08, fill=rgb(l.get('fill', '#ffffff')) + (255,), outline=col + (255,), width=int(l['size'] * 0.07))
    d.text((x, y), l['text'], font=f, fill=col + (255,), anchor='mm')
    paste(im, lay.rotate(l.get('rot', 0), center=(x, y), resample=Image.BICUBIC))


def do_hat(im, l, ctx):
    """The bicorne, seen from the front: a crescent with a tricolour cockade."""
    x, y, w = l['x'], l['y'], l['w']
    h = w * 0.42
    n = 48
    top = [(x - w / 2 + w * i / n, y - h * math.sin(math.pi * i / n) ** 0.8) for i in range(n + 1)]
    low = [(x - w / 2 + w * i / n, y - h * 0.24 * math.sin(math.pi * i / n)) for i in range(n, -1, -1)]
    trim = [(px, py + w * 0.018) for px, py in top]
    lay = rgba()
    d = ImageDraw.Draw(lay)
    d.polygon(top + low, fill=(18, 18, 26, 255))
    d.line(trim, fill=(226, 178, 56, 255), width=max(4, int(w * 0.016)), joint='curve')
    cx, cy, r = x + w * 0.05, y - h * 0.58, w * 0.075
    for rr, c in ((r, (30, 60, 170)), (r * 0.68, (250, 250, 250)), (r * 0.36, (220, 20, 30))):
        d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=c + (255,), outline=(0, 0, 0, 255), width=max(2, int(w * 0.004)))
    if l.get('rot'):
        lay = lay.rotate(l['rot'], center=(x, y - h / 2), resample=Image.BICUBIC)
    if l.get('edge', 10):
        im.paste(Image.new('RGB', (W, H), rgb(l.get('edgecolor', '#ffffff'))), (0, 0), lay.getchannel('A').filter(ImageFilter.MaxFilter(l.get('edge', 10) * 2 + 1)))
    paste(im, lay)


def do_snow(im, l, ctx):
    rng = np.random.default_rng(l.get('seed', 2))
    y0 = l.get('y', 800)
    d = ImageDraw.Draw(im)
    top = [(x, y0 + math.sin(x / 230) * 26 + math.sin(x / 71) * 9) for x in range(0, W + 20, 20)]
    d.polygon(top + [(W, H), (0, H)], fill=rgb(l.get('color', '#e8eef8')))
    d.line(top, fill=(160, 178, 208), width=8, joint='curve')
    for i in range(l.get('flakes', 150)):
        fx, fy = rng.uniform(0, W), rng.uniform(0, H)
        r = rng.uniform(3, 15)
        d.ellipse([fx - r, fy - r, fx + r, fy + r], fill=(255, 255, 255))


def do_waves(im, l, ctx):
    d = ImageDraw.Draw(im)
    y0, n = l.get('y', 300), l.get('n', 9)
    col = rgb(l.get('color', '#2f7f99'))
    rng = np.random.default_rng(l.get('seed', 3))
    for r in range(n):
        y = y0 + (H - y0) * (r / n) ** 1.5
        step = 90 + r * 34
        for k in range(int(W / step) + 2):
            x = k * step + rng.uniform(-step, step) * 0.5
            d.arc([x, y, x + step * 0.7, y + 18 + r * 5], 200, 340, fill=col, width=3 + r)


def do_rock(im, l, ctx):
    x, y, w, h = l['x'], l['y'], l['w'], l['h']
    rng = np.random.default_rng(l.get('seed', 6))
    n = 11
    pts = [(x - w / 2 + w * i / n, y - h * math.sin(math.pi * i / n) * rng.uniform(0.55, 1.0)) for i in range(n + 1)]
    d = ImageDraw.Draw(im)
    d.ellipse([x - w * 0.62, y - h * 0.09, x + w * 0.62, y + h * 0.13], fill=(232, 244, 248))
    d.polygon(pts + [(x + w / 2, y), (x - w / 2, y)], fill=(74, 62, 54))
    d.line(pts + [(x + w / 2, y), (x - w / 2, y), pts[0]], fill=INK, width=max(4, int(w * 0.018)), joint='curve')


def do_tomb(im, l, ctx):
    x, y, w, h = l['x'], l['y'], l['w'], l['h']
    d = ImageDraw.Draw(im)
    r = w / 2
    for grow, col in ((14, INK), (0, (150, 154, 162))):
        d.ellipse([x - r - grow, y - h - grow, x + r + grow, y - h + w + grow], fill=col)
        d.rectangle([x - r - grow, y - h + r, x + r + grow, y], fill=col)
    d.ellipse([x - r * 0.84, y - h + r * 0.16, x + r * 0.84, y - h + r * 1.84], fill=(178, 182, 190))
    d.rectangle([x - r * 0.84, y - h + r, x + r * 0.84, y - h * 0.08], fill=(178, 182, 190))
    if l.get('crack'):
        rng = np.random.default_rng(l.get('seed', 3))
        px, py = x + r * 0.5, y - h * 0.9
        pts = [(px, py)]
        for i in range(l['crack']):
            px += rng.uniform(-w * 0.09, w * 0.05)
            py += h * 0.08
            pts.append((px, py))
        d.line(pts, fill=(60, 62, 70), width=9, joint='curve')


def house_on(d, x, y, w, wall=(240, 232, 214), roof=(150, 40, 34), line=14, lit=False):
    """A flat MS Paint house. y = the ground."""
    bh, rh = w * 0.56, w * 0.42
    left, right, ty = x - w * 0.42, x + w * 0.42, y - bh
    d.rectangle([x + w * 0.19, ty - rh * 0.95, x + w * 0.31, ty], fill=(120, 60, 50), outline=INK, width=line)
    d.rectangle([left, ty, right, y], fill=wall, outline=INK, width=line)
    d.polygon([(x - w * 0.52, ty), (x, ty - rh), (x + w * 0.52, ty)], fill=roof)
    d.line([(x - w * 0.52, ty), (x, ty - rh), (x + w * 0.52, ty), (x - w * 0.52, ty)], fill=INK, width=line, joint='curve')
    d.rectangle([x - w * 0.09, y - bh * 0.56, x + w * 0.09, y], fill=(110, 56, 36), outline=INK, width=line)
    glass = (255, 240, 170) if lit else (150, 205, 240)
    for wx in (x - w * 0.28, x + w * 0.28):
        d.rectangle([wx - w * 0.08, y - bh * 0.72, wx + w * 0.08, y - bh * 0.4], fill=glass, outline=INK, width=line)


def do_house(im, l, ctx):
    x, y, w = l['x'], l['y'], l['w']
    lay = rgba()
    d = ImageDraw.Draw(lay)
    if l.get('gold'):
        house_on(d, x, y, w, wall=(255, 208, 40), roof=(232, 150, 12), line=l.get('line', 14), lit=True)
        # a shine across the wall and sparkles, so it reads as metal and not yellow paint
        ty = y - w * 0.56
        d.polygon([(x - w * 0.4, ty + w * 0.28), (x - w * 0.14, ty + 8), (x - w * 0.02, ty + 8), (x - w * 0.4, ty + w * 0.42)], fill=(255, 244, 170, 255))
        for sx, sy, sr in ((-0.47, -0.62, 0.075), (0.44, -0.75, 0.055), (0.53, -0.28, 0.07), (0.06, -0.82, 0.04)):
            px, py, r = x + w * sx, y + w * sy, w * sr
            d.polygon([(px, py - r), (px + r * 0.2, py - r * 0.2), (px + r, py), (px + r * 0.2, py + r * 0.2), (px, py + r), (px - r * 0.2, py + r * 0.2), (px - r, py), (px - r * 0.2, py - r * 0.2)], fill=(255, 255, 255, 255))
    else:
        house_on(d, x, y, w, wall=rgb(l.get('wall', '#f0e8d6')), roof=rgb(l.get('roof', '#96281f')), line=l.get('line', 14), lit=l.get('lit', False))
    if l.get('rot'):
        lay = lay.rotate(l['rot'], center=(x, y - w * 0.45), resample=Image.BICUBIC)
    if l.get('edge'):
        im.paste(Image.new('RGB', (W, H), rgb(l.get('edgecolor', '#ffffff'))), (0, 0), lay.getchannel('A').filter(ImageFilter.MaxFilter(l['edge'] * 2 + 1)))
    paste(im, lay)


def sign_on(d, x, y, w, text='FOR SALE'):
    h = w * 0.5
    line = max(3, int(w * 0.045))
    d.line([(x, y), (x, y - w * 1.1)], fill=INK, width=line * 3)
    d.line([(x, y), (x, y - w * 1.1)], fill=(240, 240, 235), width=line)
    d.rectangle([x - w / 2, y - w * 1.08, x + w / 2, y - w * 1.08 + h], fill=(216, 18, 26), outline=INK, width=line)
    words = text.split()
    for i, word in enumerate(words):
        d.text((x, y - w * 1.08 + h * (i + 0.5) / len(words)), word, font=font('impact', max(8, w * 0.25)), fill=(255, 255, 255), anchor='mm')


def do_sign(im, l, ctx):
    sign_on(ImageDraw.Draw(im), l['x'], l['y'], l['w'], l.get('text', 'FOR SALE'))


def do_street(im, l, ctx):
    """A road to the horizon with a house and a for-sale sign every few metres."""
    vx, vy = l.get('vx', 960), l.get('vy', 400)
    d = ImageDraw.Draw(im)
    d.rectangle([0, vy, W, H], fill=rgb(l.get('grass', '#5e9e44')))
    d.polygon([(vx - 8, vy), (vx + 8, vy), (W * 0.82, H), (W * 0.18, H)], fill=(58, 60, 66))
    rows = l.get('rows', 8)
    for k in range(rows):
        t = ((k + 1) / rows) ** 2.1
        y = vy + (H - vy) * t
        w = 80 + t * l.get('size', 640)
        for side in (-1, 1):
            house_on(d, vx + side * (70 + t * 1000), y, w, line=max(2, int(w * 0.014)), roof=(150, 40, 34) if (k + (side > 0)) % 2 else (60, 74, 110))
            sign_on(d, vx + side * (34 + t * 450), y + t * 18, 26 + t * 280)


def do_hook(im, l, ctx):
    x, y, w = l['x'], l['y'], l['w']
    d = ImageDraw.Draw(im)
    knot = y - l.get('drop', 170)
    for dx in (-w / 2, w / 2):
        d.line([(x, knot), (x + dx, y)], fill=INK, width=18)
        d.line([(x, knot), (x + dx, y)], fill=(255, 196, 40), width=9)
    d.line([(x, -10), (x, knot - 110)], fill=INK, width=20)
    d.line([(x, -10), (x, knot - 110)], fill=(190, 194, 200), width=9)
    d.rectangle([x - 62, knot - 170, x + 62, knot - 78], fill=(255, 196, 40), outline=INK, width=11)
    d.arc([x - 62, knot - 110, x + 62, knot + 20], 300, 240, fill=INK, width=32)
    d.arc([x - 62, knot - 110, x + 62, knot + 20], 300, 240, fill=(200, 204, 212), width=16)


def do_seesaw(im, l, ctx):
    x, y, n = l['x'], l['y'], l.get('n', 40)
    length, tilt = l.get('len', 1500), math.radians(l.get('tilt', -14))
    d = ImageDraw.Draw(im)
    d.polygon([(x, y), (x - 130, y + 330), (x + 130, y + 330)], fill=(255, 196, 40), outline=INK, width=14)
    cx, cy = math.cos(tilt), math.sin(tilt)
    a, b = (x - length / 2 * cx, y - length / 2 * cy), (x + length / 2 * cx, y + length / 2 * cy)
    d.line([a, b], fill=INK, width=64)
    d.line([a, b], fill=(186, 122, 64), width=42)
    rng = np.random.default_rng(l.get('seed', 8))
    s = l.get('s', 120)
    cols = [rgb(c) for c in ['#ffffff', '#ffe0b2', '#9bd1ff', '#ffb3a7']]
    rows = l.get('rows', 4)
    for r in range(rows):
        for i in range(n // rows):
            t = 0.1 + 0.88 * (i + rng.uniform(0, 0.5)) / (n // rows)
            px = x + t * length / 2 * cx
            py = y + t * length / 2 * cy - 28 - (rows - 1 - r) * s * 0.62
            stick(d, px, py, s, cols[int(rng.integers(0, len(cols)))], int(rng.integers(0, 99999)))


def do_cake(im, l, ctx):
    """A birthday cake in the shape of a house: sponge walls, icing on the roof, number candles on top."""
    x, y, w = l['x'], l['y'], l['w']
    d = ImageDraw.Draw(im)
    bh, rh = w * 0.5, w * 0.34
    left, right, ty = x - w * 0.46, x + w * 0.46, y - bh
    d.ellipse([x - w * 0.62, y - w * 0.07, x + w * 0.62, y + w * 0.09], fill=(250, 250, 250), outline=INK, width=12)
    d.rectangle([left, ty, right, y], fill=(248, 214, 150), outline=INK, width=14)
    for k in (0.42, 0.72):
        d.rectangle([left + 7, ty + bh * k - bh * 0.04, right - 7, ty + bh * k + bh * 0.04], fill=(240, 90, 130))
    d.rectangle([x - w * 0.1, y - bh * 0.62, x + w * 0.1, y - 7], fill=(92, 50, 30), outline=INK, width=12)
    # the icing on the roof, running down over the walls
    roof = [(x - w * 0.54, ty + 6), (x, ty - rh), (x + w * 0.54, ty + 6)]
    rng = np.random.default_rng(l.get('seed', 4))
    for k in range(9):
        dx = left + (right - left) * (k + 0.5) / 9
        d.rounded_rectangle([dx - w * 0.028, ty - 3, dx + w * 0.028, ty + rng.uniform(0.1, 0.3) * bh], radius=w * 0.028, fill=(255, 250, 244), outline=INK, width=8)
    d.polygon(roof, fill=(255, 250, 244))
    d.line(roof + [roof[0]], fill=INK, width=14, joint='curve')
    for k in range(34):
        t = rng.uniform(0.08, 0.92)
        v = rng.uniform(0.06, 0.82) * (1 - abs(t - 0.5) * 2)
        sx, sy = x - w * 0.5 + w * t, ty - rh * v
        d.line([(sx - 9, sy - 5), (sx + 9, sy + 5)], fill=[(226, 40, 60), (40, 120, 220), (255, 196, 20), (40, 180, 90)][k % 4], width=8)
    # the number candles stand on the roof
    size = l.get('size', w * 0.5)
    f = font('black', size)
    digits = l.get('digits', '40')
    tx, ty2 = x, ty - rh * 0.62 - size * 0.42
    b = d.textbbox((tx, ty2), digits, font=f, anchor='mm')
    d.text((tx, ty2), digits, font=f, fill=(255, 214, 10), stroke_width=int(size * 0.05), stroke_fill=INK, anchor='mm')
    for fx in (b[0] + (b[2] - b[0]) * 0.27, b[0] + (b[2] - b[0]) * 0.75):
        fy = b[1] - size * 0.1
        d.line([(fx, fy + size * 0.1), (fx, fy - size * 0.03)], fill=INK, width=8)
        s = size * 0.13
        flame = [(fx, fy - s * 2.1), (fx + s * 0.72, fy - s * 0.65), (fx, fy), (fx - s * 0.72, fy - s * 0.65)]
        d.polygon(flame, fill=(255, 120, 20))
        d.line(flame + [flame[0]], fill=INK, width=7, joint='curve')
        d.polygon([(fx, fy - s * 1.25), (fx + s * 0.34, fy - s * 0.55), (fx, fy - s * 0.2), (fx - s * 0.34, fy - s * 0.55)], fill=(255, 240, 120))


# ---------------------------------------------------------------- the leader look
def mercator(lat):
    return math.degrees(math.log(math.tan(math.pi / 4 + math.radians(max(-84, min(84, lat))) / 2)))


def main_body(country):
    """The largest polygon: the lower 48 without Alaska, France without its islands."""
    def area(poly):
        xs, ys = zip(*poly[0])
        return (max(xs) - min(xs)) * (mercator(max(ys)) - mercator(min(ys)))
    return max(country['shapes'], key=area)


def map_style(l):
    styles = json.loads((HERE / 'map_styles.json').read_text(encoding='utf-8'))['styles']
    want = l.get('style') or ('dark' if l.get('dark') else 'classic')
    return next((s for s in styles if s['id'] == want), styles[0])


def find_map_picture(mid):
    index = ROOT / 'library' / 'map_pictures' / 'index.json'
    rows = json.loads(index.read_text(encoding='utf-8'))['maps'] if index.exists() else []
    return next((m for m in rows if m['id'] == mid and (ROOT / 'library' / 'map_pictures' / m['file']).exists()), None)


def do_map(im, l, ctx):
    if l.get('picture'):
        row = find_map_picture(l['picture'])
        if row:
            pic = Image.open(ROOT / 'library' / 'map_pictures' / row['file']).convert('RGB').resize((W, H), Image.LANCZOS)
            im.paste(pic, (0, 0))
            return
    world = json.loads((ROOT / 'library' / 'maps' / 'world.json').read_text(encoding='utf-8'))['countries']
    named = {c['name']: c for c in world}
    red = l.get('red', [])
    for n in red:
        if n not in named:
            raise SystemExit(f'map: no country called "{n}". Use the Natural Earth name, e.g. "United States of America".')
    if l.get('center'):
        lon, lat = l['center']
        span = l.get('span', 70)
        my = mercator(lat)
    else:
        xs, ys = zip(*main_body(named[red[0]])[0])
        lon = (min(xs) + max(xs)) / 2
        my = (mercator(min(ys)) + mercator(max(ys))) / 2
        span = (max(xs) - min(xs)) / l.get('fill', 0.42)
        # tall countries are limited by the height under the title bar, not by the width
        span = max(span, (mercator(max(ys)) - mercator(min(ys))) / 0.62 * W / H)
        my += span * H / W * l.get('lift', 0.05)
    span /= l.get('zoom', 1)
    dx, dy = l.get('nudge', (0, 0))  # chosen on the Thumbnails tab: a share of the frame
    lon += dx * span
    my -= dy * span * H / W
    k = 2  # drawn at twice the size, then reduced: smooth coasts
    scale = W * k / span
    st = map_style(l)

    def pts(ring, shift):
        return [((x + shift - lon) * scale + W * k / 2, (my - mercator(y)) * scale + H * k / 2) for x, y in ring]
    sea, shallow = rgb(l.get('sea', st['sea'])), rgb(l.get('shallow', st['shallow']))
    land, hot = rgb(l.get('land', st['land'])), rgb(l.get('color', st['hot']))
    border, edgecolor = rgb(l.get('border', st['border'])), rgb(l.get('edgecolor', st['edge']))
    land_m, line_m, red_m = (Image.new('L', (W * k, H * k), 0) for _ in range(3))
    dl, dn, dr = ImageDraw.Draw(land_m), ImageDraw.Draw(line_m), ImageDraw.Draw(red_m)
    for shift in (-360, 0, 360):
        for c in world:
            for poly in c['shapes']:
                dl.polygon(pts(poly[0], shift), fill=255)
                for hole in poly[1:]:
                    dl.polygon(pts(hole, shift), fill=0)
                if c['name'] in red and (not l.get('main_only') or poly is main_body(c)):
                    dr.polygon(pts(poly[0], shift), fill=255)
                    for hole in poly[1:]:
                        dr.polygon(pts(hole, shift), fill=0)
                else:
                    dn.line(pts(poly[0], shift), fill=255, width=k + 1, joint='curve')

    def small(m):
        return m.resize((W, H), Image.LANCZOS)

    def alpha(m):
        return np.asarray(m).astype(np.float32) / 255

    def mix(a, col, amount):
        return a + (np.array(col, dtype=np.float32) - a) * amount[..., None]
    land_s, red_s = small(land_m), small(red_m)
    x, y = np.meshgrid(np.linspace(-1, 1, W), np.linspace(-1, 1, H))
    rng = np.random.default_rng(l.get('seed', 5))
    # slow blotches, so land and sea look painted rather than filled
    blotch = sum(np.asarray(Image.fromarray(rng.normal(0, 1, (H // s, W // s)).astype(np.float32)).resize((W, H), Image.BICUBIC)) * w for s, w in ((120, 1), (40, 0.6), (12, 0.3)))
    tone = 1 + blotch * st.get('mottle', 0.05)
    # the sea: lighter in the middle of the frame, and shallow water along every coast
    arr = np.full((H, W, 3), sea, dtype=np.float32) * (1.1 - np.clip(x ** 2 + y ** 2, 0, 1) * 0.2)[..., None] * tone[..., None]
    arr = mix(arr, shallow, np.clip(alpha(land_s.filter(ImageFilter.GaussianBlur(26))) * 1.2, 0, 1) * 0.5)
    arr = mix(arr, shallow, np.clip(alpha(land_s.filter(ImageFilter.GaussianBlur(7))) * 1.3, 0, 1) * 0.55)
    # the land: darker towards its coasts, which gives it some body
    coast = 1 - alpha(land_s.filter(ImageFilter.GaussianBlur(12)))
    painted = np.array(land, dtype=np.float32) * tone[..., None] * (1 - coast * 0.3)[..., None]
    arr += (painted - arr) * alpha(land_s)[..., None]
    if st.get('grid'):
        grid = Image.new('L', (W * k, H * k), 0)
        dg = ImageDraw.Draw(grid)
        step = 5 if span < 60 else 10 if span < 140 else 20
        for g in range(-180, 181, step):
            gx = (g - lon) * scale + W * k / 2
            dg.line([(gx, 0), (gx, H * k)], fill=255, width=k)
        for g in range(-80, 81, step):
            gy = (my - mercator(g)) * scale + H * k / 2
            dg.line([(0, gy), (W * k, gy)], fill=255, width=k)
        arr = mix(arr, border, alpha(small(grid)) * 0.28)
    arr = mix(arr, border, alpha(small(line_m)) * 0.75)
    # the subject stands above the map: a shadow under it, a glow on dark maps, a pale edge, and light from the top left
    def subject(arr, mask_big, colour):
        m_s = small(mask_big)
        shadow = alpha(m_s.filter(ImageFilter.GaussianBlur(14)))
        arr = mix(arr, (0, 0, 0), np.roll(shadow, (14, 10), (0, 1)) * 0.5)
        if st.get('glow'):
            arr = mix(arr, colour, alpha(m_s.filter(ImageFilter.GaussianBlur(l.get('glow', st['glow'])))) * 0.8)
        arr = mix(arr, edgecolor, alpha(small(mask_big.filter(ImageFilter.MaxFilter(l.get('edge', 4) * 2 * k + 1)))))
        soft = alpha(m_s.filter(ImageFilter.GaussianBlur(9)))
        light = np.clip(soft - np.roll(soft, (9, 9), (0, 1)), 0, 1)  # bright along the top-left inside edge
        deep = np.clip(soft - np.roll(soft, (-9, -9), (0, 1)), 0, 1)  # dark along the bottom-right one
        fill = np.array(colour, dtype=np.float32) * (1 + blotch[..., None] * 0.035) * (1.04 - y[..., None] * 0.08)
        fill += (255 - fill) * light[..., None] * 0.6
        fill *= 1 - deep[..., None] * 0.45
        return arr + (fill - arr) * alpha(m_s)[..., None]

    if red:
        arr = subject(arr, red_m, hot)
    # US states (library/maps/us_states.json): groups painted like the subject, "rest" = every state not named in another group;
    # thin darker lines between the states of a group. states: [{"names": ["Texas"], "color": "#2a62d8"}, {"names": "rest"}]
    if l.get('states'):
        us = json.loads((ROOT / 'library' / 'maps' / 'us_states.json').read_text(encoding='utf-8'))['states']
        skip = set(l.get('skip_states', ['Alaska', 'Hawaii']))
        named_states = {n for g in l['states'] if g['names'] != 'rest' for n in g['names']}
        lines = Image.new('L', (W * k, H * k), 0)
        dli = ImageDraw.Draw(lines)
        for g in l['states']:
            names = [u['name'] for u in us if u['name'] not in named_states and u['name'] not in skip] if g['names'] == 'rest' else g['names']
            m = Image.new('L', (W * k, H * k), 0)
            dm = ImageDraw.Draw(m)
            for u in us:
                if u['name'] in names:
                    for poly in u['shapes']:
                        dm.polygon(pts(poly[0], 0), fill=255)
                        dli.line(pts(poly[0], 0) + [pts(poly[0], 0)[0]], fill=255, width=k * 2, joint='curve')
            arr = subject(arr, m, rgb(g.get('color', st['hot'])))
        arr = mix(arr, (40, 12, 10), alpha(small(lines)) * l.get('state_lines', 0.55))
    # a little paper grain and darker edges, so it is not flat vector art
    grain = rng.normal(0, 1, (H // 4, W // 4)).astype(np.float32)
    grain = np.asarray(Image.fromarray(grain).resize((W, H), Image.BICUBIC))
    arr += grain[..., None] * l.get('grain', st.get('grain', 5))
    arr *= (1 - np.clip(x ** 2 + y ** 2 - 0.6, 0, 1) * 0.22)[..., None]
    im.paste(Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)), (0, 0))


def find_portrait(person, variant=None):
    """The library's portrait for a person, or None when the owner has not made one yet."""
    index = ROOT / 'library' / 'portraits' / 'index.json'
    rows = json.loads(index.read_text(encoding='utf-8'))['portraits'] if index.exists() else []
    rows = [p for p in rows if p['person'] == person and (ROOT / 'library' / 'portraits' / p['file']).exists()]
    if variant:
        rows = [p for p in rows if p['id'] == variant] or rows
    return rows[0] if rows else None


def grade_figure(fig, l):
    """The cut-out's colours moved towards the scene it stands in."""
    a = fig.getchannel('A')
    rgb_ = fig.convert('RGB')
    if l.get('sat') is not None:
        rgb_ = ImageEnhance.Color(rgb_).enhance(l['sat'])
    if l.get('contrast') is not None:
        rgb_ = ImageEnhance.Contrast(rgb_).enhance(l['contrast'])
    if l.get('grade'):
        rgb_ = ImageChops.multiply(rgb_, Image.new('RGB', rgb_.size, tuple(int(255 * g) for g in l['grade'])))
    out = rgb_.convert('RGBA')
    out.putalpha(a)
    return out


def do_portrait(im, l, ctx):
    side = l.get('side', 'left')
    h = l.get('h', 960)
    p = find_portrait(l['person'], l.get('variant'))
    if not p and l.get('stand_in'):
        p = find_portrait(l['stand_in'], l.get('stand_variant'))
    if not p:
        # not made yet: a grey stand-in with the name, so the rest of the thumbnail can already be judged
        w = int(h * 0.8)
        fig = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        d = ImageDraw.Draw(fig)
        d.ellipse([w * 0.27, h * 0.03, w * 0.73, h * 0.56], fill=(92, 96, 106, 255))
        d.rounded_rectangle([0, h * 0.6, w, h * 1.2], radius=w * 0.2, fill=(70, 74, 84, 255))
        d.text((w / 2, h * 0.3), l['person'].replace('_', ' ').upper(), font=font('black', w * 0.075), fill=(235, 235, 235, 255), anchor='mm')
    else:
        fig = Image.open(ROOT / 'library' / 'portraits' / p['file']).convert('RGBA')
        s = h / fig.height
        fig = fig.resize((round(fig.width * s), h), Image.LANCZOS)
        # turned to the middle of the frame
        if (side == 'left') != (p.get('facing') == 'right'):
            fig = fig.transpose(Image.FLIP_LEFT_RIGHT)
    centre = l.get('x', 290 if side == 'left' else W - 290)
    px, py = int(centre - fig.width / 2), int(H - h + l.get('down', 40))
    fig = grade_figure(fig, l)
    mask = Image.new('L', (W, H), 0)
    mask.paste(fig.getchannel('A'), (px, py))
    grown = mask.filter(ImageFilter.MaxFilter(5))
    if l.get('rim'):
        # lifted by a dark halo and lit along the side facing the middle, with no sticker edge
        halo = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        halo.paste((0, 0, 0, l.get('halo', 170)), (0, 0), mask.filter(ImageFilter.MaxFilter(9)))
        paste(im, halo.filter(ImageFilter.GaussianBlur(34)))
        im.paste(fig, (px, py), fig)
        arr = np.asarray(mask).astype(np.float32) / 255
        rim_w = l.get('rim_w', 11)
        edge = np.clip(arr - np.roll(arr, rim_w if side == 'right' else -rim_w, axis=1), 0, 1)
        edge = np.asarray(Image.fromarray((edge * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))).astype(np.float32) / 255
        base = np.asarray(im).astype(np.float32)
        base += (np.array(rgb(l['rim']), dtype=np.float32) - base) * (edge * 0.85)[..., None]
        im.paste(Image.fromarray(np.clip(base, 0, 255).astype(np.uint8)), (0, 0))
        return
    shadow = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    shadow.paste((0, 0, 0, 150), (10, 8), grown)
    paste(im, shadow.filter(ImageFilter.GaussianBlur(16)))
    im.paste((255, 255, 255), (0, 0), grown)
    im.paste(fig, (px, py), fig)


def do_titlebar(im, l, ctx):
    size = l.get('size', 104)
    f = font('black', size)
    d = ImageDraw.Draw(im)
    left = l.get('align') == 'left'
    pad = 38
    x, anchor = (pad + 14, 'la') if left else (W / 2, 'ma')
    room = l.get('maxw', 1340 if left else W - 200)
    b = d.textbbox((x, 0), l['text'], font=f, anchor=anchor)
    while b[2] - b[0] > room and size > 40:
        size -= 4
        f = font('black', size)
        b = d.textbbox((x, 0), l['text'], font=f, anchor=anchor)
    y = l.get('y', 36 if left else 22)
    d.rectangle([0 if left else b[0] - pad, y, b[2] + pad, y + b[3] - b[1] + 40], fill=INK)
    d.text((x, y + 20 - b[1]), l['text'], font=f, fill=rgb(l.get('fill', '#ffffff')), anchor=anchor)


def do_tag(im, l, ctx):
    size = l.get('size', 68)
    f = font('black', size)
    d = ImageDraw.Draw(im)
    left = l.get('align') == 'left'
    pad = 26
    x, y, anchor = (52 if left else l['x']), l.get('y', 168), 'la' if left else 'ma'
    b = d.textbbox((x, 0), l['text'], font=f, anchor=anchor)
    plain = l.get('plain')
    d.rectangle([0 if left else b[0] - pad, y, b[2] + pad, y + b[3] - b[1] + 36], fill=INK, outline=None if plain else (255, 255, 255), width=0 if plain else 5)
    d.text((x, y + 18 - b[1]), l['text'], font=f, fill=rgb(l.get('fill', '#ffffff')), anchor=anchor)


def do_tally(im, l, ctx):
    x, y, w, cols, n, hit = l['x'], l['y'], l['w'], l.get('cols', 6), l['n'], l['hit']
    gap = l.get('gap', 16)
    size = (w - gap * (cols - 1)) / cols
    d = ImageDraw.Draw(im)
    for i in range(n):
        cx, cy = x + (i % cols) * (size + gap), y + (i // cols) * (size + gap)
        crossed = i < hit
        d.rounded_rectangle([cx, cy, cx + size, cy + size], radius=size * 0.14, fill=rgb(l.get('hitcolor', '#e0202a') if crossed else l.get('restcolor', '#1fb45a')), outline=(255, 255, 255), width=max(4, int(size * 0.04)))
        m, t = size * 0.25, max(8, int(size * 0.14))
        if crossed:
            d.line([(cx + m, cy + m), (cx + size - m, cy + size - m)], fill=(255, 255, 255), width=t)
            d.line([(cx + size - m, cy + m), (cx + m, cy + size - m)], fill=(255, 255, 255), width=t)
        else:
            d.line([(cx + m * 0.9, cy + size * 0.52), (cx + size * 0.43, cy + size - m), (cx + size - m * 0.8, cy + m)], fill=(255, 255, 255), width=t, joint='curve')


def do_headline(im, l, ctx):
    """The big words, with no box: a tall condensed face, shrunk only if they would run past maxw."""
    size = l['size']
    name = l.get('font', 'anton')
    measure = ImageDraw.Draw(Image.new('L', (8, 8)))
    if l.get('maxw'):
        while measure.textlength(l['text'], font=font(name, size)) > l['maxw'] and size > 40:
            size -= 4
    do_text(im, {**l, 'font': name, 'size': size, 'sw': l.get('sw', int(size * 0.055))}, ctx)


def scene_file(sid):
    f = ROOT / 'library' / 'scene_pictures' / f'{sid}.jpg'
    return f if f.exists() else None


def do_scene(im, l, ctx):
    f = scene_file(l['id'])
    if f:
        do_image(im, {**l, 'file': f}, ctx)
        return
    # not made yet: the rest of the thumbnail can already be judged
    do_bg(im, {'color': '#2b3038', 'to': '#0c0e12', 'angle': 90}, ctx)
    ImageDraw.Draw(im).text((W / 2, H / 2), l['id'].replace('_', ' ').upper(), font=font('black', 44), fill=(120, 124, 132), anchor='mm')


def do_band(im, l, ctx):
    from scipy.interpolate import PchipInterpolator
    xs, ys = np.array(l['points'], dtype=float).T
    t = np.linspace(0, 1, len(xs))
    u = np.linspace(0, 1, 160)
    px, py = PchipInterpolator(t, xs)(u), PchipInterpolator(t, ys)(u)
    widths = (l['w0'] - l.get('w1', 12)) * (1 - u) ** l.get('power', 1.7) + l.get('w1', 12)
    a = np.arctan2(np.gradient(py), np.gradient(px))
    upper = list(zip(px + np.sin(a) * widths / 2, py - np.cos(a) * widths / 2))
    lower = list(zip(px - np.sin(a) * widths / 2, py + np.cos(a) * widths / 2))
    shape = upper + lower[::-1]
    shadow = rgba()
    ImageDraw.Draw(shadow).polygon([(x + 10, y + 16) for x, y in shape], fill=(0, 0, 0, 190))
    paste(im, shadow.filter(ImageFilter.GaussianBlur(18)))
    lay = rgba()
    d = ImageDraw.Draw(lay)
    d.polygon(shape, fill=rgb(l.get('color', '#e2121a')) + (255,))
    if l.get('linew', 9):
        d.line(shape + [shape[0]], fill=rgb(l.get('line', '#ffffff')) + (255,), width=l.get('linew', 9), joint='curve')
    paste(im, lay)


def do_diptych(im, l, ctx):
    left, right = Image.new('RGB', (W, H)), Image.new('RGB', (W, H))
    for canvas, layers in ((left, l['left']), (right, l['right'])):
        for sub in layers:
            KINDS[sub['kind']](canvas, sub, ctx)
    yy, xx = np.mgrid[0:H, 0:W]
    line = l.get('x', 960) + l.get('lean', 110) * (0.5 - yy / H) + np.sin(yy / 34) * 24 + np.sin(yy / 11) * 9
    out = Image.fromarray(np.where((xx < line)[..., None], np.asarray(left), np.asarray(right)).astype(np.uint8))
    im.paste(out, (0, 0))
    if l.get('edge', 9):
        im.paste((0, 0, 0), (0, 0), Image.fromarray((np.abs(xx - line) < l.get('edge', 9)).astype(np.uint8) * 255))


KINDS = {k[3:]: v for k, v in globals().items() if k.startswith('do_')}


def flat(layers):
    """Every layer, including the ones inside a diptych."""
    for l in layers:
        yield l
        if l['kind'] == 'diptych':
            yield from flat(l['left'] + l['right'])


def missing_pictures(spec):
    out = []
    for l in flat(spec['layers']):
        if l['kind'] == 'portrait' and not exact_portrait(l['person'], l.get('variant')):
            out.append(l['person'])
        if l['kind'] == 'scene' and not scene_file(l['id']):
            out.append(l['id'])
    return out


def exact_portrait(person, variant):
    """Like find_portrait, but a named variant that does not exist counts as missing."""
    p = find_portrait(person, variant)
    return p if p and (not variant or p['id'] == variant) else None


def draw(spec, ctx):
    im = Image.new('RGB', (W, H), (0, 0, 0))
    for l in spec['layers']:
        KINDS[l['kind']](im, l, ctx)
    if missing_pictures(spec):
        d = ImageDraw.Draw(im)
        d.rectangle([0, H - 64, W, H], fill=(220, 16, 24))
        d.text((W / 2, H - 32), 'STAND-IN: NOT FOR UPLOAD', font=font('black', 42), fill=(255, 255, 255), anchor='mm')
    return im


def lint(spec):
    layers = list(flat(spec['layers']))
    leader = any(l['kind'] == 'titlebar' for l in layers)
    words = [l['text'] for l in layers if l['kind'] in ('text', 'titlebar', 'tag', 'headline') and not l.get('small')]
    n = sum(len(w.split()) for w in words)
    title = set(re.findall(r'[a-z0-9$%]+', spec.get('title', '').lower()))
    used = set(re.findall(r'[a-z0-9$%]+', ' '.join(words).lower()))
    repeat = sorted(x for x in used & title if len(x) > 2)
    msg = []
    # the two-character map look carries a bar and two labels; everything else stays at a few huge words
    most = 4 if any(l['kind'] == 'headline' or l.get('align') == 'left' for l in layers) else 8 if leader else 3
    if n > most:
        msg.append(f'{n} words on the thumbnail ({most} at most)')
    for name in sorted(set(missing_pictures(spec))):
        msg.append(f'no picture of {name} yet: a stand-in is drawn, marked not for upload')
    for l in layers:
        if l['kind'] == 'map' and l.get('picture') and not find_map_picture(l['picture']):
            msg.append(f"no map picture {l['picture']}: the drawn map is used")
    if repeat:
        msg.append(f'repeats the title: {repeat}')
    if len(spec.get('title', '')) > 60:
        msg.append(f"title is {len(spec['title'])} characters (60 at most)")
    for l in layers:
        if l['kind'] in ('text', 'headline'):
            box = ImageDraw.Draw(Image.new('L', (8, 8))).textbbox((l['x'], l['y']), l['text'], font=font(l.get('font', 'anton' if l['kind'] == 'headline' else 'impact'), l['size']), anchor=l.get('anchor', 'mm'))
            if box[2] > BADGE[0] and box[3] > BADGE[1]:
                msg.append(f"\"{l['text']}\" runs under the duration badge")
    return msg


def wrap(d, text, f, width, lines=2):
    out, cur = [], ''
    for w in text.split():
        if d.textlength((cur + ' ' + w).strip(), font=f) <= width:
            cur = (cur + ' ' + w).strip()
        else:
            out.append(cur)
            cur = w
    out.append(cur)
    return out[:lines]


def feed_sheet(made, refs, path, length='43:34'):
    """The real test: YouTube cards at home-feed size mixed with what they compete against."""
    home = (360, 202)
    cols, card_h = 4, 202 + 74
    extra = [Image.open(r).convert('RGB') for r in sorted(refs)] if refs else []
    pool = []
    for i, (name, title, f) in enumerate(made):
        pool.append((name, title, Image.open(f).convert('RGB')))
        if i < len(extra):
            pool.append(('', '', extra[i]))
    rows = math.ceil(len(pool) / cols)
    sheet = Image.new('RGB', (cols * (home[0] + 24) + 24, rows * (card_h + 18) + 24), (15, 15, 15))
    d = ImageDraw.Draw(sheet)
    fb = font('C:/Windows/Fonts/arialbd.ttf', 17)
    fs = font('C:/Windows/Fonts/arial.ttf', 14)

    def badge(x, y, w, h, size):
        t = font('C:/Windows/Fonts/arialbd.ttf', size)
        tw = d.textlength(length, font=t)
        d.rounded_rectangle([x + w - tw - 12, y + h - size - 10, x + w - 4, y + h - 4], radius=3, fill=(0, 0, 0))
        d.text((x + w - tw - 8, y + h - size - 8), length, font=t, fill=(255, 255, 255))
    for i, (name, title, img) in enumerate(pool):
        x, y = 24 + (i % cols) * (home[0] + 24), 24 + (i // cols) * (card_h + 18)
        sheet.paste(img.resize(home, Image.LANCZOS), (x, y))
        badge(x, y, home[0], home[1], 13)
        if name:
            d.text((x, y + home[1] + 8), f'[{name}]', font=fs, fill=(255, 230, 0))
            for k, line in enumerate(wrap(d, title, fb, home[0] - 34)):
                d.text((x + 28, y + home[1] + 8 + k * 21), line, font=fb, fill=(241, 241, 241))
    sheet.save(path, quality=90)


def video_length(proj):
    """The real length, for the duration label on the feed test."""
    try:
        end = int(json.loads((proj / 'scenes.json').read_text(encoding='utf-8'))['scenes'][-1]['end'])
    except (OSError, KeyError, IndexError, ValueError):
        return '43:34'
    return f'{end // 60}:{end % 60:02d}'


def main():
    args = sys.argv[1:]
    project = args[0]
    refs = None
    if '--refs' in args:
        k = args.index('--refs')
        refs = list(Path(args[k + 1]).glob('*.jpg'))
        args = args[:k] + args[k + 2:]
    only = set(args[1:])
    proj = ROOT / 'projects' / project
    specs = json.loads((proj / 'thumbnails.json').read_text(encoding='utf-8'))['thumbnails']
    release = json.loads((proj / 'release.json').read_text(encoding='utf-8'))['folder']
    final = ROOT.parent / release / 'final'
    (final / 'thumbnail_src').mkdir(parents=True, exist_ok=True)
    made = []
    for spec in specs:
        out = final / f"thumbnail_{spec['id']}_{spec['slug']}.jpg"
        if not only or spec['id'] in only:
            im = draw(spec, {'dir': proj})
            im.save(final / 'thumbnail_src' / f"{spec['id']}_{spec['slug']}_1920.png")
            im.resize((1280, 720), Image.LANCZOS).save(out, quality=93)
            for m in lint(spec):
                print(f"  {spec['id']}: {m}")
            print('drew', spec['id'], spec['slug'])
        if out.exists():
            made.append((spec['id'], spec.get('title', ''), out))
    (ROOT / 'out' / project).mkdir(parents=True, exist_ok=True)
    feed_sheet(made, refs, ROOT / 'out' / project / 'thumb_feed.jpg', video_length(proj))


if __name__ == '__main__':
    main()
