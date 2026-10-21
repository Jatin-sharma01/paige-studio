import json

with open('scratch/perfect_timeline_shots.json', 'r', encoding='utf-8') as f:
    shots = json.load(f)

print(f"Total active shots: {len(shots)}")
errors = []
for i in range(len(shots) - 1):
    cur_end = shots[i]['end_frame']
    next_start = shots[i+1]['start_frame']
    if cur_end != next_start:
        errors.append((shots[i]['shot_id'], cur_end, shots[i+1]['shot_id'], next_start))

if errors:
    print(f"Found {len(errors)} continuity breaks:")
    for e in errors:
        print(f"  Shot {e[0]} ends at {e[1]} != Shot {e[2]} starts at {e[3]}")
else:
    print("100% PERFECT CONTINUITY! Every single shot connects seamlessly to the next with 0 frame gap.")

print(f"Master start: {shots[0]['start_frame']}, Master end: {shots[-1]['end_frame']}")
