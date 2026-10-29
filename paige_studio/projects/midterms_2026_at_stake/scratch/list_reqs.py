import json

data = json.load(open('projects/midterms_2026_at_stake/assets/requests.json', encoding='utf-8'))
print(f"Total requests: {len(data['requests'])}")
for r in data['requests']:
    print(f"{r['id']}: {r['name']} [{r.get('use')}] - {r['need']}")
