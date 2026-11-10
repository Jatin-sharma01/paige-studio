"""The portrait library: painted leaders for thumbnails, kept once and reused on every video.

    python agents/thumbs/portrait.py add <picture> --person "Xi Jinping" --facing left
    python agents/thumbs/portrait.py list

Writes library/portraits/<person>/<person>_<n>.png (background removed, trimmed) and adds it to library/portraits/index.json.
--facing is the way the face points in the picture; the thumbnail flips it to look at the middle of the frame.
The pictures themselves are not in git (see .gitignore), so index.json can list files another PC does not have.
"""
import argparse
import json
import re
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[2]
LIB = ROOT / 'library' / 'portraits'
INDEX = LIB / 'index.json'


def slug(name):
    return re.sub(r'[^a-z0-9]+', '_', name.lower()).strip('_')


def read_index():
    return json.loads(INDEX.read_text(encoding='utf-8')) if INDEX.exists() else {'portraits': []}


def plain_background(a):
    """The picture has one flat light background when its top corners and sides all agree, as the prompt asks for."""
    edge = np.concatenate([a[:12].reshape(-1, 3), a[:, :12].reshape(-1, 3), a[:, -12:].reshape(-1, 3)]).astype(np.float32)
    colour = np.median(edge, axis=0)
    return colour if colour.min() > 215 and np.percentile(np.abs(edge - colour).sum(axis=1), 90) < 40 else None


def remove_background(im, close=0):
    """The flat background the prompt asks for is keyed out, flooding in from the top and sides only: a white shirt touches the bottom
    edge and has to stay. Enclosed gaps stay too, so a collar never turns into a hole. Anything else goes through rembg.
    close = pixels of notch to fill back in, for white cloth the key ate (a headdress on the white background)."""
    a = np.asarray(im.convert('RGB'))
    colour = plain_background(a)
    if colour is None:
        from rembg import new_session, remove
        return remove(im.convert('RGB'), session=new_session('isnet-general-use')).convert('RGBA')
    near = np.abs(a.astype(np.float32) - colour).sum(axis=2) < 75
    lab, _ = ndimage.label(near)
    seeds = set(np.unique(np.concatenate([lab[0], lab[:, 0], lab[:, -1]]))) - {0}
    bg = ndimage.binary_opening(np.isin(lab, list(seeds)), iterations=2)
    # the shirt can leak into the background through a pale collar edge
    fg = ndimage.binary_erosion(~bg, iterations=2)
    fg = solid_below(fg)
    if close:
        fg = ndimage.binary_closing(np.pad(fg, close), iterations=close)[close:-close, close:-close]
    lab, n = ndimage.label(fg)
    if n > 1:  # specks cut off from the figure
        fg = lab == 1 + int(np.argmax(ndimage.sum(fg, lab, range(1, n + 1))))
    alpha = Image.fromarray((fg * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.4))
    out = im.convert('RGBA')
    out.putalpha(alpha)
    return out


def solid_below(fg):
    """Fills every row between the figure's outer edges from the neck down, so a pale collar is never a hole. Only from the neck: above it a
    hat brim overhangs the face, and the gap under the brim really is background."""
    out = fg.copy()
    rows = np.flatnonzero(fg.any(axis=1))
    if not len(rows):
        return fg
    top, bottom = rows[0], rows[-1]
    a, b = top + int((bottom - top) * 0.3), top + int((bottom - top) * 0.75)
    neck = a + int(np.argmin(fg[a:b].sum(axis=1)))
    for y in range(neck, fg.shape[0]):
        xs = np.flatnonzero(fg[y])
        if len(xs):
            out[y, xs[0]:xs[-1] + 1] = True
    return out


def add(picture, person, facing, close=0):
    im = Image.open(picture)
    # a PNG that already has a transparent background (owner, 6 Nov 2026) is used as it is, not cut again
    if im.mode in ('RGBA', 'LA', 'P') and im.convert('RGBA').getchannel('A').getextrema()[0] < 255:
        cut = im.convert('RGBA')
    else:
        cut = remove_background(im, close)
    box = cut.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
    if not box:
        raise SystemExit('Nothing left after removing the background.')
    cut = cut.crop(box)
    s = slug(person)
    (LIB / s).mkdir(parents=True, exist_ok=True)
    data = read_index()
    n = 1 + max([int(p['id'].rsplit('_', 1)[1]) for p in data['portraits'] if p['person'] == s] or [0])
    pid = f'{s}_{n}'
    cut.save(LIB / s / f'{pid}.png')
    data['portraits'].append({'id': pid, 'person': s, 'name': person, 'file': f'{s}/{pid}.png', 'facing': facing, 'from': Path(picture).name})
    INDEX.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
    print(pid)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('command', choices=['add', 'list'])
    ap.add_argument('picture', nargs='?')
    ap.add_argument('--person')
    ap.add_argument('--facing', choices=['left', 'right'], default='right')
    ap.add_argument('--close', type=int, default=0, help='fill notches up to this many pixels, for white cloth on the white background')
    a = ap.parse_args()
    if a.command == 'list':
        for p in read_index()['portraits']:
            print(p['id'], p['facing'], p['file'])
        return
    if not a.picture or not a.person:
        raise SystemExit('add needs a picture and --person "Name".')
    add(a.picture, a.person, a.facing, a.close)


if __name__ == '__main__':
    main()
