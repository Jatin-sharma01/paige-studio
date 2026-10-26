import json, sys

sys.stdout.reconfigure(encoding='utf-8')

with open('projects/east_india_company/assets/requests.json', 'r', encoding='utf-8') as f:
    d = json.load(f)

ids = ['r209', 'r212', 'r233', 'r244', 'r245', 'r246', 'r249']
for r in d['requests']:
    if r['id'] in ids:
        print(r['id'], r['name'])
        print("  chapter:", r.get('chapter'))
        print("  use:", r.get('use'))
        print("  status:", r.get('status'))
        print("  note:", r.get('note'))
        print("  need:", r.get('need'))
