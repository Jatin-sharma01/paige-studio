"""Ep 04 music beds, one WAV per chapter, made locally with ACE-Step 1.5 (MIT, commercial use OK; same engine as the Ep 03 tests).
Run with E:\ai channer\music_engine\ACE-Step-1.5\.venv\Scripts\python.exe scratch/make_music.py
Each chapter is generated in segments of about 100 s with the same prompt, bpm and key, joined with a 4 s crossfade,
cut to the chapter's length from chapters.csv, 2 s fade in, 3 s fade out. Raw, not ducked: duck under the voice in Resolve."""
import csv, json, os, subprocess, sys, time
from pathlib import Path
sys.path.insert(0, r'E:\ai channer\music_engine\ACE-Step-1.5')
from acestep.handler import AceStepHandler
from acestep.inference import GenerationParams, GenerationConfig, generate_music

EP = Path(__file__).resolve().parent.parent
OUT, RAW = EP / 'audio' / 'music', EP / 'audio' / 'music' / '_raw'
TOTAL = 2519.9  # voice.tight.wav length, seconds
TAIL = ', cinematic historical documentary underscore, instrumental, no vocals, no lead melody, sparse, mixes under narration'
CH = {  # chapter id: (mood, caption, bpm, key, seed)
    '01_cold_open': ('dawn of a duel: dread, a ticking pulse', 'tense minimal strings, low sustained cello, ticking clock pulse, deep sub drone, suspense, ominous, slow build', 66, 'D minor', 4001),
    '02_ch1': ('a broke young country, worthless paper money', 'sparse harpsichord and pizzicato strings, melancholic, curious, colonial period, soft low cello, slow', 72, 'A minor', 4002),
    '03_ch2': ('Hamilton, a clerk from Nevis, gets to work', 'driving but light baroque pulse, plucked strings, harpsichord arpeggios, determined, building, steady', 84, 'D major', 4003),
    '04_ch3': ('the dinner deal, quiet backroom bargaining', 'warm intimate chamber music, soft piano, muted strings, quiet tension, candlelit, understated', 66, 'F major', 4004),
    '05_ch4': ('a bank for America: ambition and argument', 'stately confident strings and soft timpani, rising purposeful theme, formal, 18th century dignity, steady build', 80, 'G major', 4005),
    '06_ch5': ('Scripomania: speculation fever', 'busy nervous plucked strings, light percussion, accelerating, restless, frantic energy, ticking, building', 108, 'E minor', 4006),
    '07_ch6': ('two parties from one bank: rivalry', 'tense dueling strings, low brass, brooding, minor key, steady war drum pulse, dark, adversarial', 76, 'C minor', 4007),
    '08_ch7': ('the duel and the bank\'s death: tragedy', 'slow tragic strings, solemn piano, low drone, mournful, heavy, fading, funeral, sorrowful build then decay', 60, 'D minor', 4008),
}
rows = list(csv.DictReader(open(EP / 'final_voiceover' / 'chapters.csv', encoding='utf-8')))
starts = [(r['chapter'], float(r['start_s'])) for r in rows] + [('end', TOTAL)]
only = sys.argv[1:]

dit = AceStepHandler()
print(dit.initialize_service(project_root=r'E:\ai channer\music_engine\ACE-Step-1.5', config_path='acestep-v15-turbo', device='cuda', offload_to_cpu=True), flush=True)
log = []
for (cid, t0), (_, t1) in zip(starts, starts[1:]):
    if only and cid not in only:
        continue
    mood, cap, bpm, key, seed = CH[cid]
    length = t1 - t0
    nseg = max(1, round(length / 100))
    seg = length / nseg + 4 * (nseg > 1)
    files = []
    for k in range(nseg):
        t = time.time()
        p = GenerationParams(task_type='text2music', caption=cap + TAIL, instrumental=True, bpm=bpm, keyscale=key, duration=min(seg, 600), seed=seed + k, thinking=False)
        res = generate_music(dit, None, p, GenerationConfig(batch_size=1, audio_format='wav', use_random_seed=False, seeds=[seed + k]), save_dir=str(RAW / cid / str(k)))
        assert res.success, res.error
        files.append(res.audios[0]['path'])
        print(cid, k, round(time.time() - t, 1), 's', flush=True)
    # join: crossfade 4 s between segments, then trim, fade in 2 s, fade out 3 s, 48 kHz 24-bit
    cmd = ['ffmpeg', '-v', 'error', '-y']
    for f in files:
        cmd += ['-i', f]
    flt, last = '', '[0:a]'
    for k in range(1, len(files)):
        flt += f'{last}[{k}:a]acrossfade=d=4:c1=tri:c2=tri[x{k}];'
        last = f'[x{k}]'
    flt += f'{last}atrim=0:{length:.3f},afade=t=in:d=2,afade=t=out:st={length - 3:.3f}:d=3,aresample=48000[o]'
    subprocess.run(cmd + ['-filter_complex', flt, '-map', '[o]', '-c:a', 'pcm_s24le', str(OUT / f'{cid}.wav')], check=True)
    log.append({'chapter': cid, 'start_s': t0, 'length_s': round(length, 2), 'mood': mood, 'prompt': cap + TAIL, 'bpm': bpm, 'key': key, 'seeds': [seed + k for k in range(nseg)]})
(OUT / 'music_log.json').write_text(json.dumps(log, indent=1), encoding='utf-8')
print('done')
