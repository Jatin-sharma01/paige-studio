"""Ep 04 voice, paragraph by paragraph: whole-chapter takes kept doubling words ("the the", "crashes. crashes."),
so each paragraph is voiced on its own, checked with Whisper, and re-voiced until it reads back clean.

    python scratch/voice_paragraphs.py gen      # final_voiceover/paras/NN_PPP.wav + report.json
    python scratch/voice_paragraphs.py join     # final_voiceover/voice.wav (paragraph and chapter pauses, even loudness)

Then: python scratch/join_align_lines.py align && python scratch/join_align_lines.py lines
"""
import difflib, json, re, sys, wave
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import voice_gen_check as vg  # noqa: E402  (Voice Studio call + align.py import)
from voice_gen_check import align  # noqa: E402

EP = vg.EP
PARAS = EP / 'final_voiceover' / 'paras'
CHUNKS = sorted((EP / 'voiceover_chunks').glob('[0-9][0-9]_*.txt'))
TRIES = 5
PARA_GAP, CHAPTER_GAP = 0.75, 1.5


def paragraphs():
    for c in CHUNKS:
        for k, p in enumerate([l.strip() for l in c.read_text(encoding='utf8').splitlines() if l.strip()], 1):
            yield f'{c.stem[:2]}_{k:03d}', p


def problems(text, words):
    """Inserted, dropped or garbled words. Same-length swaps (Duer/Dewar, whiskey/whisky) and numbers Whisper writes
    as digits are returned apart as notes: re-voicing doesn't change how Whisper spells them."""
    src = [align.norm(w) for w in text.split() if align.norm(w)]
    heard = [align.norm(w['word']) for w in words]
    bad, notes = [], []
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, src, heard, autojunk=False).get_opcodes():
        if op == 'equal':
            continue
        a, h = ' '.join(src[i1:i2]), ' '.join(heard[j1:j2])
        if a.replace(' ', '') == h.replace(' ', ''):
            continue
        numeric = re.search(r'\d|dollar', f'{a} {h}') or a in ('junior', 'saint')
        same_len = op == 'replace' and i2 - i1 == j2 - j1
        (notes if numeric or same_len else bad).append(f'{op}: [{a}] -> [{h}]')
    return bad, notes


def gen():
    from faster_whisper import WhisperModel
    align.find_cuda_libs()
    model = WhisperModel('large-v3', device='cuda', compute_type='float16')
    PARAS.mkdir(exist_ok=True)
    rep_path = PARAS / 'report.json'
    report = json.loads(rep_path.read_text(encoding='utf8')) if rep_path.exists() else {}
    for pid, text in paragraphs():
        if pid in report and report[pid].get('text') == text and (PARAS / f'{pid}.wav').exists():
            continue  # already voiced from this exact text
        best = None
        for t in range(1, TRIES + 1):
            wav = PARAS / f'{pid}_try{t}.wav'
            vg.say(text, wav)
            segs, _ = model.transcribe(align.decode(wav, 16000)[:, 0], language='en', word_timestamps=True,
                                       vad_filter=True, condition_on_previous_text=False)
            words = [{'word': w.word.strip()} for s in segs for w in s.words or []]
            bad, notes = problems(text, words)
            if best is None or len(bad) < len(best[1]):
                best = (wav, bad, notes, t)
            if not bad:
                break
        wav, bad, notes, t = best
        wav.replace(PARAS / f'{pid}.wav')
        for p in PARAS.glob(f'{pid}_try*.wav'):
            p.unlink()
        report[pid] = {'text': text, 'tries': t, 'bad': bad, 'notes': notes}
        rep_path.write_text(json.dumps(report, indent=1), encoding='utf8')
        print(f'{pid}: try {t}{"  STILL BAD " + str(bad) if bad else ""}', flush=True)
    left = {k: v['bad'] for k, v in report.items() if v['bad']}
    print(f'{len(report)} paragraphs, {len(left)} still with problems: {left}')


def trimmed(x, rate):
    """Cut leading/trailing silence (35 dB under speech), keep 50 ms of air either side; also return speech level."""
    hop = rate // 100
    n = len(x) // hop
    rms = np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(axis=1))
    loud = np.flatnonzero(rms >= np.percentile(rms, 95) * 10 ** (-35 / 20))
    a, b = max(0, loud[0] - 5) * hop, min(n, loud[-1] + 6) * hop
    return x[a:b], float(np.percentile(rms[loud], 75))


def join():
    rate, parts = None, []
    for pid, _ in paragraphs():
        p = PARAS / f'{pid}.wav'
        r, _ = align.native_rate(p)
        rate = rate or r
        assert r == rate, f'{p.name} is {r} Hz, expected {rate}'
        parts.append((pid[:2], *trimmed(align.decode(p, rate)[:, 0], rate)))
    target = float(np.median([lvl for _, _, lvl in parts]))  # even out loudness paragraph to paragraph
    out, last = [], None
    for ch, x, lvl in parts:
        if out:
            out.append(np.zeros(int((PARA_GAP if ch == last else CHAPTER_GAP) * rate), np.float32))
        out.append(x * (target / lvl))
        last = ch
    y = np.concatenate(out)
    peak = float(np.abs(y).max())
    if peak > 0.97:
        y *= 0.97 / peak
    with wave.open(str(EP / 'final_voiceover' / 'voice.wav'), 'wb') as w:
        w.setnchannels(1), w.setsampwidth(2), w.setframerate(rate)
        w.writeframes((np.clip(y, -1, 1) * 32767).astype('<i2').tobytes())
    print(f'voice.wav: {len(parts)} paragraphs, {len(y) / rate:.1f} s at {rate} Hz')


if __name__ == '__main__':
    assert problems('the cat sat', [{'word': w} for w in 'the the cat sat'.split()])[0], 'self-check: doubled word missed'
    assert not problems('owed seventy-nine million dollars', [{'word': w} for w in 'owed $79 million'.split()])[0], 'self-check: number flagged'
    {'gen': gen, 'join': join}[sys.argv[1]]()
