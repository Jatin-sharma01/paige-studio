"""Time every word of the narration, and measure how loud it is, for a project.

    pip install faster-whisper          (uses the NVIDIA card through CUDA; needs FFmpeg on the PATH)
    python agents/align/align.py <project>  [--audio audio/voice.mp3] [--script script.md] [--model large-v3] [--cpu]
                                            [--max-pause 0.9] [--keep-pause 0.6] [--no-tighten]

Reads projects/<project>/audio/voice.(mp3|wav|m4a|flac) and script.md.

First it shortens long pauses (on by default): every silence longer than --max-pause seconds becomes
--keep-pause seconds, and the silence before the first word and after the last is trimmed. Shorter
pauses between sentences are left alone, so facts still land. The result is written as voice.tight.wav
and everything below is timed on that file, so the times match the audio the video uses. The original
is never changed. --no-tighten times the original as it is.

Then it writes next to the timed file (voice.tight.* or voice.*):

- .words.json         every word with start and end in seconds, spelled as in the script
- .levels.json        loudness every 10 ms (0 to 1), which drives the talking mouths
- .align_report.md    pace in words per minute, the pauses shortened, and where the voice and the
                      script differ: likely mispronunciations, skipped or added words, with their times

Then set "audio" and "words" in scenes.json to the files it names, and time the scenes from the word times.

On Windows, if CUDA fails with "cublas64_12.dll not found", it looks for the CUDA libraries in the
nvidia-* pip packages, in any folder listed in NOESIS_CUDA_DIRS (separated by ;), and in Voice Studio's
own runtime, and adds the first folder that has them.
"""
import argparse
import difflib
import json
import os
import re
import shutil
import subprocess
import sys
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def words_of_script(md: str) -> list[str]:
    """The spoken words of script.md: no comments, headings, stage notes or markdown."""
    md = re.sub(r'<!--.*?-->', ' ', md, flags=re.S)
    lines = []
    for line in md.splitlines():
        s = line.strip()
        if not s or s.startswith('#') or s.startswith('|') or s.startswith('>'):
            continue
        s = re.sub(r'\[[^\]]*\]', ' ', s)  # [VERIFY], [visual notes]
        s = re.sub(r'[*_`]', '', s)
        lines.append(s)
    return ' '.join(lines).split()


def norm(w: str) -> str:
    return re.sub(r'[^\w]', '', w.lower())


def decode(audio: Path, rate: int, channels: int = 1):
    """The audio as float32 samples (frames x channels), decoded by FFmpeg.

    FFmpeg instead of faster-whisper's decode_audio, which breaks on some PyAV versions
    ("unexpected keyword argument metadata_errors")."""
    import numpy as np

    if not shutil.which('ffmpeg'):
        raise SystemExit('FFmpeg is not on the PATH. Install it (winget install ffmpeg) and open a new terminal.')
    raw = subprocess.run(
        ['ffmpeg', '-v', 'error', '-nostdin', '-i', str(audio), '-f', 'f32le', '-ac', str(channels), '-ar', str(rate), '-'],
        check=True, capture_output=True,
    ).stdout
    return np.frombuffer(raw, dtype='<f4').reshape(-1, channels)


def native_rate(audio: Path) -> tuple[int, int]:
    """Sample rate and channel count of the file (FFprobe), so the tightened copy keeps its quality."""
    try:
        out = subprocess.run(
            ['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=sample_rate,channels', '-of', 'json', str(audio)],
            check=True, capture_output=True, text=True,
        ).stdout
        st = json.loads(out)['streams'][0]
        return int(st['sample_rate']), min(int(st['channels']), 2)
    except Exception:
        return 48000, 1


def tighten(audio: Path, out: Path, max_pause: float, keep_pause: float, edge: float = 0.1):
    """Write a copy of the narration with long pauses shortened. Returns (pauses shortened, seconds saved, old length, new length)."""
    import numpy as np

    rate, ch = native_rate(audio)
    x = decode(audio, rate, ch)
    hop = rate // 100  # 10 ms frames
    n = len(x) // hop
    rms = np.sqrt((x[: n * hop].reshape(n, hop, ch) ** 2).mean(axis=(1, 2)))
    loud = float(np.percentile(rms, 95)) or 1.0
    quiet = rms < loud * 10 ** (-35 / 20)  # 35 dB under speech counts as silence

    # runs of silent frames: (start frame, end frame)
    runs, i = [], 0
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]:
                j += 1
            runs.append((i, j))
            i = j
        else:
            i += 1

    keep = np.ones(len(x), dtype=bool)
    shortened, cut = 0, 0
    for a, b in runs:
        length = (b - a) / 100
        if a == 0:  # before the first word
            if length > edge:
                keep[: (b - int(edge * 100)) * hop] = False
                cut += (b - a) / 100 - edge
            continue
        if b >= n:  # after the last word
            if length > edge * 3:
                keep[(a + int(edge * 300)) * hop:] = False
                cut += length - edge * 3
            continue
        if length > max_pause:
            half = int(keep_pause * 100 / 2)
            keep[(a + half) * hop: (b - half) * hop] = False  # cut the middle, so speech edges stay untouched
            shortened += 1
            cut += length - keep_pause
    y = np.clip(x[keep], -1, 1)
    with wave.open(str(out), 'wb') as w:
        w.setnchannels(ch)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes((y * 32767).astype('<i2').tobytes())
    return shortened, round(cut, 2), len(x) / rate, len(y) / rate


