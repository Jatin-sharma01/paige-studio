"""Durable selections of installed original clips, using the existing video layer.

The same implementation applies a review pick now and after a plan rebuild.
No narration, time boundaries, assets or schema types are invented here.
"""
import argparse
import copy
import hashlib
import json
import math
import re
import sys
import uuid
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "shared"))
from project_io import project_writer


def read_json(path):
    return json.loads(Path(path).read_text(encoding='utf-8-sig'))


def writable(directory):
    release = directory / 'release.json'
    if release.exists() and read_json(release).get('delivery', {}).get('state') == 'delivered':
        raise ValueError('Delivered project is frozen; reopen it before editing animation choices')


def bounded(directory, relative):
    path = (directory / relative).resolve()
    if not path.is_relative_to(directory.resolve()):
        raise ValueError('Animation path leaves the project')
    return path


def choices(directory):
    path = bounded(directory, 'review/animation_choices.json')
    data = read_json(path) if path.exists() else {'version': 1, 'choices': []}
    if data.get('version') != 1 or not isinstance(data.get('choices'), list):
        raise ValueError('Unsupported animation choices file; preserve it for review')
    ids = [item['sceneId'] for item in data['choices']]
    if len(set(ids)) != len(ids):
        raise ValueError('Duplicate animation scene choices')
    return data


def clip_info(directory, file):
    if not isinstance(file, str) or not re.fullmatch(r'assets/clips/[a-z0-9_-]+\.mp4', file):
        raise ValueError('Choose an installed original animation clip')
    path = bounded(directory, file)
    metadata = bounded(directory, f'review/original_animations/{Path(file).stem}.json')
    info = read_json(metadata)
    if info.get('version') != 1 or info.get('asset') != file:
        raise ValueError('Clip regeneration record does not match the installed asset')
    duration = info.get('clipDuration')
    if not isinstance(duration, (int, float)) or not math.isfinite(duration) or duration <= 0:
        raise ValueError('Invalid installed clip duration')
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    if digest != info.get('sha256'):
        raise ValueError('Installed animation changed; preserve it and review provenance')
    index = read_json(bounded(directory, 'assets/index.json'))
    if not any(entry.get('file') == file for entry in index.get('assets', [])):
        raise ValueError('Installed clip is missing from the asset index')
    return info


def replacement(base, file, duration, reason, start=0):
    length = base['end'] - base['start']
    if not all(isinstance(n, (int, float)) and math.isfinite(n) for n in (length, start)) or length <= 0 or start < 0:
        raise ValueError('Invalid animation shot duration or trim')
    if start + length > duration + 1e-6:
        raise ValueError('Animation is shorter than this shot; retime and render it rather than loop or freeze')
    out = {k: copy.deepcopy(base[k]) for k in ('id', 'start', 'end', 'year', 'theme') if k in base}
    out.update(layout='full', template='full-clip', transition='cut',
               note=f"{base.get('note', '')} | Original illustration: {reason}".strip(),
               layers=[{'layer': 'video', 'file': file, 'from': start, 'volume': 0, 'fit': 'contain', 'grade': 'none'}])
    return out


def apply_assignments(directory, scenes):
    """Validate all choices before returning new scenes; caller writes only on success."""
    directory = Path(directory).resolve()
    data = choices(directory)
    if not data['choices']:
        return scenes
    writable(directory)
    return apply_choices_data(directory, scenes, data['choices'])


