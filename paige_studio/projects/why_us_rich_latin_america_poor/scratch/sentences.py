"""Split the timed narration into numbered sentences: python scratch/sentences.py > scratch/sentences.txt"""
import json
from pathlib import Path
HERE = Path(__file__).resolve().parents[1]
words = json.loads((HERE / 'audio' / 'voice.tight.words.json').read_text(encoding='utf-8'))

def sentences():
    out, cur = [], []
    for i, w in enumerate(words):
        cur.append(w)
        t = w['word'].strip()
        nxt = words[i + 1]['start'] if i + 1 < len(words) else w['end'] + 9
        if t.endswith(('.', '?', '!')) and not t.endswith(('Mr.', 'St.', 'U.S.')) or (t.endswith((',', ';', ':')) is False and nxt - w['end'] > 1.2):
            out.append(cur); cur = []
    if cur: out.append(cur)
    return [{'i': n, 'start': s[0]['start'], 'end': s[-1]['end'], 'text': ' '.join(x['word'].strip() for x in s).replace(' ,', ',')} for n, s in enumerate(out)]

if __name__ == '__main__':
    for s in sentences():
        print(f"{s['i']:3d} {s['start']:7.2f} {s['text']}")
