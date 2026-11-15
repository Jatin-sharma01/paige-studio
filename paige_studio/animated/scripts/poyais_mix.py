"""Sound for The Country That Did Not Exist: voice, score and effects on the words, mixed to -14 LUFS. Writes public/rats/mix.wav.

Same levels the owner settled on for the first Short: music 14 dB under the voice, effects 4 dB down. Nothing here is on
the owner's removed list (thud, stamp, blips). No effect sits on a spoken word it could hide.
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
VOICE = ANIM.parent / 'projects' / 'poyais' / 'audio' / 'voice.tight.wav'
OUT = ANIM / 'public' / 'poyais' / 'mix.wav'
MUSIC_UNDER, FX_DOWN = 14.0, 4.0
WORDS = json.loads(re.search(r'WORDS[^=]*= (\[\[.*?\]\]);', (ANIM / 'src/videos/poyais/words.ts').read_text(encoding='utf8')).group(1))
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


def water(dur, seed=5, lo=250, hi=3000):
    n = int(dur * RATE)
    t = np.arange(n) / RATE
    x = band(np.random.default_rng(seed).normal(0, 1, n), lo, hi)
    return x * (0.75 + 0.25 * np.sin(2 * np.pi * 3.1 * t + 1)) * np.minimum(1, t / 0.06) * np.minimum(1, (dur - t) / 0.4) / (np.abs(x).max() or 1)


def scurry(dur=1.6, seed=3):
    """Small claws on stone: dry ticks close together, thinning out."""
    r = np.random.default_rng(seed)
    out = np.zeros(int(dur * RATE))
    t = 0.0
    while t < dur - 0.05:
        n = int(0.012 * RATE)
        k = int(t * RATE)
        tick = band(r.normal(0, 1, n * 3), 1800, 6500)[:n * 3] * np.exp(-np.arange(n * 3) / (0.004 * RATE))
        out[k:k + len(tick)] += tick[:len(out) - k] * r.uniform(0.4, 1)
        t += r.uniform(0.03, 0.09)
    return out * np.minimum(1, (dur - np.arange(len(out)) / RATE) / 0.5)


def snip():
    return sound.render('clack')[:int(0.14 * RATE)]


def music():
    """Bright while it sells, tension from "You see", calm and low for the aftermath."""
    parts = [(0.0, 'bright'), (at('you') - 0.2, 'tension'), (at('survivors') - 0.3, 'calm')]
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
    (at('sailed') + 0.15, water(1.6, 1, 180, 1400), -30), (at('says') - 0.2, 'whoosh', -36),
    (at('guidebook') - 0.25, 'page', -28), (at('gold') + 0.3, 'coin', -30), (at('investors') + 0.1, 'coin', -30), (at('pounds') + 0.3, 'coin', -28),
    (at('swap') + 0.1, 'coin', -32), (at('dollars') + 0.25, 'page', -32), (at('you') - 0.15, 'reveal', -30),
    (at('brochure') + 0.2, 'page', -30), (at('arrive') + 0.15, water(1.8, 2, 150, 900), -30),
    (at('statement') + 0.05, 'page', -30), (at('clears') - 0.12, snip(), -24), (at('him', 3) + 0.3, 'ding', -34),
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
