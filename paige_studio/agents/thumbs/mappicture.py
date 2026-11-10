"""The painted map library: map pictures for thumbnails, kept once and reused on every video.

    python agents/thumbs/mappicture.py add <picture> --country "Saudi Arabia"
    python agents/thumbs/mappicture.py list

Writes library/map_pictures/<country>_<n>.jpg (cropped to 16:9, 1920x1080) and adds it to library/map_pictures/index.json.
A thumbnail uses one with a map layer's "picture": "<id>". The pictures themselves are not in git (see .gitignore).
"""
import argparse
import json
import re
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[2]
LIB = ROOT / 'library' / 'map_pictures'
INDEX = LIB / 'index.json'


def read_index():
    return json.loads(INDEX.read_text(encoding='utf-8')) if INDEX.exists() else {'maps': []}


def add(picture, country):
    s = re.sub(r'[^a-z0-9]+', '_', country.lower()).strip('_') or 'map'
    LIB.mkdir(parents=True, exist_ok=True)
    data = read_index()
    n = 1 + max([int(m['id'].rsplit('_', 1)[1]) for m in data['maps'] if m['id'].rsplit('_', 1)[0] == s] or [0])
    mid = f'{s}_{n}'
    im = ImageOps.exif_transpose(Image.open(picture)).convert('RGB')
    ImageOps.fit(im, (1920, 1080), Image.LANCZOS).save(LIB / f'{mid}.jpg', quality=93)
    data['maps'].append({'id': mid, 'country': country, 'file': f'{mid}.jpg', 'from': Path(picture).name})
    INDEX.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
    print(mid)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('command', choices=['add', 'list'])
    ap.add_argument('picture', nargs='?')
    ap.add_argument('--country', default='map')
    a = ap.parse_args()
    if a.command == 'list':
        for m in read_index()['maps']:
            print(m['id'], m['file'])
        return
    if not a.picture:
        raise SystemExit('add needs a picture.')
    add(a.picture, a.country)


if __name__ == '__main__':
    main()
