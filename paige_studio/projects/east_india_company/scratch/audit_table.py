"""Writes scratch/audit_table.txt: for every scene, when it plays, its type, the pictures on screen and what the narration says
while it is on screen. For checking by eye that pictures and words match.  python projects/east_india_company/scratch/audit_table.py"""
import json
import os
import re
from pathlib import Path

HERE = Path(__file__).resolve().parents[1]
d = json.loads((HERE / 'scenes.json').read_text(encoding='utf8'))
words = json.loads((HERE / 'audio' / 'voice.tight.words.json').read_text(encoding='utf8'))
requests = {r['name'] for r in json.loads((HERE / 'assets' / 'requests.json').read_text(encoding='utf8'))['requests']}


def original(f):
    """assets/fit/<name>_1920.jpg (or _host, _paper ...) back to the request name."""
    stem = os.path.splitext(os.path.basename(f))[0]
    if stem in requests:
        return stem
    for cut in range(len(stem), 0, -1):
        if stem[:cut].rstrip('_') in requests:
            return stem[:cut].rstrip('_')
    return stem


def pics(s):
    out = []
    for key in ('layers', 'screen'):
        for layer in s.get(key, []):
            f = layer.get('file')
            if f:
                n = original(f)
                if n not in out:
                    out.append(n)
    for c in s.get('cutouts', []):
        n = original(c['file'])
        if n not in out:
            out.append(n)
    bg = s.get('background', {})
    if not out and bg.get('image'):
        out.append(original(bg['image']) + ' (background)')
    return out


lines = []
for s in d['scenes']:
    spoken = [w['word'].strip() for w in words if s['start'] - 0.02 <= w['start'] < s['end']]
    cap = s.get('caption')
    cap = cap.get('text') if isinstance(cap, dict) else cap
    extra = ''
    for key in ('layers', 'screen'):
        for layer in s.get(key, []):
            if layer.get('layer') in ('stats', 'list', 'versus', 'timeline', 'card', 'chart'):
                extra += ' <' + layer['layer'] + ': ' + json.dumps({k: v for k, v in layer.items() if k in ('items', 'text', 'sub', 'title', 'to', 'events', 'left', 'right')}, ensure_ascii=False)[:150] + '>'
    for t in s.get('texts', []):
        extra += f' <text: {t["text"]}>'
    kin = f' <typed: {s["text"][:70]}>' if s['layout'] == 'kinetic' else ''
    m = int(s['start'] // 60)
    lines.append(f"{s['id']} {m}:{int(s['start']) % 60:02d} {s['end'] - s['start']:.0f}s {s['template']} | {', '.join(pics(s))}{' [' + cap + ']' if cap else ''}{extra}{kin} || {' '.join(spoken[:36])}{' ...' if len(spoken) > 36 else ''}")
(HERE / 'scratch' / 'audit_table.txt').write_text('\n'.join(lines) + '\n', encoding='utf8')
print(len(lines), 'scenes')
