import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

d = json.load(open('projects/east_india_company/assets/requests.json', encoding='utf-8'))
ch5 = [r for r in d['requests'] if r.get('chapter', '').startswith('ch05')]
print(f"Total requests in ch05: {len(ch5)}\n")
for r in ch5:
    print(f"[{r['id']}] {r['name']}")
    print(f"  Need: {r['need']}")
    print(f"  Search: {r.get('search')}")
    print()
