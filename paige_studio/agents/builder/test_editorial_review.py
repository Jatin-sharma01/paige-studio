import copy
import hashlib
import json
from pathlib import Path
import tempfile
import shutil
from editorial_review import apply_editorial_review

root = Path(tempfile.mkdtemp(prefix='paige-editorial-review-')).resolve()
try:
    (root / 'review').mkdir()
    words = [{'word': 'thirty-two', 'start': 4, 'end': 4.5}]
    (root / 'words.json').write_text(json.dumps(words), encoding='utf-8')
    scene = {'id': 's001', 'start': 0, 'end': 8, 'layout': 'host', 'screen': [{'layer': 'stats', 'items': [{'value': '32'}], 'at': .2, 'times': [0]}]}
    document = {'audio': 'unchanged.wav', 'words': 'words.json', 'scenes': [scene]}
    spec = {'version': 1, 'wordsSha256': hashlib.sha256((root / 'words.json').read_bytes()).hexdigest(), 'blocks': [{'span': [0, 8], 'baseIds': ['s001'], 'scenes': [scene]}], 'setups': [{'scene': 's001', 'text': 'Campaign fundraising'}], 'noteOverrides': {'s001': 'Draft · original wording’s review'}}
    file = root / 'review/studio_edits.json'
    file.write_text(json.dumps(spec, ensure_ascii=False), encoding='utf-8')
    snapshot = copy.deepcopy(document)
    out, report = apply_editorial_review(root, document)
    assert document == snapshot and out['audio'] == document['audio']
    assert out['scenes'][0]['screen'][0]['layer'] == 'card'
    assert out['scenes'][0]['screen'][1]['at'] == 4
    assert out['scenes'][0]['note'] == spec['noteOverrides']['s001']
    assert apply_editorial_review(root, out)[0] == out
    bad = copy.deepcopy(spec)
    bad['blocks'][0]['scenes'][0]['end'] = 7
    file.write_text(json.dumps(bad), encoding='utf-8')
    try:
        apply_editorial_review(root, document)
        raise AssertionError('Gap was accepted')
    except ValueError as error:
        assert 'gap' in str(error)
    file.write_text(json.dumps(spec), encoding='utf-8')
    (root / 'words.json').write_text('changed voice', encoding='utf-8')
    try:
        apply_editorial_review(root, document)
        raise AssertionError('Different voice was accepted')
    except ValueError as error:
        assert 'voice version' in str(error)
finally:
    assert root.parent == Path(tempfile.gettempdir()).resolve() and root.name.startswith('paige-editorial-review-')
    shutil.rmtree(root)
print('Editorial voice binding, immutable source, timing continuity, setup holds, UTF-8 labels and repeatability checks passed.')
