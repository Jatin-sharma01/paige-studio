import json
import os
import sys

sys.stdout.reconfigure(encoding='utf-8')

with open('scratch/alignment_audit.json', 'r', encoding='utf-8') as f:
    aligned = json.load(f)

print(f"Loaded {len(aligned)} aligned shots.")

# Shot dictionary by integer ID
shots_by_id = {int(s['shot_id']): s for s in aligned}

# 1. Identify merges approved under Option A:
# - Shot 010 merged into Shot 009 ("By the end of the day, he hasn't sold the shares. He's bought the company.")
# - Shot 063 merged into Shot 062 ("A Scottish fugitive... He is nowhere near done.")
# - Shot 151 merged into Shot 150 ("The Prince de Conti... Not paper. Metal.")
merges_into = {
    10: 9,
    63: 62,
    151: 150
}

# 2. Let's compute contiguous timeline blocks for all 5 acts
# Act boundaries from timeline audio:
# Cold Hook: frame 0 to 1718 (ends when Act 1 starts at 1719)
# Act 1: frame 1719 to 7863 (ends when Act 2 starts at 7864)
# Act 2: frame 7864 to 13183 (ends when Act 3 starts at 13184)
# Act 3: frame 13184 to 17371 (ends when Act 4 starts at 17372)
# Act 4: frame 17372 to 24350 (timeline end)

act_timeline_spans = {
    'cold_hook': (0, 1718),
    'act1': (1719, 7863),
    'act2': (7864, 13183),
    'act3': (13184, 17371),
    'act4': (17372, 24350)
}

# Process each act to create seamless, continuous cut points
final_timeline_shots = []

act_shot_ranges = [
    ('cold_hook', 1, 14),
    ('act1', 15, 63),
    ('act2', 64, 109),
    ('act3', 110, 142),
    ('act4', 143, 195)
]

for act_name, s_start, s_end in act_shot_ranges:
    act_min, act_max = act_timeline_spans[act_name]
    
    # Filter active shots in this act (excluding merged target shots)
    active_sids = []
    for sid in range(s_start, s_end + 1):
        if sid in merges_into:
            continue
        active_sids.append(sid)
        
    # For each active shot, determine its audio start time
    # For a merged shot (e.g. 9), its audio end time is the end of the merged shot (10)
    shot_spans = []
    for i, sid in enumerate(active_sids):
        s = shots_by_id[sid]
        aud_start = s['audio_start_frame']
        
        # Check if another shot merged into this one
        absorbed = [k for k, v in merges_into.items() if v == sid]
        if absorbed:
            last_absorbed = shots_by_id[max(absorbed)]
            aud_end = last_absorbed['audio_end_frame']
            full_narr = s['narration'] + " " + " ".join(shots_by_id[a]['narration'] for a in absorbed)
        else:
            aud_end = s['audio_end_frame']
            full_narr = s['narration']
            
        shot_spans.append({
            'shot_id': f"{sid:03d}",
            'int_id': sid,
            'act': act_name,
            'visual_layer': s['visual_layer'],
            'narration': full_narr,
            'aud_start': aud_start,
            'aud_end': aud_end,
            'absorbed': absorbed
        })
        
    # Now establish contiguous cut points:
    # Shot 0 of the act starts at act_min.
    # Shot i cut to Shot i+1 happens at the natural boundary:
    # Usually right at Shot i+1's speech start, or mid-pause between Shot i end and Shot i+1 start.
    # Using mid-pause gives the cleanest, most natural visual transition!
    
    cut_points = [act_min]
    for i in range(len(shot_spans) - 1):
        curr_s = shot_spans[i]
        next_s = shot_spans[i+1]
        
        # Midpoint of pause
        pause_start = curr_s['aud_end']
        pause_end = next_s['aud_start']
        
        if pause_end > pause_start:
            # Cut at midpoint of the pause or 4-6 frames before next speech
            # In video editing, cutting 4-6 frames (0.2s) before speech starts is standard broadcast pacing
            lead_in = min(6, (pause_end - pause_start) // 2)
            cut = pause_end - lead_in
        else:
            # Overlap or no pause, cut at next speech start
            cut = next_s['aud_start']
            
        # Ensure monotonically increasing
        cut = max(cut_points[-1] + 1, cut)
        cut_points.append(cut)
        
    cut_points.append(act_max + 1)
    
    # Assign start and duration to each shot
    for i, s_info in enumerate(shot_spans):
        start_f = cut_points[i]
        end_f = cut_points[i+1]
        dur_f = end_f - start_f
        
        s_info['start_frame'] = start_f
        s_info['end_frame'] = end_f
        s_info['duration_frames'] = dur_f
        s_info['duration_seconds'] = round(dur_f / 24.0, 3)
        final_timeline_shots.append(s_info)

print(f"\nFinal active shots count: {len(final_timeline_shots)} (3 shots merged: 10->9, 63->62, 151->150)")

# Check minimum duration across all shots
short_under_48 = [s for s in final_timeline_shots if s['duration_frames'] < 48]
print(f"Shots under 48 frames (2.0s): {len(short_under_48)}")
for s in short_under_48:
    print(f"  Shot {s['shot_id']} [{s['visual_layer']:15s}] {s['duration_frames']}f ({s['duration_seconds']}s): {s['narration'][:50]}")

with open('scratch/perfect_timeline_shots.json', 'w', encoding='utf-8') as f:
    json.dump(final_timeline_shots, f, indent=2)

print("\nSaved perfect timeline to 'scratch/perfect_timeline_shots.json'!")
