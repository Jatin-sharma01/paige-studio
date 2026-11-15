"""Painted scenes for thumbnails: a whole picture behind the words, kept once and reusable on later videos.

    python agents/thumbs/scenepicture.py add <picture> --id moscow_fire
    python agents/thumbs/scenepicture.py list

Writes library/scene_pictures/<id>.jpg (cropped to 16:9, 1920x1080). A thumbnail uses one with a scene layer's "id", and its prompt
goes under "scenes" in thumbnails.json. The pictures themselves are not in git (see .gitignore).
"""
import argparse
import re
from pathlib import Path

from PIL import Image, ImageOps

LIB = Path(__file__).resolve().parents[2] / 'library' / 'scene_pictures'


def add(picture, sid):
    if not re.fullmatch(r'[a-z0-9_]+', sid):
        raise SystemExit(f'"{sid}" is not a scene id: lower case letters, digits and _ only.')
    out = LIB / f'{sid}.jpg'
    if out.exists():
        raise SystemExit(f'{out.name} is already in the library. Use another id; the old one stays.')
    LIB.mkdir(parents=True, exist_ok=True)
    im = ImageOps.exif_transpose(Image.open(picture)).convert('RGB')
    ImageOps.fit(im, (1920, 1080), Image.LANCZOS).save(out, quality=93)
    print(sid)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('command', choices=['add', 'list'])
    ap.add_argument('picture', nargs='?')
    ap.add_argument('--id')
    a = ap.parse_args()
    if a.command == 'list':
        for f in sorted(LIB.glob('*.jpg')):
            print(f.stem)
        return
    if not a.picture or not a.id:
        raise SystemExit('add needs a picture and --id name.')
    add(a.picture, a.id)


if __name__ == '__main__':
    main()
