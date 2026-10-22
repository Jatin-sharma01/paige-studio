"""Time every word of the narration, and measure how loud it is, for a project.

    pip install faster-whisper          (uses the NVIDIA card through CUDA)
    python agents/align/align.py <project>  [--audio audio/voice.mp3] [--script script.md] [--model large-v3] [--cpu]

Reads projects/<project>/audio/voice.(mp3|wav|m4a|flac) and script.md, and writes next to the audio:

- voice.words.json         every word with start and end in seconds, spelled as in the script
- voice.levels.json        loudness every 10 ms (0 to 1), which drives the talking mouths
- voice.align_report.md    where the voice and the script differ: likely mispronunciations,
                           skipped or added words, with their times

Then set "audio": "audio/voice.mp3" and "words": "audio/voice.words.json" in scenes.json,
and time the scenes from the word times.
"""
import argparse
import difflib
import json
import re
import sys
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


def transcribe(audio: Path, model_name: str, cpu: bool, prompt: str):
    try:
        from faster_whisper import WhisperModel, decode_audio
    except ImportError:
        raise SystemExit('faster-whisper is not installed. Run: pip install faster-whisper')
    device, compute = ('cpu', 'int8') if cpu else ('cuda', 'float16')
    try:
        model = WhisperModel(model_name, device=device, compute_type=compute)
    except Exception as e:  # no CUDA, wrong driver, ...
        if cpu:
            raise
        print(f'CUDA failed ({e}); falling back to the CPU, which is much slower. Use --cpu to skip this.', file=sys.stderr)
        model = WhisperModel(model_name, device='cpu', compute_type='int8')
    segments, info = model.transcribe(
        str(audio),
        language='en',
        word_timestamps=True,
        vad_filter=True,
        initial_prompt=prompt or None,
        condition_on_previous_text=False,  # stops one misheard name repeating for minutes
    )
    out = []
    for seg in segments:
        for w in seg.words or []:
            out.append({'word': w.word.strip(), 'start': round(w.start, 3), 'end': round(w.end, 3), 'p': round(w.probability, 3)})
        print(f'\r  {seg.end / 60:.1f} of {info.duration / 60:.1f} min', end='', file=sys.stderr)
    print(file=sys.stderr)
    return out, decode_audio(str(audio), sampling_rate=16000), info.duration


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
    report = [f'# Alignment report: {audio.name}', '', f'- Length: {duration:.1f} s, {len(words)} words heard, ends at {words[-1]["end"]:.2f} s.']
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
    print(f'Wrote {rel(f"{stem}.words.json")}, {rel(f"{stem}.levels.json")} and {rel(f"{stem}.align_report.md")}.')
    if issues:
        print(f'{len(issues)} places where the voice and the script differ: read the report and tell the owner.')


if __name__ == '__main__':
    main()
