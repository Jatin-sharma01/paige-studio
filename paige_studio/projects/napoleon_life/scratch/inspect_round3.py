import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

with open('paige_studio/projects/napoleon_life/assets/requests.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

reqs = data.get('requests', [])
r3_reqs = [r for r in reqs if 'ROUND 3' in r.get('note', '') or r.get('status') == 'open']
print(f"Total Round 3 requests: {len(r3_reqs)}\n")

for r in r3_reqs:
    print(f"=== {r['id']} ({r['scene']}): {r['name']} ===")
    print(f"  STATUS: {r.get('status')}")
    print(f"  NEED: {r.get('need')}")
    print(f"  NOTE: {r.get('note')}")
    print(f"  SEARCH: {r.get('search')}")
    print(f"  FILE: {r.get('file')}")
    print()
