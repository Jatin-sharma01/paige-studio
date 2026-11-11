"""Compare preview windows against the production mixer on real PCM fixtures."""
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch
import wave

import numpy as np
import sound


with TemporaryDirectory(prefix='paige-clip-mix-') as temp:
    root = Path(temp)
    rate, fps = 8000, 30
    voice, music, effect = (root / name for name in ('voice.wav', 'music.wav', 'effect.wav'))
    samples = np.arange(rate * 3)
    sound._write_wav(voice, .2 * np.sin(samples / 7), rate)
    # Exercise the phase-preserving resampling fallback.
    sound._write_wav(music, .1 * np.sin(np.arange(12000) / 13), 4000)
    sound._write_wav(effect, .15 * np.cos(np.arange(rate) / 11), rate)
    episode = {
        'fps': fps, 'audio': voice.name, 'music': music.name,
        'scenes': [
            {'start': 0, 'end': 1, 'sfx': [{'file': effect.name, 'at': .7}]},
            {'start': 1, 'end': 2, 'sfx': [{'file': effect.name, 'at': .9}]},
            {'start': 2, 'end': 4},
        ],
    }
    with patch.object(sound.assets_index, 'project_dir', return_value=root):
        full = root / 'full.wav'
        short = root / 'short.wav'
        sound.mix('fixture', full, episode)
        with wave.open(str(full), 'rb') as reference:
            for first, last in [(31, 65), (82, 120)]:
                sound.mix('fixture', short, episode, window=(first, last))
                start, end = (frame * rate // fps for frame in (first, last))
                reference.setpos(start)
                with wave.open(str(short), 'rb') as preview:
                    assert preview.getframerate() == rate
                    assert preview.getnframes() == end - start
                    assert preview.readframes(end - start) == reference.readframes(end - start)
        # A same-rate voice/music window must not use the full-track reader.
        sound._write_wav(music, .1 * np.sin(samples / 13), rate)
        read_full = sound._read_wav
        def read_effect_only(path):
            assert path == effect, f'Decoded the whole track: {path}'
            return read_full(path)
        with patch.object(sound, '_read_wav', side_effect=read_effect_only):
            sound.mix('fixture', short, episode, window=(31, 65))

print('Clip mix preserves cue tails, picture frame alignment, music phase and silence after narration.')
