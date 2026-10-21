import json
import glob
import os
import re
import subprocess
import time
import sys

sys.stdout.reconfigure(encoding='utf-8')

ep_dir = os.path.abspath('.')
shot_map_path = os.path.join(ep_dir, 'timeline_shot_map.json')

with open(shot_map_path, 'r', encoding='utf-8') as f:
    data = json.load(f)

shots = data['shots']

mg_shots = set()
for f in glob.glob('motion_graphics/shot_*/*.mp4'):
    m = re.search(r'shot_(\d+)', f)
    if m:
        mg_shots.add(f'{int(m.group(1)):03d}')

doc_shots = {}
for f in glob.glob('documents/*.*'):
    m = re.search(r'shot_(\d+)', f)
    if m:
        doc_shots[f'{int(m.group(1)):03d}'] = os.path.abspath(f)

msp_shots = {}
for f in glob.glob('images ms paint/*.jpg'):
    m = re.search(r'shot_(\d+)', f)
    if m:
        msp_shots[f'{int(m.group(1)):03d}'] = os.path.abspath(f)

print(f"Total shots in timeline map: {len(shots)}")
print(f"Existing procedural Motion Graphics: {len(mg_shots)}")

static_tasks = []
for s in shots:
    sid = s['shot_id']
    dur_f = s['duration_frames']
    dur_s = dur_f / 24.0
    
    # If already a procedural motion graphic, do not touch!
    if sid in mg_shots:
        continue
        
    src_file = None
    kind = None
    if sid in doc_shots:
        src_file = doc_shots[sid]
        kind = 'DOC'
    elif sid in msp_shots:
        src_file = msp_shots[sid]
        kind = 'MSP'
        
    if src_file:
        out_dir = os.path.join(ep_dir, 'motion_graphics', f"shot_{sid}")
        os.makedirs(out_dir, exist_ok=True)
        out_mp4 = os.path.join(out_dir, f"shot_{sid}.mp4")
        static_tasks.append((sid, kind, src_file, out_mp4, dur_s, dur_f))

print(f"Total static shots to encode: {len(static_tasks)} ({sum(x[5] for x in static_tasks)} total frames)")

t0 = time.time()
encoded_count = 0

for sid, kind, src_file, out_mp4, dur_s, dur_f in static_tasks:
    # Use ffmpeg to create a pristine 1080p 24fps static video (zero motion, exact frame count)
    cmd = [
        'ffmpeg', '-y',
        '-loop', '1',
        '-i', src_file,
        '-c:v', 'libx264',
        '-t', f"{dur_s:.4f}",
        '-r', '24',
        '-crf', '14',
        '-preset', 'fast',
        '-pix_fmt', 'yuv420p',
        '-vf', 'scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=black',
        out_mp4
    ]
    res = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    if res.returncode == 0:
        encoded_count += 1
        if encoded_count % 10 == 0 or encoded_count == len(static_tasks):
            print(f"  Encoded {encoded_count}/{len(static_tasks)} static shots (latest: shot_{sid}.mp4, {dur_f} frames)...", flush=True)
    else:
        print(f"  Error encoding shot_{sid} from {src_file}", flush=True)

t1 = time.time()
print(f"\nAll {encoded_count} static shots encoded into pristine 1080p 24fps MP4s in {t1 - t0:.2f}s!")
