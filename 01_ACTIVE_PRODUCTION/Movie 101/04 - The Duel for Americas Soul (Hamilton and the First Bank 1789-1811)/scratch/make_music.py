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
CH = {  # chapter id: (mood, caption, bpm, key, seed). Owner 23 Oct: slow and serious, nothing happy.
    '01_cold_open': ('dawn of a duel: dread', 'slow dark cinematic underscore, low sustained cello and double bass, distant deep drum, deep sub drone, grave, ominous, minimal', 52, 'D minor', 5001),
    '02_ch1': ('a broke young country, worthless paper money', 'slow somber strings, low cello melody fragments, solemn muted piano, bleak, heavy, serious, minimal', 56, 'A minor', 5002),
    '03_ch2': ('Hamilton, a clerk from Nevis, gets to work', 'slow brooding strings, steady low pulse, dark piano notes, determined and grave, serious, restrained', 60, 'E minor', 5003),
    '04_ch3': ('the dinner deal, quiet backroom bargaining', 'slow hushed dark ambient, soft low strings, sparse piano, quiet menace, secretive, serious, minimal', 54, 'F minor', 5004),
    '05_ch4': ('a bank for America: ambition and argument', 'slow solemn strings, low brass swells, soft timpani heartbeat, stern, weighty, serious, restrained', 58, 'G minor', 5005),
    '06_ch5': ('Scripomania: speculation fever', 'slow uneasy dark ambient, low pulsing drone, distant ticking, unsettling, dissonant strings, tense, serious', 62, 'B minor', 5006),
    '07_ch6': ('two parties from one bank: rivalry', 'slow ominous strings, low brass, deep war drum heartbeat, grim, adversarial, brooding, serious', 56, 'C minor', 5007),
    '08_ch7': ("the duel and the bank's death: tragedy", 'very slow tragic strings, solemn sparse piano, low drone, mournful, heavy, funeral, sorrowful, fading', 50, 'D minor', 5008),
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
