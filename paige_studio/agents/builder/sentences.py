"""The narration split into numbered sentences, with their word ranges, from the Whisper word timings.

    python agents/builder/sentences.py <project>          prints: number, start time, sentence
The numbers are what a scene plan (agents/builder/scenekit.py) uses to say where each scene starts.
"""
import json
import sys
from pathlib import Path

ABBREV = ('Mr.', 'Mrs.', 'Dr.', 'St.', 'U.S.', '.S.', 'O.')


def sentences(words):
    out, first = [], 0
    for i, w in enumerate(words):
        t = w['word'].strip()
        gap = (words[i + 1]['start'] - w['end']) if i + 1 < len(words) else 9
        ends = t.endswith(('.', '?', '!', '."', '?"', '!"')) and not t.endswith(ABBREV)
        if ends or gap > 1.2 or i == len(words) - 1:
            out.append({'i': len(out), 'first': first, 'last': i, 'start': words[first]['start'], 'end': w['end'],
                        'text': ' '.join(x['word'].strip() for x in words[first:i + 1])})
            first = i + 1
    return out


if __name__ == '__main__':
    root = Path(__file__).resolve().parents[2] / 'projects' / sys.argv[1]
    scenes = json.loads((root / 'scenes.json').read_text(encoding='utf-8'))
    words = json.loads((root / scenes.get('words', 'audio/voice.tight.words.json')).read_text(encoding='utf-8'))
    sys.stdout.reconfigure(encoding='utf-8')
    for s in sentences(words):
        print(f"{s['i']:3d} {s['start']:7.2f} {s['text']}")
