import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

with open('paige_studio/projects/napoleon_life/assets/requests.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

reqs = data.get('requests', [])
replace_reqs = [r for r in reqs if 'REPLACE:' in r.get('note', '')]
print(f"Total requests with REPLACE: {len(replace_reqs)}")

for i, r in enumerate(replace_reqs, 1):
    note = r.get('note', '')
    issue = note.split('Find:')[0].replace('REPLACE:', '').strip() if 'Find:' in note else note
    find_what = note.split('Find:')[1].split('Keep the name')[0].strip() if 'Find:' in note else ''
    print(f"{i:2d}. {r['id']} ({r.get('scene')}): {r['name']}")
    print(f"    Issue: {issue}")
    print(f"    Target: {find_what}")
    print(f"    Current file: {r.get('file')}")

with open('paige_studio/projects/napoleon_life/scratch/replace_items.json', 'w', encoding='utf-8') as f:
    json.dump(replace_reqs, f, indent=2, ensure_ascii=False)
