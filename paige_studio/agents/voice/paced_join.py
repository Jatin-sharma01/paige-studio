"""Join the chapters voiced by paced.py into one narration file, with a set pause between chapters.

    python agents/voice/paced_join.py <project> [--chapter-gap 1.2] [--name voice.paced.wav]

Reads <voice.json "out">/paced/chapter1.wav, chapter2.wav ... (every chapter that has a text chunk must be voiced)
and writes projects/<project>/audio/<name>. It never touches voice.wav, so the earlier take stays as it was.
Next: clean it (agents/voice/clean.py --in audio/<name>), then time it
(agents/align/align.py <project> --audio audio/<cleaned name> --no-tighten, so no pause is shortened).
"""
import argparse
import subprocess
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import voice as V  # noqa: E402
from paced import load  # noqa: E402


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('project')
    ap.add_argument('--chapter-gap', type=float, default=1.2)
    ap.add_argument('--name', default='voice.paced.wav')
    a = ap.parse_args()
    cfg = V.config(a.project)
    files = [cfg['out'] / 'paced' / f'chapter{n}.wav' for n in V.chapters(cfg)]
    missing = [f.name for f in files if not f.exists()]
    if missing:
        sys.exit(f'Not voiced yet with paced.py: {", ".join(missing)}')
    parts, sr, at = [], None, 0.0
    for i, f in enumerate(files):
        x, sr = load(f)
        print(f'  {f.name}: starts at {at:8.2f} s, {len(x) / sr:7.2f} s long')
        parts.append(x)
        at += len(x) / sr
        if i < len(files) - 1:
            parts.append(np.zeros(int(a.chapter_gap * sr), dtype=np.float32))
            at += a.chapter_gap
    y = np.concatenate(parts)
    out = cfg['audio'] / a.name
    raw = (np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(sr), '-ac', '1', '-i', '-', '-c:a', 'pcm_s16le', str(out)], input=raw, check=True)
    print(f'Joined {len(files)} chapters, {len(y) / sr:.1f} s ({len(y) / sr / 60:.1f} min) -> {out}')


if __name__ == '__main__':
    main()
