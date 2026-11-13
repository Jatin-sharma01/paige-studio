"""Compare local history stills and reference cuts over the same time windows."""
import argparse
import csv
from dataclasses import dataclass
import json
import os
from pathlib import Path
import subprocess

import numpy as np
from PIL import Image, ImageDraw, ImageOps


@dataclass
class Shot:
    number: int
    start: float
    length: float
    image: Path | None = None

    @property
    def end(self):
        return self.start + self.length


def overlap(shot, start, end):
    return shot.start < end - 1e-6 and shot.end > start + 1e-6


def episode_shots(project, frames):
    props = Path('out') / project / 'history_props.json'
    shots = []
    start = 0.0
    for number, row in enumerate(json.loads(props.read_text(encoding='utf-8'))['shots'], 1):
        shot = Shot(number, start, row['dur'])
        center = (start + shot.end) / 2
        candidates = [(abs(t - center), path) for t, path in frames if start + .04 <= t < shot.end - .04]
        if candidates:
            shot.image = min(candidates)[1]
        shots.append(shot)
        start = shot.end
    return props, shots


def reference_shots(folder):
    with (folder / 'shots.csv').open(encoding='utf-8-sig', newline='') as stream:
        return [Shot(int(row['shot']), float(row['start']), float(row['dur']), folder / 'thumbs' / row['thumb']) for row in csv.DictReader(stream)]


def make_missing(shots, project, props, folder):
    missing = [(shot, f'{(shot.start + shot.end) / 2:.2f}') for shot in shots if shot.image is None]
    if not missing:
        return
    cache = folder / 'stills'
    cache.mkdir(exist_ok=True)
    temp = folder / 'tmp'
    temp.mkdir(exist_ok=True)
    env = dict(os.environ, TEMP=str(temp.resolve()), TMP=str(temp.resolve()))
    subprocess.run(['node', 'out/history_format/stills_props.mjs', 'engine/previews/history_episode.tsx', 'HistoryEpisode', str(Path('projects') / project), str(props), str(cache), *(time for _, time in missing)], env=env, check=True)
    for shot, time in missing:
        shot.image = cache / f't_{float(time):06.2f}.png'


def measures(image):
    rgb = np.asarray(image.resize((160, 90)), dtype=float)
    red, green, blue = rgb.transpose(2, 0, 1)
    rg = red - green
    yb = (red + green) / 2 - blue
    colour = np.hypot(rg.std(), yb.std()) + .3 * np.hypot(rg.mean(), yb.mean())
    grey = .299 * red + .587 * green + .114 * blue
    dx = np.diff(grey, axis=1)[:-1, :]
    dy = np.diff(grey, axis=0)[:, :-1]
    return colour, (np.hypot(dx, dy) > 24).mean() * 100


def draw_side(sheet, pen, rows, x0, name, window, start, end):
    scores = []
    for i, shot in enumerate(rows):
        x = x0 + i % 4 * 240
        y = 36 + i // 4 * 155
        if shot.image and shot.image.is_file():
            with Image.open(shot.image) as source:
                image = source.convert('RGB')
                scores.append(measures(image))
                tile = ImageOps.contain(image, (236, 133))
                sheet.paste(tile, (x + (236 - tile.width) // 2, y + (133 - tile.height) // 2))
        else:
            pen.text((x + 4, y + 60), 'Missing still', fill='black')
        pen.text((x + 4, y + 134), f'#{shot.number} | {shot.start:.2f}s | {shot.length:.2f}s', fill='black')
    median = f'{np.median([s.length for s in window]):.2f}s' if window else 'n/a'
    cuts = sum(start - 1e-6 <= shot.start < end - 1e-6 for shot in window)
    appearance = 'n/a (no stills)'
    if scores:
        colour, edges = np.mean(scores, axis=0)
        appearance = f'colour {colour:.2f}, edges {edges:.2f}% ({len(scores)}/{len(rows)} tiles)'
    stats = f'{name}: {cuts * 60 / (end - start):.2f} shots/min | window median {median} | {appearance}'
    pen.text((x0 + 4, sheet.height - 42), stats, fill='black')
    print(stats)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('project')
    parser.add_argument('--ref', default='uk')
    parser.add_argument('--from', dest='start', type=float, default=0)
    parser.add_argument('--to', dest='end', type=float, default=300)
    args = parser.parse_args()
    if any(Path(name).name != name or name in ('.', '..') for name in (args.project, args.ref)):
        parser.error('project and ref must be folder names')
    if not 0 <= args.start < args.end:
        parser.error('expected 0 <= --from < --to')
    root = Path('out/history_format') / args.project
    output = root / 'compare'
    output.mkdir(parents=True, exist_ok=True)
    frames = []
    for directory in [*sorted(root.glob('ch*')), root / 'owner_review', output / 'stills']:
        for path in directory.glob('t_*.png'):
            try:
                frames.append((float(path.stem[2:]), path))
            except ValueError:
                continue
    props, shots = episode_shots(args.project, frames)
    refs = reference_shots(Path('out/ziro_study') / args.ref)
    end = min(args.end, shots[-1].end, refs[-1].end)
    ours = [shot for shot in shots if overlap(shot, args.start, end)]
    if end <= args.start or not ours:
        parser.error('no shared shots in the requested range')
    make_missing(ours, args.project, props, output)
    method = 'Colour: std of R-G and (R+G)/2-B combined, plus 0.3 times their mean magnitude. Edges: % with luma gradient >24. Both use 160x90 tiles.'
    print(method)
    for offset in range(0, len(ours), 24):
        left = ours[offset:offset + 24]
        start = max(args.start, left[0].start)
        stop = min(end, left[-1].end)
        right = [shot for shot in refs if overlap(shot, start, stop)]
        pages = max(1, (len(right) + 23) // 24)
        for page in range(pages):
            right_page = right[page * 24:(page + 1) * 24]
            height = 85 + ((max(len(left), len(right_page)) + 3) // 4) * 155
            sheet = Image.new('RGB', (1936, height), '#eeeeee')
            pen = ImageDraw.Draw(sheet)
            label = f'{start:.2f}-{stop:.2f}s | page {page + 1}/{pages}'
            pen.text((4, 8), f'{args.project} | {label}', fill='black')
            pen.text((972, 8), f'{args.ref} reference | {label}', fill='black')
            pen.line((964, 0, 964, height - 25), fill='#666666', width=3)
            draw_side(sheet, pen, left, 4, args.project, left, start, stop)
            draw_side(sheet, pen, right_page, 972, args.ref, right, start, stop)
            pen.text((4, height - 20), method, fill='black')
            path = output / f'compare_{args.ref}_{start:08.2f}_{stop:08.2f}_{page + 1}.jpg'
            sheet.save(path, quality=90)
            print(path)


if __name__ == '__main__':
    main()
