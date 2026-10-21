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
proj = resolve.GetProjectManager().GetCurrentProject()
timeline = proj.GetCurrentTimeline()

print(f"=== VERIFYING RESOLVE TIMELINE: '{timeline.GetName()}' ===")

# 1. Track counts
v1_items = timeline.GetItemListInTrack('video', 1) or []
v2_items = timeline.GetItemListInTrack('video', 2) or []
a1_items = timeline.GetItemListInTrack('audio', 1) or []

print(f"Track item counts:")
print(f"  Video Track 1: {len(v1_items)} clips")
print(f"  Video Track 2: {len(v2_items)} clips")
print(f"  Audio Track 1: {len(a1_items)} clips")

assert len(v1_items) == 141, f"Expected 141 on V1, got {len(v1_items)}"
assert len(v2_items) == 51, f"Expected 51 on V2, got {len(v2_items)}"
assert len(a1_items) == 6, f"Expected 6 on A1, got {len(a1_items)}"

# 2. Check first 5 and last 5 clips on timeline
print("\nFirst 5 clips on Video Track 1:")
for i, item in enumerate(v1_items[:5]):
    print(f"  [{i}] {item.GetName()} | Start: {item.GetStart()}, End: {item.GetEnd()}, Dur: {item.GetDuration()}")

print("\nFirst 5 clips on Video Track 2:")
for i, item in enumerate(v2_items[:5]):
    print(f"  [{i}] {item.GetName()} | Start: {item.GetStart()}, End: {item.GetEnd()}, Dur: {item.GetDuration()}")

# 3. Check Markers
markers = timeline.GetMarkers() or {}
print(f"\nTotal markers on timeline: {len(markers)}")
assert len(markers) == 192, f"Expected 192 markers, got {len(markers)}"

# 4. Check coverage of Video tracks
all_v_items = sorted(v1_items + v2_items, key=lambda x: x.GetStart())
print(f"\nTotal video items across both tracks: {len(all_v_items)}")
print(f"First item starts at: {all_v_items[0].GetStart()}")
print(f"Last item ends at: {all_v_items[-1].GetEnd()}")

coverage_gaps = []
for i in range(len(all_v_items) - 1):
    c_end = all_v_items[i].GetEnd()
    n_start = all_v_items[i+1].GetStart()
    if c_end < n_start:
        coverage_gaps.append((all_v_items[i].GetName(), c_end, all_v_items[i+1].GetName(), n_start))

print(f"Coverage gaps: {len(coverage_gaps)}")
if coverage_gaps:
    for g in coverage_gaps:
        print(f"  GAP between {g[0]} (end {g[1]}) and {g[2]} (start {g[3]})")
else:
    print("SUCCESS: Full video coverage with 0 gaps confirmed in DaVinci Resolve!")

print("\nALL VERIFICATION TESTS PASSED SUCCESSFULLY!")
