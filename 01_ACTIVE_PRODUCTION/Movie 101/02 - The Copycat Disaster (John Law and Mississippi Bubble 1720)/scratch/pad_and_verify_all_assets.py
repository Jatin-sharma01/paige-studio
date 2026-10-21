import os
import sys
import json
import subprocess

sys.stdout.reconfigure(encoding='utf-8')

with open('scratch/perfect_timeline_shots.json', 'r', encoding='utf-8') as f:
    shots = json.load(f)

def get_frames_and_fps(path):
    cmd = ['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=nb_frames,r_frame_rate,duration', '-of', 'default=noprint_wrappers=1:nokey=1', path]
    lines = subprocess.check_output(cmd).decode().strip().split('\n')
    # Can return r_frame_rate, nb_frames, duration
    nb_frames = None
    fps = 24.0
    for line in lines:
        line = line.strip()
        if '/' in line:
            num, den = line.split('/')
            fps = float(num) / float(den)
        elif line.isdigit():
            nb_frames = int(line)
            
    if nb_frames is None:
        cmd2 = ['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', path]
        dur = float(subprocess.check_output(cmd2).decode().strip())
        nb_frames = int(round(dur * 24.0))
        
    return nb_frames, fps

print(f"=== CHECKING AND PADDING ALL 192 MEDIA ASSETS ===")

padded_count = 0
ok_count = 0

for s in shots:
    sid = s['shot_id']
    req_f = s['duration_frames']
    
    # Locate file
    ft_p = f'footage/shot_{sid}.mp4'
    mg_p = f'motion_graphics/shot_{sid}/shot_{sid}.mp4'
    
    if os.path.exists(ft_p):
        path = ft_p
    elif os.path.exists(mg_p):
        path = mg_p
    else:
        print(f"ERROR: No media file found for shot {sid}!")
        continue
        
    frames, fps = get_frames_and_fps(path)
    
    # We want file to have at least req_f frames
    if frames < req_f:
        diff_f = (req_f - frames) + 12 # 12 frame safety margin (0.5s)
        diff_s = diff_f / 24.0
        print(f"Shot {sid} ({path}): has {frames}f < req {req_f}f. Padding by {diff_f}f ({diff_s:.2f}s)...")
        
        dir_name = os.path.dirname(path)
        temp_path = os.path.join(dir_name, f"temp_pad_{os.path.basename(path)}")
        
        cmd = [
            'ffmpeg', '-y',
            '-i', path,
            '-vf', f"tpad=stop_mode=clone:stop_duration={diff_s:.3f}",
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
            new_frames, _ = get_frames_and_fps(path)
            print(f"   -> Successfully padded! New frames: {new_frames} (required: {req_f})")
            padded_count += 1
        else:
            print(f"   -> [ERROR] Failed to pad {path}!")
    else:
        ok_count += 1

print(f"\nAsset Padding Complete! {ok_count} clips were already sufficient, {padded_count} clips were padded to frame-accuracy.")
