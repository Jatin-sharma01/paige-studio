"""Sound for The Salad Oil Tanks: voice, an original synthesised score and effects placed on the words, mixed to -14 LUFS.

    python scripts/salad_mix.py          from paige_studio/animated; writes public/salad/mix.wav

Everything except the voice is synthesised, so nothing needs a licence. The reference's music sits only 5 to 10 dB under the
voice, so this one sits 10 dB under. None of the sounds the owner removed are here (no thud, stamp, blips).
"""
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import butter, resample_poly, sosfilt

HERE = Path(__file__).resolve().parent
ANIM = HERE.parent
sys.path.insert(0, str(ANIM.parent / 'agents' / 'sound'))
import sound  # noqa: E402

RATE = sound.RATE
VOICE = ANIM.parent / 'projects' / 'salad_oil_tanks' / 'audio' / 'voice.tight.wav'
OUT = ANIM / 'public' / 'salad' / 'mix.wav'
LENGTH = 2254 / 30
MUSIC_UNDER = 14.0  # dB under the voice (owner, 2 Nov 2026: 10 was a bit loud)
FX_DOWN = 4.0  # dB off every effect (same note)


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


def water(dur, seed=5, lo=250, hi=3600):
    """Rushing water: filtered noise that surges."""
    n = int(dur * RATE)
    t = np.arange(n) / RATE
    x = band(np.random.default_rng(seed).normal(0, 1, n), lo, hi)
    surge = 0.75 + 0.25 * np.sin(2 * np.pi * 3.1 * t + 1) * np.sin(2 * np.pi * 0.9 * t)
    return x * surge * np.minimum(1, t / 0.05) * np.minimum(1, (dur - t) / 0.35) / (np.abs(x).max() or 1)


def phone(dur=1.3):
    """An old telephone bell: two close tones, trembling."""
    t = np.arange(int(dur * RATE)) / RATE
    x = (np.sin(2 * np.pi * 1150 * t) + np.sin(2 * np.pi * 1290 * t)) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 21 * t)))
    return sound._room(x * np.minimum(1, (dur - t) / 0.08) * 0.5)


def rungs(count=7, gap=0.26):
    """Boots on a steel ladder: dull metal taps, one rung at a time."""
    base = sound.render('clack')
    out = np.zeros(int((count * gap + 0.4) * RATE))
    for i in range(count):
        k = int(i * gap * RATE)
        s = base * (0.75 + 0.25 * (i % 2))
        out[k:k + len(s)] += s[:len(out) - k]
    return out


def scratch(dur=0.9):
    return sound.render('chalk')[:int(dur * RATE)]


def music():
    """Noon and sunset calm, night tension from "You see", drive through the crash, bright for the ending."""
    parts = [(0.0, 'calm'), (34.4, 'tension'), (49.7, 'drive'), (62.7, 'bright')]
    n = int(LENGTH * RATE) + RATE
    bed, xf = np.zeros(n), int(1.2 * RATE)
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


# seconds, sound, level in dB under full scale. Effects land on what the picture does.
EVENTS = [
    (1.06, 'coin', -24), (1.5, 'flap', -26), (3.16, water(1.2, 1), -22), (3.2, 'pop', -25),
    (4.0, 'whoosh', -30), (11.1, scratch(), -29), (12.6, 'page', -27), (14.2, 'flap', -28), (14.6, 'coin', -26),
    (16.9, rungs(), -27), (19.3, 'tick', -24), (20.0, 'whoosh', -32),
    (21.9, phone(), -27), (25.2, water(0.8, 2, 400, 3000), -27), (27.9, 'pop', -28),
    (28.6, 'page', -26), (29.6, 'page', -27), (30.7, 'page', -27), (31.7, 'page', -28),
    (34.66, 'reveal', -27), (38.2, 'pop', -26), (41.6, 'tick', -28), (42.9, 'tick', -28), (44.5, 'ding', -30),
    (47.6, water(1.7, 3, 180, 900), -29),
    (51.98, 'drop', -22), (53.4, 'tick', -28), (54.5, 'clack', -24), (54.92, 'burst', -24), (55.05, water(4.4, 4), -21),
    (59.3, 'pop', -26), (61.5, 'drop', -24), (66.9, 'tick', -27), (68.73, 'coin', -32),
    (72.15, 'ding', -27), (74.45, water(0.7, 6), -31),
]

voice = read_mono(VOICE)
n = int(LENGTH * RATE)
voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]
speech = voice[np.abs(voice) > 0.01]
voice_rms = np.sqrt((speech ** 2).mean())

# the music ducks a little under words and comes up in the small gaps
env = np.sqrt(uniform_filter1d(voice ** 2, int(0.05 * RATE)))
talking = maximum_filter1d((env > 0.012).astype(np.float64), int(0.3 * RATE))
gain = uniform_filter1d(1 + (1 - talking) * 0.5, int(0.25 * RATE))
fade = np.minimum(1, np.minimum(np.arange(n) / (0.02 * RATE), (n - np.arange(n)) / (0.6 * RATE)))
bed = music()[:n] * voice_rms * 10 ** (-MUSIC_UNDER / 20) * gain * fade

fx = np.zeros(n)
for at, what, db in EVENTS:
    x = sound.render(what) if isinstance(what, str) else what
    x = x / (np.abs(x).max() or 1) * 10 ** ((db - FX_DOWN) / 20)
    k = int(at * RATE)
    fx[k:k + len(x)] += x[:n - k]

mix = voice + bed + fx
mix = mix / (np.abs(mix).max() or 1) * 0.9
raw = OUT.with_suffix('.raw.wav')
sound._write_wav(raw, mix, RATE)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(raw), '-af', 'loudnorm=I=-14:TP=-1:LRA=7', '-ar', '48000', '-ac', '2', str(OUT)], check=True)
raw.unlink()
e = subprocess.run(['ffmpeg', '-i', str(OUT), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
print(OUT, [line.strip() for line in e[e.rfind('Summary:'):].splitlines() if line.strip().startswith(('I:', 'LRA:', 'Peak:'))])
