"""Apply source-bound native planning choices after the generic visual passes.

No new scene type; no automatic fact/evidence inference. Builder remains guarded
by its project lease and the standard checker/syncaudit/short-preview workflow.
"""
import copy
import hashlib
import json
from pathlib import Path
import struct
import sys

FAMILIES = json.loads((Path(__file__).resolve().parents[2] / 'library/planning/families.json').read_text(encoding='utf-8'))
PRIMARY = {'document': ['document'], 'event': ['archival'], 'data': ['chart', 'document'], 'geography': ['map', 'archival']}
LICENSES = {'public-domain', 'cc0', 'us-government', 'no-known-restrictions', 'cc-by', 'cc-by-sa', 'owner-provided', 'ai-generated', 'own-work'}

def visual_files(value):
    found = set()
    def visit(v):
        if isinstance(v, list):
            for item in v: visit(item)
        elif isinstance(v, dict):
            for key, item in v.items():
                if key in ('file', 'image') and isinstance(item, str) and item.startswith('assets/'): found.add(item)
                else: visit(item)
    visit(value)
    return found

def scene_family(scene):
    if scene['layout'] == 'kinetic': return 'text'
    if scene['layout'] == 'stage':
        animated = scene.get('originalStage') or any(
            move['dur'] > 0 for obj in scene.get('objects', []) for move in obj.get('moves', [])
        )
        return 'animated-action' if animated else 'mechanism'
    layers = scene.get('layers', scene.get('screen', []))
    if any(l.get('layer') == 'video' and l.get('file', '').startswith(
        ('assets/clips/original_', 'assets/clips/history_scribe_', 'assets/clips/history_grain-room_')
    ) for l in layers): return 'animated-action'
    if any(l.get('layer') == 'video' and l.get('file', '').startswith('assets/clips/history_book_') for l in layers):
        return 'mechanism'
    return next((family for family in ('document', 'map', 'chart', 'mechanism', 'archival', 'text') if any(l.get('layer') in FAMILIES[family] for l in layers)), 'host' if scene['layout'] == 'host' else 'text')

def source_version(directory, document):
    directory = Path(directory)
    def raw(name):
        p = directory / name
        return p.read_bytes() if p.exists() else b''
    def number(n):
        return struct.pack('>d', float(n) if n else 0.0).hex()
    encode = lambda value: json.dumps(value, ensure_ascii=False, separators=(',', ':')).encode('utf-8')
    spans = encode([[s['id'], number(s['start']), number(s['end'])] for s in document['scenes']])
    words = document.get('words', [])
    words = raw(words) if isinstance(words, str) else encode([[w['word'], number(w['start']), number(w['end'])] for w in words])
    return hashlib.sha256(raw('script.md') + b'\0' + words + b'\0' + document.get('audio', '').encode('utf-8') + b'\0' + spans).hexdigest()

def apply_scene_plan(directory, document, current_document=None):
    directory = Path(directory).resolve()
    path = directory / 'review/scene_plan.json'
    if not path.exists():
        return document
    plan = json.loads(path.read_text(encoding='utf-8'))
    if plan.get('version') != 1 or not isinstance(plan.get('choices'), list):
        raise ValueError('Invalid scene planning contract; preserve it for inspection')
    if not plan['choices']:
        return document
    if plan.get('sourceVersion') != source_version(directory, document):
        raise ValueError('Planning script/alignment/shot bounds changed; rebase the planning contract before rebuilding')
    out = copy.deepcopy(document)
    index_file = directory / 'assets/index.json'
    index = json.loads(index_file.read_text(encoding='utf-8')).get('assets', []) if index_file.exists() else []
    by_id = {s['id']: s for s in out['scenes']}
    current_by_id = {s['id']: s for s in current_document['scenes']} if current_document is not None else None
    def visual(scene):
        if current_by_id is None or scene is None:
            return scene
        return {key: value for key, value in scene.items() if key != 'chapterTitle'}
    seen, hashes = set(), {}
    for choice in plan['choices']:
        scene_id = choice['sceneId']
        if scene_id in seen or scene_id not in by_id:
            raise ValueError('Duplicate/missing scene in planning contract')
        seen.add(scene_id)
        base, applied, current = choice['baseScene'], choice['appliedScene'], by_id[scene_id]
        acceptable = (visual(base), visual(applied))
        if visual(current) not in acceptable:
            raise ValueError(f'{scene_id}: authored visual changed; do not overwrite it with a stale planning choice')
        if current_by_id is not None and visual(current_by_id.get(scene_id)) not in acceptable:
            raise ValueError(f'{scene_id}: current visual changed after planning; preserve the current edit')
        if any(applied.get(k) != current.get(k) for k in ('id', 'start', 'end')):
            raise ValueError('Planning choices must preserve narration bounds')
        if applied['layout'] == 'stage' and applied.get('characters') and not applied.get('originalStage'):
            raise ValueError('New character choices must use original art')
        if visual_files(applied) != set(choice.get('assetHashes', {})):
            raise ValueError('Planning media hashes do not cover the selected scene')
        for name, expected in choice.get('assetHashes', {}).items():
            target = (directory / name).resolve()
            if not target.is_relative_to(directory) or not name.startswith('assets/') or not target.is_file():
                raise ValueError('Missing/outside planning media')
            hashes.setdefault(name, hashlib.sha256(target.read_bytes()).hexdigest())
            if hashes[name] != expected:
                raise ValueError(f'{scene_id}: planned media changed: {name}')
            entry = next((a for a in index if a.get('file') == name), {})
            if entry.get('license') not in LICENSES:
                raise ValueError('Planning asset licence/provenance changed')
            if choice['intent']['evidence'] != 'illustration' and entry.get('license') == 'ai-generated':
                raise ValueError('Generated media is not primary historical evidence')
        intent = choice['intent']
        family = scene_family(applied)
        if family != choice['family'] or (intent['evidence'] != 'illustration' and family not in PRIMARY.get(intent['evidence'], [])):
            raise ValueError('Planning family does not provide the requested primary evidence')
        if intent['evidence'] != 'illustration' and (not intent.get('sourceVerified') or not intent.get('sourceRefs')):
            raise ValueError('Factual planning choice needs declared verified sources; no automatic verification')
        out['scenes'][out['scenes'].index(current)] = copy.deepcopy(applied)
    return out


if __name__ == '__main__':
    payload = json.load(sys.stdin)
    try:
        result = apply_scene_plan(sys.argv[1], payload['candidate'], payload['current'])
    except (ValueError, KeyError, OSError) as exc:
        sys.exit(str(exc))
    json.dump(result, sys.stdout, ensure_ascii=False, allow_nan=False)
