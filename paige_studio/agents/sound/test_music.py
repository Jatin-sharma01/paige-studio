import hashlib
import json
import shutil
import tempfile
from pathlib import Path
from unittest.mock import patch
import numpy as np
import sound

root = Path(tempfile.mkdtemp(prefix='paige-music-test-')).resolve()
try:
    (root / 'audio').mkdir()
    (root / 'assets').mkdir()
    (root / 'assets/index.json').write_text('{"assets":[]}', encoding='utf-8')
    voice = .1*np.sin(2*np.pi*180*np.arange(6*8000)/8000)
    sound._write_wav(root / 'audio/voice.wav', voice, 8000)
    document = {'audio': 'audio/voice.wav', 'scenes': [{'id': 's1', 'start': 0, 'end': 6, 'template': 'full-panel', 'note': 'Preserve this visual edit'}]}
    (root / 'scenes.json').write_text(json.dumps(document), encoding='utf-8')
    with patch.object(sound.assets_index, 'project_dir', return_value=root):
        sound.make_music('fixture', ['calm'], 24)
        config = json.loads((root / 'audio/music.json').read_text(encoding='utf-8'))
        assert config['moods'] == ['calm'] and config['underDb'] == 24
        assert config['voiceSha256'] == hashlib.sha256((root / 'audio/voice.wav').read_bytes()).hexdigest()
        rate, bed = sound._read_wav(root / 'audio/music.wav')
        assert rate == 8000 and len(bed) == 7*8000 and np.max(np.abs(bed)) > 0
        assert np.all(np.isfinite(bed)) and np.max(np.abs(bed)) < .1
        assert json.loads((root / 'scenes.json').read_text(encoding='utf-8'))['scenes'] == document['scenes']
        sound.make_music('fixture')
        assert json.loads((root / 'audio/music.json').read_text(encoding='utf-8'))['underDb'] == 24
        before = (root / 'audio/music.wav').read_bytes()
        try:
            sound.make_music('fixture', ['unknown'], 24)
            raise AssertionError('Unknown mood accepted')
        except ValueError:
            pass
        assert (root / 'audio/music.wav').read_bytes() == before
        (root / 'release.json').write_text('{"delivery":{"state":"delivered"}}', encoding='utf-8')
        try:
            sound.make_music('fixture')
            raise AssertionError('Frozen project accepted')
        except ValueError as error:
            assert 'frozen' in str(error)
finally:
    assert root.parent == Path(tempfile.gettempdir()).resolve() and root.name.startswith('paige-music-test-')
    shutil.rmtree(root)
print('Music generation, retained settings, finite silent-safe levels, scene preservation and freeze tests passed.')
