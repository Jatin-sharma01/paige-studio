import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

d = json.load(open('projects/east_india_company/assets/requests.json', encoding='utf-8'))
ch4 = [r for r in d['requests'] if r.get('chapter', '').startswith('ch04')]
print(f"Total requests in ch04: {len(ch4)}\n")
for r in ch4:
    print(f"[{r['id']}] {r['name']}")
    print(f"  Need: {r['need']}")
    print(f"  Search: {r.get('search')}")
    print()
