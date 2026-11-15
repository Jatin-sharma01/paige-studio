"""Check each voiced chapter with Whisper and, where the voice added or skipped words, re-voice it and keep the best take.

    python agents/voice/best_take.py <project> check [1 2 3 ...]            # score only, change nothing
    python agents/voice/best_take.py <project> fix [1 2 3 ...] [--tries 4]  # re-voice imperfect chapters, keep the best take
    (afterwards: python agents/voice/voice.py <project> join, then python agents/align/align.py <project>)

Why per chapter: Whisper run over the whole 45 minute file repeats words at its own segment edges ("future. future."),
which look like voice glitches but are not, so cutting them out damages good speech. Each chapter is short enough to be
checked on its own. A script word that is missing counts 5, a word the voice added counts 1; number words, spelled-out
letters and respelled names are ignored. Every take is saved in projects/<project>/scratch/attempts/ and the best one
(lowest score) is copied to audio/chapterN.wav. Run from paige_studio/.
"""
import difflib
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'agents' / 'align'))
sys.path.insert(0, str(Path(__file__).resolve().parent))
import align  # noqa: E402
from voice import config  # noqa: E402

NUMW = set('and cents cent half zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million billion trillion point dollars dollar percent second first third fourth nd th st rd'.split())
LET = set('a b c d e f g h i j k l m n o p q r s t u v w x y z as rs ps fs os'.split())


def toks(text):
    return [t.lower().replace("'", '') for t in re.findall(r"[A-Za-z']+", text)]


def respelled(text):
    """Words in the TTS text that are respellings of names (hyphenated or invented): Whisper will spell them its own way."""
    return {t.lower().replace("'", '') for part in re.findall(r"[A-Za-z]+(?:-[A-Za-z]+)+", text) for t in part.split('-')}


def main():
    args = sys.argv[1:]
    if len(args) < 2 or args[1] not in ('check', 'fix'):
        sys.exit(__doc__)
    project, mode, rest = args[0], args[1], args[2:]
    tries = 4
    if '--tries' in rest:
        i = rest.index('--tries')
        tries = int(rest[i + 1])
        del rest[i:i + 2]
    cfg = config(project)
    nums = [int(a) for a in rest] or [int(re.search(r'(\d+)', p.stem).group(1)) for p in sorted(cfg['chunks'].glob('chapter_*.txt'))]
    att = ROOT / 'projects' / project / 'scratch' / 'attempts'
    att.mkdir(parents=True, exist_ok=True)

    align.find_cuda_libs()
    from faster_whisper import WhisperModel
    model = WhisperModel('large-v3', device='cuda', compute_type='float16')

    def score(wav, text):
        samples = align.decode(str(wav), 16000)[:, 0]
        segs, _ = model.transcribe(samples, language='en', word_timestamps=True, vad_filter=False, condition_on_previous_text=False)
        heard = [t for s in segs for w in (s.words or []) for t in toks(w.word)]
        script, resp = toks(text), respelled(text)
        miss, extra, notes = 0, 0, []
        for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, heard, script, autojunk=False).get_opcodes():
            h, s = heard[i1:i2], script[j1:j2]
            if tag == 'equal':
                continue
            if tag == 'replace' and (''.join(h) == ''.join(s) or any(x in resp or x in LET for x in s)
                                     or (len(h) == len(s) == 1 and difflib.SequenceMatcher(None, h[0], s[0]).ratio() > 0.7)):
                continue
            h2 = [x for x in h if x not in NUMW and x not in resp]
            s2 = [x for x in s if x not in NUMW and x not in resp]
            # Only count what really matters: words the voice added, and skipped or misread runs of 3+ words.
            # One-word swaps are names and numbers Whisper spells its own way, so they are not scored.
            if tag == 'delete' and h2:
                extra += len(h2)
                notes.append(('extra', h2))
            elif tag == 'replace' and len(s2) >= 3 and len(h2) < len(s2):
                miss += len(s2) - len(h2)
                notes.append(('misread', h2, s2))
            elif tag == 'insert' and len(s2) >= 3 and not all(x in LET for x in s2):
                miss += len(s2)
                notes.append(('skipped', s2))
        return miss * 5 + extra, notes

    for ch in nums:
        text = (cfg['chunks'] / f'chapter_{ch:02d}.txt').read_text(encoding='utf8')
        cur = cfg['out'] / f'chapter{ch}.wav'
        sc, notes = score(cur, text)
        print(f'chapter {ch}: score {sc} {notes[:6]}', flush=True)
        if mode == 'check' or sc == 0:
            continue
        saved = att / f'ch{ch:02d}_original.wav'
        if not saved.exists():
            shutil.copy(cur, saved)
        best = (sc, saved)
        for n in range(1, tries + 1):
            subprocess.run([sys.executable, str(ROOT / 'agents' / 'voice' / 'voice.py'), project, 'gen', str(ch), '--force'], check=True, stdout=subprocess.DEVNULL)
            new = att / f'ch{ch:02d}_take{n}_{len(list(att.glob(f"ch{ch:02d}_*")))}.wav'
            shutil.copy(cur, new)
            s2, n2 = score(new, text)
            print(f'  take {n}: score {s2} {n2[:6]}', flush=True)
            if s2 < best[0]:
                best = (s2, new)
            if best[0] == 0:
                break
        shutil.copy(best[1], cur)
        print(f'chapter {ch}: kept {best[1].name} score {best[0]}', flush=True)


if __name__ == '__main__':
    main()
