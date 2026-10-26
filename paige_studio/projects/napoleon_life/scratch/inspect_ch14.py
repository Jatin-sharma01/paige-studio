import json
import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

with open('paige_studio/projects/napoleon_life/assets/requests.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

ch14 = [r for r in data['requests'] if r.get('scene') == 'ch14']
print(f"Total ch14 requests: {len(ch14)}")
for r in ch14:
    print(f"{r['id']} | {r['name']} | {r['use']} | {r['need']} | {r.get('search')}")
