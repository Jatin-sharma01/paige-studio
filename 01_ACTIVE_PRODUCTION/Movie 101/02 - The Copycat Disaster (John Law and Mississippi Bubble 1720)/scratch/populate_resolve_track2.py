import os
import sys
import json
import glob

sys.stdout.reconfigure(encoding='utf-8', line_buffering=True)

# Resolve API setup
sys.path.append(r'C:\ProgramData\Blackmagic Design\DaVinci Resolve\Support\Developer\Scripting\Modules')
os.environ['RESOLVE_SCRIPT_API'] = r'C:\ProgramData\Blackmagic Design\DaVinci Resolve\Support\Developer\Scripting'
os.environ['RESOLVE_SCRIPT_LIB'] = r'C:\Program Files\Blackmagic Design\DaVinci Resolve\fusionscript.dll'

import DaVinciResolveScript as dvr

resolve = dvr.scriptapp('Resolve')
if not resolve:
    print("Error: Could not connect to DaVinci Resolve.")
    sys.exit(1)

pm = resolve.GetProjectManager()
proj = pm.GetCurrentProject()
print(f"Connected to DaVinci Resolve project: '{proj.GetName()}'")

ep_dir = os.path.abspath('.')
shot_map_path = os.path.join(ep_dir, 'timeline_shot_map.json')
footage_dir = os.path.join(ep_dir, 'footage')

with open(shot_map_path, 'r', encoding='utf-8') as f:
    timeline_data = json.load(f)

shots = timeline_data['shots']
shot_dict = {s['shot_id']: s for s in shots}

media_pool = proj.GetMediaPool()
root_folder = media_pool.GetRootFolder()

# 1. Media Pool Bin: 05_Archival_Footage
print("\n--- Step 1: Setting up 05_Archival_Footage Media Pool Bin ---")
subfolders = {f.GetName(): f for f in root_folder.GetSubFolderList()}
if "05_Archival_Footage" in subfolders:
    bin_footage = subfolders["05_Archival_Footage"]
else:
    bin_footage = media_pool.AddSubFolder(root_folder, "05_Archival_Footage")

media_pool.SetCurrentFolder(bin_footage)

# 2. Import all footage MP4s
print("\n--- Step 2: Importing Archival Footage Files ---")
footage_files = sorted(glob.glob(os.path.join(footage_dir, "shot_*.mp4")))
imported_footage = media_pool.ImportMedia(footage_files) or []
print(f"Imported/refreshed {len(imported_footage)} Archival clips into '05_Archival_Footage'")

# Map imported clips by filename
footage_clip_dict = {}
for c in bin_footage.GetClipList():
    footage_clip_dict[c.GetName()] = c

print(f"Total available clips in '05_Archival_Footage' bin: {len(footage_clip_dict)}")

# 3. Get or Set Master Timeline
tl_name = "Episode 02 - Master Production Timeline"
timeline = None
for i in range(1, proj.GetTimelineCount() + 1):
    t = proj.GetTimelineByIndex(i)
    if t and t.GetName() == tl_name:
        timeline = t
        break

if not timeline:
    print(f"Error: Timeline '{tl_name}' not found.")
    sys.exit(1)

proj.SetCurrentTimeline(timeline)
print(f"Active timeline: '{timeline.GetName()}'")

# Ensure Video Track 2 exists
num_v_tracks = timeline.GetTrackCount('video')
if num_v_tracks < 2:
    print("Adding Video Track 2 to timeline...")
    timeline.AddTrack('video')

# Clear existing items on Video Track 2 to avoid duplicate stacking
# Note: In Resolve, if we re-populate, we append cleanly
tl_start = timeline.GetStartFrame()
append_list = []

for sid, c in sorted(footage_clip_dict.items()):
    # sid is like shot_017.mp4 -> extract 017
    import re
    m = re.search(r'shot_(\d+)', sid)
    if not m:
        continue
    shot_id = f"{int(m.group(1)):03d}"
    
    if shot_id not in shot_dict:
        continue
        
    s = shot_dict[shot_id]
    dur_f = s['duration_frames']
    start_f = s['start_frame']
    
    append_list.append({
        "mediaPoolItem": c,
        "startFrame": 0,
        "endFrame": dur_f,
        "mediaType": 1, # Video only
        "trackIndex": 2, # Place on Video Track 2!
        "recordFrame": tl_start + start_f
    })

print(f"\n--- Step 3: Placing {len(append_list)} Archival Video Clips onto Video Track 2 ---")
if append_list:
    # Sort append_list by recordFrame to ensure sequential timeline insertion
    append_list.sort(key=lambda x: x['recordFrame'])
    res = media_pool.AppendToTimeline(append_list)
    print(f"Successfully placed {len(res) if res else 0} Archival video clips on Video Track 2!")

# Save project
saved = pm.SaveProject()
print(f"\nProject '{proj.GetName()}' saved: {saved}")
