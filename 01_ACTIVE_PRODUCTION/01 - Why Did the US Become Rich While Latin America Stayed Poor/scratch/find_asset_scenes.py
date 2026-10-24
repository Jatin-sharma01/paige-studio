import json

with open(r'c:\Users\user\Documents\GitHub\MS-paint-Video-Workflow\paige_studio\projects\why_us_rich_latin_america_poor\scenes.json', encoding='utf-8') as f:
    data = json.load(f)

for s in data['scenes']:
    note = s.get('note', '').lower()
    if any(k in note for k in ['jamestown', 'virginia', '1607', 'smith', 'headright', 'burgesses']):
        print(f"{s['id']} [{s['layout']} / {s['template']}]: {s['note'][:80]}")
