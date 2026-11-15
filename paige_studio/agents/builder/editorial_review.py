"""Reproducible, voice-version-bound editorial overrides using existing scene types."""
import copy
import hashlib
import json
from pathlib import Path
from numeric_timing import retime_numeric_reveals


def apply_editorial_review(directory, document):
    directory = Path(directory)
    file = directory / 'review/studio_edits.json'
    if not file.exists():
        return document, {'changed': [], 'unresolved': []}
    spec = json.loads(file.read_text(encoding='utf-8'))
    words_file = directory / document['words']
    if spec.get('version') != 1 or hashlib.sha256(words_file.read_bytes()).hexdigest() != spec.get('wordsSha256'):
        raise ValueError('Editorial review does not match this aligned voice version; review the saved edits')
    out = copy.deepcopy(document)
    for block in spec.get('blocks', []):
        a, b = block['span']
        selected = [s for s in out['scenes'] if s['start'] < b-1e-6 and s['end'] > a+1e-6]
        replacements = block['scenes']
        if [s['id'] for s in selected] not in (block['baseIds'], [s['id'] for s in replacements]):
            raise ValueError('Editorial scene order changed; preserve the new plan for review')
        if not selected or abs(selected[0]['start']-a) > 1e-5 or abs(selected[-1]['end']-b) > 1e-5:
            raise ValueError('Editorial block time boundaries changed')
        if abs(replacements[0]['start']-a) > 1e-5 or abs(replacements[-1]['end']-b) > 1e-5 or any(abs(x['end']-y['start']) > 1e-5 for x, y in zip(replacements, replacements[1:])):
            raise ValueError('Editorial replacement creates a time gap or overlap')
        first = out['scenes'].index(selected[0])
        out['scenes'][first:first+len(selected)] = copy.deepcopy(replacements)
    lookup = {s['id']: s for s in out['scenes']}
    if len(lookup) != len(out['scenes']):
        raise ValueError('Duplicate editorial scene IDs')
    for scene_id, note in spec.get('noteOverrides', {}).items():
        lookup[scene_id]['note'] = note
    for pin in spec.get('itemPins', []):
        scene = lookup[pin['scene']]
        layer = scene[pin['collection']][pin['layer']]
        if layer['items'][pin['item']]['value'] != pin['value'] or not scene['start'] <= pin['time'] < scene['end']-.8:
            raise ValueError('Editorial item pin no longer matches the shot')
        offsets = layer.setdefault('times', [0] * len(layer['items']))
        offsets[pin['item']] = round(pin['time']-scene['start']-layer.get('at', 0), 4)
    out['scenes'], changed, unresolved = retime_numeric_reveals(out['scenes'], json.loads(words_file.read_text(encoding='utf-8')))
    lookup = {s['id']: s for s in out['scenes']}
    for setup in spec.get('setups', []):
        scene = lookup[setup['scene']]
        layers = scene.get('screen', scene.get('layers', []))
        if any(l.get('layer') == 'card' and l.get('text') == setup['text'] for l in layers):
            continue
        candidate = next((l for l in layers if l.get('layer') == 'stats' or l.get('chart') == 'counter'), None)
        if not candidate:
            continue
        times = candidate.get('times', [])
        first = candidate.get('at', 0)+(min(times) if times else 0)
        if first < 2.5:
            continue
        if candidate.get('layer') == 'stats':
            candidate['times'] = [round(candidate.get('at', 0)+t-first, 4) for t in times]
        candidate['at'] = round(first, 4)
        layers.insert(layers.index(candidate), {'layer': 'card', 'text': setup['text'], 'at': setup.get('at', .2)})
    if spec.get('graphicContinuations'):
        used = set()
        for scene in out['scenes']:
            if scene.get('layout') not in ('host', 'stage') or scene.get('template') == 'stage-paper-print':
                continue
            image = scene.get('background', {}).get('image')
            if image and image in used:
                scene['background'] = {'preset': 'room'}
            elif image:
                used.add(image)
    for scene_id, staging in spec.get('originalStages', {}).items():
        scene = lookup[scene_id]
        if scene.get('layout') != 'stage' or len(staging.get('cast', [])) != len(scene.get('characters', [])):
            raise ValueError('Original stage cast no longer matches the authored shot')
        if staging.get('setting') not in ('civic', 'rally') or any(type(i) is not int or not 0 <= i < 6 for i in staging['cast']):
            raise ValueError('Unknown original stage setting or identity')
        if scene.get('objects') or scene.get('cutouts') or scene.get('camera'):
            raise ValueError('Author original stage props/camera explicitly before switching this shot')
        scene['originalStage'] = copy.deepcopy(staging)
        scene['background'] = {'preset': 'room'}
    return out, {'changed': changed, 'unresolved': unresolved, 'wordsSha256': spec['wordsSha256'], 'blocks': len(spec.get('blocks', []))}
