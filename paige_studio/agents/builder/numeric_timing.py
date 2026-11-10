"""Conservative numeric reveal repair; exact spoken values inside the same shot.

This never rewrites a value, moves a scene boundary or hides an unmatched item.
Ambiguous/out-of-shot matches remain an explicit editorial dependency.
"""
import copy
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'syncaudit'))
from numeric_sync import mentions, displayed_numbers, times_for


def retime_numeric_reveals(scenes, words):
    out, changed, unresolved = copy.deepcopy(scenes), [], []
    spoken = mentions(words)
    for scene in out:
        start, end = scene['start'], scene['end']
        for collection in ('screen', 'layers'):
            for layer_index, layer in enumerate(scene.get(collection, [])):
                counter = layer.get('layer') == 'chart' and layer.get('chart') == 'counter'
                stats = layer.get('layer') == 'stats'
                if not counter and not stats:
                    continue
                items = [{'value': f"{float(layer['to']):.{int(layer.get('decimals') or 0)}f}"}] if counter else layer.get('items', [])
                for item_index, item in enumerate(items):
                    text = ' '.join(str(value) for value in [item.get('value') or item.get('text') or '', item.get('label', '')] if value)
                    figures = list(dict.fromkeys(displayed_numbers(text)))
                    if not figures:
                        continue
                    base_at = layer.get('at', 0)
                    offsets = list(layer.get('times') or [])
                    before = base_at + (offsets[item_index] if not counter and item_index < len(offsets) else 0)
                    hold = max(.8, float(layer.get('dur', 1.6))+.2) if counter else .8
                    candidates = [sorted(set(t for t in times_for(fig, spoken) if start-.05 <= t < end-hold)) for fig in figures]
                    if any(len(values) != 1 for values in candidates):
                        unresolved.append({'scene': scene['id'], 'item': item_index, 'text': text, 'reason': 'No unique exact numeric match with readable hold inside this shot'})
                        continue
                    target = max(values[0] for values in candidates)
                    if target - (start + before) <= 1:
                        continue
                    after = round(max(0, target-start), 4)
                    if counter:
                        layer['at'] = after
                        for sound in scene.get('sfx', []):
                            if sound.get('file', '').endswith('/roll.wav') and abs(sound.get('at', 0)-base_at) < 1e-6:
                                sound['at'] = after
                    else:
                        while len(offsets) < len(items):
                            offsets.append(0)
                        offsets[item_index] = round(max(0, after-base_at), 4)
                        layer['times'] = offsets
                    changed.append({'scene': scene['id'], 'collection': collection, 'layer': layer_index, 'item': item_index, 'text': text, 'before': before, 'after': after, 'wordTime': target})
    return out, changed, unresolved
