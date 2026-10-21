import os
import sys
import json
import subprocess

sys.stdout.reconfigure(encoding='utf-8')

ep_dir = os.path.abspath('.')
footage_dir = os.path.join(ep_dir, 'footage')

with open('scratch/needed_footage_shots.json', 'r', encoding='utf-8') as f:
    needed_shots = json.load(f)

def get_duration(p):
    cmd = ['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', p]
    return float(subprocess.check_output(cmd).decode().strip())

print("=== VERIFYING FOOTAGE CLIP DURATIONS ===")
padded_count = 0
ok_count = 0

for s in needed_shots:
    sid = s['shot_id']
    dur_s = s['duration_seconds']
    dur_f = s['duration_frames']
    path = os.path.join(footage_dir, f"shot_{sid}.mp4")
    
    if not os.path.exists(path):
        print(f"  [MISSING] shot_{sid}.mp4 does not exist!")
        continue
        
    actual_dur = get_duration(path)
    if actual_dur < dur_s:
        diff = (dur_s - actual_dur) + 0.5 # 12 frame safety margin
        print(f"  Shot {sid}: {actual_dur:.2f}s < required {dur_s:.2f}s. Padding by {diff:.2f}s...")
        temp_path = os.path.join(footage_dir, f"temp_pad_shot_{sid}.mp4")
        cmd = [
            'ffmpeg', '-y',
            '-i', path,
            '-vf', f"tpad=stop_mode=clone:stop_duration={diff:.3f}",
            '-c:v', 'libx264',
            '-preset', 'fast',
            '-crf', '14',
            '-r', '24',
            '-pix_fmt', 'yuv420p',
            temp_path
        ]
        res = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        if res.returncode == 0:
            os.replace(temp_path, path)
            new_dur = get_duration(path)
            print(f"    -> Padded successfully! New duration: {new_dur:.2f}s (required: {dur_s:.2f}s)")
            padded_count += 1
        else:
            print(f"    -> [ERROR] Failed to pad shot_{sid}.mp4")
    else:
        ok_count += 1

print(f"\nVerification Complete: {ok_count} clips naturally >= duration, {padded_count} clips padded to meet duration.")
