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

if os.path.exists('timeline_shot_map.json'):
    ep_dir = os.path.abspath('.')
else:
    ep_dir = os.path.abspath('01_ACTIVE_PRODUCTION/Movie 101/02 - The Copycat Disaster (John Law and Mississippi Bubble 1720)')
shot_map_path = os.path.join(ep_dir, 'timeline_shot_map.json')

with open(shot_map_path, 'r', encoding='utf-8') as f:
    timeline_data = json.load(f)

shots = timeline_data['shots']
total_frames = timeline_data['total_frames']
FPS = 24

media_pool = proj.GetMediaPool()
root_folder = media_pool.GetRootFolder()

# 1. Create Organized Media Pool Bins
print("\n--- Step 1: Setting up Media Pool Bins ---")
subfolders = {f.GetName(): f for f in root_folder.GetSubFolderList()}

def get_or_create_folder(name):
    if name in subfolders:
        return subfolders[name]
    f = media_pool.AddSubFolder(root_folder, name)
    subfolders[name] = f
    return f

bin_audio = get_or_create_folder("01_Audio")
bin_mg = get_or_create_folder("02_Motion_Graphics")
bin_msp = get_or_create_folder("03_MS_Paint")
bin_doc = get_or_create_folder("04_Documents")

# 2. Import Media into Bins
print("\n--- Step 2: Importing Media Files ---")

# Audio
media_pool.SetCurrentFolder(bin_audio)
audio_files = [os.path.join(ep_dir, 'audio', f) for f in [
    '01_cold_hook.wav', '02_act1.wav', '03_act2.wav', '04_act3.wav', '05_act4.wav'
] if os.path.exists(os.path.join(ep_dir, 'audio', f))]
imported_audio = media_pool.ImportMedia(audio_files) or []
print(f"Imported {len(imported_audio)} Audio clips into '01_Audio'")

# Motion Graphics MP4s
media_pool.SetCurrentFolder(bin_mg)
mg_files = glob.glob(os.path.join(ep_dir, 'motion_graphics', '*', '*.mp4'))
imported_mg = media_pool.ImportMedia(mg_files) or []
print(f"Imported {len(imported_mg)} Motion Graphics MP4s into '02_Motion_Graphics'")

# MS Paint Images
media_pool.SetCurrentFolder(bin_msp)
msp_files = glob.glob(os.path.join(ep_dir, 'images ms paint', '*.jpg'))
imported_msp = media_pool.ImportMedia(msp_files) or []
print(f"Imported {len(imported_msp)} MS Paint images into '03_MS_Paint'")

# Documents
media_pool.SetCurrentFolder(bin_doc)
doc_files = glob.glob(os.path.join(ep_dir, 'documents', '*.jpg'))
imported_doc = media_pool.ImportMedia(doc_files) or []
print(f"Imported {len(imported_doc)} Authentic Document scans into '04_Documents'")

# 3. Create Master Timeline
print("\n--- Step 3: Creating Master Production Timeline ---")
tl_name = "Episode 02 - Master Production Timeline"
# Check if timeline already exists
existing_tls = [proj.GetTimelineByIndex(i) for i in range(1, proj.GetTimelineCount() + 1)]
for et in existing_tls:
    if et and et.GetName() == tl_name:
        print(f"Deleting existing '{tl_name}' to regenerate fresh...")
        media_pool.DeleteTimelines([et])

timeline = media_pool.CreateEmptyTimeline(tl_name)
if not timeline:
    print("Error: Could not create timeline.")
    sys.exit(1)

proj.SetCurrentTimeline(timeline)
print(f"Created timeline '{tl_name}'")

# 4. Append 5 Master Audio Clips in Sequence to Audio Track 1
print("\n--- Step 4: Appending 5 Master Audio Tracks ---")
# Build dictionary of imported audio by filename
audio_clip_dict = {}
for c in bin_audio.GetClipList():
    audio_clip_dict[c.GetName()] = c

audio_sequence = [
    ('01_cold_hook.wav', 1, 14),
    ('02_act1.wav', 15, 63),
    ('03_act2.wav', 64, 109),
    ('04_act3.wav', 110, 142),
    ('05_act4.wav', 143, 195)
]

audio_append_list = []
for af_name, s_start, s_end in audio_sequence:
    if af_name in audio_clip_dict:
        c = audio_clip_dict[af_name]
        audio_append_list.append({
            "mediaPoolItem": c,
            "mediaType": 2, # Audio only
            "trackIndex": 1
        })
    else:
        print(f"Warning: Audio file {af_name} not found in Media Pool")

if audio_append_list:
    media_pool.AppendToTimeline(audio_append_list)
    print(f"Appended {len(audio_append_list)} continuous audio acts across entire 16:54 runtime.")

# 4B. Place Rendered Motion Graphics onto Video Track 1
print("\n--- Step 4B: Placing Rendered Motion Graphics onto Video Track 1 ---")
mg_clip_dict = {}
for c in bin_mg.GetClipList():
    mg_clip_dict[c.GetName()] = c

tl_start = timeline.GetStartFrame()
video_append_list = []

for s in shots:
    sid = s['shot_id']
    dur_f = s['duration_frames']
    start_f = s['start_frame']
    mp4_name = f"shot_{sid}.mp4"
    if mp4_name in mg_clip_dict:
        c = mg_clip_dict[mp4_name]
        video_append_list.append({
            "mediaPoolItem": c,
            "startFrame": 0,
            "endFrame": dur_f,
            "mediaType": 1, # Video only
            "trackIndex": 1,
            "recordFrame": tl_start + start_f
        })

if video_append_list:
    appended_v = media_pool.AppendToTimeline(video_append_list)
    print(f"Placed {len(video_append_list)} Motion Graphic clips onto Video Track 1 with frame accuracy!")

# 5. Add Markers for All 195 Shots
print("\n--- Step 5: Setting Frame-Accurate Markers for all 195 Shots ---")

marker_colors = {
    'MOTION_GRAPHIC': 'Cyan',
    'MS_PAINT': 'Green',
    'DOCUMENT': 'Sand',
    'ARCHIVAL': 'Sky'
}

markers_added = 0
for s in shots:
    sid = s['shot_id']
    layer = s['visual_layer']
    start_f = s['start_frame']
    dur_f = s['duration_frames']
    narr = s['narration']
    desc = s['description']
    
    color = marker_colors.get(layer, 'Blue')
    name = f"Shot {sid} [{layer}]"
    note = f"NARRATION: {narr}\n\nVISUAL: {desc}"
    
    # In DaVinci Resolve, AddMarker frameId is relative to timeline start
    # Note: Default timeline start frame in Resolve is often 0 or 86400 (01:00:00:00)
    # Let's check timeline start frame
    tl_start = timeline.GetStartFrame()
    abs_marker_frame = tl_start + start_f
    
    ok = timeline.AddMarker(abs_marker_frame, color, name, note, dur_f)
    if ok:
        markers_added += 1

print(f"Added {markers_added}/{len(shots)} frame-accurate markers to timeline!")
print(f"\nDaVinci Resolve Master Timeline is now live and fully organized in project '{proj.GetName()}'!")
