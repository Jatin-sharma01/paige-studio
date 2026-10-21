import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

with open('timeline_shot_map.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

with open('motion_graphics/claude_shots_manifest.json', 'r', encoding='utf-8') as f:
    manifest = json.load(f)

shot_map = {s['shot_id']: s for s in data['shots']}
print('Checking layer types of Claude motion graphic shots in timeline_shot_map:')
layers = {}
mismatches = []
for item in manifest:
    sid = f"{item['id']:03d}"
    if sid in shot_map:
        layer = shot_map[sid].get('visual_layer', 'UNKNOWN')
        layers[layer] = layers.get(layer, 0) + 1
        if layer != 'MOTION_GRAPHIC':
            mismatches.append((sid, layer, item['name']))

print('Summary of layers:', layers)
print(f'Total mismatches: {len(mismatches)}')
for sid, layer, name in mismatches:
    print(f"  Shot {sid}: {layer} -> should be MOTION_GRAPHIC ({name})")
