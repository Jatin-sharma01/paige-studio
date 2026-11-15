"""Voice a video's chapters in Voice Studio and join them, without pasting anything.

    python agents/voice/voice.py <project> status
    python agents/voice/voice.py <project> gen [1 2 3 ...] [--force] [--speed 1.1] [--steps 64] [--profile a7fd0a04]
    python agents/voice/voice.py <project> join

Voice Studio (the desktop app) must be running; it serves http://127.0.0.1:3900. The project's audio/voice.json says
where the chapter texts are, which voice profile to use and where the chapter files go:

    {"chunks": "../../../../01_ACTIVE_PRODUCTION/<episode>/voiceover_chunks",
     "out": "../../../../01_ACTIVE_PRODUCTION/<episode>/audio",
     "profile_id": "a7fd0a04", "speed": 1.1, "steps": 64}

`gen` reads chunks/chapter_NN.txt and writes out/chapterN.wav (a chapter already voiced is skipped unless --force),
and prints how long each took and the pace in words a minute. `join` joins chapter1.wav, chapter2.wav ... into the
project's audio/voice.wav, ready for `python agents/align/align.py <project>`. Chapter files are not stored in git.
"""
import argparse
import json
import re
import subprocess
import sys
import time
import urllib.request
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
API = 'http://127.0.0.1:3900'


def config(project):
    path = ROOT / 'projects' / project / 'audio' / 'voice.json'
    if not path.exists():
        sys.exit(f'No {path}. Create it (see the top of this file).')
    cfg = json.loads(path.read_text(encoding='utf8'))
    base = path.parent
    cfg['chunks'] = (base / cfg['chunks']).resolve()
    cfg['out'] = (base / cfg['out']).resolve()
    cfg['audio'] = base
    return cfg


def chapters(cfg):
    found = {}
    for p in sorted(cfg['chunks'].glob('chapter_*.txt')):
        m = re.search(r'chapter_(\d+)\.txt$', p.name)
        if m:
            found[int(m.group(1))] = p
    return found


def alive():
    try:
        with urllib.request.urlopen(API + '/health', timeout=5) as r:
            return json.loads(r.read())
    except Exception as e:  # noqa: BLE001
        sys.exit(f'Voice Studio is not answering on {API} ({e}). Open the Voice Studio app and try again.')


def say(text, out, profile, speed, steps=None):
    """Voice `text` into `out` (a WAV); returns the audio length Voice Studio reports."""
    b = uuid.uuid4().hex
    fields = {'text': text, 'profile_id': profile}
    if speed:
        fields['speed'] = str(speed)
    if steps:
        fields['num_step'] = str(steps)
    body = b''.join(f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode() for k, v in fields.items())
    body += f'--{b}--\r\n'.encode()
    req = urllib.request.Request(API + '/generate', body, {'Content-Type': f'multipart/form-data; boundary={b}'})
    with urllib.request.urlopen(req, timeout=3600) as r:
        data, dur = r.read(), r.headers.get('X-Audio-Duration')
    if data[:4] != b'RIFF':
        sys.exit(f'Voice Studio did not return audio: {data[:300]!r}')
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_bytes(data)
    return float(dur) if dur else None


def wav_of(cfg, n):
    return cfg['out'] / f'chapter{n}.wav'


def status(cfg):
    for n, p in chapters(cfg).items():
        words = len(p.read_text(encoding='utf8').split())
        w = wav_of(cfg, n)
        print(f'chapter {n:>2}: {words:>4} words  {"voiced " + str(round(w.stat().st_size / 1e6, 1)) + " MB" if w.exists() else "not voiced yet"}')


def gen(cfg, wanted, force, speed, profile, steps=None):
    chs = chapters(cfg)
    todo = [n for n in (wanted or chs) if n in chs]
    if not todo:
        sys.exit('No chapters to voice.')
    print(f'Voice Studio: {alive()}')
    print(f'Profile {profile}, speed {speed or "default"}, steps {steps or "default"}, {len(todo)} chapter(s).')
    for n in todo:
        out = wav_of(cfg, n)
        if out.exists() and not force:
            print(f'chapter {n}: already voiced (use --force to redo)')
            continue
        text = chs[n].read_text(encoding='utf8').strip()
        words = len(text.split())
        t = time.time()
        dur = say(text, out, profile, speed, steps)
        pace = f'{words / dur * 60:.0f} words a minute' if dur else 'length unknown'
        print(f'chapter {n}: {words} words -> {dur}s audio ({pace}) in {time.time() - t:.0f}s -> {out.name}', flush=True)


def join(cfg):
    files = [wav_of(cfg, n) for n in chapters(cfg)]
    missing = [f.name for f in files if not f.exists()]
    if missing:
        sys.exit(f'Not voiced yet: {", ".join(missing)}')
    listing = cfg['audio'] / 'list.txt'
    listing.write_text('\n'.join(f"file '{f.as_posix()}'" for f in files) + '\n', encoding='utf8')
    out = cfg['audio'] / 'voice.wav'
    r = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', str(listing), '-c', 'copy', str(out)])
    if r.returncode:
        sys.exit('ffmpeg could not join the chapters.')
    print(f'Joined {len(files)} chapters -> {out}\nNext: python agents/align/align.py {cfg["audio"].parent.name}')


if __name__ == '__main__':
    args = sys.argv[1:]
    if len(args) < 2:
        sys.exit(__doc__)
    project, cmd, rest = args[0], args[1], args[2:]
    cfg = config(project)
    if cmd == 'status':
        status(cfg)
    elif cmd == 'gen':
        parser = argparse.ArgumentParser(prog='voice.py PROJECT gen')
        parser.add_argument('chapters', nargs='*', type=int)
        parser.add_argument('--force', action='store_true')
        parser.add_argument('--speed', type=float, default=cfg.get('speed'))
        parser.add_argument('--profile', default=cfg['profile_id'])
        parser.add_argument('--steps', type=int, default=cfg.get('steps'))
        options = parser.parse_intermixed_args(rest)
        gen(cfg, options.chapters, options.force, options.speed, options.profile, options.steps)
    elif cmd == 'join':
        join(cfg)
    else:
        sys.exit(__doc__)
