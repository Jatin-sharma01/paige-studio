import json

with open('scratch/alignment_audit.json', 'r', encoding='utf-8') as f:
    shots = json.load(f)

print('--- Shots with audio duration < 60 frames (< 2.5s) ---')
short_audio = [s for s in shots if s['audio_duration_frames'] < 60]
print(f'Total: {len(short_audio)}')

for s in short_audio:
    dur = s['audio_duration_frames']
    sid = int(s['shot_id'])
    layer = s['visual_layer']
    print(f"Shot {s['shot_id']} [{layer:15s}] ({dur:2d}f / {dur/24:.2f}s): {s['narration']}")

print('\n--- Specifically MS_PAINT shots under 60 frames ---')
short_msp = [s for s in short_audio if s['visual_layer'] == 'MS_PAINT']
print(f'Total MS_PAINT < 60f: {len(short_msp)}')
for s in short_msp:
    dur = s['audio_duration_frames']
    print(f"Shot {s['shot_id']} ({dur:2d}f / {dur/24:.2f}s): {s['narration']}")
