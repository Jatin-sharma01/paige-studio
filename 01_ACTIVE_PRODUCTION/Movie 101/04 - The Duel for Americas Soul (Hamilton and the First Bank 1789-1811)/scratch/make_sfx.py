"""Ep 04 sound effects, made in code with FFmpeg (no downloads, no AI): 4 source WAVs in audio/sfx/ and sfx_plan.json,
a list of (file, frame) cues placed on scene changes. Resolve gets them via scratch/place_sfx_resolve (run_script)."""
import csv, json, subprocess
from pathlib import Path
EP = Path(__file__).resolve().parent.parent
OUT = EP / 'audio' / 'sfx'
FPS = 24

def ff(name, src, af):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', src, '-af', af, '-ar', '48000', '-ac', '2', str(OUT / name)], check=True)

# soft whoosh: pink noise, band sweeps up, fades in and out
ff('whoosh.wav', 'anoisesrc=d=0.7:c=pink:r=48000:a=0.5', 'bandpass=f=900:w=1.2,tremolo=f=1.2:d=0.2,afade=t=in:d=0.45:curve=qsin,afade=t=out:st=0.45:d=0.25,volume=0.9,volume=10dB')
# chapter hit: low sine drop with a noise click, long tail
ff('chapter_hit.wav', 'sine=f=62:d=2.2:r=48000', 'afade=t=in:d=0.005,afade=t=out:st=0.05:d=2.1:curve=exp,lowpass=f=180,aecho=0.7:0.6:180|340:0.35|0.2,volume=1.6,volume=16dB')
# paper rustle: band-limited noise with a fast shaky envelope
ff('paper.wav', 'anoisesrc=d=0.55:c=white:r=48000:a=0.4', 'highpass=f=1800,lowpass=f=7000,tremolo=f=22:d=0.8,afade=t=in:d=0.05,afade=t=out:st=0.2:d=0.35,volume=0.7,volume=-1dB')
# pin: short wooden tick and a soft thump
ff('pin.wav', 'sine=f=1400:d=0.2:r=48000', 'afade=t=out:st=0.0:d=0.18:curve=exp,aecho=0.6:0.5:60:0.3,volume=0.5,volume=24dB')

rows = list(csv.DictReader(open(EP / 'storyboard.csv', encoding='utf-8')))
cues, last_whoosh, chap, prev = [], -99, None, None
LEN = {'whoosh.wav': 0.7, 'chapter_hit.wav': 2.2, 'paper.wav': 0.55, 'pin.wav': 0.2}
for r in rows:
    f, t = int(r['start_frame']), int(r['start_frame']) / FPS
    if r['chapter'] != chap:
        chap = r['chapter']
        if f > 0:
            cues.append(('chapter_hit.wav', f))
    elif prev and r['layout'] != prev and t - last_whoosh >= 5:
        cues.append(('whoosh.wav', max(0, f - round(0.5 * FPS)))); last_whoosh = t
    if r['template'] in ('full-document', 'host-document', 'stage-paper-print', 'host-painting') and t - last_whoosh > 1.5:
        cues.append(('paper.wav', f))
    if r['template'] in ('full-globe-map', 'host-globe-map', 'host-map-highlight', 'host-map-route', 'full-map-move'):
        cues.append(('pin.wav', f + round(1.2 * FPS)))
    prev = r['layout']
(EP / 'audio' / 'sfx_plan.json').write_text(json.dumps([{'file': c, 'frame': f} for c, f in sorted(cues, key=lambda x: x[1])], indent=1))
from collections import Counter
print(Counter(c for c, _ in cues))
