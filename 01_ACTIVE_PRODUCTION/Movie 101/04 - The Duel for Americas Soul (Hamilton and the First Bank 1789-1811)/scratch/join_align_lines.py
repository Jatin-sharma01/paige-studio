"""Ep 04: join the chapter WAVs, run align.py on them, and time every line for the storyboard.

    python scratch/join_align_lines.py join     # audio/NN_*.wav -> final_voiceover/voice.wav (0.8 s between chapters)
    python scratch/join_align_lines.py align    # align.py's own main(): voice.tight.wav, .words.json, .levels.json, .align_report.md
    python scratch/join_align_lines.py lines    # final_voiceover/lines.csv + chapters.csv from voiceover_chunks and voice.tight.words.json
"""
import csv, difflib, os, re, subprocess, sys, tempfile, wave
from pathlib import Path

import numpy as np

EP = Path(__file__).resolve().parents[1]
AUDIO = EP / 'audio'
OUT = EP / 'final_voiceover'  # the joined voice, its alignment and the line timings
sys.path.insert(0, str(EP.parents[2] / 'noesis_studio' / 'agents' / 'align'))
import align  # noqa: E402

CHUNKS = sorted((EP / 'voiceover_chunks').glob('[0-9][0-9]_*.txt'))
FPS = 24


def join():
    parts, rate = [], None
    for c in CHUNKS:
        p = AUDIO / (c.stem + '.wav')
        r, _ = align.native_rate(p)
        rate = rate or r
        assert r == rate, f'{p.name} is {r} Hz, expected {rate}'
        parts.append(align.decode(p, rate)[:, 0])
    gap = np.zeros(int(0.8 * rate), np.float32)
    y = np.concatenate([x for p in parts for x in (p, gap)][:-1])
    with wave.open(str(OUT / 'voice.wav'), 'wb') as w:
        w.setnchannels(1), w.setsampwidth(2), w.setframerate(rate)
        w.writeframes((np.clip(y, -1, 1) * 32767).astype('<i2').tobytes())
    print(f'voice.wav: {len(parts)} chapters, {len(y) / rate:.1f} s at {rate} Hz')


def run_align():
    # align.py only knows Noesis Studio projects, so give it a throwaway one whose audio/ is this episode's final_voiceover/
    root = Path(tempfile.mkdtemp())
    proj = root / 'projects' / 'ep04'
    proj.mkdir(parents=True)
    (proj / 'scenes.json').write_text('{"scenes":[]}')
    import _winapi
    _winapi.CreateJunction(str(OUT), str(proj / 'audio'))
    align.ROOT = root
    sys.argv = ['align.py', 'ep04', '--audio', 'audio/voice.wav', '--script', str(EP / 'script_tts.txt')]
    try:
        align.main()
    finally:
        os.rmdir(proj / 'audio')  # removes the junction only, never the episode's files


def sentences(text):
    text = re.sub(r'\s+', ' ', text).strip()
    return [s for s in re.split(r'(?:(?<=[.!?])|(?<=[.!?]["”]))\s+(?=["“A-Z0-9])', text) if s]


def tc(s):
    f = round(s * FPS)
    return f'{f // (FPS * 60):02d}:{f // FPS % 60:02d}.{f % FPS:02d}'


def lines():
    import json
    heard = json.loads((OUT / 'voice.tight.words.json').read_text(encoding='utf8'))
    rows, sw, owner = [], [], []
    for c in CHUNKS:
        for s in sentences(c.read_text(encoding='utf8')):
            rows.append({'chapter': c.stem, 'text': s})
            for w in s.split():
                if align.norm(w):
                    sw.append(align.norm(w)), owner.append(len(rows) - 1)
    hw = [align.norm(w['word']) for w in heard]
    hit = {}
    for a, b, n in difflib.SequenceMatcher(None, sw, hw, autojunk=False).get_matching_blocks():
        for k in range(n):
            hit[a + k] = b + k
    for i, r in enumerate(rows):
        idx = [k for k, o in enumerate(owner) if o == i]
        got = [hit[k] for k in idx if k in hit]
        r['match'] = len(got) / len(idx) if idx else 0
        r['lo'], r['hi'] = (got[0], got[-1]) if got else (None, None)
    # Whisper writes spoken numbers as digits, which never match the script, so a line that starts or ends on a
    # number would be cut short. Heard words between two lines' matched words go to one side or the other,
    # split at the longest pause between them.
    have = [i for i, r in enumerate(rows) if r['lo'] is not None]
    if have:
        rows[have[0]]['lo'], rows[have[-1]]['hi'] = 0, len(heard) - 1
    for a, b in zip(have, have[1:]):
        x, y = rows[a]['hi'], rows[b]['lo']
        if b - a == 1 and y - x > 1:
            k = max(range(x, y), key=lambda k: heard[k + 1]['start'] - heard[k]['end'])
            rows[a]['hi'], rows[b]['lo'] = k, k + 1
        elif b - a > 1 and y - x > 1:  # unmatched lines in between share the leftover words
            for r in rows[a + 1:b]:
                r['lo'], r['hi'] = x + 1, y - 1
    for r in rows:
        r['start'] = heard[r['lo']]['start'] if r['lo'] is not None else None
        r['end'] = heard[r['hi']]['end'] if r['hi'] is not None else None
    # a line with no matched word sits between its neighbours
    for i, r in enumerate(rows):
        if r['start'] is None:
            r['start'] = rows[i - 1]['end'] if i else 0.0
            r['end'] = next((x['start'] for x in rows[i + 1:] if x['start'] is not None), r['start'])
    with open(OUT / 'lines.csv', 'w', newline='', encoding='utf8') as f:
        wr = csv.writer(f)
        wr.writerow(['line_id', 'chapter', 'start_s', 'end_s', 'start_tc', 'end_tc', 'start_frame', 'end_frame',
                     'duration_s', 'pause_after_s', 'match', 'text'])
        for i, r in enumerate(rows, 1):
            wr.writerow([f'L{i:03d}', r['chapter'], f"{r['start']:.2f}", f"{r['end']:.2f}", tc(r['start']), tc(r['end']),
                         round(r['start'] * FPS), round(r['end'] * FPS), f"{r['end'] - r['start']:.2f}",
                         f"{(rows[i]['start'] if i < len(rows) else r['end']) - r['end']:.2f}", f"{r['match']:.2f}", r['text']])
    with open(OUT / 'chapters.csv', 'w', newline='', encoding='utf8') as f:
        wr = csv.writer(f)
        wr.writerow(['chapter', 'start_s', 'start_tc', 'first_line'])
        seen = set()
        for i, r in enumerate(rows, 1):
            if r['chapter'] not in seen:
                seen.add(r['chapter'])
                wr.writerow([r['chapter'], f"{r['start']:.2f}", tc(r['start']), f'L{i:03d}'])
    weak = [(i, r) for i, r in enumerate(rows, 1) if r['match'] < 0.9]
    assert all(rows[i]['start'] >= rows[i - 1]['start'] - 0.01 for i in range(1, len(rows))), 'line times go backwards'
    print(f'{len(rows)} lines, {len(weak)} under 90% match')
    for i, r in weak:
        print(f"  L{i:03d} {tc(r['start'])} {r['match']:.2f} {r['text'][:90]}")


if __name__ == '__main__':
    {'join': join, 'align': run_align, 'lines': lines}[sys.argv[1]]()
