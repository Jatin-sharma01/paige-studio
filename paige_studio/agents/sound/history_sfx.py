"""Effects track for a history-format video, built from the cue list that `npm run beats` writes.

    python agents/sound/history_sfx.py <project>

Reads out/<project>/history_cues.json and writes projects/<project>/audio/history_sfx.wav (48 kHz mono, same length
as the shots) plus out/<project>/history_sfx_report.json. Run `npm run beats -- <project>` again afterwards so the
props file picks the track up. Every effect is synthesised by agents/sound/sound.py, so nothing is licensed.

Which cue gets which sound follows the owner's standing rules on sound (30 Oct and 1 Nov 2026):
  - cuts are silent; sound at a transition is the exception, so only whips and chapter scrolls make one
  - typed lettering is silent; stamps are silent (the stamp thud was removed for good)
  - things arriving inside the frame may make a small sound: the paper-tap `pop`
  - effects never rattle: none closer together than MIN_GAP, and all sit well under the voice
Change MAP below to retune; the report lists what was placed and what was skipped and why.
"""
import json
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE))
sys.path.insert(0, str(HERE.parents[0] / 'shared'))
import sound  # noqa: E402

# cue kind -> (effect name, volume), or None for silence
MAP = {
    'cut': None,
    'type': None,
    'stamp': None,
    'route': None,
    'whip': ('whoosh', 0.16),
    'scroll': ('page', 0.18),
    'spotlight': ('whoosh_up', 0.10),
    'pop': ('pop', 0.14),
    'reveal': ('brush', 0.12),
    'event': ('burst', 0.20),
}
MIN_GAP = 0.55          # seconds between two effects
POP_GAP = 1.2           # the same small pop is not repeated faster than this
TRANSITION_GAP = 9.0    # whips and scrolls no closer than this


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    project = sys.argv[1]
    out_dir = ROOT / 'out' / project
    cues = json.loads((out_dir / 'history_cues.json').read_text())
    props = json.loads((out_dir / 'history_props.json').read_text())
    total = sum(s['dur'] for s in props['shots'])
    rate = sound.RATE
    track = np.zeros(int((total + 1.0) * rate), dtype=np.float64)
    cache = {}
    placed, skipped = [], []
    last_any = -99.0
    last_by = {}
    for c in sorted(cues, key=lambda x: x['t']):
        choice = MAP.get(c['kind'], None)
        if not choice:
            skipped.append({**c, 'why': 'silent by rule'})
            continue
        name, vol = choice
        gap = TRANSITION_GAP if c['kind'] in ('whip', 'scroll') else POP_GAP if name == 'pop' else MIN_GAP
        if c['t'] - last_any < MIN_GAP or c['t'] - last_by.get(name, -99.0) < gap:
            skipped.append({**c, 'why': 'too close to the last effect'})
            continue
        if name not in cache:
            cache[name] = sound.render(name)
        x = cache[name] * vol
        i = int(c['t'] * rate)
        n = min(len(x), len(track) - i)
        if n > 0:
            track[i:i + n] += x[:n]
        last_any = c['t']
        last_by[name] = c['t']
        placed.append({**c, 'sound': name, 'volume': vol})
    track = track[:int(total * rate)]
    peak = float(np.max(np.abs(track))) if len(track) else 0.0
    dest = ROOT / 'projects' / project / 'audio' / 'history_sfx.wav'
    sound._write_wav(dest, track, rate)
    report = {'seconds': round(total, 2), 'placed': len(placed), 'skipped': len(skipped), 'peak': round(peak, 3),
              'by_sound': {n: sum(1 for p in placed if p['sound'] == n) for n in sorted({p['sound'] for p in placed})},
              'placed_cues': placed, 'skipped_cues': skipped}
    (out_dir / 'history_sfx_report.json').write_text(json.dumps(report, indent=1))
    print(f"{project}: {len(placed)} effects placed, {len(skipped)} cues left silent, peak {peak:.2f}")
    print('  ' + ', '.join(f'{k} x{v}' for k, v in report['by_sound'].items()))
    print(f'  wrote {dest.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
