import json

with open(r'c:\Users\user\Documents\GitHub\MS-paint-Video-Workflow\paige_studio\projects\why_us_rich_latin_america_poor\scenes.json', 'r', encoding='utf-8') as f:
    sc = json.load(f)['scenes']

cards = [s for s in sc if s['layout'] == 'full' and s.get('layers', [{}])[0].get('layer') == 'card']
print(f"Total full card scenes: {len(cards)}")
for c in cards:
    print(f"{c['id']} ({c['start']}s-{c['end']}s): {c.get('note', '')}")
