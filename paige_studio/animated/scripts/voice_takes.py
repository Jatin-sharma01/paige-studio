"""Voice a Short several times and score each take for what went wrong on the first one: holes inside sentences, swallowed
first words, rushed phrases, words that differ from the script.

    python scripts/voice_takes.py <script_tts.txt> <out folder> [takes] [speed]
"""
import difflib
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path[:0] = [str(ROOT / 'agents' / 'align'), str(ROOT / 'agents' / 'voice')]
import align
from voice import say

align.find_cuda_libs()
from faster_whisper import WhisperModel

tts, out = Path(sys.argv[1]), Path(sys.argv[2])
takes = int(sys.argv[3]) if len(sys.argv) > 3 else 3
speed = sys.argv[4] if len(sys.argv) > 4 else '1.5'
out.mkdir(parents=True, exist_ok=True)
model = WhisperModel('large-v3', device='cuda', compute_type='float16')
text = tts.read_text(encoding='utf8').strip()
norm = lambda s: re.findall(r"[a-z0-9']+", s.lower().replace('-', ' '))
script = norm(text)
for i in range(1, takes + 1):
    f = out / f'take_{i}.wav'
    dur = say(text, f, 'a7fd0a04', speed, 64)
    segs, _ = model.transcribe(str(f), language='en', word_timestamps=True, condition_on_previous_text=False, vad_filter=False, beam_size=10, temperature=0)
    ws = [(w.word.strip(), float(w.start), float(w.end), float(w.probability)) for s in segs for w in s.words]
    gaps = [(a[0], round(a[2], 2), round(b[1] - a[2], 2)) for a, b in zip(ws, ws[1:]) if b[1] - a[2] > 0.32 and not a[0].endswith(('.', '?', '!'))]
    fast = [(w, round(s, 2)) for w, s, e, _ in ws if e - s < 0.05]
    m = difflib.SequenceMatcher(None, script, norm(' '.join(w[0] for w in ws)), autojunk=False)
    diffs = [(' '.join(script[a:b]), ' '.join(norm(' '.join(x[0] for x in ws))[c:d])) for op, a, b, c, d in m.get_opcodes() if op != 'equal']
    print(f'take {i}: {dur:.1f}s {len(ws) / dur:.2f} w/s')
    print('  first words', [(w, round(s, 2), round(e, 2)) for w, s, e, _ in ws[:2]])
    print('  holes inside sentences', gaps)
    print('  swallowed', fast)
    print('  low confidence', [(w, round(s, 2)) for w, s, _, p in ws if p < 0.7])
    print('  differs from script', diffs)