def apply_choices_data(directory, scenes, selected):
    out = copy.deepcopy(scenes)
    lookup = {scene['id']: index for index, scene in enumerate(out)}
    for choice in selected:
        scene_id = choice['sceneId']
        if scene_id not in lookup:
            raise ValueError(f'Animation choice {scene_id}: scene no longer exists; review the saved selection')
        index = lookup[scene_id]
        if out[index] != choice['baseScene'] and out[index] != choice['appliedScene']:
            raise ValueError(f'Animation choice {scene_id}: plan scene changed; review or remove the saved selection')
        info = clip_info(directory, choice['file'])
        if info['sha256'] != choice['sha256']:
            raise ValueError(f'Animation choice {scene_id}: clip provenance changed')
        expected = replacement(choice['baseScene'], choice['file'], info['clipDuration'], choice['reason'], choice['from'])
        if expected != choice['appliedScene']:
            raise ValueError(f'Animation choice {scene_id}: saved replacement is inconsistent')
        out[index] = expected
    return out


def atomic_write(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_name(f'{path.name}.{uuid.uuid4()}.tmp')
    temporary.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    temporary.replace(path)


@project_writer
def select_clip(directory, request):
    directory = Path(directory).resolve()
    writable(directory)
    document_path = bounded(directory, 'scenes.json')
    document = read_json(document_path)
    scene = next((s for s in document['scenes'] if s['id'] == request['sceneId']), None)
    if scene is None or scene != request.get('expectedScene'):
        raise ValueError('Shot changed while choosing the animation; reload before applying')
    reason = request.get('reason', '').strip()
    if len(reason) < 10 or len(reason) > 1000:
        raise ValueError('Describe what this animation explains in 10–1000 characters')
    data = choices(directory)
    previous = next((c for c in data['choices'] if c['sceneId'] == scene['id']), None)
    if previous and scene != previous['appliedScene']:
        raise ValueError('Previously assigned shot was edited; preserve it for review')
    base = previous['baseScene'] if previous else scene
    info = clip_info(directory, request['file'])
    applied = replacement(base, request['file'], info['clipDuration'], reason, request.get('from', 0))
    choice = {'sceneId': scene['id'], 'baseScene': base, 'appliedScene': applied, 'file': request['file'],
              'sha256': info['sha256'], 'from': request.get('from', 0), 'reason': reason}
    selected = [c for c in data['choices'] if c['sceneId'] != scene['id']] + [choice]
    source_scenes = copy.deepcopy(document['scenes'])
    source_scenes[source_scenes.index(scene)] = copy.deepcopy(base)
    document['scenes'] = apply_choices_data(directory, source_scenes, selected)
    if request.get('apply', True):
        # Durable selection first; if interrupted, the next rebuild can reapply it.
        atomic_write(bounded(directory, 'review/animation_choices.json'), {'version': 1, 'choices': selected})
        atomic_write(document_path, document)
    return {'sceneId': scene['id'], 'file': request['file'], 'applied': request.get('apply', True), 'scene': applied}


@project_writer
def remove_selection(directory, request):
    directory = Path(directory).resolve()
    writable(directory)
    document_path = bounded(directory, 'scenes.json')
    document, data = read_json(document_path), choices(directory)
    choice = next((c for c in data['choices'] if c['sceneId'] == request['sceneId']), None)
    if not choice:
        return {'sceneId': request['sceneId'], 'removed': False}
    index = next((i for i, s in enumerate(document['scenes']) if s['id'] == request['sceneId']), None)
    if index is None or document['scenes'][index] != choice['appliedScene']:
        raise ValueError('Assigned shot changed; preserve edits instead of restoring over them')
    document['scenes'][index] = choice['baseScene']
    atomic_write(bounded(directory, 'review/animation_choices.json'), {'version': 1, 'choices': [c for c in data['choices'] if c is not choice]})
    atomic_write(document_path, document)
    return {'sceneId': request['sceneId'], 'removed': True}


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--project-dir', required=True)
    parser.add_argument('--operation', choices=['select', 'remove'], required=True)
    args = parser.parse_args()
    try:
        operation = select_clip if args.operation == 'select' else remove_selection
        print(json.dumps(operation(Path(args.project_dir), json.load(sys.stdin))))
    except (ValueError, KeyError, OSError, TypeError) as error:
        print(str(error), file=sys.stderr)
        sys.exit(1)
