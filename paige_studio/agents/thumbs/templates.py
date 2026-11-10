"""The thumbnail template library: every leader-style thumbnail ever planned, kept with its layout and a preview,
so the Thumbnails tab can start a new video's thumbnails from one without Claude, and without the old episode folders
(the owner deletes those once a video is delivered).

    python agents/thumbs/templates.py build            add every project's thumbnails (existing entries are kept)
    python agents/thumbs/templates.py build trump_power

Writes library/thumb_templates/<project>__<id>.jpg (640x360 preview) and library/thumb_templates/index.json
({"templates": [{key, project, id, title, spec, people, scenes}]}).
"""
import json
import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
from thumbs import ROOT, draw  # noqa: E402

LIB = ROOT / 'library' / 'thumb_templates'
INDEX = LIB / 'index.json'


def flat(layers):
    out = []
    for l in layers:
        out.append(l)
        if l.get('kind') == 'diptych':
            out += flat(l.get('left', []) + l.get('right', []))
    return out


def leader_style(spec):
    return any(l.get('kind') in ('headline', 'portrait', 'scene') for l in flat(spec['layers']))


def build(projects):
    LIB.mkdir(parents=True, exist_ok=True)
    data = json.loads(INDEX.read_text(encoding='utf-8')) if INDEX.exists() else {'templates': []}
    have = {t['key']: t for t in data['templates']}
    for proj in projects:
        f = ROOT / 'projects' / proj / 'thumbnails.json'
        if not f.exists():
            continue
        plan = json.loads(f.read_text(encoding='utf-8'))
        for spec in plan.get('thumbnails', []):
            if not leader_style(spec):
                continue
            key = f"{proj}/{spec['id']}"
            ls = flat(spec['layers'])
            people = {l['person']: plan['people'][l['person']] for l in ls if l.get('kind') == 'portrait' and l.get('person') in plan.get('people', {})}
            scenes = {l['id']: plan['scenes'][l['id']] for l in ls if l.get('kind') == 'scene' and l.get('id') in plan.get('scenes', {})}
            try:
                im = draw(spec, {'dir': ROOT / 'projects' / proj})
            except Exception as e:  # a template whose pictures are gone is skipped, not fatal
                print(f'  skip {key}: {e}')
                continue
            name = f"{proj}__{spec['id']}.jpg"
            im.convert('RGB').resize((640, 360), Image.LANCZOS).save(LIB / name, quality=88)
            have[key] = {'key': key, 'project': proj, 'id': spec['id'], 'title': spec.get('title', ''), 'file': name, 'spec': spec, 'people': people, 'scenes': scenes}
            print('template', key)
    data['templates'] = sorted(have.values(), key=lambda t: t['key'])
    INDEX.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
    print(len(data['templates']), 'templates')


if __name__ == '__main__':
    args = sys.argv[1:]
    if not args or args[0] != 'build':
        raise SystemExit(__doc__)
    build(args[1:] or sorted(p.name for p in (ROOT / 'projects').iterdir() if (p / 'thumbnails.json').exists()))
