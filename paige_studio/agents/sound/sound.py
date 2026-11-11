"""Sound design for Paige Studio. Every effect is synthesised here, so there is nothing to license and nothing to download.

    python agents/sound/sound.py <project> pack        write the effects to projects/<project>/assets/sfx and log them
    python agents/sound/sound.py <project> place       add effects to scenes.json from what happens on screen
    python agents/sound/sound.py <project> mix <out>   lay the effects over the voice, write <out>.wav (used by the export)
    python agents/sound/sound.py <project> strip       take every placed effect out of scenes.json again
    python agents/sound/sound.py <project> music [moods]   write audio/music.wav, ducked under the voice, one mood per chapter
                                                       (moods: calm, drive, tension, bright, comma separated; opening first)

`place` only adds what it can see: a transition, a stamp, a counter landing, a coin, a domino. It keeps effects apart so
they never rattle (no two closer than MIN_GAP) and stays well under the voice (volumes in SOUNDS). A row that sets its own
`sfx` is left alone. The review page plays the effects scene by scene; `mix` does the export in seconds with numpy,
because a Remotion audio render of a long video takes longer than the picture.
"""
from contextlib import ExitStack
import json
import hashlib
import math
import uuid
import sys
import wave
from datetime import date
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[0] / 'shared'))
import assets_index  # noqa: E402
from project_io import project_write

RATE = 48000
FPS = 30
MIN_GAP = 0.55  # seconds between two effects
SFX_DIR = 'assets/sfx'


# ---------------------------------------------------------------- synthesis
def _rng(seed):
    return np.random.default_rng(seed)


def _t(dur):
    return np.arange(int(dur * RATE)) / RATE


def _env(n, attack=0.005, release=0.1, power=2.0):
    """A quick rise and a falling tail, n samples long."""
    t = np.arange(n) / RATE
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    r = np.clip(1 - t / max(release, 1e-4), 0, 1) ** power
    return a * r


def _lowpass(x, cutoff):
    """One-pole low-pass; cutoff can change over time (an array)."""
    cutoff = np.broadcast_to(cutoff, x.shape)
    k = 1 - np.exp(-2 * np.pi * cutoff / RATE)
    y = np.zeros_like(x)
    v = 0.0
    for i in range(len(x)):
        v += k[i] * (x[i] - v)
        y[i] = v
    return y


def _highpass(x, cutoff):
    return x - _lowpass(x, cutoff)


def _noise(dur, seed):
    return _rng(seed).normal(0, 1, int(dur * RATE))


def _sine(freq, dur):
    """freq can be an array: the pitch moves over time."""
    t = _t(dur)
    f = np.broadcast_to(freq, t.shape)
    return np.sin(2 * np.pi * np.cumsum(f) / RATE)


def _norm(x, peak=0.9):
    m = np.max(np.abs(x)) or 1
    fade = np.minimum(1, np.arange(len(x))[::-1] / (0.004 * RATE))  # no click at the end
    return x / m * peak * fade


def _room(x, size=0.22, wet=0.16, seed=90, tone=4200):
    """A small room behind a dry sound: the same sound through a short, darkening tail of noise. Without it a synthesised
    effect sits on top of the voice instead of in a place."""
    from scipy.signal import fftconvolve
    t = _t(size)
    tail = _lowpass(_noise(size, seed), tone * np.exp(-t / size * 1.6) + 300) * np.exp(-t / size * 5)
    tail /= np.sqrt((tail ** 2).sum()) or 1
    w = fftconvolve(x, tail)
    out = np.zeros(len(w))
    out[:len(x)] = x
    return out + wet * w / (np.max(np.abs(w)) or 1) * np.max(np.abs(x))


def _modes(freqs, dur, seed=0):
    """A struck object: partials that are not whole multiples, each dying at its own rate. [(hz, level, decay)]"""
    t = _t(dur)
    r = _rng(seed)
    return sum(a * np.sin(2 * np.pi * f * t + r.uniform(0, 6.28)) * np.exp(-t * d) for f, a, d in freqs)


def _grains(dur, count, seed, lo=1800, hi=7000, length=0.012):
    """Many tiny scratches of noise: paper, bristles and chalk are made of these, not of one smooth hiss."""
    out = np.zeros(int(dur * RATE))
    r = _rng(seed)
    n = int(length * RATE)
    shape = np.hanning(n)
    for _ in range(count):
        k = int(r.uniform(0, dur) * RATE)
        g = r.normal(0, 1, n) * shape * r.uniform(0.2, 1)
        out[k:k + n] += g[:len(out[k:k + n])]
    return _highpass(_lowpass(out, hi), lo)


def whoosh(dur=0.42, lo=260, hi=4200, seed=1):
    """Air moving past: a dark body and a bright edge that peak late and fall away fast, as something passing does."""
    t = _t(dur)
    p = t / dur
    shape = (np.sin(np.pi * p ** 1.5)) ** 2
    body = _lowpass(_noise(dur, seed), lo + (hi * 0.25 - lo) * shape) * shape
    air = _highpass(_lowpass(_noise(dur, seed + 50), lo + (hi - lo) * shape), 900) * shape
    return _norm(_room(_norm(body) * 0.7 + _norm(air) * 0.6, 0.3, 0.12, seed + 60))


def whoosh_up(dur=0.4):
    """A push forward: the air climbs and stops dead into a short tail."""
    t = _t(dur)
    shape = (t / dur) ** 2.2 * np.clip((dur - t) / 0.025, 0, 1)
    x = _lowpass(_noise(dur, 2), 240 + 5200 * shape) * shape + 0.5 * _highpass(_noise(dur, 3), 2500) * shape ** 2
    return _norm(_room(x, 0.28, 0.2, 61))


