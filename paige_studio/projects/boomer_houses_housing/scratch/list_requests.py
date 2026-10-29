import json

with open('projects/boomer_houses_housing/assets/requests.json', encoding='utf-8') as f:
    data = json.load(f)

for r in data['requests']:
    print(f"{r['id']} | {r['name']} | {r['use']} | {r['need']}")

