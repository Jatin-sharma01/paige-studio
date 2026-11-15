"""Final sound mix for a history-format video: voice plus effects, levelled to the reference loudness.

    python agents/sound/history_mix.py <project> [--lufs -16]

Reads out/<project>/history_props.json (from `npm run beats`) for the narration file and the length, lays
projects/<project>/audio/history_sfx.wav over it when that exists, and writes projects/<project>/audio/history_mix.wav
at the target loudness (default -16 LUFS, true peak -1.5 dB: what the three reference videos measure, see
ZIRO_STYLE_BIBLE.md section 11). Run `npm run beats -- <project>` again afterwards; it then plays the mix instead of
the separate voice and effects. Rebuild the effects and the mix whenever the beat sheet's timing changes.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def measure(path):
    out = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(path), '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    tail = out[out.rfind('Summary:'):]
    i = re.search(r'I:\s+(-?[\d.]+) LUFS', tail)
    p = re.search(r'Peak:\s+(-?[\d.]+) dBFS', tail)
    return (float(i.group(1)) if i else None, float(p.group(1)) if p else None)


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    project = sys.argv[1]
    target = float(sys.argv[sys.argv.index('--lufs') + 1]) if '--lufs' in sys.argv else -16.0
    props = json.loads((ROOT / 'out' / project / 'history_props.json').read_text())
    total = sum(s['dur'] for s in props['shots'])
    pdir = ROOT / 'projects' / project
    sheet = json.loads((pdir / 'beats.json').read_text())
    voice = pdir / sheet['audio']
    sfx = pdir / 'audio' / 'history_sfx.wav'
    raw = ROOT / 'out' / project / 'history_mix_raw.wav'
    dest = pdir / 'audio' / 'history_mix.wav'
    inputs = ['-t', f'{total:.3f}', '-i', str(voice)]
    if sfx.exists():
        inputs += ['-i', str(sfx)]
        graph = '[0:a][1:a]amix=inputs=2:duration=first:normalize=0[a]'
    else:
        graph = '[0:a]anull[a]'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', graph, '-map', '[a]', '-ar', '48000', '-ac', '1', str(raw)], check=True)
    before, _ = measure(raw)
    # one gain for the whole programme, so the balance between voice and effects is untouched; a limiter catches peaks
    gain = target - before
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(raw), '-af', f'volume={gain:.2f}dB,alimiter=limit=0.84:level=false', '-ar', '48000', '-ac', '1', str(dest)], check=True)
    after, peak = measure(dest)
    raw.unlink(missing_ok=True)
    print(f'{project}: {before:.1f} LUFS -> {after:.1f} LUFS (target {target}), peak {peak} dBFS, effects {"included" if sfx.exists() else "none"}')
    print(f'  wrote {dest.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
