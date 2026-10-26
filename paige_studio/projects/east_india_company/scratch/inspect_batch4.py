import json

with open('projects/east_india_company/assets/requests.json', 'r', encoding='utf-8') as f:
    reqs = json.load(f)['requests']

b4_ids = ['r152', 'r153', 'r155', 'r157', 'r158', 'r161', 'r163', 'r164']
for r in reqs:
    if r['id'] in b4_ids:
        print(f"=== {r['id']}: {r['name']} ===")
        print(r.get('note'))
        print()
