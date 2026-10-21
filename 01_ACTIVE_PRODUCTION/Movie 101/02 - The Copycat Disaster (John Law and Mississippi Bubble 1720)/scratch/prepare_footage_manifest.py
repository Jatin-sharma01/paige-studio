import json
import re
import glob
import sys

sys.stdout.reconfigure(encoding='utf-8')

with open('timeline_shot_map.json', 'r', encoding='utf-8') as f:
    t_data = json.load(f)

with open('scratch/archival_shots_list.json', 'r', encoding='utf-8') as f:
    archival_list = json.load(f)

archival_by_id = {s['shot_id']: s for s in archival_list}

# Check which shots currently have a rendered MP4
existing_mp4 = set()
for f in glob.glob('motion_graphics/shot_*/*.mp4'):
    m = re.search(r'shot_(\d+)', f)
    if m:
        existing_mp4.add(f'{int(m.group(1)):03d}')

needed_shots = []
for s in t_data['shots']:
    sid = s['shot_id']
    if sid not in existing_mp4:
        query = archival_by_id.get(sid, {}).get('query', '')
        if not query:
            query = s.get('asset_query', '')
        needed_shots.append({
            'shot_id': sid,
            'start_frame': s['start_frame'],
            'end_frame': s['end_frame'],
            'duration_frames': s['duration_frames'],
            'duration_seconds': s['duration_seconds'],
            'narration': s['narration'],
            'description': s['description'],
            'query': query
        })

print(f"Total shots needing footage: {len(needed_shots)}")
with open('scratch/needed_footage_shots.json', 'w', encoding='utf-8') as f:
    json.dump(needed_shots, f, indent=2)

for s in needed_shots:
    print(f"Shot {s['shot_id']} ({s['duration_seconds']:.2f}s): {s['query']}")
