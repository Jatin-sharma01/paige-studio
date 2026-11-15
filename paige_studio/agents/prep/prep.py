"""Get downloaded pictures ready for the screen, the way the locked look shows them.

    python agents/prep/prep.py fit <project> assets/images/potosi.jpg [--box full|host|close]
    python agents/prep/prep.py print <project> assets/images/cortes.jpg [--height 900]
    python agents/prep/prep.py all <project>                 every picture in assets/images and assets/documents
    python agents/prep/prep.py texture <out.jpg>             a plain paper texture (own work) for a channel kit

fit:   a copy the exact size the picture fills in its box (assets/fit/<name>_<width>.jpg). The browser then
       scales it by a few percent at most instead of shrinking a huge scan, which is what made fine lines
       flicker on Ep 04. Pictures already small enough are left as they are.
print: a paper print for the collage look (assets/paper/<name>.png): torn white border, soft shadow,
       transparent outside. Used for portraits and paintings shown whole on a stage scene.
Both log the new file in assets/index.json with the original's source and licence.
Made from the Ep 04 scripts (scratch/paper_print.py and the fit step of build_storyboard.py).
"""
import argparse
import random
import sys
from pathlib import Path

from PIL import Image, ImageOps, ImageDraw, ImageFilter

Image.MAX_IMAGE_PIXELS = None  # museum scans run to hundreds of megapixels

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'shared'))
import assets_index  # noqa: E402

# The size a picture fills at full zoom: whole frame, the host's screen box, the close-up's bigger box.
BOXES = {'full': (1920, 1080), 'host': (1160, 652), 'close': (1080, 608)}
PICTURES = ('.jpg', '.jpeg', '.png', '.webp')


def original_entry(project: str, rel: str) -> dict:
    log = assets_index.load(project)['assets']
    return next((a for a in log if a['file'] == rel), None) or next((a for a in log if Path(a['file']).stem == Path(rel).stem), {})


def log_copy(project: str, rel_src: str, rel_out: str, what: str) -> None:
    orig = original_entry(project, rel_src)
    if not orig:
        raise SystemExit(f'{rel_src} is not in assets/index.json. Log the original (source, licence) first.')
    entry = {**orig, 'file': rel_out, 'title': f"{orig.get('title', Path(rel_src).stem)} ({what})", 'made_from': rel_src, 'by': 'agents/prep'}
    assets_index.add(project, entry)


def fit(project: str, rel: str, box: str = 'full') -> str:
    proj = assets_index.project_dir(project)
    im = ImageOps.exif_transpose(Image.open(proj / rel))  # phone photos store their rotation in EXIF
    bw, bh = BOXES[box]
    k = min(bw / im.width, bh / im.height)
    w, h = max(1, round(im.width * k)), max(1, round(im.height * k))
    if w >= im.width:
        return rel  # already small enough
    out = f'assets/fit/{Path(rel).stem}_{bw}.jpg'
    if (proj / out).exists() and any(a['file'] == out for a in assets_index.load(project)['assets']):
        return out  # made before
    (proj / out).parent.mkdir(parents=True, exist_ok=True)
    im.draft('RGB', (w * 2, h * 2))  # JPEG: decode at a smaller size first, so huge scans don't fill the memory
    im.convert('RGB').resize((w, h), Image.LANCZOS).save(proj / out, quality=93)
    log_copy(project, rel, out, f'{w} px copy, sized for its place on screen')
    return out