def find_cuda_libs() -> None:
    """Windows: make cuBLAS/cuDNN findable for faster-whisper (CTranslate2) without a full CUDA install."""
    if os.name != 'nt':
        return
    candidates = [Path(d) for d in os.environ.get('NOESIS_CUDA_DIRS', '').split(';') if d]
    for site in map(Path, sys.path):
        nv = site / 'nvidia'
        if nv.is_dir():
            candidates += [p / 'bin' for p in nv.iterdir()]
    appdata = os.environ.get('APPDATA')
    if appdata:  # Voice Studio ships the same CUDA 12 libraries with its torch
        candidates.append(Path(appdata) / 'VoiceStudio/runtime/project/.venv/Lib/site-packages/torch/lib')
    have = [d for d in candidates if (d / 'cublas64_12.dll').exists() or list(d.glob('cudnn*64_9.dll'))]
    for d in have:
        os.environ['PATH'] = str(d) + os.pathsep + os.environ['PATH']
        try:
            os.add_dll_directory(str(d))
        except (OSError, AttributeError):
            pass


def transcribe(audio: Path, model_name: str, cpu: bool, prompt: str):
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        raise SystemExit('faster-whisper is not installed. Run: pip install faster-whisper')
    if not cpu:
        find_cuda_libs()
    samples = decode(audio, 16000)[:, 0]

    def run(device, compute):
        model = WhisperModel(model_name, device=device, compute_type=compute)
        segments, info = model.transcribe(
            samples,
            language='en',
            word_timestamps=True,
            vad_filter=True,
            initial_prompt=prompt or None,
            condition_on_previous_text=False,  # stops one misheard name repeating for minutes
        )
        out = []
        for seg in segments:  # the graphics card is first used here, so a missing CUDA library fails here too
            for w in seg.words or []:
                out.append({'word': w.word.strip(), 'start': round(w.start, 3), 'end': round(w.end, 3), 'p': round(w.probability, 3)})
            print(f'\r  {seg.end / 60:.1f} of {info.duration / 60:.1f} min', end='', file=sys.stderr)
        print(file=sys.stderr)
        return out, info

    if cpu:
        out, info = run('cpu', 'int8')
    else:
        try:
            out, info = run('cuda', 'float16')
        except Exception as e:  # no CUDA, wrong driver, missing cuBLAS/cuDNN, ...
            print(f'\nCUDA failed ({e}); starting again on the CPU, which is much slower. Use --cpu to skip this.', file=sys.stderr)
            out, info = run('cpu', 'int8')
    return out, samples, info.duration


def levels(samples, rate: int = 100) -> list[float]:
    """Loudness every 1/rate seconds, scaled so ordinary speech peaks near 1."""
    import numpy as np

    hop = 16000 // rate
    n = len(samples) // hop
    frames = np.asarray(samples[: n * hop], dtype='float32').reshape(n, hop)
    rms = np.sqrt((frames ** 2).mean(axis=1))
    top = float(np.percentile(rms, 98)) or 1.0
    return [round(float(v), 3) for v in np.clip(rms / top, 0, 1)]


