"""Voice a chapter piece by piece and set the pauses ourselves, so every sentence and paragraph break is heard.

    python agents/voice/paced.py <project> <chapter> [--unit sentence|paragraph] [--sentence-gap 0.45]
                                 [--paragraph-gap 0.85] [--comma-gap 0] [--paragraphs N] [--out <file.wav>]

Why: sent a whole chapter at once, the voice engine decides the pauses, and about a third of sentence ends come out
with under 0.2 s of silence. Here each sentence (or each paragraph) is voiced on its own, the silence the engine put
at its ends is trimmed, and a fixed gap is laid between the pieces: --sentence-gap after a sentence, --paragraph-gap
after a paragraph. Each piece is also brought to the same loudness (a change of at most 5 dB). Nothing else inside
a piece is changed.

Uses the same Voice Studio call, profile, speed and steps as voice.py (the project's audio/voice.json). Spaces typed
before full stops in the chunk text (" .") are removed first. Writes the chapter to --out, by default
<voice.json "out">/paced/chapterN.wav, and prints pace and the gap after each sentence. It does not touch the
chapterN.wav files that voice.py made. --paragraphs N voices only the first N paragraphs, for a listening test.
"""
import argparse
import re
import subprocess
import sys
import tempfile
import time
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import voice as V  # noqa: E402


def sentences(paragraph):
    parts = re.split(r'(?<=[.?!])["”\']?\s+(?=["“\'A-Z0-9])', paragraph.strip())
    out = []
    for p in parts:  # keep a closing quote with its sentence, and never leave a one-word scrap on its own
        if out and len(p.split()) < 2:
            out[-1] += ' ' + p
        else:
            out.append(p)
    return [s for s in out if s.strip()]


def load(path):
    sr = int(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=sample_rate', '-of', 'csv=p=0', str(path)],
                            capture_output=True, text=True, check=True).stdout.strip())
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 's16le', '-ac', '1', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768, sr


def trim(x, sr, keep=0.03):
    """Cut the silence at both ends of a piece, leaving `keep` seconds and a short fade."""
    f = int(sr * 0.01)
    k = len(x) // f
    if not k:
        return x
    rms = np.sqrt((x[:k * f].reshape(k, f) ** 2).mean(1) + 1e-12)
    loud = np.where(rms > max(rms.max() * 0.02, 10 ** (-48 / 20)))[0]
    if not len(loud):
        return x
    a = max(0, loud[0] * f - int(keep * sr))
    b = min(len(x), (loud[-1] + 1) * f + int(keep * 2 * sr))
    y = x[a:b].copy()
    n = min(int(0.008 * sr), len(y) // 2)
    y[:n] *= np.linspace(0, 1, n)
    y[-n:] *= np.linspace(1, 0, n)
    return y


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('project')
    ap.add_argument('chapter', type=int)
    ap.add_argument('--unit', choices=['sentence', 'paragraph'], default='sentence')
    ap.add_argument('--sentence-gap', type=float, default=0.45)
    ap.add_argument('--paragraph-gap', type=float, default=0.85)
    ap.add_argument('--paragraphs', type=int, default=None)
    ap.add_argument('--out', default=None)
    a = ap.parse_args()
    cfg = V.config(a.project)
    chs = V.chapters(cfg)
    if a.chapter not in chs:
        sys.exit(f'No chapter {a.chapter}. Have: {sorted(chs)}')
    text = re.sub(r'\s+([.,;:?!])', r'\1', chs[a.chapter].read_text(encoding='utf8'))
    paras = [re.sub(r'\s+', ' ', p).strip() for p in re.split(r'\n\s*\n', text) if p.strip()]
    if a.paragraphs:
        paras = paras[:a.paragraphs]
    print(f'Voice Studio: {V.alive()}')
    out = Path(a.out) if a.out else cfg['out'] / 'paced' / f'chapter{a.chapter}.wav'
    out.parent.mkdir(parents=True, exist_ok=True)
    pieces, sr, words, t0 = [], None, 0, time.time()
    with tempfile.TemporaryDirectory() as tmp:
        n = 0
        for pi, para in enumerate(paras):
            units = sentences(para) if a.unit == 'sentence' else [para]
            for ui, unit in enumerate(units):
                n += 1
                f = Path(tmp) / f'p{n}.wav'
                V.say(unit, f, cfg['profile_id'], cfg.get('speed'), cfg.get('steps'))
                x, sr = load(f)
                x = trim(x, sr)
                # bring every piece to the same loudness (the engine drifts by several dB between pieces), by at most 5 dB
                level = 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
                x = x * 10 ** (max(-5.0, min(5.0, -19.0 - level)) / 20)
                words += len(unit.split())
                last = ui == len(units) - 1
                gap = 0 if (last and pi == len(paras) - 1) else a.paragraph_gap if last else a.sentence_gap
                pieces += [x, np.zeros(int(gap * sr), dtype=np.float32)]
                rms = 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
                print(f'  {n:>3}  {len(x) / sr:5.2f} s  {len(unit.split()) / (len(x) / sr) * 60:4.0f} wpm  {rms:6.1f} dB  then {gap:.2f} s   {unit[:60]}', flush=True)
    y = np.concatenate(pieces)
    raw = (np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(sr), '-ac', '1', '-i', '-', '-c:a', 'pcm_s16le', str(out)], input=raw, check=True)
    dur = len(y) / sr
    print(f'chapter {a.chapter}: {words} words, {dur:.1f} s, {words / dur * 60:.0f} words a minute overall, {n} pieces by {a.unit}, in {time.time() - t0:.0f} s -> {out}')


if __name__ == '__main__':
    main()
