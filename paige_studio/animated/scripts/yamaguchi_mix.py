"""Sound for The Man Who Survived Both Bombs: voice, score and effects on the words, mixed to -14 LUFS. Writes public/yamaguchi/mix.wav.

Same levels the owner settled on for the first Short: music 14 dB under the voice, effects 4 dB down. Nothing here is on
the owner's removed list (thud, stamp, blips). No effect sits on a spoken word it could hide: each wanted time is moved to the
middle of the nearest pause between words (at least 0.1 s long), and an effect with no pause near it is dropped.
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
VOICE = ANIM.parent / 'projects' / 'yamaguchi_both' / 'audio' / 'voice.tight.wav'
OUT = ANIM / 'public' / 'yamaguchi' / 'mix.wav'
MUSIC_UNDER, FX_DOWN = 14.0, 4.0
WORDS = json.loads(re.search(r'WORDS[^=]*= (\[\[.*?\]\]);', (ANIM / 'src/videos/yamaguchi/words.ts').read_text(encoding='utf8')).group(1))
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
    """Calm open, bright for the office, tension at the blast and again in Nagasaki, calm for the explanation, bright for the record, calm for the end. Plain, no jokes."""
    parts = [(0.0, 'calm'), (at('tsutomu') - 0.3, 'bright'), (at('off') - 0.5, 'tension'), (at('he') - 0.3, 'calm'), (at('on', 2) - 0.3, 'tension'), (at('so') - 0.3, 'calm'), (at('for', 4) - 0.3, 'bright'), (at('speaking') - 0.3, 'calm')]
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


def pause_near(t, reach=1.2, need=0.1):
    """middle of the pause between two words that is nearest to t, or None when there is none within reach"""
    best = None
    for (_, _, e0), (_, s1, _) in zip(WORDS, WORDS[1:]):
        if s1 - e0 >= need:
            mid = (e0 + s1) / 2
            if abs(mid - t) <= reach and (best is None or abs(mid - t) < abs(best - t)):
                best = mid
    return best


WANTED = [
    (at("it's") - 0.2, 'whoosh', -35),         # into the office
    (at('on') - 0.2, 'whoosh', -35),           # to Hiroshima
    (at('off') - 0.1, 'reveal', -30),          # the flash
    (at('he') - 0.3, 'whoosh', -36),           # the shelter
    (at('then') - 0.3, 'whoosh', -36),         # home
    (at('on', 2) - 0.2, 'whoosh', -36),        # August 9
    (at('drops') - 0.2, 'reveal', -30),        # the second flash
    (at('so') - 0.3, 'whoosh', -36),           # the question
    (at('for', 4) - 0.3, 'whoosh', -36),       # the record
]
EVENTS = []
for t0, what, db in WANTED:
    t1 = pause_near(t0)
    if t1 is None:
        print(f'no pause near {t0:.2f} s for {what}: dropped')
    else:
        EVENTS.append((t1, what, db))
        print(f'{what} at {t1:.2f} s (wanted {t0:.2f})')

voice = read_mono(VOICE)
n = int(LENGTH * RATE)
voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]
speech = voice[np.abs(voice) > 0.01]
voice_rms = np.sqrt((speech ** 2).mean())
env = np.sqrt(np.maximum(uniform_filter1d(voice ** 2, int(0.05 * RATE)), 0))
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
