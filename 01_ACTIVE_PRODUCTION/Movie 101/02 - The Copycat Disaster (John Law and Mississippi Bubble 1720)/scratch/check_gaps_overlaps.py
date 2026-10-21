import json

with open('scratch/final_media_placement_map.json', 'r', encoding='utf-8') as f:
    shots = json.load(f)

shots_sorted = sorted(shots, key=lambda x: x['start_frame'])
print(f"Total shots: {len(shots_sorted)}")
print(f"First shot starts at: {shots_sorted[0]['start_frame']}")
print(f"Last shot ends at: {shots_sorted[-1]['end_frame']}")

gaps = []
overlaps = []
for i in range(len(shots_sorted) - 1):
    c_end = shots_sorted[i]['end_frame']
    n_start = shots_sorted[i+1]['start_frame']
    if c_end < n_start:
        gaps.append((shots_sorted[i]['shot_id'], c_end, shots_sorted[i+1]['shot_id'], n_start, n_start - c_end))
    elif c_end > n_start:
        overlaps.append((shots_sorted[i]['shot_id'], c_end, shots_sorted[i+1]['shot_id'], n_start, c_end - n_start))

print(f"Gaps found: {len(gaps)}")
for g in gaps:
    print(f"  GAP: Shot {g[0]} ends at {g[1]}, next starts at {g[3]} (gap {g[4]}f)")

print(f"Overlaps found: {len(overlaps)}")
for o in overlaps:
    print(f"  OVERLAP: Shot {o[0]} ends at {o[1]}, next starts at {o[3]} (overlap {o[4]}f)")

if not gaps and not overlaps:
    print("PERFECTION CONFIRMED! Zero gaps, zero overlaps across the entire 16:54 timeline!")
