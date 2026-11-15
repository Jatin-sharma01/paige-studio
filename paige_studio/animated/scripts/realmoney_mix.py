"""Sound for The Real Fake Money: voice, score and effects on the words, mixed to -14 LUFS. Writes public/realmoney/mix.wav.

Same levels the owner settled on for the first Short: music 14 dB under the voice, effects 4 dB down. Nothing here is on
the owner's removed list (thud, stamp, blips). No effect sits on a spoken word it could hide: every one lands in a pause between sentences.
"""
import json
import re
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import butter, resample_poly, sosfilt

ANIM = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ANIM.parent / 'agents' / 'sound'))
import sound  # noqa: E402

RATE = sound.RATE
VOICE = ANIM.parent / 'projects' / 'real_fake_money' / 'audio' / 'voice.tight.wav'
OUT = ANIM / 'public' / 'realmoney' / 'mix.wav'
MUSIC_UNDER, FX_DOWN = 14.0, 4.0
WORDS = json.loads(re.search(r'WORDS[^=]*= (\[\[.*?\]\]);', (ANIM / 'src/videos/realmoney/words.ts').read_text(encoding='utf8')).group(1))
LENGTH = WORDS[-1][2] + 0.25


def at(word, nth=1):
    n = 0
    for w, s, _ in WORDS:
        if w == word:
            n += 1
            if n == nth:
                return s
    raise SystemExit(f'word not in the voice: {word} {nth}')


def read_mono(path):
    with wave.open(str(path), 'rb') as w:
        rate, n, ch, width = w.getframerate(), w.getnframes(), w.getnchannels(), w.getsampwidth()
        raw = w.readframes(n)
    x = np.frombuffer(raw, {2: np.int16, 4: np.int32}[width]).astype(np.float64) / {2: 32768, 4: 2147483648}[width]
    if ch > 1:
        x = x.reshape(-1, ch).mean(1)
    return resample_poly(x, RATE, rate) if rate != RATE else x


def band(x, lo, hi):
    return sosfilt(butter(4, [lo / (RATE / 2), hi / (RATE / 2)], btype='band', output='sos'), x)


def snip():
    return sound.render('clack')[:int(0.14 * RATE)]


def music():
    """Bright while the scheme runs, tension from "You see", calm for the sentence and the bill."""
    parts = [(0.0, 'bright'), (at('you') - 0.2, 'tension'), (at('reis', 2) - 0.3, 'calm')]
    n = int(LENGTH * RATE) + RATE
    bed, xf = np.zeros(n), int(1.0 * RATE)
    for i, (t0, name) in enumerate(parts):
        a = int(t0 * RATE)
        b = int(parts[i + 1][0] * RATE) if i + 1 < len(parts) else n
        seg = np.resize(sound.mood_loop(name, RATE), b - a + xf)
        env = np.ones(len(seg))
        if i:
            env[:xf] = np.linspace(0, 1, xf)
        if i + 1 < len(parts):
            env[-xf:] = np.linspace(1, 0, xf)
        end = min(n, a + len(seg))
        bed[a:end] += (seg * env)[:end - a]
    return bed / (np.sqrt((bed ** 2).mean()) or 1)


EVENTS = [
    (at('real') + 0.22, 'whoosh', -34), (at('embezzlement') + 0.5, 'whoosh', -36), (at('angola') + 0.42, 'page', -32),
    (at('consulates') + 0.55, 'whoosh', -36), (at('use') + 0.3, 'tick', -32), (at('angola', 2) + 0.36, 'page', -32),
    (at('plates') + 0.42, 'clack', -32), (at('inside') + 0.38, 'reveal', -30), (at('plates', 2) + 0.36, 'ding', -34),
    (at('key', 2) + 0.42, 'clack', -34), (at('number') + 0.32, 'page', -32), (at('twins') + 0.24, 'ding', -32),
    (at('years') + 0.32, snip(), -26),
]

voice = read_mono(VOICE)
n = int(LENGTH * RATE)
voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]
speech = voice[np.abs(voice) > 0.01]
voice_rms = np.sqrt((speech ** 2).mean())
env = np.sqrt(uniform_filter1d(voice ** 2, int(0.05 * RATE)))
talking = maximum_filter1d((env > 0.012).astype(np.float64), int(0.3 * RATE))
gain = uniform_filter1d(1 + (1 - talking) * 0.5, int(0.25 * RATE))
fade = np.minimum(1, np.minimum(np.arange(n) / (0.02 * RATE), (n - np.arange(n)) / (0.5 * RATE)))
bed = music()[:n] * voice_rms * 10 ** (-MUSIC_UNDER / 20) * gain * fade
fx = np.zeros(n)
for t0, what, db in EVENTS:
    x = sound.render(what) if isinstance(what, str) else what
    x = x / (np.abs(x).max() or 1) * 10 ** ((db - FX_DOWN) / 20)
    k = int(t0 * RATE)
    if k < n:
        fx[k:k + len(x)] += x[:n - k]
mix = voice + bed + fx
mix = mix / (np.abs(mix).max() or 1) * 0.9
OUT.parent.mkdir(parents=True, exist_ok=True)
raw = OUT.with_suffix('.raw.wav')
sound._write_wav(raw, mix, RATE)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(raw), '-af', 'loudnorm=I=-14:TP=-1:LRA=7', '-ar', '48000', '-ac', '2', str(OUT)], check=True)
raw.unlink()
e = subprocess.run(['ffmpeg', '-i', str(OUT), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
print(OUT.name, [line.strip() for line in e[e.rfind('Summary:'):].splitlines() if line.strip().startswith(('I:', 'LRA:', 'Peak:'))])
