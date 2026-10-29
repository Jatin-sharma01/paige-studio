import json
from pathlib import Path

data = json.loads(Path('projects/boomer_houses_housing/scratch/batch_candidates.json').read_text(encoding='utf-8'))

for rid, info in data.items():
    res_count = len(info.get('results', []))
    print(f"{rid} ({info['name']}): {res_count} candidates")
