import json
import sys
from pathlib import Path

PROJ_DIR = Path("projects/east_india_company")
REQUESTS_FILE = PROJ_DIR / "assets" / "requests.json"

data = json.loads(REQUESTS_FILE.read_text(encoding='utf-8'))
reqs = data.get('requests', [])

replace_reqs = [
    {
        'id': r['id'],
        'scene': r.get('scene'),
        'name': r['name'],
        'need': r.get('need'),
        'note': r.get('note'),
        'file': r.get('file'),
        'search': r.get('search', [])
    }
    for r in reqs if r.get('status') == 'open' and r.get('note', '').startswith('REPLACE:')
]

out_file = PROJ_DIR / "scratch" / "replace_items.json"
out_file.write_text(json.dumps(replace_reqs, indent=2, ensure_ascii=False), encoding='utf-8')
print(f"Wrote {len(replace_reqs)} items to {out_file}")
