import json, sys

sys.stdout.reconfigure(encoding='utf-8')

with open('projects/east_india_company/assets/requests.json', 'r', encoding='utf-8') as f:
    d = json.load(f)

# Let's check which requests have note mentioning REPLACE or what happened to r053, r108, r155, r173, r174, r175, r176, r193, r195, r196, r204
special_ids = ['r053', 'r108', 'r155', 'r173', 'r174', 'r175', 'r176', 'r193', 'r195', 'r196', 'r204']
for r in d['requests']:
    if r['id'] in special_ids:
        print(f"{r['id']}: status={r.get('status')}, note={r.get('note')}")
