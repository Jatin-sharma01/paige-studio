import json

with open(r'c:\Users\user\Documents\GitHub\MS-paint-Video-Workflow\paige_studio\projects\why_us_rich_latin_america_poor\scenes.json', encoding='utf-8') as f:
    data = json.load(f)

scenes_dict = {s['id']: s for s in data['scenes']}
for sid in ['s287', 's359']:
    s = scenes_dict.get(sid, {})
    print(f"{sid}: layout={s.get('layout')}, template={s.get('template')}, note={s.get('note')[:70]}")
