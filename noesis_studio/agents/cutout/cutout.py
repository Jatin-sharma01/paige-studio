"""Turn a photo into a cutout: background removed, trimmed, white sticker edge.

    pip install "rembg[gpu]" pillow numpy        (NVIDIA card; use "rembg" without [gpu] otherwise)
    python agents/cutout/cutout.py projects/ep04/assets/eiffel.jpg --project ep04 --name eiffel_tower

Writes projects/<project>/assets/cutouts/<name>.png and logs it in assets/index.json,
copying the source and licence from the original photo's entry.
Use it in a scene:  "cutouts": [{"file": "assets/cutouts/eiffel_tower.png", "x": 1400, "y": 950, "h": 600}]
"""
import argparse
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'shared'))
import assets_index  # noqa: E402


def remove_background(img: Image.Image, model: str) -> Image.Image:
    try:
        from rembg import new_session, remove
    except ImportError:
        raise SystemExit('rembg is not installed. Run: pip install "rembg[gpu]"')
    return remove(img, session=new_session(model)).convert('RGBA')


def trim(img: Image.Image, pad: int) -> Image.Image:
    box = img.getchannel('A').point(lambda a: 255 if a > 16 else 0).getbbox()
    if not box:
        raise SystemExit('Nothing left after removing the background. Try another --model or a clearer photo.')
    x0, y0, x1, y1 = box
    out = Image.new('RGBA', (x1 - x0 + 2 * pad, y1 - y0 + 2 * pad), (0, 0, 0, 0))
    out.paste(img.crop(box), (pad, pad))
    return out


def bake_edge(img: Image.Image, width: int, color=(255, 255, 255)) -> Image.Image:
    """A solid sticker edge round the cutout, like the white chalk line on the characters."""
    if width <= 0:
        return img
    alpha = img.getchannel('A').point(lambda a: 255 if a > 100 else 0)
    grown = alpha.filter(ImageFilter.MaxFilter(width * 2 + 1))
    edge = Image.new('RGBA', img.size, color + (0,))
    edge.putalpha(grown)
    edge.alpha_composite(img)
    return edge


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('image', type=Path)
    ap.add_argument('--project', required=True)
    ap.add_argument('--name', help='file name without .png (default: from the photo name)')
    ap.add_argument('--edge', type=int, default=10, help='white edge in pixels, 0 for none')
    ap.add_argument('--model', default='isnet-general-use', help='rembg model: isnet-general-use, u2net, birefnet-general (best, slower)')
    ap.add_argument('--max', type=int, default=1600, help='longest side of the result in pixels')
    a = ap.parse_args()

    proj = assets_index.project_dir(a.project)
    name = assets_index.slug(a.name or a.image.stem)
    src = Image.open(a.image).convert('RGBA')
    cut = remove_background(src, a.model)
    cut = trim(cut, pad=a.edge + 4)
    cut.thumbnail((a.max, a.max), Image.LANCZOS)
    cut = bake_edge(cut, a.edge)
    out = proj / 'assets' / 'cutouts' / f'{name}.png'
    out.parent.mkdir(parents=True, exist_ok=True)
    cut.save(out)

    rel_src = a.image.resolve().relative_to(proj.resolve()).as_posix() if a.image.resolve().is_relative_to(proj.resolve()) else None
    original = next((e for e in assets_index.load(a.project)['assets'] if e['file'] == rel_src), {})
    entry = {
        'file': f'assets/cutouts/{name}.png',
        'kind': 'cutout',
        'title': original.get('title', name.replace('_', ' ')),
        'made_from': rel_src or str(a.image),
        'source': original.get('source', ''),
        'license': original.get('license', 'owner-provided'),
        'credit': original.get('credit', ''),
        'by': 'agents/cutout',
    }
    assets_index.add(a.project, entry)
    print(f'{out}  ({cut.width}x{cut.height})')


if __name__ == '__main__':
    main()