def match_script(heard: list[dict], script: list[str]):
    """Give heard words the script's spelling where they line up; list where they don't."""
    a = [norm(w['word']) for w in heard]
    b = [norm(w) for w in script]
    sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
    issues = []
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == 'equal':
            for k in range(i2 - i1):
                heard[i1 + k]['word'] = script[j1 + k]
            continue
        at = heard[i1]['start'] if i1 < len(heard) else (heard[-1]['end'] if heard else 0)
        said = ' '.join(w['word'] for w in heard[i1:i2])
        wrote = ' '.join(script[j1:j2])
        if op == 'replace' and i2 - i1 == j2 - j1:
            for k in range(i2 - i1):
                heard[i1 + k]['word'] = script[j1 + k]  # same count: keep the times, use the script's words
            issues.append((at, 'heard differently (mispronounced, or Whisper misheard a name)', said, wrote))
        elif op == 'replace':
            issues.append((at, 'different words', said, wrote))
        elif op == 'delete':
            issues.append((at, 'said but not in the script', said, ''))
        elif op == 'insert':
            issues.append((at, 'in the script but not heard (skipped?)', '', wrote))
    return sm.ratio(), issues


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('project')
    ap.add_argument('--audio', help='path inside the project, default audio/voice.*')
    ap.add_argument('--script', help='the narration text to compare with, default script.md (for Movie 101, the episode\'s script_tts.txt)')
    ap.add_argument('--model', default='large-v3', help='Whisper model: large-v3 (best), medium, small')
    ap.add_argument('--cpu', action='store_true', help="don't use the graphics card")
    ap.add_argument('--no-tighten', action='store_true', help='time the narration as it is, without shortening long pauses')
    ap.add_argument('--max-pause', type=float, default=0.9, help='pauses longer than this (seconds) are shortened, default 0.9')
    ap.add_argument('--keep-pause', type=float, default=0.6, help='what a long pause is shortened to (seconds), default 0.6')
    a = ap.parse_args()

    proj = ROOT / 'projects' / a.project
    if not (proj / 'scenes.json').exists():
        raise SystemExit(f'No project "{a.project}".')
    if a.audio:
        audio = proj / a.audio
    else:
        found = [p for ext in ('mp3', 'wav', 'm4a', 'flac') for p in [proj / 'audio' / f'voice.{ext}'] if p.exists()]
        if not found:
            raise SystemExit(f'No narration found. Put it in {proj / "audio"} as voice.mp3 (or .wav), or pass --audio.')
        audio = found[0]
    if not audio.exists():
        raise SystemExit(f'{audio} does not exist.')

    script_path = Path(a.script) if a.script and Path(a.script).is_absolute() else proj / (a.script or 'script.md')
    script = words_of_script(script_path.read_text(encoding='utf-8')) if script_path.exists() else []
    # names and rare words from the script help Whisper spell them
    names = sorted({w.strip('.,;:!?"\'()') for w in script if w[:1].isupper() and len(w) > 3})
    prompt = ', '.join(names[:80])

    tight = None
    if not a.no_tighten:
        if a.keep_pause >= a.max_pause:
            raise SystemExit('--keep-pause must be shorter than --max-pause.')
        out = audio.with_name(audio.stem.replace('.tight', '') + '.tight.wav')
        print(f'Shortening pauses over {a.max_pause} s to {a.keep_pause} s...', file=sys.stderr)
        tight = tighten(audio, out, a.max_pause, a.keep_pause)
        audio = out

    print(f'Transcribing {audio.name} with {a.model}...', file=sys.stderr)
    heard, samples, duration = transcribe(audio, a.model, a.cpu, prompt)
    if not heard:
        raise SystemExit('Whisper heard no words. Is the file silent, or not English?')

    ratio, issues = match_script(heard, script) if script else (None, [])
    stem = audio.with_suffix('')
    words = [{'word': w['word'], 'start': w['start'], 'end': w['end']} for w in heard]
    Path(f'{stem}.words.json').write_text(json.dumps(words, ensure_ascii=False, indent=0) + '\n', encoding='utf-8')
    Path(f'{stem}.levels.json').write_text(json.dumps({'rate': 100, 'levels': levels(samples)}) + '\n', encoding='utf-8')

    low = [w for w in heard if w['p'] < 0.5]
    speech = sum(min(b['start'] - w['end'], 0.3) for w, b in zip(words, words[1:])) + sum(w['end'] - w['start'] for w in words)
    report = [f'# Alignment report: {audio.name}', '', f'- Length: {duration:.1f} s, {len(words)} words heard, ends at {words[-1]["end"]:.2f} s.']
    report.append(f'- Pace: {len(words) / duration * 60:.0f} words per minute over the whole file, '
                  f'{len(words) / speech * 60:.0f} counting each pause as at most 0.3 s. Movie 101 uses Voice Studio speed 0.85, about 158 over the whole file.')
    if tight:
        shortened, cut, before, after = tight
        report.append(f'- Pauses: {shortened} pause{"" if shortened == 1 else "s"} over {a.max_pause} s shortened to {a.keep_pause} s, and the ends trimmed; '
                      f'{cut:.1f} s removed ({before:.1f} s to {after:.1f} s). The original file is unchanged.')
    if ratio is not None:
        report.append(f'- Matches the script: {ratio * 100:.1f}% of words.')
    else:
        report.append('- No script.md, so nothing to compare against.')
    report += ['', '## Where the voice and the script differ', '']
    if issues:
        report += ['| Time | What | Heard | Script |', '|---|---|---|---|']
        report += [f'| {t // 60:.0f}:{t % 60:05.2f} | {what} | {said} | {wrote} |' for t, what, said, wrote in issues]
    else:
        report.append('Nothing: every word lines up.')
    if low:
        report += ['', '## Words Whisper was unsure of (check how they sound)', '']
        report += [f'- {w["start"] // 60:.0f}:{w["start"] % 60:05.2f} "{w["word"]}"' for w in low[:60]]
    report += ['', 'Words use the script\'s spelling where they line up. Fix real mispronunciations by re-recording that line, then run align again.']
    Path(f'{stem}.align_report.md').write_text('\n'.join(report) + '\n', encoding='utf-8')

    rel = lambda p: Path(p).relative_to(proj).as_posix()  # noqa: E731
    made = [rel(audio)] if tight else []
    print(f'Wrote {", ".join(made + [rel(f"{stem}.words.json"), rel(f"{stem}.levels.json")])} and {rel(f"{stem}.align_report.md")}.')
    print(f'In scenes.json: "audio": "{rel(audio)}", "words": "{rel(f"{stem}.words.json")}".')
    if issues:
        print(f'{len(issues)} places where the voice and the script differ: read the report and tell the owner.')


if __name__ == '__main__':
    main()