def brush():
    """A wet brush: three strokes of bristle scratches over a soft swish."""
    out = np.zeros(int(0.6 * RATE))
    for i, at in enumerate((0.0, 0.17, 0.34)):
        d = 0.22
        t = _t(d)
        env = np.sin(np.pi * t / d) ** 1.4
        s = (_lowpass(_noise(d, 10 + i), 1500 + 1500 * env) * 0.5 + _norm(_grains(d, 90, 20 + i, 1200, 5200)) * 0.5) * env
        k = int(at * RATE)
        out[k:k + len(s)] += _norm(s) * (0.75 + 0.12 * i)
    return _norm(_room(out, 0.2, 0.12, 62))


def bloop():
    """Paint poured from a bucket: a wet slop with a low gulp, not a cartoon note."""
    dur = 0.42
    t = _t(dur)
    slop = _lowpass(_noise(dur, 4), 500 + 2600 * np.exp(-t * 9)) * np.exp(-t * 8) * np.minimum(1, t / 0.008)
    gulp = _sine(240 * np.exp(-t * 3.2) + 90, dur) * np.exp(-t * 11) * np.minimum(1, t / 0.012)
    return _norm(_room(_norm(slop) + 0.45 * _norm(gulp), 0.2, 0.14, 63))


def rip():
    """Paper tearing: fibres going one after another, faster towards the end."""
    dur = 0.46
    t = _t(dur)
    r = _rng(6)
    out = np.zeros(len(t))
    at = 0.0
    shape = np.hanning(int(0.006 * RATE))
    while at < dur - 0.01:
        k = int(at * RATE)
        out[k:k + len(shape)] += r.normal(0, 1, len(shape)) * shape * r.uniform(0.25, 1)
        at += r.uniform(0.0015, 0.009) * (1.3 - 0.8 * at / dur)
    return _norm(_room(_highpass(out, 1100) * np.minimum(1, (dur - t) / 0.03), 0.14, 0.1, 64))


def clack():
    """Slats or wood: a knock with a hollow body."""
    dur = 0.14
    t = _t(dur)
    wood = _modes([(780, 1.0, 60), (1410, 0.6, 85), (2360, 0.35, 120), (3650, 0.18, 170)], dur, 7)
    return _norm(_room(wood + 0.5 * _highpass(_noise(dur, 7), 1500) * np.exp(-t * 320), 0.1, 0.08, 65))


def tick():
    dur = 0.03
    t = _t(dur)
    return _norm(_highpass(_noise(dur, 10), 2600) * np.exp(-t * 300))


def roll():
    """Digits spinning, slowing to a stop: ticks further and further apart."""
    out = np.zeros(int(1.3 * RATE))
    at, gap = 0.0, 0.035
    s = tick()
    while at < 1.2:
        k = int(at * RATE)
        out[k:k + len(s)] += s * 0.8
        at += gap
        gap *= 1.11
    return _norm(out, 0.8)


def flap():
    """A split-flap board: dry clatter."""
    out = np.zeros(int(0.6 * RATE))
    r = _rng(11)
    s = clack()
    for _ in range(22):
        k = int(r.uniform(0, 0.47) * RATE)
        out[k:k + len(s)] += s[:len(out[k:k + len(s)])] * r.uniform(0.15, 0.45)
    return _norm(_highpass(out, 800), 0.8)


def coin():
    """A coin landing: metal partials that beat against each other, and two small bounces."""
    dur = 0.62
    out = np.zeros(int(dur * RATE))
    strike = lambda d: _modes([(3120, 1.0, 12), (3155, 0.7, 13), (4730, 0.6, 17), (6260, 0.4, 22), (8240, 0.22, 30)], d, 8)  # noqa: E731
    for at, v, d in ((0.0, 1.0, 0.6), (0.11, 0.42, 0.4), (0.18, 0.2, 0.3)):
        s = strike(d)
        k = int(at * RATE)
        out[k:k + len(s)] += s * v * np.minimum(1, np.arange(len(s)) / (0.0015 * RATE))
    return _norm(_room(out, 0.18, 0.1, 66), 0.75)


def page():
    """A paper page turning: a soft swish with the crackle of the sheet in it."""
    dur = 0.3
    t = _t(dur)
    env = np.sin(np.pi * t / dur) ** 1.5
    swish = _lowpass(_noise(dur, 12), 1800 + 2600 * env) * env
    return _norm(_room(_norm(swish) * 0.7 + _norm(_grains(dur, 70, 30, 1500, 6500)) * env * 0.6, 0.14, 0.1, 67))


def camera():
    """A camera shutter: mirror up, shutter, mirror down, in a small metal body."""
    out = np.zeros(int(0.2 * RATE))
    for at, v in ((0.0, 1.0), (0.05, 0.5), (0.1, 0.8)):
        d = 0.05
        s = _modes([(1650, 0.8, 130), (2900, 0.7, 170), (4800, 0.4, 240)], d, 9) + 0.5 * _highpass(_noise(d, 13), 2600) * np.exp(-_t(d) * 260)
        k = int(at * RATE)
        out[k:k + len(s)] += s * v
    return _norm(_room(out, 0.1, 0.08, 68))


def pop():
    """A card put down on a table: a tap of paper, no pitch to it, so it never sounds like a game."""
    dur = 0.09
    t = _t(dur)
    tap = _highpass(_lowpass(_noise(dur, 14), 4200), 500) * np.exp(-t * 85) * np.minimum(1, t / 0.0015)
    return _norm(_room(tap + 0.3 * _modes([(980, 1.0, 95), (1720, 0.6, 130)], dur, 10), 0.09, 0.08, 69), 0.75)


