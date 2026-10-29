import json
import sys
from pathlib import Path

data = json.loads(Path('projects/boomer_houses_housing/scratch/batch_candidates.json').read_text(encoding='utf-8'))

def inspect(rid):
    info = data.get(rid, {})
    print(f"=== {rid}: {info.get('name')} ===")
    print(f"Need: {info.get('need')}")
    print(f"Use: {info.get('use')}")
    for idx, r in enumerate(info.get('results', []), 1):
        print(f"  [{idx}] {r.get('title')}")
        print(f"      Size: {r.get('width')}x{r.get('height')}")
        print(f"      Lic: {r.get('license')}")
        print(f"      Desc: {r.get('desc')}")
        print(f"      Page: {r.get('page')}")

if __name__ == '__main__':
    for arg in sys.argv[1:]:
        inspect(arg)
