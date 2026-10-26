import json
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')

PROJ_DIR = Path("projects/east_india_company")
REQUESTS_FILE = PROJ_DIR / "assets" / "requests.json"

data = json.loads(REQUESTS_FILE.read_text(encoding='utf-8'))
reqs = data.get('requests', [])

replace_reqs = [r for r in reqs if r.get('status') == 'open' and r.get('note', '').startswith('REPLACE:')]

print(f"Total open requests with REPLACE: {len(replace_reqs)}")
print("=" * 80)
for r in replace_reqs:
    print(f"ID: {r['id']} | Chapter: {r.get('scene')} | Name: {r['name']}")
    print(f"  Need: {r.get('need')}")
    print(f"  Note: {r.get('note')}")
    print(f"  Current file: {r.get('file')}")
    print("-" * 80)