def burst():
    """A balloon bursting: a sharp snap, then the room answering."""
    dur = 0.2
    t = _t(dur)
    snap = _highpass(_noise(dur, 15), 700) * np.exp(-t * 70) * np.minimum(1, t / 0.0008)
    return _norm(_room(snap + 0.3 * _lowpass(_noise(dur, 16), 900) * np.exp(-t * 28), 0.34, 0.3, 70, 5000))


def drop():
    """A chart falling: air sinking away, with a low tone going down inside it."""
    dur = 0.95
    t = _t(dur)
    env = np.minimum(1, t / 0.05) * (1 - t / dur) ** 1.3
    air = _lowpass(_noise(dur, 17), 3000 * np.exp(-t * 3) + 180) * env
    tone = _sine(420 * np.exp(-t * 2.4) + 55, dur) * env
    return _norm(_room(_norm(air) * 0.8 + _norm(tone) * 0.35, 0.3, 0.14, 71), 0.7)


def ding():
    """A landed answer: a small bell, its partials out of tune with each other as a real one's are."""
    dur = 0.9
    return _norm(_room(_modes([(1320, 1.0, 5.5), (1330, 0.5, 6), (2650, 0.45, 8), (3580, 0.3, 11), (5190, 0.12, 18)], dur, 11), 0.4, 0.2, 72), 0.7)


def squeak():
    """A marker across paper: a dry rub with a faint whine in it."""
    dur = 0.26
    t = _t(dur)
    env = np.sin(np.pi * t / dur) ** 0.8
    return _norm(_room((_norm(_grains(dur, 150, 31, 2200, 8000)) + 0.14 * _sine(1750 + 260 * np.sin(t * 40), dur)) * env, 0.08, 0.06, 73))


def chalk():
    """Chalk on a board: gritty, with the stutter of the stick catching."""
    dur = 0.3
    t = _t(dur)
    stutter = 0.55 + 0.45 * np.sign(np.sin(2 * np.pi * (34 + 16 * t / dur) * t))
    return _norm(_room(_norm(_grains(dur, 210, 32, 1700, 7600)) * stutter * np.sin(np.pi * t / dur) ** 0.7, 0.12, 0.1, 74))


def riser():
    """Tension before a reveal: air and a thick chord climbing together, stopping into a room."""
    dur = 1.5
    t = _t(dur)
    p = t / dur
    f = 150 * np.exp(p * 1.25)
    chord = sum(_sine(f * m, dur) * a for m, a in ((1, 1.0), (1.007, 0.8), (1.5, 0.55), (1.509, 0.45), (2, 0.3)))
    air = _lowpass(_noise(dur, 18), 300 + 6000 * p ** 2)
    x = (_lowpass(chord, 500 + 2600 * p) / 3 + _norm(air) * 0.5) * p ** 2.4 * np.clip((dur - t) / 0.02, 0, 1)
    return _norm(_room(x, 0.7, 0.3, 75), 0.75)


def reveal():
    """The moment after a riser lands: a soft bright shimmer opening out, with nothing low in it."""
    dur = 1.6
    t = _t(dur)
    shimmer = sum(_sine(f, dur) * a * np.exp(-t * d) for f, a, d in ((880, 0.8, 2.6), (1318.5, 0.6, 3.0), (1760, 0.5, 3.4), (2637, 0.3, 4.4), (3520, 0.16, 5.5)))
    air = _highpass(_noise(dur, 19), 3000) * np.exp(-t * 5)
    return _norm(_room((shimmer + 0.1 * air) * np.minimum(1, t / 0.03), 0.8, 0.35, 76), 0.65)


# name -> (maker, default volume under the voice)
SOUNDS = {
    'whoosh': (whoosh, 0.20), 'whoosh_up': (whoosh_up, 0.20), 'brush': (brush, 0.22),
    'bloop': (bloop, 0.12), 'rip': (rip, 0.18), 'clack': (clack, 0.16),
    'tick': (tick, 0.16), 'roll': (roll, 0.14), 'flap': (flap, 0.22), 'coin': (coin, 0.14),
    'page': (page, 0.20), 'camera': (camera, 0.24), 'pop': (pop, 0.18), 'burst': (burst, 0.36), 'drop': (drop, 0.12),
    'ding': (ding, 0.14), 'squeak': (squeak, 0.12), 'chalk': (chalk, 0.12), 'riser': (riser, 0.2), 'reveal': (reveal, 0.14),
}


# the top of each effect, in Hz: raw noise is far brighter than anything in a room, and a bright effect sounds like hiss over the voice
TONE = {'whoosh': 5200, 'whoosh_up': 6500, 'brush': 5500, 'bloop': 2800, 'rip': 8000, 'page': 7000, 'pop': 5500, 'burst': 7000,
        'drop': 3200, 'squeak': 8000, 'chalk': 8000, 'riser': 6500, 'reveal': 8000, 'camera': 8000, 'tick': 9000, 'roll': 9000, 'flap': 8000}


def render(name):
    """The finished effect."""
    from scipy.signal import butter, sosfilt
    x = SOUNDS[name][0]()
    if name in TONE:
        x = sosfilt(butter(4, TONE[name] / (RATE / 2), output='sos'), x)
    return _norm(x, 0.85)


def _write_wav(path, x, rate=RATE):
    pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes(pcm.tobytes())


