import copy
import hashlib
import json
from pathlib import Path
import shutil
import tempfile
from original_assignments import select_clip, remove_selection, apply_assignments, read_json

root = Path(tempfile.mkdtemp(prefix='paige-animation-choices-')).resolve()
try:
    project = root / 'fixture'
    (project / 'assets/clips').mkdir(parents=True)
    (project / 'review/original_animations').mkdir(parents=True)
    file = 'assets/clips/original_fixture_abc.mp4'
    (project / file).write_bytes(b'fixture: installation media validation is tested separately')
    sha = hashlib.sha256((project / file).read_bytes()).hexdigest()
    (project / 'assets/index.json').write_text(json.dumps({'assets': [{'file': file, 'license': 'original'}]}))
    metadata = project / 'review/original_animations/original_fixture_abc.json'
    metadata.write_text(json.dumps({'version': 1, 'asset': file, 'sha256': sha, 'clipDuration': 6.0333333333}))
    base = {'id': 's001', 'start': 1, 'end': 7, 'layout': 'kinetic', 'template': 'kinetic', 'text': 'Original words', 'note': 'A process is explained', 'caption': 'Old visual caption'}
    document = {'audio': 'voice.wav', 'words': 'words.json', 'scenes': [base]}
    (project / 'scenes.json').write_text(json.dumps(document))
    request = {'sceneId': 's001', 'expectedScene': base, 'file': file, 'reason': 'Show the practical handling process clearly'}
    def fails(call, message):
        try:
            call()
            raise AssertionError('Expected refusal')
        except ValueError as error:
            assert message in str(error), str(error)
    before = (project / 'scenes.json').read_bytes()
    preview = select_clip(project, {**request, 'apply': False})
    assert not preview['applied'] and (project / 'scenes.json').read_bytes() == before
    assert not (project / 'review/animation_choices.json').exists()
    result = select_clip(project, request)
    applied = read_json(project / 'scenes.json')
    assert applied['audio'] == document['audio'] and applied['words'] == document['words']
    assert applied['scenes'][0]['start'] == 1 and applied['scenes'][0]['end'] == 7
    assert applied['scenes'][0]['layers'][0]['volume'] == 0
    assert 'caption' not in applied['scenes'][0]  # Do not label an illustration as the old documentary image.
    assert apply_assignments(project, [base]) == applied['scenes']
    assert apply_assignments(project, applied['scenes']) == applied['scenes']
    changed = {**base, 'text': 'New wording'}
    fails(lambda: apply_assignments(project, [changed]), 'plan scene changed')
    fails(lambda: apply_assignments(project, []), 'no longer exists')
    fails(lambda: select_clip(project, request), 'Shot changed')
    # Replacing the choice preserves the original undo snapshot.
    select_clip(project, {**request, 'expectedScene': applied['scenes'][0], 'reason': 'Use a closer explanation of this practical process'})
    restored_choice = read_json(project / 'review/animation_choices.json')['choices'][0]
    assert restored_choice['baseScene'] == base
    remove_selection(project, {'sceneId': 's001'})
    assert read_json(project / 'scenes.json') == document
    assert (project / file).exists() and metadata.exists()
    fails(lambda: select_clip(project, {**request, 'from': 1}), 'shorter than this shot')
    (project / 'release.json').write_text(json.dumps({'delivery': {'state': 'delivered'}}))
    fails(lambda: select_clip(project, request), 'frozen')
    (project / 'release.json').write_text('{}')
    select_clip(project, request)
    # Exercise the actual builder write hook, with no asset preparation or full render.
    from scenekit import Video
    video = object.__new__(Video)
    video.dir, video.scenes_path = project, project / 'scenes.json'
    video.meta = {'title': 'fixture', 'audio': 'voice.wav', 'words': 'words.json'}
    video.globes, video.parallax, video.end = {}, [], 7
    video.build = lambda: [copy.deepcopy(base)]
    video.write()
    assert read_json(project / 'scenes.json')['scenes'] == apply_assignments(project, [base])
    # Manual edits are never overwritten by undo, and corrupted clip data blocks rebuild.
    edited = read_json(project / 'scenes.json')
    edited['scenes'][0]['note'] = 'Manual edit to preserve'
    (project / 'scenes.json').write_text(json.dumps(edited))
    fails(lambda: remove_selection(project, {'sceneId': 's001'}), 'Assigned shot changed')
    (project / file).write_bytes(b'changed media')
    fails(lambda: apply_assignments(project, [base]), 'Installed animation changed')
    assert (project / 'scenes.json').read_text() == json.dumps(edited)
finally:
    assert root.parent == Path(tempfile.gettempdir()).resolve()
    assert root.name.startswith('paige-animation-choices-')
    shutil.rmtree(root)
print('Original assignment dry-run, apply/rebuild/replace/undo, provenance, stale-edit, timing and freeze tests passed.')
