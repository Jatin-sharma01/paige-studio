import json

with open('projects/east_india_company/assets/requests.json', 'r', encoding='utf-8') as f:
    reqs = json.load(f)['requests']

b5_ids = ['r169', 'r173', 'r174', 'r175', 'r176']
for r in reqs:
    if r['id'] in b5_ids:
        print(f"=== {r['id']}: {r['name']} ===")
        print(r.get('note'))
        print()