def _require_editable(directory):
    release = directory / 'release.json'
    if release.exists() and json.loads(release.read_text(encoding='utf-8')).get('delivery', {}).get('state') == 'delivered':
        raise ValueError('Delivered project is frozen; reopen before changing sound')


def make_pack(project):
    directory = assets_index.project_dir(project)
    with project_write(directory):
        _require_editable(directory)
        _make_pack(project)


def _make_pack(project):
    """Caller owns the project lease; also used inside the generic builder."""
    d = assets_index.project_dir(project) / SFX_DIR
    d.mkdir(parents=True, exist_ok=True)
    index = assets_index.load(project)
    known = {a.get('file') for a in index['assets']}
    for name in SOUNDS:
        _write_wav(d / f'{name}.wav', render(name))
        rel = f'{SFX_DIR}/{name}.wav'
        if rel not in known:
            index['assets'].append({'file': rel, 'kind': 'audio', 'source': 'agents/sound/sound.py (synthesised, no outside material)', 'url': 'own-work', 'license': 'own-work', 'by': 'sound.py', 'downloaded': date.today().isoformat()})
    assets_index.save(project, index)
    print(f'{len(SOUNDS)} effects in {d}')


# ---------------------------------------------------------------- music
# A bed made from nothing but sine waves, so there is nothing to license. Each mood is a loop of a few chords with a slow
# pad, and for some moods a bass pulse, plucks or a clock; a chapter repeats its mood and the next one crossfades in.
NOTE = {'C': 261.63, 'Db': 277.18, 'D': 293.66, 'Eb': 311.13, 'E': 329.63, 'F': 349.23, 'Gb': 369.99, 'G': 392.0, 'Ab': 415.3, 'A': 440.0, 'Bb': 466.16, 'B': 493.88}
MOODS = {
    # chords as note names, seconds per chord, bass pulses per second (0 = none), plucks per second, clock ticks per second
    'calm': {'chords': [('A', 'C', 'E'), ('F', 'A', 'C'), ('C', 'E', 'G'), ('G', 'B', 'D')], 'sec': 7.0, 'pulse': 0, 'pluck': 1.0, 'tick': 0},
    'bright': {'chords': [('C', 'E', 'G'), ('G', 'B', 'D'), ('A', 'C', 'E'), ('F', 'A', 'C')], 'sec': 6.0, 'pulse': 0, 'pluck': 2.0, 'tick': 0},
    'drive': {'chords': [('A', 'C', 'E'), ('A', 'C', 'E'), ('F', 'A', 'C'), ('G', 'B', 'D')], 'sec': 4.0, 'pulse': 4.0, 'pluck': 2.0, 'tick': 0},
    'tension': {'chords': [('A', 'C', 'E'), ('Bb', 'D', 'F'), ('A', 'C', 'E'), ('Ab', 'C', 'Eb')], 'sec': 6.0, 'pulse': 1.0, 'pluck': 0, 'tick': 1.0},
}
DEFAULT_MOODS = ['tension', 'calm', 'drive', 'drive', 'tension', 'drive', 'tension', 'calm', 'calm', 'tension']


def _pad(freqs, dur, rate, seed):
    """A soft chord: a few detuned harmonics per note, rising and falling over its length."""
    t = np.arange(int(dur * rate)) / rate
    r = _rng(seed)
    out = np.zeros_like(t)
    for f0 in freqs:
        for det in (0.997, 1.0, 1.003):
            for h, amp in ((0.5, 0.7), (1, 1.0), (2, 0.28), (3, 0.1)):
                out += amp * np.sin(2 * np.pi * f0 * det * h * t + r.uniform(0, 6.28))
    fade = np.minimum(1, np.minimum(t / 1.6, (dur - t) / 1.6))
    return out * np.sin(np.clip(fade, 0, 1) * np.pi / 2) ** 2


def mood_loop(name, rate):
    m = MOODS[name]
    sec, chords = m['sec'], m['chords']
    total = sec * len(chords)
    n = int(total * rate)
    pad = np.zeros(n + int(4 * rate))
    pulse = np.zeros_like(pad)
    pluck = np.zeros_like(pad)
    tick_bed = np.zeros_like(pad)
    r = _rng(hash_name(name))
    for i, ch in enumerate(chords):
        freqs = [NOTE[x] * (0.5 if j else 0.25) * (2 if j == 2 else 1) for j, x in enumerate(ch)]
        k = int(i * sec * rate)
        p = _pad(freqs, sec + 3.2, rate, i + 40)
        pad[k:k + len(p)] += p
        root = NOTE[ch[0]] / 8
        if m['pulse']:
            step = 1 / m['pulse']
            for b in range(int(sec / step)):
                d = 0.5 * step + 0.14
                tt = np.arange(int(d * rate)) / rate
                note = (np.sin(2 * np.pi * root * tt) + 0.35 * np.sin(4 * np.pi * root * tt)) * np.exp(-tt * 6) * np.minimum(1, tt / 0.006)
                at = k + int(b * step * rate)
                pulse[at:at + len(note)] += note * (1 if b % 4 == 0 else 0.62)
        if m['pluck']:
            step = 1 / m['pluck']
            for b in range(int(sec / step)):
                f0 = NOTE[ch[r.integers(0, 3)]] * (1 if r.random() < 0.7 else 2)
                d = 1.1
                tt = np.arange(int(d * rate)) / rate
                note = (np.sin(2 * np.pi * f0 * tt) + 0.3 * np.sin(4 * np.pi * f0 * tt)) * np.exp(-tt * 4.5) * np.minimum(1, tt / 0.004)
                at = k + int(b * step * rate)
                if r.random() < 0.72:
                    pluck[at:at + len(note)] += note
        if m['tick']:
            step = 1 / m['tick']
            for b in range(int(sec / step)):
                d = 0.03
                tt = np.arange(int(d * rate)) / rate
                note = _rng(b).normal(0, 1, len(tt)) * np.exp(-tt * 260)
                at = k + int(b * step * rate)
                tick_bed[at:at + len(note)] += note
    from scipy.signal import butter, lfilter
    b, a = butter(2, min(0.98, 1100 / (rate / 2)))
    pad = lfilter(b, a, pad)
    mixed = pad / (np.max(np.abs(pad)) or 1) * 0.55 + pulse / (np.max(np.abs(pulse)) or 1) * 0.5 + pluck / (np.max(np.abs(pluck)) or 1) * 0.26 + tick_bed / (np.max(np.abs(tick_bed)) or 1) * 0.12
    # the tail of the loop rings over its start, so it repeats without a seam
    out = mixed[:n].copy()
    tail = mixed[n:]
    out[:len(tail)] += tail
    return out


