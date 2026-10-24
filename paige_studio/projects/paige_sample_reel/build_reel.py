"""Build the Paige channel sample reel: one of every scene type, on three cuts of the real narration
of "Why did the US become rich" (the Nogales opening, the colonial cities, Boston), about 73 s.

    python projects/paige_sample_reel/build_reel.py

Copies the voice cuts, word timings, loudness and pictures from projects/why_us_rich_latin_america_poor,
prepares the pictures (agents/prep), and writes scenes.json. Run it again after changing anything here.
"""
import json
import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SRC = ROOT / 'projects' / 'why_us_rich_latin_america_poor'
sys.path.insert(0, str(ROOT / 'agents' / 'prep'))
sys.path.insert(0, str(ROOT / 'agents' / 'shared'))
import assets_index  # noqa: E402
import prep  # noqa: E402

NAME = HERE.name
# (start, end) in the source narration, cut in the pauses between sentences
CUTS = [(0.0, 35.2), (127.6, 160.95), (174.5, 179.4)]
PICTURES = [
    'nogales_border_fence_wall.jpg', 'nogales_boundary_monument_historical.jpg', 'sonoran_desert_landscape_arizona.jpg',
    'mexico_city_plaza_mayor_villalpando_1695.jpg',
    'potosi_silver_mine_1750.jpg', 'cerro_rico_potosi_historical_view.jpg', 'boston_bonner_map_1722.jpg',
]


def audio():
    (HERE / 'audio').mkdir(exist_ok=True)
    parts = []
    for i, (a, b) in enumerate(CUTS):
        p = HERE / 'audio' / f'_cut{i}.wav'
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(SRC / 'audio' / 'voice.tight.wav'), '-ss', str(a), '-to', str(b), '-c:a', 'pcm_s16le', str(p)], check=True)
        parts.append(p)
    lst = HERE / 'audio' / '_cuts.txt'
    lst.write_text(''.join(f"file '{p.name}'\n" for p in parts))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', str(lst), '-c', 'copy', str(HERE / 'audio' / 'voice.wav')], check=True)
    for p in parts + [lst]:
        p.unlink()
    words = json.loads((SRC / 'audio' / 'voice.tight.words.json').read_text(encoding='utf-8'))
    lv = json.loads((SRC / 'audio' / 'voice.tight.levels.json').read_text(encoding='utf-8'))
    out_w, out_l, t0 = [], [], 0.0
    for a, b in CUTS:
        out_w += [{**w, 'start': round(w['start'] - a + t0, 3), 'end': round(w['end'] - a + t0, 3)} for w in words if w['start'] >= a and w['end'] <= b]
        out_l += lv['levels'][round(a * lv['rate']):round(b * lv['rate'])]
        t0 += b - a
    (HERE / 'audio' / 'voice.words.json').write_text(json.dumps(out_w, ensure_ascii=False), encoding='utf-8')
    (HERE / 'audio' / 'voice.levels.json').write_text(json.dumps({'rate': lv['rate'], 'levels': out_l}), encoding='utf-8')
    return round(t0, 3)


def pictures():
    src_log = {a['file']: a for a in json.loads((SRC / 'assets' / 'index.json').read_text(encoding='utf-8'))['assets']}
    for f in PICTURES:
        rel = f'assets/images/{f}'
        (HERE / rel).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(SRC / rel, HERE / rel)
        assets_index.add(NAME, {**src_log[rel], 'by': src_log[rel].get('by', '') + ' (copied for the sample reel)'})
    fit = {f: {box: prep.fit(NAME, f'assets/images/{f}', box) for box in ('full', 'host', 'close')} for f in PICTURES}
    fit['potosi_print'] = prep.paper_print(NAME, 'assets/images/potosi_silver_mine_1750.jpg', 900)
    return fit


GENTLE = {'from': [0.5, 0.5, 0.96], 'to': [0.5, 0.5, 1.0]}  # a slow push that ends on the whole picture


def whole(f, at=None):
    layer = {'layer': 'image', 'file': f, 'fit': 'contain', 'move': GENTLE}
    return {**layer, 'at': at} if at is not None else layer


