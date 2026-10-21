import os
import sys
import json
import subprocess

sys.stdout.reconfigure(encoding='utf-8')

with open('scratch/perfect_timeline_shots.json', 'r', encoding='utf-8') as f:
    shots = json.load(f)

def get_frames(path):
    cmd = ['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=nb_frames', '-of', 'default=noprint_wrappers=1:nokey=1', path]
    out = subprocess.check_output(cmd).decode().strip()
    if out and out.isdigit():
        return int(out)
    cmd2 = ['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', path]
    dur = float(subprocess.check_output(cmd2).decode().strip())
    return int(round(dur * 24.0))

print("=== PREPARING FRAME-ACCURATE MEDIA ASSETS FOR ALL 192 SHOTS ===")

placement_map = []
padded_count = 0
ok_count = 0

for s in shots:
    sid = s['shot_id']
    req_f = s['duration_frames']
    layer = s['visual_layer']
    
    ft_p = os.path.abspath(f'footage/shot_{sid}.mp4')
    mg_p = os.path.abspath(f'motion_graphics/shot_{sid}/shot_{sid}.mp4')
    
    if os.path.exists(ft_p):
        src_path = ft_p
        is_archival = True
    elif os.path.exists(mg_p):
        src_path = mg_p
        is_archival = False
    else:
        print(f"ERROR: Missing media file for shot {sid}!")
        continue
        
    dir_name = os.path.dirname(src_path)
    pad_path = os.path.join(dir_name, f"shot_{sid}_pad.mp4")
    
    # Check if a pad file already exists and is sufficient
    chosen_path = src_path
    if os.path.exists(pad_path):
        pad_f = get_frames(pad_path)
        if pad_f >= req_f:
            chosen_path = pad_path
            
    frames = get_frames(chosen_path)
    
    if frames < req_f:
        diff_f = (req_f - frames) + 16 # 16-frame safety handle (0.67s)
        diff_s = diff_f / 24.0
        print(f"Padding Shot {sid} [{layer}]: {frames}f < req {req_f}f (+{diff_f}f)...")
        
        cmd = [
            'ffmpeg', '-y',
            '-i', src_path,
            '-vf', f"tpad=stop_mode=clone:stop_duration={diff_s:.3f}",
            '-c:v', 'libx264',
            '-preset', 'fast',
            '-crf', '14',
            '-r', '24',
            '-pix_fmt', 'yuv420p',
            pad_path
        ]
        res = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        if res.returncode == 0:
            new_f = get_frames(pad_path)
            print(f"   -> Created {os.path.basename(pad_path)}: {new_f}f (req {req_f}f)")
            chosen_path = pad_path
            padded_count += 1
        else:
            print(f"   -> [ERROR] Failed to pad shot_{sid}!")
    else:
        ok_count += 1
        
    placement_map.append({
        'shot_id': sid,
        'visual_layer': layer,
        'start_frame': s['start_frame'],
        'end_frame': s['end_frame'],
        'duration_frames': req_f,
        'media_path': chosen_path,
        'track_index': 2 if is_archival else 1,
        'narration': s['narration']
    })

print(f"\nAsset Preparation Complete!")
print(f"  Existing sufficient clips: {ok_count}")
print(f"  Padded clips created: {padded_count}")
print(f"  Total mapped shots: {len(placement_map)}")

with open('scratch/final_media_placement_map.json', 'w', encoding='utf-8') as f:
    json.dump(placement_map, f, indent=2)

print("Saved final placement map to 'scratch/final_media_placement_map.json'!")
