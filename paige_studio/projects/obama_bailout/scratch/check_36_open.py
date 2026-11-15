import json

with open('paige_studio/projects/obama_bailout/assets/requests.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

open_reqs = [r for r in data['requests'] if r['status'] == 'open']
print(f"Total open requests: {len(open_reqs)}")
for r in open_reqs:
    print(f"[{r['id']}] {r['name']}")
    print(f"  note: {r.get('note', '')[:90]}...")

