import json
import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

with open('paige_studio/projects/napoleon_life/assets/requests.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

ch12 = [r for r in data['requests'] if r.get('scene') == 'ch12']
print(f"Total ch12 requests: {len(ch12)}")
for r in ch12:
    print(f"{r['id']} | {r['name']} | {r['use']} | {r['need']} | {r.get('search')}")