def paper_print(project: str, rel: str, height: int = 900) -> str:
    proj = assets_index.project_dir(project)
    im = ImageOps.exif_transpose(Image.open(proj / rel))  # phone photos store their rotation in EXIF
    im.draft('RGB', (im.width * height // im.height * 2, height * 2))
    im = im.convert('RGB')
    k = height / im.height
    im = im.resize((round(im.width * k), height), Image.LANCZOS)
    border, pad = 22, 40
    w2, h2 = im.width + 2 * border, im.height + 2 * border
    rnd = random.Random(rel)  # the same tear every run
    # torn edge: a jagged outline a few pixels in and out around the border
    pts = [(x, rnd.uniform(0, 7)) for x in range(0, w2 + 1, 9)]
    pts += [(w2 - rnd.uniform(0, 7), y) for y in range(0, h2 + 1, 9)]
    pts += [(x, h2 - rnd.uniform(0, 7)) for x in range(w2, -1, -9)]
    pts += [(rnd.uniform(0, 7), y) for y in range(h2, -1, -9)]
    mask = Image.new('L', (w2, h2), 0)
    ImageDraw.Draw(mask).polygon(pts, fill=255)
    paper = Image.new('RGBA', (w2, h2), (252, 249, 240, 255))
    paper.paste(im, (border, border))
    paper.putalpha(mask)
    out_im = Image.new('RGBA', (w2 + 2 * pad, h2 + 2 * pad), (0, 0, 0, 0))
    shadow = Image.new('RGBA', out_im.size, (0, 0, 0, 0))
    sh = Image.new('RGBA', (w2, h2), (0, 0, 0, 110))
    sh.putalpha(mask.point(lambda a: a * 110 // 255))
    shadow.paste(sh, (pad + 10, pad + 12), sh)
    out_im = Image.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(14)), out_im)
    out_im.alpha_composite(paper, (pad, pad))
    name = Path(rel).stem.rsplit('_', 1)[0] if Path(rel).parent.name == 'fit' else Path(rel).stem
    out = f'assets/paper/{name}.png'
    (proj / out).parent.mkdir(parents=True, exist_ok=True)
    out_im.save(proj / out)
    log_copy(project, rel, out, 'paper print: torn white border, shadow')
    return out


def texture(path: Path, size=(1920, 1080), seed=7) -> None:
    """Plain grey paper: soft blotches plus short fibres. Shown at about 5% over backgrounds."""
    rnd = random.Random(seed)
    w, h = size
    base = Image.effect_noise((w // 8, h // 8), 22).resize(size, Image.BICUBIC).filter(ImageFilter.GaussianBlur(6))
    grain = Image.effect_noise(size, 10)
    im = Image.blend(base, grain, 0.35).point(lambda v: 200 + (v - 128) * 0.35)
    d = ImageDraw.Draw(im)
    for _ in range(2600):
        x, y = rnd.uniform(0, w), rnd.uniform(0, h)
        dx, dy = rnd.uniform(-9, 9), rnd.uniform(-3, 3)
        d.line([(x, y), (x + dx, y + dy)], fill=rnd.randint(170, 230), width=1)
    path.parent.mkdir(parents=True, exist_ok=True)
    im.filter(ImageFilter.GaussianBlur(0.6)).convert('RGB').save(path, quality=90)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('job', choices=['fit', 'print', 'all', 'texture'])
    ap.add_argument('target', help='project name (or the output file for texture)')
    ap.add_argument('picture', nargs='?', help='picture path inside the project, e.g. assets/images/cortes.jpg')
    ap.add_argument('--box', choices=list(BOXES), default='full')
    ap.add_argument('--height', type=int, default=900)
    a = ap.parse_args()
    if a.job == 'texture':
        texture(Path(a.target))
        print(a.target)
    elif a.job == 'all':
        proj = assets_index.project_dir(a.target)
        for folder in ('images', 'documents'):
            for f in sorted((proj / 'assets' / folder).glob('*')):
                if f.suffix.lower() in PICTURES:
                    rel = f.relative_to(proj).as_posix()
                    print(rel, '->', ', '.join(fit(a.target, rel, b) for b in ('full', 'host')))
    else:
        if not a.picture:
            raise SystemExit('Give the picture, e.g. assets/images/cortes.jpg')
        print(fit(a.target, a.picture, a.box) if a.job == 'fit' else paper_print(a.target, a.picture, a.height))


if __name__ == '__main__':
    main()
