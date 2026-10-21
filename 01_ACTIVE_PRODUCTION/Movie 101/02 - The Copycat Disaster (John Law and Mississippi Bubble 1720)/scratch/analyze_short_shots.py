import json

with open('timeline_shot_map.json', 'r', encoding='utf-8') as f:
    d = json.load(f)

shots = d['shots']
short_msp = []
for s in shots:
    dur = s.get('duration_frames', 0)
    layer = s.get('visual_layer')
    sid = s.get('shot_id')
    narr = s.get('narration', '')
    if layer == 'MS_PAINT':
        short_msp.append((sid, layer, dur, narr))

print(f"Total MS_PAINT shots: {len(short_msp)}")
short_msp_under_60 = [x for x in short_msp if x[2] < 60]
print(f"Total MS_PAINT shots under 60 frames (<2.5s): {len(short_msp_under_60)}")
for sid, layer, dur, narr in short_msp:
    status = " [SHORT!]" if dur < 60 else ""
    print(f"Shot {sid} ({dur}f / {dur/24:.2f}s){status}: {narr}")
