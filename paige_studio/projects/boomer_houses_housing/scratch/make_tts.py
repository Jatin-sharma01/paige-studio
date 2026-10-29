"""Build voiceover_chunks/chapter_NN.txt and script_tts.txt from script.md (one-off helper for Video 05).

    python -I scratch/make_tts.py "<episode folder>"

Strips headings, [S#] markers and [VERIFY], spells out acronyms and symbols for the voice.
"""
import re
import sys
from pathlib import Path

ep = Path(sys.argv[1])
text = (ep / 'script.md').read_text(encoding='utf8')
body = text.split('\n## ', 1)[1]
body = '## ' + body
parts = re.split(r'^## .*$', body, flags=re.M)[1:]
heads = re.findall(r'^## (.*)$', body, flags=re.M)

SUBS = [
    (r'\$7825', 'seven thousand eight hundred twenty-five dollars'),
    (r'\$1,000,000', 'one million dollars'),
    (r'\$43', 'forty-three dollars'),
    (r'\bU-1\b', 'U one'), (r'\bU-6\b', 'U six'), (r'\bH-1\b', 'H one'), (r'\bH-3\b', 'H three'),
    (r'\bA-1\b', 'A one'), (r'\bA-4\b', 'A four'),
    (r'\bFHA\b', 'F H A'), (r'\bHOLC\b', 'H O L C'), (r'\bNBER\b', 'N B E R'),
    (r'\bCRS\b', 'C R S'), (r'\bNAR\b', 'N A R'), (r'\bAARP\b', 'A A R P'), (r'\bNAHB\b', 'N A H B'),
    (r'\bVA\b', 'V A'), (r'\bROAD\b', 'ROAD'),
    (r'42 U\.S\.C\. section 1396p', 'forty-two U S C, section thirteen ninety-six P'),
    (r'\bU\.S\.\b', 'U S'),
    (r'Garn-St Germain', 'Garn St Germain'),
    (r'18\.63 percent', 'eighteen point six three percent'),
    (r'(\d)%', r'\1 percent'),
    (r'\s*\[S[0-9a-z\]\[S]*\]', ''),
    (r'\s*\[VERIFY\]', ''),
]
chunks = []
for i, p in enumerate(parts, 1):
    t = p.strip()
    for pat, rep in SUBS:
        t = re.sub(pat, rep, t)
    t = re.sub(r'[ \t]+', ' ', t)
    t = re.sub(r'\n{3,}', '\n\n', t)
    chunks.append(t)
out = ep / 'voiceover_chunks'
out.mkdir(exist_ok=True)
total = 0
for i, t in enumerate(chunks, 1):
    (out / f'chapter_{i:02d}.txt').write_text(t + '\n', encoding='utf8')
    n = len(t.split())
    total += n
    print(f'chapter_{i:02d}  {n:5d} words  {heads[i-1]}')
(ep / 'script_tts.txt').write_text('\n\n'.join(chunks) + '\n', encoding='utf8')
print('total', total)
bad = [m for m in re.findall(r'[\$\[\]%]|--|—', '\n'.join(chunks))]
print('leftover symbols:', bad[:10])