def hash_name(name):
    return sum(ord(c) * (i + 1) for i, c in enumerate(name))


def _rms_env(x, rate, win=0.05):
    from scipy.ndimage import uniform_filter1d
    return np.sqrt(uniform_filter1d(x ** 2, int(win * rate)))


def music_chapter_starts(scenes):
    return [0.0] + [
        s['start'] for s in scenes if s['start'] > 0
        and (s.get('chapterTitle', '').strip() or s.get('template') == 'full-chapter-card')
    ]


def make_music(project, moods=None, under=None):
    """audio/music.wav: under = how many dB below the voice the music sits while she is speaking. It rises 4 dB in the pauses."""
    from scipy.ndimage import maximum_filter1d, uniform_filter1d
    d = assets_index.project_dir(project)
    config_file = d / 'audio/music.json'
    release = d / 'release.json'
    if release.exists() and json.loads(release.read_text(encoding='utf-8')).get('delivery', {}).get('state') == 'delivered':
        raise ValueError('Delivered video is frozen; reopen it before generating music')
    config = json.loads(config_file.read_text(encoding='utf-8')) if config_file.exists() else {}
    if config and config.get('version') != 1:
        raise ValueError('Unsupported music settings version; preserve it for review')
    moods = list(moods or config.get('moods') or DEFAULT_MOODS)
    under = float(config.get('underDb', 20.0) if under is None else under)
    if not moods or any(name not in MOODS for name in moods) or not math.isfinite(under) or not 12 <= under <= 40:
        raise ValueError('Choose known music moods and a voice offset between 12 and 40 dB')
    data = json.loads((d / 'scenes.json').read_text(encoding='utf-8'))
    length = max(s['end'] for s in data['scenes'])
    voice_file = d / data['audio'] if data.get('audio') and (d / data['audio']).exists() else None
    voice_digest = hashlib.sha256(voice_file.read_bytes()).hexdigest() if voice_file else None
    if voice_file:
        rate, voice = _read_wav(voice_file)
    else:
        rate, voice = 24000, np.zeros(int(length * 24000))
    n = int(length * rate) + rate
    # where each mood starts: the opening, then each chapter opener
    starts = music_chapter_starts(data['scenes'])
    bed = np.zeros(n)
    xf = int(2.5 * rate)
    loops = {}
    for i, t0 in enumerate(starts):
        name = moods[min(i, len(moods) - 1)]
        loops.setdefault(name, mood_loop(name, rate))
        loop = loops[name]
        a = int(t0 * rate)
        b = int(starts[i + 1] * rate) if i + 1 < len(starts) else n
        seg = np.resize(loop, b - a + xf)
        env = np.ones(len(seg))
        if i:
            env[:xf] = np.linspace(0, 1, xf)
        if i + 1 < len(starts):
            env[-xf:] = np.linspace(1, 0, xf)
        end = min(n, a + len(seg))
        bed[a:end] += (seg * env)[:end - a]
    bed /= np.sqrt((bed ** 2).mean()) or 1  # RMS 1, then set by the voice
    speech = voice[np.abs(voice) > 0.01]
    voice_rms = np.sqrt((speech ** 2).mean()) if len(speech) else 0.1
    level = voice_rms * 10 ** (-under / 20)
    env = np.zeros(n)
    env[:len(voice)] = _rms_env(voice, rate)[:n]
    # is she speaking? a hold so short gaps between words do not pump the music up and down
    talking = maximum_filter1d((env > 0.012).astype(np.float64), int(0.45 * rate))
    gain = uniform_filter1d(1 + (1 - talking) * 0.58, int(0.5 * rate))  # +4 dB in the pauses, moved over half a second
    fade = np.minimum(1, np.minimum(np.arange(n) / (2.5 * rate), (n - np.arange(n)) / (4 * rate)))
    out = bed * level * gain * fade
    (d / 'audio').mkdir(exist_ok=True)
    temporary = d / 'audio' / f'music.{uuid.uuid4()}.tmp.wav'
    _write_wav(temporary, out, rate)
    with project_write(d):
        release = d / 'release.json'
        if release.exists() and json.loads(release.read_text(encoding='utf-8')).get('delivery', {}).get('state') == 'delivered':
            raise ValueError('Project became delivered during music generation; preserve it unchanged')
        latest = json.loads((d / 'scenes.json').read_text(encoding='utf-8'))
        latest_starts = music_chapter_starts(latest['scenes'])
        if latest.get('audio') != data.get('audio') or latest_starts != starts or max(s['end'] for s in latest['scenes']) != length or (voice_file and hashlib.sha256(voice_file.read_bytes()).hexdigest() != voice_digest):
            raise ValueError('Voice or chapters changed during music generation; regenerate against the current edit')
        temporary.replace(d / 'audio' / 'music.wav')
        config_file.write_text(json.dumps({'version': 1, 'moods': moods, 'underDb': under, 'voice': data.get('audio'), 'voiceSha256': voice_digest, 'chapterStarts': starts, 'duration': length, 'generator': 'agents/sound/sound.py'}, indent=2) + '\n', encoding='utf-8')
        index = assets_index.load(project)
        if not any(a['file'] == 'audio/music.wav' for a in index['assets']):
            index['assets'].append({'file': 'audio/music.wav', 'kind': 'audio', 'source': 'agents/sound/sound.py (synthesised, no outside material)', 'url': 'own-work', 'license': 'own-work', 'by': 'sound.py', 'downloaded': date.today().isoformat()})
            assets_index.save(project, index)
        latest['music'] = 'audio/music.wav'
        (d / 'scenes.json').write_text(json.dumps(latest, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
        print(f'audio/music.wav: {len(starts)} parts ({", ".join(moods[min(i, len(moods) - 1)] for i in range(len(starts)))}), {under} dB under the voice')


# ---------------------------------------------------------------- placing
# A transition sound is the exception, not the rule (owner, 30 Oct 2026: "we don't have to use transition sound for every shot").
# At most one every TRANSITION_GAP seconds; the sliding swish is gone, and wipe and push are silent.
TRANSITION_GAP = 45.0
INTRO_GAP = 9.0  # the cold open is cut harder than the rest, so it may carry one more often
TRANSITION_SOUND = {'whip': 'whoosh', 'zoom': 'whoosh_up', 'flash': 'camera', 'paint': 'brush', 'bucket': 'bloop',
                    'tear': 'rip', 'shutter': 'clack', 'scribble': 'chalk', 'film': 'roll'}
# The owner removed three effects for good (30 Oct 2026): the small bump (thud and stamp) and the game-like blips. So pixel, slam,
# doors, glitch, a board arriving, stamps, signs and name tags make no sound of their own, and neither does a `hit` kinetic scene.
KINETIC_SOUND = {'chalk': 'chalk', 'marker': 'squeak'}  # the pen or chalk you can see writing, in the cold open only
STAMP_SOUND = {'tag': 'pop', 'burst': 'burst', 'speech': 'pop', 'sticky': 'page'}


def _layer_sounds(l, base):
    """What a panel does, as [(sound, time in the scene)]."""
    at = base + (l.get('at') or 0)
    kind = l.get('layer')
    times = l.get('times') or []
    out = []
    if kind == 'chart' and l.get('chart') == 'counter' and l.get('roll'):
        out.append(('roll', at))
    elif kind == 'receipt':
        out += [('tick', at + x) for x in times]
    elif kind == 'flap':
        out += [('flap', at + x) for x in times[:3]]
    elif kind == 'cash':
        out += [('coin', at + x) for x in times]
    elif kind == 'flow':
        out += [('coin', at + x + 0.4) for x in times]
    elif kind == 'calendar':
        out.append(('page', at + 0.3))
    elif kind == 'bubble':
        out += [('pop', at + x) for x in times]
        if l.get('popAt') is not None:
            out.append(('burst', at + l['popAt']))
    elif kind == 'ticker':
        vals = [p['value'] for p in l.get('points', [])]
        if times and len(times) == len(vals):
            out += [('drop', at + times[i]) for i in range(len(vals) - 1) if vals[i + 1] < vals[i] and (vals[i] - vals[i + 1]) > 0.25 * (max(vals) - min(vals))]
    elif kind == 'domino':
        out += [('clack', at + x + 0.3) for x in times]
    elif kind == 'iceberg':
        if l.get('diveAt') is not None:
            out.append(('whoosh', at + l['diveAt']))
    elif kind == 'stairs':
        out += [('pop', at + x) for x in times]
    elif kind == 'chapter':
        out.append(('brush', at))
    elif kind == 'pile':
        out += [('page', at + x + 0.28) for x in times]
    elif kind == 'board':
        out += [('pop', at + x) for x in times]
    elif kind == 'title':
        out += [('riser', at), ('reveal', at + 1.5)]
    elif kind == 'jenga':
        out += [('clack', at + x + 0.2) for x in times]
        if l.get('fallAt') is not None:
            out.append(('burst', at + l['fallAt']))
    elif kind == 'nest':
        if len(times) > 1:
            out.append(('whoosh', at + times[1]))
    elif kind == 'funnel':
        out += [('pop', at + x) for x in times]
    elif kind == 'loop':
        out += [('pop', at + x) for x in times]
    elif kind == 'burn':
        out += [('whoosh_up', at + x + 0.2) for x in times]
    elif kind == 'flip':
        out.append(('page', at + (l.get('flipAt') or 2.5)))
    elif kind == 'alerts':
        out += [('ding', at + x) for x in times]
    elif kind == 'press':
        out += [('whoosh', at + x) for x in times]
    return out


def place_scenes(scenes):
    """Fill unset SFX only. Explicit[] means silence; authored cues stay intact.

    Automatic cues respect authored cues on either side of a scene boundary,
    a repeat cooldown and a three-cue cap. A rejected transition cue consumes
    no transition budget. Re-running never adds to an already authored list.
    """
    reserved = [s['start'] + x.get('at', 0) for s in scenes for x in s.get('sfx') or []]
    reserved_transitions = [s['start'] + x.get('at', 0) for s in scenes
                            for x in s.get('sfx') or []
                            if s.get('transition') in TRANSITION_SOUND
                            and Path(x.get('file', '')).stem == TRANSITION_SOUND[s['transition']]]
    last, last_transition = -999.0, -999.0
    last_by_name = {}
    placed = 0
    intro_end = next((s['start'] for s in scenes if any(l.get('layer') == 'chapter' for l in s.get('layers') or [])), 0)
    for s in scenes:
        if 'sfx' in s:
            for cue in s.get('sfx') or []:
                when = s['start'] + cue.get('at', 0)
                last = max(last, when)
                name = Path(cue.get('file', '')).stem
                last_by_name[name] = max(last_by_name.get(name, -999), when)
            continue
        if s.get('layout') == 'kinetic' and s.get('style') in ('hit', 'slam'):
            continue
        gap = INTRO_GAP if s['start'] < intro_end else TRANSITION_GAP
        transition = TRANSITION_SOUND.get(s.get('transition'))
        want = []
        if transition and s['start'] - last_transition >= gap and all(abs(s['start']-when) >= gap for when in reserved_transitions):
            want.append((transition, 0.0, True))
        for st in s.get('stamps') or []:
            if (st.get('style') or 'stamp') in STAMP_SOUND:
                want.append((STAMP_SOUND[st.get('style') or 'stamp'], st.get('at') or 0, False))
        for layer in s.get('screen') or s.get('layers') or []:
            want += [(name, at, False) for name, at in _layer_sounds(layer, 0)]
        if s['start'] < intro_end and s.get('layout') == 'kinetic' and s.get('style') in KINETIC_SOUND:
            want.append((KINETIC_SOUND[s['style']], 0.1, False))
        out, seen = [], set()
        for name, at, is_transition in sorted(want, key=lambda x: x[1]):
            when = s['start'] + at
            if (name, at) in seen or not 0 <= at < s['end']-s['start']:
                continue
            seen.add((name, at))
            if (len(out) >= 3 or when-last < MIN_GAP
                    or when-last_by_name.get(name, -999) < 2.0
                    or any(abs(when-authored) < MIN_GAP for authored in reserved)):
                continue
            out.append({'file': f'{SFX_DIR}/{name}.wav', 'at': round(at, 2), 'volume': SOUNDS[name][1]})
            last, last_by_name[name] = when, when
            if is_transition:
                last_transition = when
        if out:
            s['sfx'] = out
            placed += len(out)
    return placed


def place_document(directory, data):
    """Place and meter new automatic cues before durable visual choices apply.

    Existing authored cues (including explicit silence) are never re-levelled.
    Persisting the gain makes preview and offline mix use the same decision.
    This is an RMS/peak ceiling, not perceptual loudness or a substitute for ears.
    """
    directory = Path(directory).resolve()
    automatic = {id(s) for s in data['scenes'] if 'sfx' not in s}
    placed = place_scenes(data['scenes'])
    def contained(name):
        path = (directory / name).resolve()
        if not path.is_relative_to(directory):
            raise ValueError('Sound path must stay inside this project')
        return path
    voice_path = contained(data['audio']) if data.get('audio') else None
    with ExitStack() as stack:
        voice = None
        if placed and voice_path and voice_path.exists():
            try:
                opened = stack.enter_context(wave.open(str(voice_path), 'rb'))
                if opened.getsampwidth() in (2, 4):
                    voice, rate = opened, opened.getframerate()
            except (wave.Error, EOFError, OSError):
                # Unsupported narration can still use the default/peak ceiling.
                # The caller's report explicitly says speech wasn't available.
                pass
        cache, measured = {}, 0
        for scene in data['scenes']:
            if id(scene) not in automatic:
                continue
            for cue in scene.get('sfx') or []:
                name = cue['file']
                if name not in cache:
                    effect_rate, effect = _read_wav(contained(name))
                    cache[name] = (len(effect)/effect_rate, float(np.sqrt(np.mean(effect**2))), float(np.max(np.abs(effect))))
                duration, effect_rms, peak = cache[name]
                volume = min(cue['volume'], .12/max(peak, 1e-9))
                if voice is not None:
                    # Frame-rounded placement matches Remotion and mix(). Meter only
                    # voiced20ms blocks, so pauses don't drag the speech reference down.
                    fps = data.get('fps', FPS)
                    at = round(scene['start']*fps)/fps + round(cue['at']*fps)/fps
                    first = min(voice.getnframes(), max(0, int(at*rate)))
                    last = min(voice.getnframes(), max(first, int((at+duration)*rate)))
                    voice.setpos(first)
                    segment = _pcm_samples(voice.readframes(last-first), voice.getsampwidth(), voice.getnchannels())
                    block = max(1, round(rate*.02))
                    levels = [(float(np.mean(segment[i:i+block]**2)), len(segment[i:i+block])) for i in range(0, len(segment), block)]
                    voiced = [(energy, n) for energy, n in levels if energy >= .003**2]
                    if voiced:
                        speech_rms = math.sqrt(sum(energy*n for energy, n in voiced)/sum(n for _, n in voiced))
                        volume = min(volume, speech_rms*10**(-12/20)/max(effect_rms, 1e-9))
                        measured += 1
                cue['volume'] = math.floor(max(0, volume)*1e6)/1e6
    return {'placed': placed, 'speechMetered': measured, 'voiceAvailable': voice is not None}

def _write_document(path, data):
    temporary = path.with_name(f'.{path.name}-{uuid.uuid4()}.tmp')
    temporary.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
    temporary.replace(path)


def place(project):
    directory = assets_index.project_dir(project)
    with project_write(directory):
        _require_editable(directory)
        p = directory / 'scenes.json'
        data = json.loads(p.read_text(encoding='utf-8'))
        _make_pack(project)
        result = place_document(directory, data)
        _write_document(p, data)
    print(f"{result['placed']} new effects; {result['speechMetered']} metered under speech; voice available: {result['voiceAvailable']}")


def strip(project):
    directory = assets_index.project_dir(project)
    with project_write(directory):
        _require_editable(directory)
        p = directory / 'scenes.json'
        data = json.loads(p.read_text(encoding='utf-8'))
        for s in data['scenes']:
            s.pop('sfx', None)
        _write_document(p, data)


# ---------------------------------------------------------------- mixing
def _pcm_samples(raw, width, channels):
    if width == 2:
        x = np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768
    elif width == 4:
        x = np.frombuffer(raw, dtype=np.int32).astype(np.float64) / 2147483648
    else:
        raise ValueError(f'{width * 8}-bit PCM audio is not handled')
    return x.reshape(-1, channels).mean(axis=1)


def _read_wav(path):
    with wave.open(str(path), 'rb') as w:
        rate, ch, width, n = w.getframerate(), w.getnchannels(), w.getsampwidth(), w.getnframes()
        raw = w.readframes(n)
    if width not in (2, 4):
        raise SystemExit(f'{path}: {width * 8}-bit audio is not handled')
    return rate, _pcm_samples(raw, width, ch)


def _wav_window(path, first, last, rate):
    with wave.open(str(path), 'rb') as wav:
        if wav.getframerate() == rate:
            wav.setpos(min(first, wav.getnframes()))
            raw = wav.readframes(last - first)
            return _pcm_samples(raw, wav.getsampwidth(), wav.getnchannels())
    # Keep the resampler's phase anchored to the start of the track.
    from scipy.signal import resample_poly
    source_rate, samples = _read_wav(path)
    return resample_poly(samples, rate, source_rate)[first:last]


def mix(project, out, data=None, sfx_from=None, window=None, window_fps=None):
    """The voice with every scene's effects laid over it, on the frame the engine plays them. Same result as the preview.
    data and sfx_from let a preview mix a scene list that is not the project's own, with the effects of another project."""
    d = assets_index.project_dir(project)
    data = data or json.loads((d / 'scenes.json').read_text(encoding='utf-8'))
    fps = window_fps if window_fps is not None else data.get('fps', FPS)
    length = max(s['end'] for s in data['scenes'])
    voice_file = d / data['audio'] if data.get('audio') and (d / data['audio']).exists() else None
    first = 0
    if window is not None:
        start_frame, end_frame = window  # end frame is exclusive
        if not math.isfinite(fps) or fps <= 0 or not 0 <= start_frame < end_frame:
            raise ValueError('Invalid audio preview frame range')
        rate = RATE
        if voice_file:
            with wave.open(str(voice_file), 'rb') as wav:
                rate = wav.getframerate()
        first, last = (int(frame * rate / fps) for frame in window)
        bed = np.zeros(last - first)
        if voice_file:
            voice = _wav_window(voice_file, first, last, rate)
            bed[:len(voice)] = voice
    elif voice_file:
        rate, voice = _read_wav(voice_file)
    else:
        rate, voice = RATE, np.zeros(int(length * RATE))
    if window is None:
        bed = np.zeros(max(len(voice), int(length * rate) + rate))
        bed[:len(voice)] = voice
    cache = {}
    mixed = 0
    for s in data['scenes']:
        start = round(s['start'] * fps) / fps
        for x in s.get('sfx') or []:
            k = int((start + round((x.get('at') or 0) * fps) / fps) * rate) - first
            if k >= len(bed):
                continue
            if x['file'] not in cache:
                r, sound = _read_wav((sfx_from or d) / x['file'])
                if r != rate:
                    from scipy.signal import resample_poly
                    sound = resample_poly(sound, rate, r)
                cache[x['file']] = sound
            sound = cache[x['file']]
            skip = max(0, -k)
            k += skip
            n = min(len(sound) - skip, len(bed) - k)
            if n > 0:
                bed[k:k + n] += sound[skip:skip + n] * x.get('volume', 0.6)
                mixed += 1
    if data.get('music') and (d / data['music']).exists():
        music = _wav_window(d / data['music'], first, first + len(bed), rate)
        n = min(len(music), len(bed))
        bed[:n] += music[:n]
    peak = np.max(np.abs(bed)) or 1
    if peak > 0.98:
        bed = bed / peak * 0.98
    out = Path(out)
    out.parent.mkdir(parents=True, exist_ok=True)
    _write_wav(out, bed, rate)
    print(f'mixed {mixed} effects, {len(bed)/rate:.2f}s of audio into {out}')


if __name__ == '__main__':
    if len(sys.argv) < 3:
        raise SystemExit(__doc__)
    name, cmd = sys.argv[1], sys.argv[2]
    if cmd == 'pack':
        make_pack(name)
    elif cmd == 'place':
        place(name)
    elif cmd == 'strip':
        strip(name)
    elif cmd == 'mix':
        mix(name, sys.argv[3])
    elif cmd == 'mix-window' and len(sys.argv) == 7:
        mix(name, sys.argv[3], window=(int(sys.argv[4]), int(sys.argv[5])), window_fps=float(sys.argv[6]))
    elif cmd == 'music':
        make_music(name, sys.argv[3].split(',') if len(sys.argv) > 3 else None, float(sys.argv[4]) if len(sys.argv) > 4 else None)
    else:
        raise SystemExit(__doc__)
