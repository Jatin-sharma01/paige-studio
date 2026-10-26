import json
import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

with open('paige_studio/projects/napoleon_life/assets/requests.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

ch15 = [r for r in data['requests'] if r.get('scene') == 'ch15']
print(f"Total ch15 requests: {len(ch15)}")
for r in ch15:
    print(f"{r['id']} | {r['name']} | {r['use']} | {r['need']} | {r.get('search')}")
