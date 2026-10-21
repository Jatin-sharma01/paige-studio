import json
import re
import sys

sys.stdout.reconfigure(encoding='utf-8')

with open('timeline_shot_map.json', 'r', encoding='utf-8') as f:
    t_data = json.load(f)

shot_map = {s['shot_id']: s for s in t_data['shots']}

with open('storyboard.md', 'r', encoding='utf-8') as f:
    sb_text = f.read()

shots_blocks = re.split(r'### Shot (\d{3})', sb_text)[1:]

archival_shots = []
for i in range(0, len(shots_blocks), 2):
    sid = shots_blocks[i]
    body = shots_blocks[i+1]
    layer_m = re.search(r'\* \*\*Visual Layer:\*\* ([^\n]+)', body)
    query_m = re.search(r'\* \*\*Asset Query:\*\* ([^\n]+)', body)
    narr_m = re.search(r'\* \*\*Narration:\*\* ([^\n]+)', body)
    desc_m = re.search(r'\* \*\*Scene Description:\*\* ([^\n]+)', body)
    
    layer = layer_m.group(1).strip() if layer_m else ''
    query = query_m.group(1).strip() if query_m else ''
    narr = narr_m.group(1).strip() if narr_m else ''
    desc = desc_m.group(1).strip() if desc_m else ''
    
    # Check if this shot has NO asset currently on Video Track 1 or is ARCHIVAL
    if 'ARCHIVAL' in layer or 'Destockd' in query:
        dur_f = shot_map[sid]['duration_frames'] if sid in shot_map else 0
        dur_s = shot_map[sid]['duration_seconds'] if sid in shot_map else 0.0
        archival_shots.append({
            'shot_id': sid,
            'duration_frames': dur_f,
            'duration_seconds': dur_s,
            'layer': layer,
            'query': query,
            'narration': narr,
            'description': desc
        })

print(f"Total Archival/Destockd shots in storyboard: {len(archival_shots)}")
with open('scratch/archival_shots_list.json', 'w', encoding='utf-8') as out_f:
    json.dump(archival_shots, out_f, indent=2)

for s in archival_shots:
    print(f"Shot {s['shot_id']} ({s['duration_seconds']:.2f}s / {s['duration_frames']}f): {s['query']}")
