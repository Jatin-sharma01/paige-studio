"""Clean a narration file: take out hiss, hum and clicks, and leave every pause exactly as long as it was.

    python agents/voice/clean.py <project> [--in audio/voice.wav] [--strength 14] [--seconds 150]

Nothing is cut. The cleaned file has the same number of samples as the original, so the word timings
(*.words.json) and the mouth levels made for the original still fit it. The original is never changed; the
result is written next to it as <name>.clean.wav. This is not a silence cutter: shortening long pauses is a
separate, optional step in agents/align/align.py.

What it does, in order:
  1. measures the noise floor in the pauses of this file (so the settings follow the recording),
  2. high-pass at 70 Hz (rumble and hum below the voice),
  3. spectral noise reduction tuned to the measured floor (hiss under and between the words),
  4. click removal,
  5. a gentle downward expander that lowers the pauses by up to 10 dB without closing them, so breaths and
     room tone fade instead of chopping.
Loudness is left alone; the final level is set by the mix (agents/sound/history_mix.py).

--strength is the noise reduction in dB (default 14; 8 is light, 20 is heavy and can sound watery).
--seconds cleans only the first N seconds, for a quick listen before doing the whole file.
It prints the noise floor, the speech level and the pause count before and after.
"""
import argparse
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]


def read(path, seconds=None):
    """Mono samples as floats; any format ffmpeg reads."""
    cmd = ['ffmpeg', '-v', 'error', '-i', str(path)] + (['-t', str(seconds)] if seconds else []) + ['-f', 's16le', '-ac', '1', '-']
    sr = int(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=sample_rate', '-of', 'csv=p=0', str(path)],
                            capture_output=True, text=True, check=True).stdout.strip())
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768, sr


def measure(x, sr):
    """Speech level, noise floor in the pauses, and how many pauses there are."""
    f = int(sr * 0.05)
    k = len(x) // f
    db = 20 * np.log10(np.sqrt((x[:k * f].reshape(k, f) ** 2).mean(1) + 1e-12))
    speech = float(np.percentile(db, 90))
    quiet = db < speech - 30
    floor = float(np.median(db[quiet])) if quiet.any() else -90.0
    runs, c = [], 0
    for q in quiet:
        if q:
            c += 1
        elif c:
            runs.append(c * 0.05)
            c = 0
    if c:
        runs.append(c * 0.05)
    runs = np.array(runs) if runs else np.zeros(1)
    return {'speech': speech, 'floor': floor, 'snr': speech - floor, 'p03': int((runs >= 0.3).sum()), 'p06': int((runs >= 0.6).sum()),
            'pause_total': float(runs[runs >= 0.3].sum()), 'longest': float(runs.max())}


def line(tag, m):
    return (f'  {tag:<7} speech {m["speech"]:6.1f} dB   noise in pauses {m["floor"]:6.1f} dB   gap {m["snr"]:5.1f} dB   '
            f'pauses 0.3 s+: {m["p03"]} ({m["pause_total"]:.1f} s in all)   0.6 s+: {m["p06"]}   longest {m["longest"]:.2f} s')


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('project')
    ap.add_argument('--in', dest='src', default='audio/voice.wav', help='narration file inside the project folder')
    ap.add_argument('--strength', type=float, default=14.0)
    ap.add_argument('--seconds', type=float, default=None)
    a = ap.parse_args()
    src = Path(a.src) if Path(a.src).is_absolute() or Path(a.src).exists() else ROOT / 'projects' / a.project / a.src  # a path that exists is used as it is
    if not src.exists():
        sys.exit(f'No such file: {src}')
    dest = src.with_name(src.stem + ('.clean_test' if a.seconds else '.clean') + '.wav')
    x, sr = read(src, a.seconds)
    before = measure(x, sr)
    nf = max(-80.0, min(-20.0, before['floor'] + 4))  # afftdn wants the floor a little above the measured median
    thr = 10 ** ((before['floor'] + 10) / 20)  # expander starts working 10 dB above the floor, far below speech
    chain = ','.join([
        'highpass=f=70',
        f'afftdn=nr={a.strength:.0f}:nf={nf:.0f}:tn=1',
        'adeclick',
        f'agate=threshold={thr:.6f}:ratio=2:range=0.316:attack=8:release=220:knee=6',
        f'apad=whole_len={len(x)}',
        f'atrim=end_sample={len(x)}',
    ])
    cmd = ['ffmpeg', '-v', 'error', '-y', '-i', str(src)] + (['-t', str(a.seconds)] if a.seconds else []) + ['-af', chain, '-ar', str(sr), '-ac', '1', '-c:a', 'pcm_s16le', str(dest)]
    subprocess.run(cmd, check=True)
    y, _ = read(dest)
    after = measure(y, sr)
    with wave.open(str(dest)) as w:
        frames = w.getnframes()
    print(f'{src} -> {dest.name}   ({len(x) / sr:.1f} s, noise reduction {a.strength:.0f} dB)')
    print(line('before', before))
    print(line('after', after))
    same = frames == len(x)
    print(f'  length: {"identical, word timings still fit" if same else f"CHANGED by {frames - len(x)} samples: do not use"}')
    if after['speech'] < before['speech'] - 1.5:
        print('  warning: the voice itself got quieter by more than 1.5 dB; try a lower --strength')
    if not same:
        sys.exit(1)


if __name__ == '__main__':
    main()
