import os
import sys
import json

sys.stdout.reconfigure(encoding='utf-8')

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

timeline = proj.GetCurrentTimeline()
if not timeline:
    print("Error: No current timeline found.")
    sys.exit(1)

print(f"Active timeline: '{timeline.GetName()}'")

with open('scratch/final_media_placement_map.json', 'r', encoding='utf-8') as f:
    placement = json.load(f)

print(f"Loaded {len(placement)} shots from final placement map.")

media_pool = proj.GetMediaPool()

def get_all_media(folder):
    res = {c.GetName(): c for c in folder.GetClipList()}
    for s in folder.GetSubFolderList():
        res.update(get_all_media(s))
    return res

all_media_items = get_all_media(media_pool.GetRootFolder())
print(f"Total Media Pool items indexed: {len(all_media_items)}")

# 1. Clear existing items on Video Track 1 and Video Track 2
print("\n--- Step 1: Clearing Old Clips on Video Track 1 and Video Track 2 ---")
v1_items = timeline.GetItemListInTrack('video', 1) or []
v2_items = timeline.GetItemListInTrack('video', 2) or []

print(f"Found {len(v1_items)} clips on V1, {len(v2_items)} clips on V2.")
if v2_items:
    ok_v2 = timeline.DeleteClips(v2_items)
    print(f"Deleted V2 clips: {ok_v2}")
if v1_items:
    ok_v1 = timeline.DeleteClips(v1_items)
    print(f"Deleted V1 clips: {ok_v1}")

# Verify Audio Track 1 is untouched
a1_items = timeline.GetItemListInTrack('audio', 1) or []
print(f"Audio Track 1 items intact: {len(a1_items)}")

# 2. Clear old markers
print("\n--- Step 2: Clearing Old Markers ---")
old_markers = timeline.GetMarkers() or {}
print(f"Found {len(old_markers)} existing markers.")
for color in ['Cyan', 'Green', 'Sand', 'Sky', 'Blue']:
    timeline.DeleteMarkersByColor(color)

remaining_markers = timeline.GetMarkers() or {}
print(f"Remaining markers after clear: {len(remaining_markers)}")

# 3. Populate Video Track 1 and Video Track 2
print("\n--- Step 3: Populating Video Track 1 and Video Track 2 ---")
tl_start = timeline.GetStartFrame()

track1_append = []
track2_append = []

for s in placement:
    sid = s['shot_id']
    dur_f = s['duration_frames']
    start_f = s['start_frame']
    base_name = os.path.basename(s['media_path'])
    track_idx = s['track_index']
    
    if base_name not in all_media_items:
        print(f"ERROR: Media Pool item '{base_name}' not found for shot {sid}!")
        continue
        
    clip_item = all_media_items[base_name]
    entry = {
        "mediaPoolItem": clip_item,
        "startFrame": 0,
        "endFrame": dur_f,
        "mediaType": 1, # Video only
        "trackIndex": track_idx,
        "recordFrame": tl_start + start_f
    }
    
    if track_idx == 1:
        track1_append.append(entry)
    else:
        track2_append.append(entry)

print(f"Prepared {len(track1_append)} clips for Track 1, {len(track2_append)} clips for Track 2.")

# Sort each list by recordFrame
track1_append.sort(key=lambda x: x['recordFrame'])
track2_append.sort(key=lambda x: x['recordFrame'])

# Append Track 1 clips
if track1_append:
    print(f"Appending {len(track1_append)} clips to Video Track 1...")
    res1 = media_pool.AppendToTimeline(track1_append)
    print(f"Placed {len(res1) if res1 else 0} clips on Track 1.")

# Append Track 2 clips
if track2_append:
    print(f"Appending {len(track2_append)} clips to Video Track 2...")
    res2 = media_pool.AppendToTimeline(track2_append)
    print(f"Placed {len(res2) if res2 else 0} clips on Track 2.")

# 4. Add Frame-Accurate Markers
print("\n--- Step 4: Adding Frame-Accurate Markers ---")
marker_colors = {
    'MOTION_GRAPHIC': 'Cyan',
    'MS_PAINT': 'Green',
    'DOCUMENT': 'Sand',
    'ARCHIVAL': 'Sky'
}

markers_added = 0
for s in placement:
    sid = s['shot_id']
    layer = s['visual_layer']
    start_f = s['start_frame']
    dur_f = s['duration_frames']
    narr = s['narration']
    
    color = marker_colors.get(layer, 'Blue')
    name = f"Shot {sid} [{layer}]"
    note = f"NARRATION: {narr}\n\nFRAMES: {dur_f} ({dur_f/24:.2f}s)"
    
    abs_frame = tl_start + start_f
    ok = timeline.AddMarker(abs_frame, color, name, note, dur_f)
    if ok:
        markers_added += 1

print(f"Added {markers_added}/{len(placement)} frame-accurate markers to timeline.")

# 5. Save Project
saved = pm.SaveProject()
print(f"\nDaVinci Resolve Project '{proj.GetName()}' saved: {saved}")
print("=== TIMELINE SYNCHRONIZATION AND REALIGNMENT COMPLETE ===")
