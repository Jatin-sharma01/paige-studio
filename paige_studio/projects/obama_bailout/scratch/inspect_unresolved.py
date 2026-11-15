import json

with open('paige_studio/projects/obama_bailout/assets/requests.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

for r in data['requests']:
    if r['id'] in ['r012', 'r025', 'r051', 'r074', 'r086']:
        print(f"[{r['id']}] {r['name']} (status: {r['status']})")
        print(f"  need: {r.get('need')}")
        print(f"  search: {r.get('search')}")
        print(f"  note: {r.get('note')}")
        print()

