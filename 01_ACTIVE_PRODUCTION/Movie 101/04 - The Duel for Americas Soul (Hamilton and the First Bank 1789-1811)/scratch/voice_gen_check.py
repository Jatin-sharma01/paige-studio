"""Ep 04 voice: generate chapters in Voice Studio and check them for leaks.

    python scratch/voice_gen_check.py gen 01 02      # voiceover_chunks/NN_*.txt -> audio/NN_*.wav
    python scratch/voice_gen_check.py check 01 02    # writes audio/check_NN.json, prints a summary

Uses align.py's Whisper setup (CUDA finder, same model) so the numbers match the pipeline.
"""
import difflib, json, re, sys, time, urllib.request, uuid
from pathlib import Path

import numpy as np

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[2] / 'noesis_studio' / 'agents' / 'align'))
import align  # noqa: E402

API = 'http://127.0.0.1:3900/generate'
VOICE = {'profile_id': 'e5524329', 'speed': '0.85'}  # noesis, speed 0.85, everything else default
NAMES = ['duer', 'macomb', 'hosack', 'vigol', 'mcfarlane', 'weehawken', 'nevis', 'croix', 'gallatin', 'pendleton',
         'van', 'ness', 'carswell', 'braddocks', 'petersham', 'shays', 'livres', 'freneau', 'fenno', 'neville']


def chunk(nn):
    return next((EP / 'voiceover_chunks').glob(f'{nn}_*.txt'))


def wav_of(nn):
    return EP / 'audio' / (chunk(nn).stem + '.wav')


def gen(nn):
    t = time.time()
    dur = say(chunk(nn).read_text(encoding='utf8'), wav_of(nn))
    print(f'{nn}: {dur}s audio in {time.time() - t:.0f}s -> {wav_of(nn).name}', flush=True)


def say(text, out):
    """Voice text with the noesis settings into out; returns the audio length Voice Studio reports."""
    b = uuid.uuid4().hex
    body = b''.join(f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
                    for k, v in {'text': text, **VOICE}.items()) + f'--{b}--\r\n'.encode()
    req = urllib.request.Request(API, body, {'Content-Type': f'multipart/form-data; boundary={b}'})
    with urllib.request.urlopen(req, timeout=3600) as r:
        data, dur = r.read(), r.headers.get('X-Audio-Duration')
    assert data[:4] == b'RIFF', data[:200]
    out.write_bytes(data)
    return dur


def check(nn):
    path, text = wav_of(nn), chunk(nn).read_text(encoding='utf8')
    words, samples16, dur = align.transcribe(path, 'large-v3', False, '')
    x = align.decode(path, 48000)[:, 0]
    rep = {'chapter': nn, 'file': path.name, 'duration_s': round(dur, 2)}
    src = [align.norm(w) for w in text.split() if align.norm(w)]
    heard = [align.norm(w['word']) for w in words]
    rep['words_script'], rep['words_heard'] = len(src), len(heard)
    rep['wpm'] = round(len(src) / dur * 60, 1)
    # script vs voice; digits Whisper writes for spoken numbers are listed apart as harmless
    diffs, numbers = [], 0
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, src, heard, autojunk=False).get_opcodes():
        if op == 'equal':
            continue
        a, h = ' '.join(src[i1:i2]), ' '.join(heard[j1:j2])
        if op == 'replace' and re.search(r'\d', h):
            numbers += 1
            continue
        t0 = words[min(j1, len(words) - 1)]['start'] if words else 0
        diffs.append({'t': t0, 'op': op, 'script': a, 'heard': h, 'name': any(n in a.split() for n in NAMES)})
    rep['match'] = round(difflib.SequenceMatcher(None, src, heard, autojunk=False).ratio(), 4)
    rep['number_rewrites_ignored'] = numbers
    rep['diffs'] = diffs
    # silences
    rep['lead_s'] = round(words[0]['start'], 2) if words else None
    rep['tail_s'] = round(dur - words[-1]['end'], 2) if words else None
    rep['gaps_over_1_5s'] = [{'t': w['end'], 'len': round(n['start'] - w['end'], 2), 'between': f"{w['word']} | {n['word']}"}
                             for w, n in zip(words, words[1:]) if n['start'] - w['end'] > 1.5]
    # artifacts
    rep['clipped_samples'] = int((np.abs(x) >= 0.999).sum())
    win = 48000 * 2
    rms = np.array([np.sqrt(np.mean(x[i:i + win] ** 2)) + 1e-9 for i in range(0, len(x) - win, win)])
    db = 20 * np.log10(rms)
    speech = db > db.max() - 30
    rep['loudness_jumps'] = [{'t': i * 2, 'from_db': round(float(db[i - 1]), 1), 'to_db': round(float(db[i]), 1)}
                             for i in range(1, len(db)) if speech[i] and speech[i - 1] and abs(db[i] - db[i - 1]) > 8]
    low, run = [], []
    for w in words + [{'p': 1}]:
        if w['p'] < 0.4:
            run.append(w)
        else:
            if len(run) >= 3:
                low.append({'t': run[0]['start'], 'words': ' '.join(r['word'] for r in run)})
            run = []
    rep['low_confidence_runs'] = low
    rep['words'] = words
    (EP / 'audio' / f'check_{nn}.json').write_text(json.dumps(rep, indent=1), encoding='utf8')
    print(json.dumps({k: v for k, v in rep.items() if k != 'words'}, indent=1)[:4000], flush=True)


if __name__ == '__main__':
    cmd, ids = sys.argv[1], sys.argv[2:]
    for nn in ids:
        (gen if cmd == 'gen' else check)(nn)