def scenes(end, fit):
    F = lambda f, box='full': fit[f][box]  # noqa: E731
    blur_bg = lambda f: {'image': F(f), 'blur': 28, 'dim': 0.35}  # noqa: E731
    return [
        {'id': 's001', 'layout': 'kinetic', 'start': 0, 'end': 2.95, 'template': 'kinetic-hook',
         'note': 'Cold hook typed on, word for word', 'text': 'There is a city in the Sonoran desert called Nogales.', 'emphasis': ['Nogales.']},
        {'id': 's002', 'layout': 'full', 'start': 2.95, 'end': 8.5, 'template': 'full-broll-image',
         'note': 'The border fence through Nogales, the photo whole over a blurred copy of itself',
         'caption': {'text': 'Nogales: one city, two countries', 'at': 0.4},
         'layers': [whole(F('nogales_border_fence_wall.jpg'))], 'background': blur_bg('nogales_border_fence_wall.jpg')},
        {'id': 's003', 'layout': 'host', 'start': 8.5, 'end': 15.8, 'template': 'host-map-highlight',
         'note': 'Map: the US side lights up on "north", Mexico on "south"; Nogales pinned on the line',
         'side': 'left', 'background': {'image': F('sonoran_desert_landscape_arizona.jpg')},
         'host': {'keys': [{'at': 0.3, 'pose': 'gesture'}, {'at': 1.2, 'pose': 'point'}, {'at': 4.0, 'pose': 'explain', 'brows': 'raised'}]},
         'screen': [{'layer': 'map', 'view': {'from': {'center': [-110.9, 31.4], 'width': 26}, 'to': {'center': [-110.9, 31.3], 'width': 14}},
                     'pins': [{'place': 'Nogales', 'label': 'Nogales', 'at': 0.4}],
                     'labels': [{'place': [-111.6, 33.6], 'text': 'Arizona, USA', 'at': 1.3}, {'place': [-110.4, 29.4], 'text': 'Sonora, Mexico', 'at': 3.4}],
                     'highlight': [{'countries': ['United States'], 'at': 1.2}, {'countries': ['Mexico'], 'at': 3.3, 'color': 'accent2'}]}]},
        {'id': 's004', 'layout': 'host', 'start': 8.5 + 7.3, 'end': 21.3, 'template': 'host-painting',
         'note': 'Same soil, same rain, same hills: the Sonoran desert in the screen box, Paige counts them off',
         'side': 'left', 'background': {'image': F('sonoran_desert_landscape_arizona.jpg')},
         'host': {'keys': [{'at': 0.3, 'pose': 'explain'}, {'at': 3.0, 'pose': 'count'}, {'at': 4.6, 'pose': 'explain'}]},
         'screen': [whole(F('sonoran_desert_landscape_arizona.jpg', 'host'))]},
        {'id': 's005', 'layout': 'stage', 'start': 21.3, 'end': 30.75, 'template': 'stage-two-characters',
         'note': 'Stage: two cousins wave at each other, one on each side of the wire (fence photo behind them)',
         'ground': 1072, 'background': {'image': F('nogales_border_fence_wall.jpg'), 'blur': 6, 'dim': 0.2},
         'characters': [
             {'look': 'farmer', 'x': 620, 'scale': 1.5, 'pose': 'stand', 'idle': False,
              'keys': [{'at': 0.5, 'gesture': 'wave', 'dur': 1.2}, {'at': 4.2, 'pose': 'happy'}, {'at': 7.0, 'pose': 'explain'}]},
             {'look': 'woman', 'x': 1300, 'scale': 1.5, 'facing': -1, 'pose': 'stand', 'idle': False,
              'keys': [{'at': 1.0, 'gesture': 'wave', 'dur': 1.2}, {'at': 4.2, 'pose': 'laugh'}, {'at': 5.8, 'pose': 'happy'}]}]},
        {'id': 's006', 'layout': 'host', 'start': 30.75, 'end': 35.2, 'template': 'host-close-talk', 'close': True,
         'note': 'Paige close: "life changes completely", the boundary marker in the box',
         'side': 'left', 'background': {'image': F('nogales_border_fence_wall.jpg')},
         'host': {'keys': [{'at': 0.2, 'pose': 'think'}, {'at': 2.4, 'pose': 'explain', 'brows': 'raised'}]},
         'screen': [whole(F('nogales_boundary_monument_historical.jpg', 'close'))]},
        {'id': 's007', 'layout': 'full', 'start': 35.2, 'end': 44.9, 'template': 'full-map-move', 'year': '1700s',
         'note': 'Full map drifting south: Mexico City and Potosí pinned on "south" (modern borders, labelled as cities only)',
         'layers': [{'layer': 'map', 'view': {'from': {'center': [-85, 28], 'width': 110}, 'to': {'center': [-82, 2], 'width': 100}, 'dur': 7},
                     'pins': [{'place': 'Mexico City', 'label': 'Mexico City', 'at': 7.0}, {'place': 'Potosi', 'label': 'Potosí', 'at': 7.6}]}],
         'host': {'side': 'left', 'at': 0.4, 'keys': [{'at': 0.6, 'pose': 'point'}, {'at': 6.6, 'pose': 'explain', 'brows': 'raised'}]}},
        {'id': 's008', 'layout': 'host', 'start': 44.9, 'end': 49.0, 'template': 'host-money-counter',
         'note': 'Counter to 100,000 lands on "one hundred thousand people"',
         'side': 'left', 'background': {'image': F('mexico_city_plaza_mayor_villalpando_1695.jpg')},
         'host': {'keys': [{'at': 0.3, 'pose': 'present'}, {'at': 3.0, 'pose': 'explain'}]},
         'screen': [{'layer': 'chart', 'chart': 'counter', 'title': 'Mexico City, early 1700s', 'from': 0, 'to': 100000, 'suffix': ' people', 'decimals': 0,
                     'dur': 1.8, 'at': 1.2, 'source': 'not yet logged (look test)'}]},
        {'id': 's009', 'layout': 'full', 'start': 49.0, 'end': 57.3, 'template': 'full-broll-image',
         'note': 'Plaza Mayor (Villalpando, 1695) whole with a slow push. The downloaded "cathedral facade" file is a modern HDR street photo, so it is left out',
         'caption': {'text': 'Plaza Mayor, Mexico City, 1695', 'at': 0.3},
         'layers': [whole(F('mexico_city_plaza_mayor_villalpando_1695.jpg'))],
         'background': blur_bg('mexico_city_plaza_mayor_villalpando_1695.jpg')},
        {'id': 's010', 'layout': 'stage', 'start': 57.3, 'end': 63.9, 'template': 'stage-paper-print',
         'note': 'Paper print of Potosí and its silver mountain, on a blurred copy; caption on "160,000"',
         'caption': {'text': 'Potosí: 160,000 residents', 'at': 4.4}, 'ground': 1080, 'characters': [],
         'background': blur_bg('potosi_silver_mine_1750.jpg'),
         'cutouts': [{'file': fit['potosi_print'], 'x': 960, 'y': 1040, 'h': 960, 'tilt': -1.6, 'enter': 'pop', 'motion': 'none'}]},
        {'id': 's011', 'layout': 'stage', 'start': 63.9, 'end': 68.55, 'template': 'stage-talking-closeup',
         'note': 'Paige close on stage: London, Madrid, Paris pop in on each word',
         'ground': 1000, 'background': {'image': F('cerro_rico_potosi_historical_view.jpg'), 'blur': 10, 'dim': 0.2},
         'characters': [{'look': 'host', 'x': 960, 'scale': 1.6, 'talk': True, 'idle': False,
                         'keys': [{'at': 0.2, 'pose': 'explain'}, {'at': 2.6, 'pose': 'count', 'brows': 'raised'}]}],
         'camera': {'keys': [{'at': 0, 'zoom': 1.9, 'follow': 0, 'dur': 0}]},
         'texts': [{'text': 'London', 'x': 420, 'y': 300, 'box': True, 'at': 2.75}, {'text': 'Madrid', 'x': 420, 'y': 450, 'box': True, 'at': 3.3},
                   {'text': 'Paris', 'x': 420, 'y': 600, 'box': True, 'at': 4.05}]},
        {'id': 's012', 'layout': 'full', 'start': 68.55, 'end': end, 'template': 'full-document',
         'note': "Bonner's 1722 map of Boston shown whole: a small seaside town",
         'caption': {'text': 'Boston, 1722 (Bonner map)', 'at': 0.3},
         'layers': [{'layer': 'document', 'file': F('boston_bonner_map_1722.jpg')}]},
    ]


def main():
    end = audio()
    fit = pictures()
    data = json.loads((HERE / 'scenes.json').read_text(encoding='utf-8'))
    data.update({'audio': 'audio/voice.wav', 'words': 'audio/voice.words.json',
                 'places': {'Nogales': [-110.94, 31.33], 'Mexico City': [-99.13, 19.43], 'Potosi': [-65.75, -19.59]},
                 'scenes': scenes(end, fit)})
    sys.path.insert(0, str(ROOT))
    (HERE / 'scenes.json').write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    print(f'{len(data["scenes"])} scenes, {end} s')


if __name__ == '__main__':
    main()
